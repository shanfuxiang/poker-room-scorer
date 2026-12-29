import express from 'express';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'rooms.json');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';

// ============================================================
// PERSISTENT ROOM STORE (data/rooms.json)
// ============================================================
const rooms = new Map();
let saveTimer = null;

function loadRoomsFromDisk() {
  try {
    if (!fs.existsSync(dataFile)) return;
    const raw = fs.readFileSync(dataFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
      for (const r of parsed) {
        if (r && r.roomCode && (r.updatedAt || r.createdAt || 0) >= cutoff) {
          rooms.set(r.roomCode, r);
        }
      }
    }
  } catch (err) {
    console.warn('Failed to load rooms.json, starting fresh:', err.message);
  }
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      const list = Array.from(rooms.values())
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .slice(0, 200);
      const tmp = dataFile + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(list, null, 2), 'utf8');
      fs.renameSync(tmp, dataFile);
    } catch (err) {
      console.error('Failed to persist rooms.json:', err.message);
    }
  }, 250);
}

loadRoomsFromDisk();

// ============================================================
// HELPERS
// ============================================================
function round2(n) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function genRoomCode() {
  for (let i = 0; i < 20; i++) {
    const code = String(Math.floor(10000000 + Math.random() * 90000000));
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-8);
}

function cleanStr(val, maxLen, fallback = '') {
  const s = String(val ?? '').trim().slice(0, maxLen);
  return s || fallback;
}

function getLanIpv4() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push(net.address);
      }
    }
  }
  // Prefer typical Wi-Fi private subnets (192.168.x.x, 10.x.x.x, 172.16-31.x.x)
  const preferred =
    candidates.find((ip) => ip.startsWith('192.168.')) ||
    candidates.find((ip) => ip.startsWith('10.')) ||
    candidates[0] ||
    null;
  return preferred;
}

function computeRoomScores(room) {
  const map = {};
  for (const s of room.seats) map[s.id] = 0;
  for (const tx of room.transfers) {
    if ((tx.epoch || 1) !== (room.epoch || 1)) continue;
    for (const it of tx.items || []) {
      if (map[it.fromId] === undefined) map[it.fromId] = 0;
      if (map[it.toId] === undefined) map[it.toId] = 0;
      map[it.fromId] = round2(map[it.fromId] - Number(it.amount || 0));
      map[it.toId] = round2(map[it.toId] + Number(it.amount || 0));
    }
  }
  return map;
}

// ============================================================
// WEBSOCKET ROOM HUB
// ============================================================
// Map<roomCode, Set<{ ws, playerId }>>
const roomClients = new Map();

function getOnlinePlayerIds(roomCode) {
  const set = roomClients.get(roomCode);
  if (!set) return [];
  const ids = new Set();
  for (const entry of set) {
    if (entry.ws.readyState === 1 && entry.playerId) ids.add(entry.playerId);
  }
  return Array.from(ids);
}

function buildPublicRoomSnapshot(room) {
  const epoch = room.epoch || 1;
  return {
    roomCode: room.roomCode,
    name: room.name,
    hostId: room.hostId,
    redPositive: room.redPositive !== false,
    epoch,
    createdAt: room.createdAt,
    updatedAt: room.updatedAt,
    seats: room.seats,
    transfers: room.transfers.filter((t) => (t.epoch || 1) === epoch),
    onlineIds: getOnlinePlayerIds(room.roomCode)
  };
}

function broadcastToRoom(roomCode, payload) {
  const set = roomClients.get(roomCode);
  if (!set || set.size === 0) return;
  const msg = JSON.stringify(payload);
  for (const entry of set) {
    if (entry.ws.readyState === 1) {
      try {
        entry.ws.send(msg);
      } catch (_) {}
    }
  }
}

// ============================================================
// EXPRESS APP & ROUTES
// ============================================================
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, roomsCount: rooms.size });
});

app.get('/api/server-info', (_req, res) => {
  const lanIp = getLanIpv4();
  res.json({
    port: PORT,
    lanIp,
    lanOrigin: lanIp ? `http://${lanIp}:${PORT}` : null
  });
});

app.get('/api/qr', async (req, res) => {
  const text = String(req.query.text || '').trim();
  if (!text || text.length > 500) {
    return res.status(400).json({ error: 'invalid_text' });
  }
  try {
    const svg = await QRCode.toString(text, {
      type: 'svg',
      margin: 1,
      width: 220,
      color: { dark: '#171c2b', light: '#ffffff' }
    });
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(svg);
  } catch (err) {
    res.status(500).json({ error: 'qr_failed' });
  }
});

// Create a new room
app.post('/api/rooms', (req, res) => {
  const playerId = cleanStr(req.body?.playerId, 64);
  if (!playerId) return res.status(400).json({ error: '缺少玩家标识' });

  const name = cleanStr(req.body?.playerName, 16, '房主');
  const avatar = cleanStr(req.body?.avatar, 24, 'bunny');
  const roomCode = genRoomCode();
  const now = Date.now();

  const room = {
    roomCode,
    name: `多人-${roomCode} 房间`,
    hostId: playerId,
    redPositive: true,
    epoch: 1,
    createdAt: now,
    updatedAt: now,
    seats: [
      {
        id: playerId,
        isVirtual: false,
        name,
        avatar,
        joinedAt: now
      }
    ],
    transfers: []
  };

  rooms.set(roomCode, room);
  scheduleSave();
  res.status(201).json({ room: buildPublicRoomSnapshot(room) });
});

// Get room info
app.get('/api/rooms/:code', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });
  res.json({ room: buildPublicRoomSnapshot(room) });
});

// Join room as a player
app.post('/api/rooms/:code/join', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const playerId = cleanStr(req.body?.playerId, 64);
  if (!playerId) return res.status(400).json({ error: '缺少玩家标识' });

  const existing = room.seats.find((s) => s.id === playerId);
  if (!existing) {
    if (room.seats.length >= 8) {
      return res.status(400).json({ error: '房间人数已满（最多 8 人）' });
    }
    const defaultNames = ['玩家1', '玩家2', '玩家3', '玩家4', '玩家5', '玩家6', '玩家7', '玩家8'];
    const defaultAvatars = ['bunny', 'boss', 'shiba', 'cat', 'panda', 'fox', 'spade', 'heart'];
    const idx = room.seats.length;
    room.seats.push({
      id: playerId,
      isVirtual: false,
      name: cleanStr(req.body?.playerName, 16, defaultNames[idx] || `玩家${idx + 1}`),
      avatar: cleanStr(req.body?.avatar, 24, defaultAvatars[idx % defaultAvatars.length]),
      joinedAt: Date.now()
    });
    room.updatedAt = Date.now();
    scheduleSave();
  }

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Add virtual seat (host only)
app.post('/api/rooms/:code/seats', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  if (actorId !== room.hostId) {
    return res.status(403).json({ error: '仅房主可添加线下代记座位' });
  }
  if (room.seats.length >= 8) {
    return res.status(400).json({ error: '房间最多支持 8 个座位' });
  }

  const seatId = 'seat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
  room.seats.push({
    id: seatId,
    isVirtual: true,
    name: cleanStr(req.body?.name, 16, `玩家${room.seats.length + 1}`),
    avatar: cleanStr(req.body?.avatar, 24, 'shiba'),
    joinedAt: Date.now()
  });
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.status(201).json({ room: snapshot });
});

// Update seat nickname/avatar (self or host for virtual seats)
app.patch('/api/rooms/:code/seats/:seatId', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const seat = room.seats.find((s) => s.id === req.params.seatId);
  if (!seat) return res.status(404).json({ error: '座位不存在' });

  const actorId = cleanStr(req.body?.actorId, 64);
  const canEdit = actorId === seat.id || (actorId === room.hostId && seat.isVirtual);
  if (!canEdit) return res.status(403).json({ error: '无权修改该玩家资料' });

  if (req.body?.name !== undefined) {
    const nm = cleanStr(req.body.name, 16);
    if (nm) seat.name = nm;
  }
  if (req.body?.avatar !== undefined) {
    const av = cleanStr(req.body.avatar, 24);
    if (av) seat.avatar = av;
  }
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Delete virtual seat (host only, must have 0 score)
app.delete('/api/rooms/:code/seats/:seatId', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.query.actorId || req.body?.actorId, 64);
  if (actorId !== room.hostId) return res.status(403).json({ error: '仅房主可移出座位' });

  const seat = room.seats.find((s) => s.id === req.params.seatId);
  if (!seat) return res.status(404).json({ error: '座位不存在' });
  if (!seat.isVirtual) return res.status(400).json({ error: '在线玩家座位不可强制移出' });

  const scores = computeRoomScores(room);
  if (Math.abs(scores[seat.id] || 0) > 0.009) {
    return res.status(400).json({ error: '该玩家当前积分不为 0，请先清零本轮后再移出' });
  }

  room.seats = room.seats.filter((s) => s.id !== seat.id);
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Record a transfer (single or batch)
app.post('/api/rooms/:code/transfers', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const createdBy = cleanStr(req.body?.createdBy, 64);
  if (!room.seats.some((s) => s.id === createdBy)) {
    return res.status(403).json({ error: '请先入座后再给分' });
  }

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const validSeatIds = new Set(room.seats.map((s) => s.id));
  const items = rawItems
    .slice(0, 8)
    .map((it) => ({
      fromId: cleanStr(it?.fromId, 64),
      toId: cleanStr(it?.toId, 64),
      amount: round2(it?.amount)
    }))
    .filter(
      (it) =>
        validSeatIds.has(it.fromId) &&
        validSeatIds.has(it.toId) &&
        it.fromId !== it.toId &&
        Number.isFinite(it.amount) &&
        it.amount > 0 &&
        it.amount <= 1000000
    );

  if (!items.length) {
    return res.status(400).json({ error: '给分明细无效' });
  }

  const transfer = {
    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    createdBy,
    epoch: room.epoch || 1,
    items,
    tag: cleanStr(req.body?.tag, 16),
    createdAt: Date.now()
  };

  room.transfers.push(transfer);
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'transfer_added', transfer, room: snapshot });
  res.status(201).json({ transfer, room: snapshot });
});

// Undo/delete a transfer (creator or host)
app.delete('/api/rooms/:code/transfers/:txId', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.query.actorId || req.body?.actorId, 64);
  const idx = room.transfers.findIndex((t) => t.id === req.params.txId);
  if (idx === -1) return res.status(404).json({ error: '记录不存在或已撤回' });

  const tx = room.transfers[idx];
  if (tx.createdBy !== actorId && room.hostId !== actorId) {
    return res.status(403).json({ error: '仅记录人或房主可撤回该笔给分' });
  }

  room.transfers.splice(idx, 1);
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Update room settings / reset epoch (host only)
app.patch('/api/rooms/:code/settings', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  if (actorId !== room.hostId) {
    return res.status(403).json({ error: '仅房主可修改房间设置' });
  }

  if (req.body?.name !== undefined) {
    const nm = cleanStr(req.body.name, 32);
    if (nm) room.name = nm;
  }
  if (typeof req.body?.redPositive === 'boolean') {
    room.redPositive = req.body.redPositive;
  }
  if (req.body?.resetEpoch === true) {
    room.epoch = (room.epoch || 1) + 1;
  }
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Static frontend
app.use(express.static(distDir, { maxAge: '1h', index: 'index.html' }));
app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

// ============================================================
// HTTP + WEBSOCKET SERVER BOOT
// ============================================================
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws, req) => {
  let roomCode = '';
  let playerId = '';
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    roomCode = cleanStr(url.searchParams.get('room'), 16);
    playerId = cleanStr(url.searchParams.get('playerId'), 64);
  } catch (_) {}

  const room = rooms.get(roomCode);
  if (!room) {
    ws.close(1008, 'room_not_found');
    return;
  }

  const entry = { ws, playerId };
  if (!roomClients.has(roomCode)) roomClients.set(roomCode, new Set());
  roomClients.get(roomCode).add(entry);

  // Send immediate full snapshot and notify presence
  const snap = buildPublicRoomSnapshot(room);
  ws.send(JSON.stringify({ type: 'room_state', room: snap }));
  broadcastToRoom(roomCode, { type: 'presence', onlineIds: snap.onlineIds });

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(String(data));
      if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
    } catch (_) {}
  });

  ws.on('close', () => {
    const set = roomClients.get(roomCode);
    if (set) {
      set.delete(entry);
      if (set.size === 0) roomClients.delete(roomCode);
    }
    const r = rooms.get(roomCode);
    if (r) {
      broadcastToRoom(roomCode, { type: 'presence', onlineIds: getOnlinePlayerIds(roomCode) });
    }
  });
});

server.listen(PORT, HOST, () => {
  const lanIp = getLanIpv4();
  console.log(`\n♠ 多人打牌记分房间服务已启动！`);
  console.log(`  本机访问：http://localhost:${PORT}`);
  if (lanIp) {
    console.log(`  同 Wi-Fi 手机扫码/直连：http://${lanIp}:${PORT}`);
  }
  console.log('');
});
