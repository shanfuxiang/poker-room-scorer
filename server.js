import express from 'express';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'rooms.json');
const profilesFile = path.join(dataDir, 'profiles.json');
const avatarsDir = path.join(dataDir, 'avatars');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const POT_ID = '__POT__';

// ============================================================
// PERSISTENT ROOM & PROFILE STORES (data/rooms.json, data/profiles.json)
// ============================================================
const rooms = new Map();
const profiles = new Map();
let saveTimer = null;
let profileSaveTimer = null;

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

function loadProfilesFromDisk() {
  try {
    if (!fs.existsSync(profilesFile)) return;
    const raw = fs.readFileSync(profilesFile, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [id, p] of Object.entries(parsed)) {
        if (id && p && typeof p === 'object') profiles.set(id, p);
      }
    }
  } catch (err) {
    console.warn('Failed to load profiles.json, starting fresh:', err.message);
  }
}

function persistRoomsNow() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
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
}

function persistProfilesNow() {
  if (profileSaveTimer) {
    clearTimeout(profileSaveTimer);
    profileSaveTimer = null;
  }
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    const obj = {};
    const entries = Array.from(profiles.entries())
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .slice(0, 2000);
    for (const [id, p] of entries) obj[id] = p;
    const tmp = profilesFile + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
    fs.renameSync(tmp, profilesFile);
  } catch (err) {
    console.error('Failed to persist profiles.json:', err.message);
  }
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(persistRoomsNow, 250);
}

function scheduleSaveProfiles() {
  if (profileSaveTimer) return;
  profileSaveTimer = setTimeout(persistProfilesNow, 250);
}

function upsertProfile(id, name, avatar) {
  if (!id) return null;
  const prev = profiles.get(id) || { id, name: '', avatar: 'bunny' };
  const next = {
    id,
    name: name !== undefined ? cleanStr(name, 16, prev.name) : prev.name,
    avatar: avatar !== undefined ? cleanStr(avatar, 80, prev.avatar) : prev.avatar,
    updatedAt: Date.now()
  };
  profiles.set(id, next);
  scheduleSaveProfiles();
  return next;
}

loadRoomsFromDisk();
loadProfilesFromDisk();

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
      if (net.family === 'IPv4' && !net.internal) candidates.push(net.address);
    }
  }
  return (
    candidates.find((ip) => ip.startsWith('192.168.')) ||
    candidates.find((ip) => ip.startsWith('10.')) ||
    candidates[0] ||
    null
  );
}

function computeRoomScores(room) {
  const map = { [POT_ID]: 0 };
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
const roomClients = new Map();
const interactCooldown = new Map();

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
  const scores = computeRoomScores(room);
  const maxSeats = Math.max(room.seats.length, Math.min(8, Math.max(2, Number(room.maxSeats) || 4)));

  // Archive per-epoch final standings for prior completed rounds
  const epochHistory = [];
  if (epoch > 1 && Array.isArray(room.transfers) && room.transfers.length > 0) {
    const byEpoch = new Map();
    for (const tx of room.transfers) {
      const ep = tx.epoch || 1;
      if (ep >= epoch) continue;
      if (!byEpoch.has(ep)) byEpoch.set(ep, []);
      byEpoch.get(ep).push(tx);
    }
    const epNums = [...byEpoch.keys()].sort((a, b) => a - b);
    for (const ep of epNums) {
      const txs = byEpoch.get(ep);
      const epScores = {};
      for (const s of room.seats) epScores[s.id] = 0;
      for (const tx of txs) {
        for (const it of tx.items || []) {
          const amt = Number(it.amount) || 0;
          if (it.fromId && it.fromId !== POT_ID) epScores[it.fromId] = (epScores[it.fromId] || 0) - amt;
          if (it.toId && it.toId !== POT_ID) epScores[it.toId] = (epScores[it.toId] || 0) + amt;
        }
      }
      const seatMap = new Map(room.seats.map((s) => [s.id, s]));
      const standings = Object.entries(epScores)
        .map(([id, sc]) => {
          const seat = seatMap.get(id);
          return {
            id,
            name: seat ? seat.name : '离座牌友',
            avatar: seat ? seat.avatar : '',
            score: round2(sc)
          };
        })
        .sort((a, b) => b.score - a.score);
      epochHistory.push({
        epoch: ep,
        txCount: txs.length,
        endedAt: txs[txs.length - 1]?.createdAt || room.updatedAt,
        standings
      });
    }
  }

  return {
    roomCode: room.roomCode,
    name: room.name,
    hostId: room.hostId,
    dealerId: room.dealerId || null,
    maxSeats,
    potEnabled: Boolean(room.potEnabled),
    potBalance: round2(scores[POT_ID] || 0),
    redPositive: room.redPositive !== false,
    epoch,
    epochHistory,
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
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});
app.use(express.json({ limit: '300kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, roomsCount: rooms.size, profilesCount: profiles.size });
});

app.get('/api/server-info', (_req, res) => {
  const lanIp = getLanIpv4();
  res.json({
    port: PORT,
    lanIp,
    lanOrigin: lanIp ? `http://${lanIp}:${PORT}` : null
  });
});

// Upload custom avatar (cropped JPEG/PNG/WebP dataUrl -> saved to data/avatars/)
app.post('/api/avatars', (req, res) => {
  const dataUrl = String(req.body?.dataUrl || '').trim();
  const m = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return res.status(400).json({ error: '图片格式不支持，请上传 JPG/PNG/WebP 图片' });

  const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length < 100 || buf.length > 200 * 1024) {
    return res.status(400).json({ error: '头像文件过大，请重试（上限 200KB）' });
  }

  try {
    fs.mkdirSync(avatarsDir, { recursive: true });
    const file = `av_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
    fs.writeFileSync(path.join(avatarsDir, file), buf);
    res.status(201).json({ url: `/api/avatars/${file}` });
  } catch (err) {
    console.error('Avatar save error:', err.message);
    res.status(500).json({ error: '头像保存失败' });
  }
});

app.get('/api/avatars/:file', (req, res) => {
  const file = String(req.params.file || '');
  if (!/^av_[a-z0-9_]+\.(jpg|jpeg|png|webp)$/i.test(file)) {
    return res.status(400).end();
  }
  const full = path.join(avatarsDir, file);
  if (!fs.existsSync(full)) return res.status(404).end();
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.sendFile(full);
});

// Persistent personal profile (nickname + custom avatar) keyed by playerId
app.get('/api/profiles/:playerId', (req, res) => {
  const id = cleanStr(req.params.playerId, 64);
  if (!id) return res.status(400).json({ error: 'invalid_id' });
  const p = profiles.get(id) || null;
  res.json({ profile: p });
});

app.put('/api/profiles/:playerId', (req, res) => {
  const id = cleanStr(req.params.playerId, 64);
  if (!id) return res.status(400).json({ error: 'invalid_id' });
  const saved = upsertProfile(id, req.body?.name, req.body?.avatar);
  res.json({ profile: saved });
});

const qrSvgCache = new Map();
app.get('/api/qr', async (req, res) => {
  const text = String(req.query.text || '').trim();
  if (!text || text.length > 500) return res.status(400).json({ error: 'invalid_text' });
  try {
    let svg = qrSvgCache.get(text);
    if (!svg) {
      svg = await QRCode.toString(text, {
        type: 'svg',
        margin: 1,
        width: 220,
        color: { dark: '#171c2b', light: '#ffffff' }
      });
      if (qrSvgCache.size >= 128) qrSvgCache.clear();
      qrSvgCache.set(text, svg);
    }
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  } catch (_) {
    res.status(500).json({ error: 'qr_failed' });
  }
});

// Create a new room
app.post('/api/rooms', (req, res) => {
  const playerId = cleanStr(req.body?.playerId, 64);
  if (!playerId) return res.status(400).json({ error: '缺少玩家标识' });

  const name = cleanStr(req.body?.playerName, 16, '房主');
  const avatar = cleanStr(req.body?.avatar, 80, 'bunny');
  const maxSeats = Math.min(8, Math.max(2, Math.round(Number(req.body?.maxSeats) || 4)));
  upsertProfile(playerId, name, avatar);
  const roomCode = genRoomCode();
  const now = Date.now();

  const room = {
    roomCode,
    name: `${maxSeats}人桌-${roomCode.slice(-4)}`,
    hostId: playerId,
    dealerId: playerId,
    maxSeats,
    potEnabled: false,
    redPositive: true,
    epoch: 1,
    createdAt: now,
    updatedAt: now,
    seats: [{ id: playerId, isVirtual: false, name, avatar, joinedAt: now }],
    transfers: []
  };

  rooms.set(roomCode, room);
  scheduleSave();
  res.status(201).json({ room: buildPublicRoomSnapshot(room) });
});

app.get('/api/rooms/:code', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });
  res.json({ room: buildPublicRoomSnapshot(room) });
});

app.post('/api/rooms/:code/join', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const playerId = cleanStr(req.body?.playerId, 64);
  if (!playerId) return res.status(400).json({ error: '缺少玩家标识' });

  const existing = room.seats.find((s) => s.id === playerId);
  if (!existing) {
    const claimSeatId = cleanStr(req.body?.claimSeatId, 64);
    const vSeat = claimSeatId ? room.seats.find((s) => s.id === claimSeatId && s.isVirtual) : null;
    if (vSeat) {
      const pName = cleanStr(req.body?.playerName, 16, vSeat.name);
      const pAvatar = cleanStr(req.body?.avatar, 80, vSeat.avatar);
      upsertProfile(playerId, pName, pAvatar);
      const oldId = vSeat.id;
      vSeat.id = playerId;
      vSeat.isVirtual = false;
      vSeat.name = pName;
      vSeat.avatar = pAvatar;
      vSeat.joinedAt = Date.now();
      if (room.dealerId === oldId) room.dealerId = playerId;
      for (const tx of room.transfers || []) {
        if (tx.createdBy === oldId) tx.createdBy = playerId;
        for (const it of tx.items || []) {
          if (it.fromId === oldId) it.fromId = playerId;
          if (it.toId === oldId) it.toId = playerId;
        }
      }
      room.updatedAt = Date.now();
      scheduleSave();
    } else {
      const cap = Math.min(8, Math.max(2, Number(room.maxSeats) || 4));
      if (room.seats.length >= cap) return res.status(400).json({ error: `该 ${cap} 人桌已坐满，房主可在设置中调整人数` });
      const defaultAvatars = ['meme_panda_rich', 'meme_doge_smug', 'meme_cat_shock', 'meme_capybara', 'meme_beaver', 'meme_frog_cool', 'meme_duck_rush', 'meme_koi'];
      const idx = room.seats.length;
      const pName = cleanStr(req.body?.playerName, 16, `玩家${idx + 1}`);
      const pAvatar = cleanStr(req.body?.avatar, 80, defaultAvatars[idx % defaultAvatars.length]);
      upsertProfile(playerId, pName, pAvatar);
      room.seats.push({
        id: playerId,
        isVirtual: false,
        name: pName,
        avatar: pAvatar,
        joinedAt: Date.now()
      });
      room.updatedAt = Date.now();
      scheduleSave();
    }
  }

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

app.post('/api/rooms/:code/seats', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  if (actorId !== room.hostId) return res.status(403).json({ error: '仅房主可添加线下代记座位' });
  const cap = Math.min(8, Math.max(2, Number(room.maxSeats) || 4));
  if (room.seats.length >= cap) return res.status(400).json({ error: `当前 ${cap} 人桌已坐满，请先在设置里扩容人数` });

  const seatId = 'seat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5);
  const vDefaults = ['meme_doge_smug', 'meme_cat_polite', 'meme_capybara', 'meme_beaver', 'meme_husky', 'meme_pig_king'];
  room.seats.push({
    id: seatId,
    isVirtual: true,
    name: cleanStr(req.body?.name, 16, `玩家${room.seats.length + 1}`),
    avatar: cleanStr(req.body?.avatar, 80, vDefaults[room.seats.length % vDefaults.length]),
    joinedAt: Date.now()
  });
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.status(201).json({ room: snapshot });
});

app.patch('/api/rooms/:code/seats/reorder', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  if (actorId !== room.hostId) return res.status(403).json({ error: '仅房主可调整围坐顺序' });

  const order = Array.isArray(req.body?.order) ? req.body.order.map((x) => String(x)) : [];
  if (order.length !== room.seats.length) {
    return res.status(400).json({ error: '座位列表不完整' });
  }
  const byId = new Map(room.seats.map((s) => [s.id, s]));
  const nextSeats = [];
  const seen = new Set();
  for (const id of order) {
    if (!byId.has(id) || seen.has(id)) return res.status(400).json({ error: '座位顺序无效' });
    seen.add(id);
    nextSeats.push(byId.get(id));
  }
  room.seats = nextSeats;
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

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
    const av = cleanStr(req.body.avatar, 80);
    if (av) seat.avatar = av;
  }
  if (actorId === seat.id) {
    upsertProfile(seat.id, seat.name, seat.avatar);
  }
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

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
  if (room.dealerId === seat.id) room.dealerId = room.hostId;
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

// Record transfer (supports players AND __POT__ pot ante/sweep!)
app.post('/api/rooms/:code/transfers', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const createdBy = cleanStr(req.body?.createdBy, 64);
  if (!room.seats.some((s) => s.id === createdBy)) {
    return res.status(403).json({ error: '请先入座后再记分' });
  }

  const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
  const validIds = new Set(room.seats.map((s) => s.id));
  validIds.add(POT_ID);

  const items = rawItems
    .slice(0, 8)
    .map((it) => ({
      fromId: cleanStr(it?.fromId, 64),
      toId: cleanStr(it?.toId, 64),
      amount: round2(it?.amount)
    }))
    .filter(
      (it) =>
        validIds.has(it.fromId) &&
        validIds.has(it.toId) &&
        it.fromId !== it.toId &&
        Number.isFinite(it.amount) &&
        it.amount > 0 &&
        it.amount <= 1000000
    );

  if (!items.length) return res.status(400).json({ error: '给分明细无效' });

  const clientTxId = cleanStr(req.body?.clientTxId, 64);
  if (clientTxId) {
    const existing = room.transfers.find((t) => t.clientTxId === clientTxId);
    if (existing) {
      const snapshot = buildPublicRoomSnapshot(room);
      return res.status(200).json({ transfer: existing, room: snapshot, deduplicated: true });
    }
  }

  // Prevent over-sweeping the pot
  const potOut = round2(items.filter((it) => it.fromId === POT_ID).reduce((s, x) => s + x.amount, 0));
  if (potOut > 0) {
    const scores = computeRoomScores(room);
    const curPot = round2(scores[POT_ID] || 0);
    if (potOut > curPot + 0.009) {
      return res.status(400).json({ error: `当前锅底仅剩 ${curPot} 分，无法超额领取` });
    }
  }

  // Auto-enable pot banner if pot is used
  if (items.some((it) => it.fromId === POT_ID || it.toId === POT_ID)) {
    room.potEnabled = true;
  }

  const transfer = {
    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    clientTxId: clientTxId || undefined,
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

app.delete('/api/rooms/:code/transfers/:txId', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.query.actorId || req.body?.actorId, 64);
  const idx = room.transfers.findIndex((t) => t.id === req.params.txId);
  if (idx === -1) return res.status(404).json({ error: '记录不存在或已撤回' });

  const tx = room.transfers[idx];
  const items = Array.isArray(tx.items) ? tx.items : [];
  const isSelfGiven = tx.createdBy === actorId && items.length > 0 && items.every((it) => it.fromId === actorId);
  if (!isSelfGiven) {
    return res.status(403).json({ error: '只能撤回自己给出的分值记录' });
  }

  const actor = room.seats.find((s) => s.id === actorId);
  room.transfers.splice(idx, 1);
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, {
    type: 'transfer_undone',
    room: snapshot,
    transfer: tx,
    actorId,
    actorName: actor?.name || '房主',
    handNo: idx + 1
  });
  res.json({ room: snapshot, undone: tx });
});

// Room settings (host can rename/reset/toggle redPositive; any seated player can toggle pot/dealer if host or allow dealer rotation)
app.patch('/api/rooms/:code/settings', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  if (!room.seats.some((s) => s.id === actorId)) {
    return res.status(403).json({ error: '请先入座' });
  }

  const isHostActor = actorId === room.hostId;
  if (
    req.body?.name !== undefined ||
    req.body?.redPositive !== undefined ||
    req.body?.maxSeats !== undefined ||
    req.body?.transferHostId !== undefined ||
    req.body?.resetEpoch === true
  ) {
    if (!isHostActor) return res.status(403).json({ error: '仅房主可修改此项房间设置' });
  }

  if (req.body?.transferHostId !== undefined) {
    const nextHostId = cleanStr(req.body.transferHostId, 64);
    const targetSeat = room.seats.find((s) => s.id === nextHostId && !s.isVirtual);
    if (!targetSeat) return res.status(400).json({ error: '只能将房主移交给在座的真人牌友' });
    room.hostId = targetSeat.id;
  }

  if (req.body?.name !== undefined) {
    const nm = cleanStr(req.body.name, 32);
    if (nm) room.name = nm;
  }
  if (req.body?.maxSeats !== undefined) {
    const reqMax = Math.round(Number(req.body.maxSeats));
    if (Number.isFinite(reqMax)) {
      const minAllowed = Math.max(2, room.seats.length);
      if (reqMax < minAllowed) {
        return res.status(400).json({ error: `当前已有 ${room.seats.length} 人在座，座位数不能小于 ${minAllowed}` });
      }
      room.maxSeats = Math.min(8, reqMax);
    }
  }
  if (typeof req.body?.redPositive === 'boolean') room.redPositive = req.body.redPositive;
  if (typeof req.body?.potEnabled === 'boolean') room.potEnabled = req.body.potEnabled;
  if (req.body?.dealerId !== undefined) {
    const dId = req.body.dealerId === null ? null : cleanStr(req.body.dealerId, 64);
    if (dId === null || room.seats.some((s) => s.id === dId)) {
      room.dealerId = dId;
    }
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

// Track per-actor combo streak for rapid prop throws & takeover cooldown
const interactCombos = new Map();
const takeoverCooldown = new Map();

// Real-time Table Interactions: Barrage / Voice Taunts / Combo Props / Fireworks / Full-Screen Takeover
app.post('/api/rooms/:code/interact', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  const actor = room.seats.find((s) => s.id === actorId);
  if (!actor) return res.status(403).json({ error: '请先入座' });

  const now = Date.now();
  const allowedKinds = new Set(['poke', 'taunt', 'fireworks', 'takeover', 'barrage']);
  const kind = allowedKinds.has(req.body?.kind) ? req.body.kind : 'barrage';

  if (kind === 'takeover') {
    const lastT = takeoverCooldown.get(actorId) || 0;
    if (now - lastT < 1500) {
      return res.status(429).json({ error: '霸屏冷却中，稍等 1 秒再放~' });
    }
    takeoverCooldown.set(actorId, now);
  } else {
    const lastAt = interactCooldown.get(actorId) || 0;
    if (now - lastAt < 240) {
      return res.status(429).json({ error: '手速太快啦，慢半拍~' });
    }
    interactCooldown.set(actorId, now);
  }

  const propType = cleanStr(req.body?.propType, 24, kind);
  const takeoverType = cleanStr(req.body?.takeoverType, 32);
  const voiceKey = cleanStr(req.body?.voiceKey, 32);
  const emoji = cleanStr(req.body?.emoji, 8, '💬');
  const text = cleanStr(req.body?.text, 64);
  const sfx = cleanStr(req.body?.sfx, 24);
  const targetId = cleanStr(req.body?.targetId, 64);
  const target = targetId ? room.seats.find((s) => s.id === targetId) : null;

  if (!text && !emoji && kind !== 'fireworks' && kind !== 'takeover') {
    return res.status(400).json({ error: '互动内容为空' });
  }

  let combo = 1;
  if (kind === 'poke' && target) {
    const comboKey = `${room.roomCode}:${actor.id}:${target.id}:${propType}`;
    const prev = interactCombos.get(comboKey);
    if (prev && now - prev.ts < 3200) {
      combo = Math.min(99, prev.count + 1);
    }
    interactCombos.set(comboKey, { count: combo, ts: now });
  }

  const event = {
    id: 'ev_' + now + '_' + Math.random().toString(36).slice(2, 5),
    kind,
    propType,
    takeoverType,
    voiceKey,
    sfx,
    combo,
    actorId: actor.id,
    actorName: actor.name,
    actorAvatar: actor.avatar,
    targetId: target ? target.id : null,
    targetName: target ? target.name : null,
    emoji,
    text,
    ts: now
  };

  broadcastToRoom(room.roomCode, { type: 'table_interact', event });
  res.json({ ok: true, event });
});

// Real-time Synced Table Mini-Games: Random Dealer Draw, Dice Roll (1-3), Party Roulette
app.post('/api/rooms/:code/tool', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = cleanStr(req.body?.actorId, 64);
  const actor = room.seats.find((s) => s.id === actorId);
  if (!actor) return res.status(403).json({ error: '请先入座' });

  const action = cleanStr(req.body?.action, 24);
  const now = Date.now();

  if (action === 'draw_dealer') {
    if (!room.seats.length) return res.status(400).json({ error: '房间暂无玩家' });
    const prevDealerId = room.dealerId || null;
    const winner = room.seats[Math.floor(Math.random() * room.seats.length)];
    const assignDealer = req.body?.assignDealer !== false;
    const isRepeatDealer = Boolean(assignDealer && prevDealerId && prevDealerId === winner.id);
    if (assignDealer) {
      room.dealerId = winner.id;
      room.updatedAt = now;
      scheduleSave();
    }
    const snapshot = buildPublicRoomSnapshot(room);
    const payload = {
      type: 'tool_result',
      tool: 'draw_dealer',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      winnerId: winner.id,
      winnerName: winner.name,
      assignDealer,
      isRepeatDealer,
      room: snapshot,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'roll_dice') {
    const count = Math.max(1, Math.min(3, Number(req.body?.count) || 2));
    const dice = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
    const sum = dice.reduce((a, b) => a + b, 0);
    const payload = {
      type: 'tool_result',
      tool: 'roll_dice',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      dice,
      sum,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'rotate_dealer') {
    if (!room.seats.length) return res.status(400).json({ error: '房间暂无玩家' });
    const curIdx = room.seats.findIndex((s) => s.id === room.dealerId);
    const nextIdx = curIdx >= 0 ? (curIdx + 1) % room.seats.length : 0;
    const winner = room.seats[nextIdx];
    room.dealerId = winner.id;
    room.updatedAt = now;
    scheduleSave();
    const snapshot = buildPublicRoomSnapshot(room);
    const payload = {
      type: 'tool_result',
      tool: 'rotate_dealer',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      winnerId: winner.id,
      winnerName: winner.name,
      room: snapshot,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'shuffle_seats') {
    if (actor.id !== room.hostId) return res.status(403).json({ error: '仅房主可发起大风吹随机换座' });
    if (room.seats.length < 2) return res.status(400).json({ error: '至少需要 2 位玩家才能随机换座' });
    const prevKey = room.seats.map((s) => s.id).join(',');
    let shuffled = room.seats.slice();
    for (let attempt = 0; attempt < 6; attempt++) {
      shuffled = room.seats.slice();
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.map((s) => s.id).join(',') !== prevKey) break;
    }
    room.seats = shuffled;
    room.updatedAt = now;
    scheduleSave();
    const snapshot = buildPublicRoomSnapshot(room);
    const payload = {
      type: 'tool_result',
      tool: 'shuffle_seats',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      orderNames: shuffled.map((s) => s.name),
      room: snapshot,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'countdown') {
    const seconds = Math.max(5, Math.min(60, Math.round(Number(req.body?.seconds) || 30)));
    const payload = {
      type: 'tool_result',
      tool: 'countdown',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      seconds,
      endsAt: now + seconds * 1000,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'countdown_stop') {
    const payload = {
      type: 'tool_result',
      tool: 'countdown_stop',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  if (action === 'roulette') {
    if (!room.seats.length) return res.status(400).json({ error: '房间暂无玩家' });
    const winner = room.seats[Math.floor(Math.random() * room.seats.length)];
    const prompt = cleanStr(req.body?.prompt, 24, '谁请喝奶茶');
    const payload = {
      type: 'tool_result',
      tool: 'roulette',
      id: 'tl_' + now,
      actorId: actor.id,
      actorName: actor.name,
      winnerId: winner.id,
      winnerName: winner.name,
      prompt,
      ts: now
    };
    broadcastToRoom(room.roomCode, payload);
    return res.json(payload);
  }

  return res.status(400).json({ error: '未知工具操作' });
});

// In-memory gzip cache for hashed JS/CSS bundles (~70% smaller over mobile 4G/5G in China!)
const gzipAssetCache = new Map();
app.get('/assets/:file', (req, res, next) => {
  const name = path.basename(String(req.params.file || ''));
  if (!/\.(js|css)$/i.test(name)) return next();
  if (!/\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''))) return next();
  const fullPath = path.join(distDir, 'assets', name);
  try {
    let gz = gzipAssetCache.get(name);
    if (!gz) {
      if (!fs.existsSync(fullPath)) return next();
      gz = zlib.gzipSync(fs.readFileSync(fullPath), { level: 6 });
      if (gzipAssetCache.size > 24) gzipAssetCache.clear();
      gzipAssetCache.set(name, gz);
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Cache-Control', 'public, max-age=2592000, immutable');
    res.setHeader('Content-Type', name.endsWith('.css') ? 'text/css; charset=utf-8' : 'application/javascript; charset=utf-8');
    res.end(gz);
  } catch (_) {
    next();
  }
});

// Static frontend: cache hashed /assets aggressively, NEVER cache index.html (fixes WeChat/mobile stale cache!)
app.use(
  '/assets',
  express.static(path.join(distDir, 'assets'), { maxAge: '30d', immutable: true })
);
app.use(
  express.static(distDir, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  })
);
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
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

  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  const entry = { ws, playerId };
  if (!roomClients.has(roomCode)) roomClients.set(roomCode, new Set());
  roomClients.get(roomCode).add(entry);

  const snap = buildPublicRoomSnapshot(room);
  ws.send(JSON.stringify({ type: 'room_state', room: snap }));
  broadcastToRoom(roomCode, { type: 'presence', onlineIds: snap.onlineIds });

  ws.on('message', (data) => {
    ws.isAlive = true;
    try {
      const msg = JSON.parse(String(data));
      if (msg.type === 'ping') ws.send(JSON.stringify({ type: 'pong' }));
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

// Server-side WebSocket heartbeat to evict dead mobile/WeChat tabs cleanly
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      try { ws.terminate(); } catch (_) {}
      continue;
    }
    ws.isAlive = false;
    try { ws.ping(); } catch (_) {}
  }
}, 30000).unref();

// Periodic hygiene sweep so long-running uptime never leaks cooldown/combo entries
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of interactCombos.entries()) {
    if (!v || now - (v.ts || 0) > 60000) interactCombos.delete(k);
  }
  for (const [k, ts] of takeoverCooldown.entries()) {
    if (now - (ts || 0) > 60000) takeoverCooldown.delete(k);
  }
}, 10 * 60 * 1000).unref();

let shuttingDown = false;
function gracefulShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n收到 ${signal}，正在落盘保存最新房态与资料…`);
  persistRoomsNow();
  persistProfilesNow();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

server.listen(PORT, HOST, () => {
  const lanIp = getLanIpv4();
  console.log(`\n♠ 多人打牌记分房间服务已启动！`);
  console.log(`  本机访问：http://localhost:${PORT}`);
  if (lanIp) console.log(`  同 Wi-Fi 手机扫码/直连：http://${lanIp}:${PORT}`);
  console.log('');
});
