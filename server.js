import express from 'express';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import QRCode from 'qrcode';
import { createPaymentEngine } from './payments.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'rooms.json');
const profilesFile = path.join(dataDir, 'profiles.json');
const avatarsDir = path.join(dataDir, 'avatars');
const authSecretFile = path.join(dataDir, '.auth_secret');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const POT_ID = '__POT__';

const WECHAT_APPID = String(process.env.WECHAT_APPID || '').trim();
const WECHAT_SECRET = String(process.env.WECHAT_SECRET || '').trim();
const WECHAT_PAY_ENABLED = process.env.WECHAT_PAY_ENABLED === 'true';
const PUBLIC_BASE_URL = String(process.env.PUBLIC_BASE_URL || 'https://poker.shangmaihulian.cn').replace(/\/+$/, '');

const payEngine = createPaymentEngine({
  dataDir,
  wechatAppId: WECHAT_APPID,
  publicBaseUrl: PUBLIC_BASE_URL
});

const PRICING = {
  roomAdFreeFen: 190,
  roomAdFreeLabel: '¥1.9 / 单晚全桌免广告',
  vipMonthFen: 990,
  vipMonthLabel: '¥9.9 / 月卡VIP',
  vipLifetimeFen: 2990,
  vipLifetimeLabel: '¥29.9 / 永久VIP'
};

function loadOrCreateAuthSecret() {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16) {
    return process.env.AUTH_SECRET.trim();
  }
  try {
    if (fs.existsSync(authSecretFile)) {
      const saved = fs.readFileSync(authSecretFile, 'utf8').trim();
      if (saved.length >= 16) return saved;
    }
    fs.mkdirSync(dataDir, { recursive: true });
    const fresh = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(authSecretFile, fresh, { mode: 0o600 });
    return fresh;
  } catch (_) {
    return crypto.randomBytes(32).toString('hex');
  }
}

const AUTH_SECRET = loadOrCreateAuthSecret();

function signAuthToken(playerId, ttlMs = 30 * 24 * 3600 * 1000) {
  const payload = { pid: playerId, iat: Date.now(), exp: Date.now() + ttlMs };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(body).digest('base64url');
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload?.pid || (payload.exp && Date.now() > payload.exp)) return null;
    return String(payload.pid);
  } catch (_) {
    return null;
  }
}

function getAuthedPlayerId(req) {
  const auth = String(req.headers.authorization || '').trim();
  if (!auth.toLowerCase().startsWith('bearer ')) return null;
  return verifyAuthToken(auth.slice(7).trim());
}

function resolveActorId(req, explicitId) {
  const authed = getAuthedPlayerId(req);
  if (authed) return authed;
  return cleanStr(explicitId, 64);
}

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

function normalizeEntitlements(raw) {
  const now = Date.now();
  const src = raw && typeof raw === 'object' ? raw : {};
  const vipLifetime = Boolean(src.vipLifetime);
  const vipUntil = Number(src.vipUntil) || 0;
  const rewardUnlocks = {};
  if (src.rewardUnlocks && typeof src.rewardUnlocks === 'object') {
    for (const [k, exp] of Object.entries(src.rewardUnlocks)) {
      const n = Number(exp) || 0;
      if (n > now) rewardUnlocks[k] = n;
    }
  }
  const isVip = vipLifetime || vipUntil > now;
  return {
    vipLifetime,
    vipUntil: vipUntil > now ? vipUntil : 0,
    isVip,
    rewardUnlocks
  };
}

function upsertProfile(id, name, avatar, extra = {}) {
  if (!id) return null;
  const prev = profiles.get(id) || { id, name: '', avatar: 'meme_panda_rich', recentRoomCodes: [], entitlements: {} };
  const next = {
    ...prev,
    id,
    name: name !== undefined ? cleanStr(name, 16, prev.name) : prev.name,
    avatar: avatar !== undefined ? cleanStr(avatar, 80, prev.avatar) : prev.avatar,
    recentRoomCodes: Array.isArray(extra.recentRoomCodes)
      ? extra.recentRoomCodes.slice(0, 12)
      : Array.isArray(prev.recentRoomCodes)
        ? prev.recentRoomCodes.slice(0, 12)
        : [],
    entitlements: extra.entitlements ? normalizeEntitlements(extra.entitlements) : normalizeEntitlements(prev.entitlements),
    updatedAt: Date.now()
  };
  profiles.set(id, next);
  scheduleSaveProfiles();
  return next;
}

function recordRecentRoom(playerId, roomCode) {
  if (!playerId || !roomCode) return;
  const prev = profiles.get(playerId) || { id: playerId, name: '', avatar: 'meme_panda_rich', recentRoomCodes: [], entitlements: {} };
  const list = [roomCode, ...(Array.isArray(prev.recentRoomCodes) ? prev.recentRoomCodes : []).filter((c) => c !== roomCode)].slice(0, 12);
  upsertProfile(playerId, undefined, undefined, { recentRoomCodes: list });
}

function buildRecentRoomsSummary(playerId) {
  if (!playerId) return [];
  const profile = profiles.get(playerId);
  const codeSet = new Set(Array.isArray(profile?.recentRoomCodes) ? profile.recentRoomCodes : []);
  // Also discover rooms where playerId is seated (seamless migration for existing accounts)
  for (const r of rooms.values()) {
    if (Array.isArray(r.seats) && r.seats.some((s) => s.id === playerId)) {
      codeSet.add(r.roomCode);
    }
  }
  const now = Date.now();
  const list = [];
  for (const code of codeSet) {
    const r = rooms.get(code);
    if (!r) continue;
    const scores = computeRoomScores(r);
    const epoch = r.epoch || 1;
    const txCount = (r.transfers || []).filter((t) => (t.epoch || 1) === epoch).length;
    list.push({
      roomCode: r.roomCode,
      name: r.name,
      maxSeats: Math.max(r.seats.length, Math.min(12, Math.max(2, Number(r.maxSeats) || 4))),
      seatCount: r.seats.length,
      epoch,
      txCount,
      myScore: round2(scores[playerId] || 0),
      isHost: r.hostId === playerId,
      adFreeActive: (Number(r.adFreeUntil) || 0) > now,
      updatedAt: r.updatedAt || r.createdAt || 0
    });
  }
  return list.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 10);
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

const TAKE_REQUEST_TTL_MS = 30 * 1000;
const roomTakeRequests = new Map(); // roomCode -> Array<TakeRequest>
const takeRequestTimers = new Map(); // reqId -> Timeout

function getActiveTakeRequests(roomCode) {
  const list = roomTakeRequests.get(roomCode);
  if (!list || list.length === 0) return [];
  const now = Date.now();
  const active = list.filter((r) => r && r.expiresAt > now);
  if (active.length !== list.length) {
    if (active.length) roomTakeRequests.set(roomCode, active);
    else roomTakeRequests.delete(roomCode);
  }
  return active;
}

function removeTakeRequest(roomCode, reqId) {
  const t = takeRequestTimers.get(reqId);
  if (t) {
    clearTimeout(t);
    takeRequestTimers.delete(reqId);
  }
  const list = roomTakeRequests.get(roomCode);
  if (!list || list.length === 0) return null;
  const idx = list.findIndex((r) => r.id === reqId);
  if (idx === -1) return null;
  const [removed] = list.splice(idx, 1);
  if (list.length === 0) roomTakeRequests.delete(roomCode);
  return removed;
}

const RECENT_EVENT_TTL_MS = 18 * 1000;
const roomRecentEvents = new Map(); // roomCode -> Array<Event>

function recordRecentEvent(roomCode, ev) {
  const now = Date.now();
  const prev = (roomRecentEvents.get(roomCode) || []).filter((e) => e && now - (e.ts || 0) <= RECENT_EVENT_TTL_MS);
  prev.push(ev);
  roomRecentEvents.set(roomCode, prev.slice(-12));
}

function getRecentEvents(roomCode) {
  const list = roomRecentEvents.get(roomCode);
  if (!list || list.length === 0) return [];
  const now = Date.now();
  const fresh = list.filter((e) => e && now - (e.ts || 0) <= RECENT_EVENT_TTL_MS);
  if (fresh.length !== list.length) {
    if (fresh.length) roomRecentEvents.set(roomCode, fresh);
    else roomRecentEvents.delete(roomCode);
  }
  return fresh;
}

function buildPublicRoomSnapshot(room) {
  const epoch = room.epoch || 1;
  const scores = computeRoomScores(room);
  const maxSeats = Math.max(room.seats.length, Math.min(12, Math.max(2, Number(room.maxSeats) || 4)));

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

  const adFreeUntil = Number(room.adFreeUntil) || 0;
  const adFreeActive = adFreeUntil > Date.now();

  return {
    roomCode: room.roomCode,
    name: room.name,
    hostId: room.hostId,
    dealerId: room.dealerId || null,
    maxSeats,
    potEnabled: Boolean(room.potEnabled),
    potBalance: round2(scores[POT_ID] || 0),
    redPositive: room.redPositive !== false,
    requireTakeApproval: room.requireTakeApproval !== false,
    takeRequests: getActiveTakeRequests(room.roomCode),
    recentEvents: getRecentEvents(room.roomCode),
    adFreeUntil: adFreeActive ? adFreeUntil : 0,
    adFreeActive,
    adFreeSponsorId: adFreeActive ? room.adFreeSponsorId || null : null,
    adFreeSponsorName: adFreeActive ? room.adFreeSponsorName || null : null,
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
// WECHAT MINI PROGRAM API HELPERS (jscode2session + getwxacodeunlimit)
// ============================================================
let wxAccessTokenCache = { token: '', expiresAt: 0 };
const wxacodePngCache = new Map();

async function getWechatAccessToken() {
  if (!WECHAT_APPID || !WECHAT_SECRET) return null;
  if (wxAccessTokenCache.token && Date.now() < wxAccessTokenCache.expiresAt - 60000) {
    return wxAccessTokenCache.token;
  }
  const url = `https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(WECHAT_APPID)}&secret=${encodeURIComponent(WECHAT_SECRET)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (!data?.access_token) {
    throw new Error(data?.errmsg || 'wx_access_token_failed');
  }
  wxAccessTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + Math.max(600, Number(data.expires_in) || 7200) * 1000
  };
  return wxAccessTokenCache.token;
}

// ============================================================
// EXPRESS APP & ROUTES
// ============================================================
const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.status(204).end();
  }
  next();
});
app.use(
  express.json({
    limit: '300kb',
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString('utf8');
    }
  })
);

function isCashPayActive() {
  return Boolean(WECHAT_PAY_ENABLED || payEngine.isSqbConfigured());
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    roomsCount: rooms.size,
    profilesCount: profiles.size,
    wechatConfigured: Boolean(WECHAT_APPID && WECHAT_SECRET),
    wechatPayEnabled: isCashPayActive(),
    monetization: payEngine.getPublicMonetizationConfig()
  });
});

app.get('/api/monetization/config', (_req, res) => {
  res.json({
    ok: true,
    wechatPayEnabled: isCashPayActive(),
    monetization: payEngine.getPublicMonetizationConfig(),
    pricing: PRICING
  });
});

app.get('/api/server-info', (_req, res) => {
  const lanIp = getLanIpv4();
  res.json({
    port: PORT,
    lanIp,
    lanOrigin: lanIp ? `http://${lanIp}:${PORT}` : null,
    publicOrigin: PUBLIC_BASE_URL,
    wechatConfigured: Boolean(WECHAT_APPID && WECHAT_SECRET),
    monetization: payEngine.getPublicMonetizationConfig(),
    pricing: PRICING
  });
});

// ============================================================
// WECHAT MINI PROGRAM AUTH (wx.login) & ACCOUNT ISOLATION
// ============================================================
app.post('/api/auth/wx-login', async (req, res) => {
  const code = cleanStr(req.body?.code, 128);
  const deviceId = cleanStr(req.body?.deviceId, 80);
  const reqName = req.body?.name !== undefined ? cleanStr(req.body.name, 16) : undefined;
  const reqAvatar = req.body?.avatar !== undefined ? cleanStr(req.body.avatar, 80) : undefined;

  let playerId = '';
  let mode = 'dev';

  if (WECHAT_APPID && WECHAT_SECRET && code && !code.startsWith('dev_')) {
    try {
      const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${encodeURIComponent(WECHAT_APPID)}&secret=${encodeURIComponent(WECHAT_SECRET)}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`;
      const wxRes = await fetch(url, { signal: AbortSignal.timeout(8000) });
      const wxData = await wxRes.json();
      if (wxData?.openid) {
        const digest = crypto.createHash('sha256').update(`wx:${WECHAT_APPID}:${wxData.openid}`).digest('hex').slice(0, 16);
        playerId = `wx_${digest}`;
        mode = 'wechat';
        // Persist private OpenID server-side only (required for Shouqianba / WeChat Mini Program payer_uid)
        payEngine.saveOpenid(playerId, String(wxData.openid));
      } else {
        console.warn('wx jscode2session error:', wxData?.errcode, wxData?.errmsg);
        return res.status(401).json({ error: `微信登录校验失败(${wxData?.errcode || 'unknown'})` });
      }
    } catch (err) {
      console.error('wx jscode2session exception:', err.message);
      return res.status(502).json({ error: '连接微信登录服务超时，请稍后重试' });
    }
  } else {
    const seed = deviceId || code || crypto.randomBytes(12).toString('hex');
    if (seed.startsWith('mp_') || seed.startsWith('wx_')) {
      playerId = seed.slice(0, 32);
    } else {
      const digest = crypto.createHash('sha256').update(`dev:${seed}`).digest('hex').slice(0, 16);
      playerId = `mp_${digest}`;
    }
    mode = 'dev';
  }

  const prev = profiles.get(playerId);
  const profile = upsertProfile(
    playerId,
    prev?.name || reqName || undefined,
    prev?.avatar || reqAvatar || 'meme_panda_rich'
  );
  const token = signAuthToken(playerId);
  const recentRooms = buildRecentRoomsSummary(playerId);

  res.json({
    ok: true,
    mode,
    wechatConfigured: Boolean(WECHAT_APPID && WECHAT_SECRET),
    wechatPayEnabled: isCashPayActive(),
    monetization: payEngine.getPublicMonetizationConfig(),
    token,
    playerId,
    profile,
    recentRooms,
    entitlements: normalizeEntitlements(profile?.entitlements),
    pricing: PRICING
  });
});

app.get('/api/me', (req, res) => {
  const playerId = resolveActorId(req, req.query.playerId);
  if (!playerId) return res.status(401).json({ error: '未登录或缺少玩家标识' });
  const profile = profiles.get(playerId) || upsertProfile(playerId, '', 'meme_panda_rich');
  res.json({
    ok: true,
    playerId,
    profile,
    recentRooms: buildRecentRoomsSummary(playerId),
    entitlements: normalizeEntitlements(profile?.entitlements),
    wechatConfigured: Boolean(WECHAT_APPID && WECHAT_SECRET),
    wechatPayEnabled: isCashPayActive(),
    monetization: payEngine.getPublicMonetizationConfig(),
    pricing: PRICING
  });
});

// Shared idempotent fulfillment helpers
function grantVipEntitlement(playerId, plan) {
  const prev = profiles.get(playerId) || upsertProfile(playerId, '', 'meme_panda_rich');
  const ent = normalizeEntitlements(prev.entitlements);
  const now = Date.now();
  if (plan === 'lifetime') {
    ent.vipLifetime = true;
  } else {
    ent.vipUntil = Math.max(ent.vipUntil || now, now) + 30 * 24 * 3600 * 1000;
  }
  const saved = upsertProfile(playerId, undefined, undefined, { entitlements: ent });
  return normalizeEntitlements(saved.entitlements);
}

function grantRoomAdFree(room, actor, { hours = 12, label = '豪气赞助本场全桌免广告！' } = {}) {
  const now = Date.now();
  const durationMs = Math.max(1, Number(hours) || 12) * 3600 * 1000;
  room.adFreeUntil = Math.min(now + 24 * 3600 * 1000, Math.max(Number(room.adFreeUntil) || now, now) + durationMs);
  room.adFreeSponsorId = actor.id;
  room.adFreeSponsorName = actor.name;
  room.updatedAt = now;
  scheduleSave();

  const ev = {
    id: 'ev_adfree_' + now + '_' + Math.random().toString(36).slice(2, 5),
    kind: 'takeover',
    propType: 'ad_free',
    takeoverType: 'gold_rain',
    voiceKey: '',
    sfx: 'jackpot_rain',
    combo: 1,
    actorId: actor.id,
    actorName: actor.name,
    actorAvatar: actor.avatar,
    targetId: null,
    targetName: null,
    emoji: '👑',
    text: `${actor.name} ${label}`,
    ts: now
  };
  if (typeof pushRecentEvent === 'function') pushRecentEvent(room, ev);
  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  broadcastToRoom(room.roomCode, { type: 'table_interact', event: ev });
  return snapshot;
}

function fulfillPaidOrder(order, meta = {}) {
  if (!order) return { entitlements: null, room: null };
  const alreadyDone = Boolean(order.fulfilled);
  const updatedOrder = payEngine.markOrderFulfilled(order.clientSn, meta) || order;

  let entitlements = null;
  let roomSnapshot = null;

  if (!alreadyDone) {
    if (updatedOrder.sku === 'vip_month') {
      entitlements = grantVipEntitlement(updatedOrder.playerId, 'month');
    } else if (updatedOrder.sku === 'vip_lifetime') {
      entitlements = grantVipEntitlement(updatedOrder.playerId, 'lifetime');
    } else if (updatedOrder.sku === 'room_ad_free' && updatedOrder.roomCode) {
      const room = rooms.get(updatedOrder.roomCode);
      if (room) {
        const seat = room.seats.find((s) => s.id === updatedOrder.playerId);
        const prof = profiles.get(updatedOrder.playerId);
        const actor = seat || {
          id: updatedOrder.playerId,
          name: prof?.name || '土豪牌友',
          avatar: prof?.avatar || 'meme_panda_rich'
        };
        roomSnapshot = grantRoomAdFree(room, actor, { hours: 12, label: '豪气赞助本场全桌免广告！' });
      }
    }
    console.log(`[PAY] fulfilled clientSn=${updatedOrder.clientSn} sku=${updatedOrder.sku} player=${updatedOrder.playerId}`);
  } else {
    const prof = profiles.get(updatedOrder.playerId);
    if (prof) entitlements = normalizeEntitlements(prof.entitlements);
    if (updatedOrder.roomCode && rooms.has(updatedOrder.roomCode)) {
      roomSnapshot = buildPublicRoomSnapshot(rooms.get(updatedOrder.roomCode));
    }
  }

  return { order: updatedOrder, entitlements, room: roomSnapshot };
}

// Traffic Master Rewarded Video Ad Unlock (6 hours per feature)
const REWARD_FEATURES = new Set(['voice_packs', 'takeover', 'hd_poster', 'avatars', 'all']);
app.post('/api/entitlements/reward-unlock', (req, res) => {
  const playerId = resolveActorId(req, req.body?.playerId);
  if (!playerId) return res.status(401).json({ error: '请先登录后再解锁' });

  const feature = cleanStr(req.body?.feature, 32, 'all');
  if (!REWARD_FEATURES.has(feature)) {
    return res.status(400).json({ error: '不支持的权益项' });
  }

  const prev = profiles.get(playerId) || upsertProfile(playerId, '', 'meme_panda_rich');
  const ent = normalizeEntitlements(prev.entitlements);
  const durationMs = 6 * 3600 * 1000;
  const expiresAt = Date.now() + durationMs;
  ent.rewardUnlocks[feature] = Math.max(Number(ent.rewardUnlocks[feature]) || 0, expiresAt);

  const saved = upsertProfile(playerId, undefined, undefined, { entitlements: ent });
  res.json({
    ok: true,
    feature,
    expiresAt: ent.rewardUnlocks[feature],
    entitlements: normalizeEntitlements(saved.entitlements)
  });
});

// Personal VIP activation (preview fallback only when real payment channel is not yet configured)
app.post('/api/entitlements/vip-activate', (req, res) => {
  const playerId = resolveActorId(req, req.body?.playerId);
  if (!playerId) return res.status(401).json({ error: '请先登录后再开通' });

  const plan = cleanStr(req.body?.plan, 24);
  if (plan !== 'month' && plan !== 'lifetime') {
    return res.status(400).json({ error: '请选择月卡或永久 VIP 方案' });
  }
  const mon = payEngine.getPublicMonetizationConfig();
  if (mon.reviewMode) {
    return res.status(403).json({ error: '当前版本请通过看激励视频免费解锁特权' });
  }
  if (isCashPayActive()) {
    return res.status(402).json({ error: '请通过微信支付下单完成开通' });
  }
  if (!mon.allowPreviewFallback) {
    return res.status(403).json({ error: '支付通道尚未配置完成' });
  }

  const entitlements = grantVipEntitlement(playerId, plan);
  res.json({
    ok: true,
    plan,
    mode: 'preview',
    entitlements
  });
});

// Room-level Whole-Table Ad-Free Pass (VIP free 12h / Rewarded-Video free 3h / Preview fallback)
app.post('/api/rooms/:code/ad-free', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId);
  const actor = room.seats.find((s) => s.id === actorId);
  if (!actor) return res.status(403).json({ error: '请先入座后再开启全桌免广告' });

  const profile = profiles.get(actorId);
  const ent = normalizeEntitlements(profile?.entitlements);
  const mon = payEngine.getPublicMonetizationConfig();
  const reqMode = cleanStr(req.body?.mode, 24, ent.isVip ? 'vip' : 'preview');

  if (reqMode === 'ad_reward') {
    const hours = mon.adRewardRoomHours || 3;
    const snapshot = grantRoomAdFree(room, actor, {
      hours,
      label: `看激励视频为全桌免费赞助 ${hours} 小时免广告！`
    });
    return res.json({
      ok: true,
      mode: 'ad_reward',
      hours,
      adFreeUntil: room.adFreeUntil,
      room: snapshot
    });
  }

  if (ent.isVip) {
    const snapshot = grantRoomAdFree(room, actor, { hours: 12, label: '使用 VIP 特权赞助本场全桌免广告！' });
    return res.json({
      ok: true,
      mode: 'vip',
      hours: 12,
      adFreeUntil: room.adFreeUntil,
      room: snapshot
    });
  }

  if (isCashPayActive()) {
    return res.status(402).json({ error: '请通过微信支付完成 1.9 元单晚全桌免广告卡订单' });
  }
  if (mon.reviewMode || !mon.allowPreviewFallback) {
    return res.status(403).json({ error: '请选择观看激励视频免费赞助全桌免广告' });
  }

  const snapshot = grantRoomAdFree(room, actor, { hours: 12, label: '豪气赞助本场全桌免广告！' });
  res.json({
    ok: true,
    mode: 'preview',
    hours: 12,
    adFreeUntil: room.adFreeUntil,
    room: snapshot
  });
});

// ============================================================
// SHOUQIANBA (收钱吧) MINI PROGRAM PAYMENT ENDPOINTS (Option B)
// ============================================================
app.post('/api/pay/create-order', async (req, res) => {
  const playerId = resolveActorId(req, req.body?.playerId);
  if (!playerId) return res.status(401).json({ error: '请先登录后再下单' });

  const sku = cleanStr(req.body?.sku, 32);
  const roomCode = cleanStr(req.body?.roomCode, 16);
  const platform = cleanStr(req.body?.platform, 24, 'android').toLowerCase();

  if (sku === 'room_ad_free') {
    const room = rooms.get(roomCode);
    if (!room) return res.status(404).json({ error: '未找到该房间' });
    if (!room.seats.some((s) => s.id === playerId)) {
      return res.status(403).json({ error: '请先入座后再赞助本场全桌免广告' });
    }
  }

  try {
    const { order, payParams } = await payEngine.createOrder({ playerId, sku, roomCode, platform });
    res.json({
      ok: true,
      clientSn: order.clientSn,
      sqbSn: order.sqbSn,
      amountFen: order.amountFen,
      sku: order.sku,
      payParams
    });
  } catch (err) {
    console.warn('[PAY] create-order failed:', err.message);
    res.status(400).json({ error: err.message || '发起支付失败，请稍后重试' });
  }
});

app.post('/api/pay/query-order', async (req, res) => {
  const playerId = resolveActorId(req, req.body?.playerId);
  const clientSn = cleanStr(req.body?.clientSn, 40);
  if (!clientSn) return res.status(400).json({ error: '缺少订单号 clientSn' });

  const order = payEngine.getOrder(clientSn);
  if (!order) return res.status(404).json({ error: '未找到该订单' });
  if (playerId && order.playerId !== playerId) {
    return res.status(403).json({ error: '无权查询他人订单' });
  }

  if (order.fulfilled) {
    const result = fulfillPaidOrder(order);
    return res.json({
      ok: true,
      paid: true,
      orderStatus: 'PAID',
      order: result.order,
      entitlements: result.entitlements,
      room: result.room
    });
  }

  try {
    const q = await payEngine.querySqbOrderStatus(clientSn);
    if (q.ok && q.paid) {
      const result = fulfillPaidOrder(order, { sqbSn: q.sqbSn, tradeNo: q.tradeNo });
      return res.json({
        ok: true,
        paid: true,
        orderStatus: 'PAID',
        order: result.order,
        entitlements: result.entitlements,
        room: result.room
      });
    }
    if (q.ok && q.orderStatus) {
      payEngine.updateOrderStatus(clientSn, q.orderStatus);
    }
    res.json({
      ok: true,
      paid: false,
      orderStatus: q.orderStatus || order.status,
      order
    });
  } catch (err) {
    console.warn('[PAY] query-order failed:', err.message);
    res.status(502).json({ error: err.message || '查单失败' });
  }
});

app.post('/api/pay/sqb-notify', async (req, res) => {
  const rawBody = req.rawBody || JSON.stringify(req.body || {});
  const authHeader = req.headers.authorization || '';
  const sigCheck = payEngine.verifyNotifySignature(rawBody, authHeader);
  if (!sigCheck.skipped && !sigCheck.verified) {
    console.warn('[SQB NOTIFY] RSA signature verification failed');
    return res.status(401).send('invalid signature');
  }

  const clientSn = cleanStr(req.body?.client_sn, 40);
  const orderStatus = cleanStr(req.body?.order_status, 32);
  if (!clientSn) return res.status(400).send('missing client_sn');

  const order = payEngine.getOrder(clientSn);
  if (!order) {
    console.warn('[SQB NOTIFY] unknown client_sn:', clientSn);
    return res.status(200).send('success');
  }

  if (orderStatus === 'PAID' && !order.fulfilled) {
    try {
      // Authoritative server-to-server verification against Shouqianba query API
      const q = await payEngine.querySqbOrderStatus(clientSn);
      if (q.ok && q.paid) {
        fulfillPaidOrder(order, {
          sqbSn: q.sqbSn || req.body?.sn,
          tradeNo: q.tradeNo || req.body?.trade_no
        });
      } else {
        console.warn('[SQB NOTIFY] cross-query not paid yet:', clientSn, q.orderStatus);
      }
    } catch (err) {
      console.error('[SQB NOTIFY] cross-query error:', err.message);
      return res.status(500).send('retry');
    }
  }

  res.status(200).send('success');
});

// Mini Program Unlimited QR Code (official wxacode when configured, crisp QR PNG fallback in dev)
app.get('/api/rooms/:code/wxacode', async (req, res) => {
  const code = String(req.params.code || '').trim();
  const room = rooms.get(code);
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const cacheKey = `${WECHAT_APPID ? 'wx' : 'qr'}:${code}`;
  const cached = wxacodePngCache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(cached);
  }

  try {
    let pngBuf = null;
    if (WECHAT_APPID && WECHAT_SECRET) {
      try {
        const accessToken = await getWechatAccessToken();
        const wxRes = await fetch(
          `https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${encodeURIComponent(accessToken)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scene: `c=${code}`,
              page: 'pages/room/index',
              check_path: false,
              env_version: process.env.WECHAT_ENV_VERSION || 'release',
              width: 320
            }),
            signal: AbortSignal.timeout(8000)
          }
        );
        const contentType = String(wxRes.headers.get('content-type') || '');
        if (contentType.includes('image')) {
          pngBuf = Buffer.from(await wxRes.arrayBuffer());
        }
      } catch (err) {
        console.warn('wxacode fallback to standard QR:', err.message);
      }
    }

    if (!pngBuf) {
      const shareUrl = `${PUBLIC_BASE_URL}/?room=${encodeURIComponent(code)}`;
      pngBuf = await QRCode.toBuffer(shareUrl, {
        type: 'png',
        margin: 2,
        width: 320,
        color: { dark: '#171c2b', light: '#ffffff' }
      });
    }

    if (wxacodePngCache.size >= 100) wxacodePngCache.clear();
    wxacodePngCache.set(cacheKey, pngBuf);
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(pngBuf);
  } catch (err) {
    console.error('wxacode error:', err.message);
    res.status(500).json({ error: '生成房间码失败' });
  }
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

function syncProfileToActiveRooms(playerId, name, avatar, skipRoomCode = '') {
  if (!playerId) return;
  const cleanName = cleanStr(name, 16);
  const cleanAvatar = cleanStr(avatar, 80);
  if (!cleanName && !cleanAvatar) return;
  let anyChanged = false;
  for (const room of rooms.values()) {
    if (skipRoomCode && room.roomCode === skipRoomCode) continue;
    const seat = (room.seats || []).find((s) => s.id === playerId && !s.isVirtual);
    if (!seat) continue;
    let changed = false;
    if (cleanName && seat.name !== cleanName) {
      seat.name = cleanName;
      changed = true;
    }
    if (cleanAvatar && seat.avatar !== cleanAvatar) {
      seat.avatar = cleanAvatar;
      changed = true;
    }
    if (changed) {
      room.updatedAt = Date.now();
      anyChanged = true;
      broadcastToRoom(room.roomCode, { type: 'room_state', room: buildPublicRoomSnapshot(room) });
    }
  }
  if (anyChanged) scheduleSave();
}

app.put('/api/profiles/:playerId', (req, res) => {
  const authed = getAuthedPlayerId(req);
  const id = authed || cleanStr(req.params.playerId, 64);
  if (!id) return res.status(400).json({ error: 'invalid_id' });
  const saved = upsertProfile(id, req.body?.name, req.body?.avatar);
  if (saved) {
    syncProfileToActiveRooms(id, saved.name, saved.avatar);
  }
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

// Real-time 5-pack Studio Neural Mandarin TTS MP3 endpoint (Microsoft Edge Neural TTS + Baidu fallback + LRU cache)
const EDGE_TTS_BIN = process.env.EDGE_TTS_BIN || '/opt/poker-room/tts-venv/bin/edge-tts';
const TTS_PACK_VOICES = {
  jianghu: { voice: 'zh-CN-YunxiNeural', rate: '+8%', pitch: '' },
  roast: { voice: 'zh-CN-YunxiNeural', rate: '+12%', pitch: '+6Hz' },
  drama: { voice: 'zh-CN-YunxiaNeural', rate: '+8%', pitch: '+3Hz' },
  hype: { voice: 'zh-CN-YunjianNeural', rate: '+10%', pitch: '-4Hz' },
  classic: { voice: 'zh-CN-YunyangNeural', rate: '+8%', pitch: '' }
};
const TTS_TIMBRE_VOICES = {
  yunxi: { voice: 'zh-CN-YunxiNeural', rate: '+8%', pitch: '' },
  yunjian: { voice: 'zh-CN-YunjianNeural', rate: '+10%', pitch: '-3Hz' },
  yunyang: { voice: 'zh-CN-YunyangNeural', rate: '+8%', pitch: '' },
  yunxia: { voice: 'zh-CN-YunxiaNeural', rate: '+8%', pitch: '+3Hz' },
  xiaobei: { voice: 'zh-CN-liaoning-XiaobeiNeural', rate: '+6%', pitch: '' },
  shaanxi: { voice: 'zh-CN-shaanxi-XiaoniNeural', rate: '+8%', pitch: '' },
  xiaoxiao: { voice: 'zh-CN-XiaoxiaoNeural', rate: '+8%', pitch: '' }
};
// Apple "婷婷 (zh-CN)" 1:1 CosyVoice2 Cloned Voice + fallback presets, live-switchable via /tts-lab!
const FFMPEG_BIN = process.env.FFMPEG_BIN || '/usr/bin/ffmpeg';
const SILICONFLOW_API_KEY = String(process.env.SILICONFLOW_API_KEY || '').trim();
const SILICONFLOW_VOICE_URI = String(process.env.SILICONFLOW_VOICE_URI || '').trim();
const ttsPresetFile = path.join(dataDir, 'tts_preset.json');
const ttsDiskCacheDir = path.join(dataDir, 'tts-cache');
const TINGTING_PACK_PITCH = {
  jianghu: { p: 1.05, t: 1.03, sfSpeed: 1.04 },
  roast: { p: 1.14, t: 1.01, sfSpeed: 1.10 },
  drama: { p: 1.12, t: 1.01, sfSpeed: 1.07 },
  hype: { p: 0.90, t: 1.12, sfSpeed: 1.02 },
  classic: { p: 1.00, t: 1.08, sfSpeed: 1.06 }
};
const TTS_APPLE_PRESETS = {
  tingting_clone: {
    id: 'tingting_clone',
    name: '① 1:1 复刻苹果婷婷（CosyVoice2 真原声 ✨）',
    desc: '直接用你上传的苹果婷婷录音 1:1 声纹复刻 + 服务端永久缓存，还原度 95%+',
    engineType: 'siliconflow',
    packDynamicTingting: true
  },
  tingting_classic: {
    id: 'tingting_classic',
    name: '② 高仿苹果婷婷（免费拼接版）',
    desc: '经典拼接中性女声 + 复刻苹果变调与清脆频段（免 API 兜底）',
    engineType: 'baidu',
    spd: 5,
    packDynamicTingting: true
  },
  tingting_hi: {
    id: 'tingting_hi',
    name: '③ 高清清脆女声（晓晓升调）',
    desc: '晓晓清脆升调 + 苹果中高频润色，字正腔圆不发闷',
    voice: 'zh-CN-XiaoxiaoNeural',
    rate: '+11%',
    pitch: '+10Hz',
    ffmpegFilter:
      'asetrate=24000*1.04,aresample=24000,atempo=1.01,highpass=f=200,equalizer=f=2900:t=q:w=1.6:g=4,volume=1.15'
  },
  tingting_siri: {
    id: 'tingting_siri',
    name: '④ 苹果 Siri 风格清亮女声',
    desc: '干净利落的语音助手腔调，念金句特别有喜感',
    voice: 'zh-TW-HsiaoYuNeural',
    rate: '+12%',
    pitch: '+8Hz'
  },
  tingting_dongbei: {
    id: 'tingting_dongbei',
    name: '⑤ 爆笑东北话女声（晓北）',
    desc: '自带喜剧buff，牌桌吐槽笑果翻倍',
    voice: 'zh-CN-liaoning-XiaobeiNeural',
    rate: '+8%',
    pitch: ''
  },
  male_yunxi: {
    id: 'male_yunxi',
    name: '⑥ 抖音爆款阳光男声（云希）',
    desc: '清爽自然高人气男声备选',
    voice: 'zh-CN-YunxiNeural',
    rate: '+10%',
    pitch: ''
  }
};

let activeApplePreset = SILICONFLOW_API_KEY && SILICONFLOW_VOICE_URI ? 'tingting_clone' : 'tingting_classic';
try {
  if (fs.existsSync(ttsPresetFile)) {
    const saved = JSON.parse(fs.readFileSync(ttsPresetFile, 'utf8'));
    if (saved?.preset && TTS_APPLE_PRESETS[saved.preset]) {
      activeApplePreset = saved.preset;
    }
  }
} catch (_) {}

function setActiveApplePreset(id) {
  if (!TTS_APPLE_PRESETS[id]) return false;
  activeApplePreset = id;
  ttsAudioCache.clear();
  try {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(ttsPresetFile, JSON.stringify({ preset: id, updatedAt: Date.now() }));
  } catch (_) {}
  return true;
}

const TTS_PREWARM_SAMPLES = [
  // All 18 pack preview samples
  { pack: 'jianghu', voice: 'apple', isSample: true, text: '哟呵！牌局开始，各位大佬手下留情，可别藏炸弹啊！' },
  { pack: 'jianghu', voice: 'apple', isSample: true, text: '牌品如人品，今天谁也别跑，输了自觉买水！' },
  { pack: 'jianghu', voice: 'apple', isSample: true, text: '手气来了挡都挡不住，各位老板准备接招吧！' },
  { pack: 'jianghu', voice: 'apple', isSample: true, text: '嘿嘿，牌桌无父子，该炸就得往死里炸！' },
  { pack: 'roast', voice: 'apple', isSample: true, text: '哎哟喂，就这水平还敢上桌？今天稳稳当慈善大使了！' },
  { pack: 'roast', voice: 'apple', isSample: true, text: '别装深沉了，你那点牌技全桌早就看穿啦！' },
  { pack: 'roast', voice: 'apple', isSample: true, text: '输赢不重要，主要是看你破防我特别开心！' },
  { pack: 'roast', voice: 'apple', isSample: true, text: '友情提示：今晚请喝奶茶的名额已经给你预留好了！' },
  { pack: 'drama', voice: 'apple', isSample: true, text: '家人们谁懂啊！今天这手气简直遥遥领先，汗流浃背了吧老弟！' },
  { pack: 'drama', voice: 'apple', isSample: true, text: '尊嘟假嘟？这把直接给我狠狠拿下，纯纯牌桌显眼包！' },
  { pack: 'drama', voice: 'apple', isSample: true, text: '不是哥们，你真以为我不敢炸啊？给我起飞！' },
  { pack: 'drama', voice: 'apple', isSample: true, text: '情绪稳定卡皮巴拉上线，淡定收割全桌积分！' },
  { pack: 'hype', voice: 'apple', isSample: true, text: '全场目光聚焦！牌王发力，这一手直接引爆牌桌！' },
  { pack: 'hype', voice: 'apple', isSample: true, text: '冠军级操作！现场观众全部起立鼓掌！' },
  { pack: 'hype', voice: 'apple', isSample: true, text: '惊天逆转就在一瞬之间，谁才是今晚的终极王者！' },
  { pack: 'hype', voice: 'apple', isSample: true, text: '高能时刻开启！全员系好安全带，准备迎接暴击！' },
  { pack: 'classic', voice: 'apple', isSample: true, text: '简洁报分模式已开启，清爽播报每一笔得分。' },
  { pack: 'classic', voice: 'apple', isSample: true, text: '记分语音就绪，祝各位牌局愉快。' },
  // Quick taunt: hurry
  { pack: 'jianghu', voice: 'apple', text: '快点吧，我等到花儿都谢了！' },
  { pack: 'jianghu', voice: 'apple', text: '别憋大招了，赶紧出牌啦！' },
  { pack: 'jianghu', voice: 'apple', text: '再不出牌，天都要亮了大哥！' },
  { pack: 'jianghu', voice: 'apple', text: '手牌都要搓出火星子了，麻溜出！' },
  { pack: 'roast', voice: 'apple', text: '你是准备把这副牌传给下一代吗？快出！' },
  { pack: 'roast', voice: 'apple', text: '思考人生呢？牌都要发霉长蘑菇了！' },
  { pack: 'roast', voice: 'apple', text: '你这出牌速度，乌龟看了都得给你递名片！' },
  { pack: 'roast', voice: 'apple', text: '等你出完这张牌，我外卖都凉透了！' },
  { pack: 'drama', voice: 'apple', text: '家人们谁懂啊，等他出张牌我都快退休了！' },
  { pack: 'drama', voice: 'apple', text: '不是哥们，你是在手搓核弹吗？快点出！' },
  { pack: 'drama', voice: 'apple', text: '汗流浃背了吧老弟，想半天还是出不来！' },
  { pack: 'drama', voice: 'apple', text: '我的耐心像电量一样只剩百分之一了！' },
  { pack: 'hype', voice: 'apple', text: '倒计时警告！请选手果断出牌！' },
  { pack: 'hype', voice: 'apple', text: '读秒开始！关键抉择刻不容缓！' },
  { pack: 'hype', voice: 'apple', text: '时间紧迫！冠军从来不拖泥带水！' },
  { pack: 'classic', voice: 'apple', text: '请快点出牌！' },
  { pack: 'classic', voice: 'apple', text: '轮到你出牌了，请抓紧！' },
  // Quick taunt: bomb
  { pack: 'jianghu', voice: 'apple', text: '都别跑！我手里藏着王炸呢！' },
  { pack: 'jianghu', voice: 'apple', text: '小心头顶，炸弹随时空投！' },
  { pack: 'jianghu', voice: 'apple', text: '全员卧倒！前方高能炸弹来袭！' },
  { pack: 'roast', voice: 'apple', text: '劝你们见好就收，不然一会炸得你们怀疑人生！' },
  { pack: 'roast', voice: 'apple', text: '准备好买单了吗？炸弹已经架在炮台上了！' },
  { pack: 'roast', voice: 'apple', text: '谁先动谁先挨炸，不信你试试！' },
  { pack: 'drama', voice: 'apple', text: '不好意思，手里捏着核武器，全员立正挨打！' },
  { pack: 'drama', voice: 'apple', text: '给我起飞！这发王炸下去直接清屏！' },
  { pack: 'drama', voice: 'apple', text: '前方核能警告，心脏不好的先捂耳朵！' },
  { pack: 'hype', voice: 'apple', text: '高能预警！选手亮出炸弹信号，全场屏息！' },
  { pack: 'hype', voice: 'apple', text: '王炸蓄力完毕！准备迎接史诗级爆破！' },
  { pack: 'classic', voice: 'apple', text: '注意，我有炸弹！' },
  { pack: 'classic', voice: 'apple', text: '小心炸弹预警！' },
  // Quick taunt: acting
  { pack: 'jianghu', voice: 'apple', text: '别装深沉了，你手里绝对揣着好牌！' },
  { pack: 'jianghu', voice: 'apple', text: '奥斯卡欠你一座小金人，赶紧亮底牌吧！' },
  { pack: 'roast', voice: 'apple', text: '演技太浮夸了哥们，嘴角都快压不住啦！' },
  { pack: 'roast', voice: 'apple', text: '别演了别演了，全桌就等你甩大牌呢！' },
  { pack: 'drama', voice: 'apple', text: '家人们快看这个戏精，眉头一皱肯定有炸弹！' },
  { pack: 'drama', voice: 'apple', text: '不是哥们，你这演技纯纯影帝级别好吧！' },
  { pack: 'hype', voice: 'apple', text: '心理博弈拉满！对手疑似手握王牌！' },
  { pack: 'hype', voice: 'apple', text: '暗流涌动！精彩好戏即将揭晓！' },
  { pack: 'classic', voice: 'apple', text: '别演了，牌肯定很好！' },
  // Quick taunt: luck
  { pack: 'jianghu', voice: 'apple', text: '三十年河东三十年河西，这把必须翻盘！' },
  { pack: 'jianghu', voice: 'apple', text: '风水轮流转，准备看我一把反杀！' },
  { pack: 'roast', voice: 'apple', text: '刚才笑我的人别急，现在轮到我收租了！' },
  { pack: 'roast', voice: 'apple', text: '热身结束了，这把直接翻盘打你们脸！' },
  { pack: 'drama', voice: 'apple', text: '反转来了家人们！这把直接给我翻盘起飞！' },
  { pack: 'drama', voice: 'apple', text: '锦鲤附体！钮祜禄牌王正式归位！' },
  { pack: 'hype', voice: 'apple', text: '绝地反击号角吹响！逆转好戏正式上演！' },
  { pack: 'hype', voice: 'apple', text: '王者觉醒！势必改写记分榜格局！' },
  { pack: 'classic', voice: 'apple', text: '这把必须翻盘，强势反击！' },
  // Quick taunt: respect
  { pack: 'jianghu', voice: 'apple', text: '老板大气！今天全场消费由您买单啦！' },
  { pack: 'jianghu', voice: 'apple', text: '豪爽痛快！各位快谢谢老板发福利！' },
  { pack: 'roast', voice: 'apple', text: '谢谢榜一大哥做慈善，老板大气！' },
  { pack: 'roast', voice: 'apple', text: '老板这格局，今晚奶茶必须加满小料！' },
  { pack: 'drama', voice: 'apple', text: '哇塞老板大气！尊贵的榜一大哥请受我一拜！' },
  { pack: 'drama', voice: 'apple', text: '家人们快把老板大气打在公屏上！' },
  { pack: 'hype', voice: 'apple', text: '豪气冲天！全场起立向老板致敬！' },
  { pack: 'hype', voice: 'apple', text: '格局拉满！精彩表现赢得满堂彩！' },
  { pack: 'classic', voice: 'apple', text: '老板大气，感谢支持！' },
  // Quick taunt: tea
  { pack: 'jianghu', voice: 'apple', text: '先喝口奶茶压压惊，下把继续干！' },
  { pack: 'jianghu', voice: 'apple', text: '稳住心态喝口水，好牌都在后头呢！' },
  { pack: 'roast', voice: 'apple', text: '别上头别上头，赶紧喝口奶茶冷静一下！' },
  { pack: 'roast', voice: 'apple', text: '输两把而已，喝口冰奶茶降降火吧！' },
  { pack: 'drama', voice: 'apple', text: '情绪稳定卡皮巴拉上线，先炫口奶茶压压惊！' },
  { pack: 'drama', voice: 'apple', text: '家人们先别慌，喝口奶茶马上转运！' },
  { pack: 'hype', voice: 'apple', text: '深呼吸调整节奏，喝口奶茶重整旗鼓！' },
  { pack: 'hype', voice: 'apple', text: '稳住阵脚，下一回合必将王者归来！' },
  { pack: 'classic', voice: 'apple', text: '喝口奶茶压压惊，下把加油！' },
  // Quick taunt: mock / mercy / bluff / sweat / luck / tea / cheers / double (restored prototype pools)
  { pack: 'jianghu', voice: 'apple', text: '哈哈哈，这手牌我闭着眼睛都能赢！' },
  { pack: 'jianghu', voice: 'apple', text: '手感烫得发紫，谁来都不好使！' },
  { pack: 'roast', voice: 'apple', text: '就这？你们三个一起上我也丝毫不慌！' },
  { pack: 'drama', voice: 'apple', text: '遥遥领先！这把纯纯降维打击好吧！' },
  { pack: 'hype', voice: 'apple', text: '恐怖如斯！完全统治了整张牌桌！' },
  { pack: 'classic', voice: 'apple', text: '这把稳赢了！' },
  { pack: 'jianghu', voice: 'apple', text: '各位大佬手下留情，给条活路吧！' },
  { pack: 'roast', voice: 'apple', text: '别炸了别炸了，再炸我只能去洗碗抵债了！' },
  { pack: 'drama', voice: 'apple', text: '救命啊家人们，我纯纯大冤种，别再炸我了！' },
  { pack: 'hype', voice: 'apple', text: '陷入绝境，选手发出了求饶信号！' },
  { pack: 'classic', voice: 'apple', text: '各位手下留情！' },
  { pack: 'jianghu', voice: 'apple', text: '嘴角都压不住了还装牌烂，影帝就是你！' },
  { pack: 'roast', voice: 'apple', text: '奥斯卡欠你一座小金人，装得挺像那么回事啊！' },
  { pack: 'drama', voice: 'apple', text: '不是哥们，你嘴角都翘到太阳穴了还说牌烂？' },
  { pack: 'hype', voice: 'apple', text: '心理博弈升级！牌桌惊现顶级演技！' },
  { pack: 'jianghu', voice: 'apple', text: '哎哟喂，压力一下子拉满了，手心直冒汗！' },
  { pack: 'roast', voice: 'apple', text: '汗流浃背了吧老弟，看你怎么收场！' },
  { pack: 'drama', voice: 'apple', text: '汗流浃背了家人们，这把玩得我心跳一百八！' },
  { pack: 'hype', voice: 'apple', text: '局势骤然紧张！胜负只在毫厘之间！' },
  { pack: 'jianghu', voice: 'apple', text: '财神爷保佑，这把摸啥来啥，把把天胡！' },
  { pack: 'roast', voice: 'apple', text: '赶紧拜拜财神吧，再不转运今晚裤衩都要输光！' },
  { pack: 'drama', voice: 'apple', text: '转发这只暴富锦鲤，下把直接抓满手王炸！' },
  { pack: 'hype', voice: 'apple', text: '幸运女神降临！超级欧气席卷牌桌！' },
  { pack: 'jianghu', voice: 'apple', text: '今天谁垫底，散场自觉请全桌喝奶茶啊！' },
  { pack: 'roast', voice: 'apple', text: '我看你分数挺高，今晚奶茶加双份珍珠没意见吧？' },
  { pack: 'drama', voice: 'apple', text: '家人们，今晚奶茶自由就指望榜一大哥了！' },
  { pack: 'jianghu', voice: 'apple', text: '好牌配好局，大家一起碰一个！' },
  { pack: 'roast', voice: 'apple', text: '输赢不重要，干杯！反正今晚你请奶茶！' },
  { pack: 'drama', voice: 'apple', text: '气氛组就位！全员举杯，快乐拉满！' },
  { pack: 'hype', voice: 'apple', text: '精彩绝伦的一局，全桌举杯致敬！' },
  { pack: 'jianghu', voice: 'apple', text: '不服再来！下一把必须直接翻倍！' },
  { pack: 'roast', voice: 'apple', text: '小打小闹没意思，下把翻倍敢不敢接？' },
  { pack: 'drama', voice: 'apple', text: '格局打开！下把直接超级加倍，玩的就是心跳！' },
  { pack: 'hype', voice: 'apple', text: '战火升级！下一局正式进入双倍高能模式！' },
  // 18 independent WILD_RANDOM_LINES (prewarmed for jianghu/apple & auto)
  { pack: 'jianghu', voice: 'apple', text: '听说长得帅的人这把都能抓到王炸，我先摸为敬！' },
  { pack: 'jianghu', voice: 'apple', text: '友情提醒：打牌不积极，思想有问题，快点出牌！' },
  { pack: 'jianghu', voice: 'apple', text: '小丑竟是我自己？不可能，下把绝对翻盘！' },
  { pack: 'jianghu', voice: 'apple', text: '财神到！财神到！今天的分全往我兜里跑！' },
  { pack: 'jianghu', voice: 'apple', text: '咳咳，清清嗓子，等会儿炸得你们怀疑人生！' },
  { pack: 'jianghu', voice: 'apple', text: '算牌大师上线，你们手里剩什么牌我早就记下来了！' },
  { pack: 'jianghu', voice: 'apple', text: '情绪稳定，不骄不躁，输了就笑，赢了就叫！' },
  { pack: 'jianghu', voice: 'apple', text: '刚才都是让着你们的，现在我要拿出真正实力了！' },
  { pack: 'jianghu', voice: 'apple', text: '打牌可以输，气势不能输，今晚谁请喝奶茶？' },
  { pack: 'jianghu', voice: 'apple', text: '我怀疑有人在偷偷记牌，但我没有证据！' },
  { pack: 'jianghu', voice: 'apple', text: '全体起立！迎接本桌最靓的牌神登场！' },
  { pack: 'jianghu', voice: 'apple', text: '别看我分低，我这是在蓄力憋一波惊天大反转！' },
  { pack: 'jianghu', voice: 'apple', text: '接好运接好运！把把顺子连对加炸弹！' },
  { pack: 'jianghu', voice: 'apple', text: '出牌速度堪比树懒，再不出牌我都快睡着啦！' },
  { pack: 'jianghu', voice: 'apple', text: '今天的冠军奖杯，我已经提前擦干净等它回家了！' },
  { pack: 'jianghu', voice: 'apple', text: '你们演得太像了，差点就信了你们真的没好牌！' },
  { pack: 'jianghu', voice: 'apple', text: '咸鱼躺平模式启动，今天主打一个陪伴与重在参与！' },
  { pack: 'jianghu', voice: 'apple', text: '这局精彩得简直可以载入咱们朋友圈史册！' }
];
const ttsAudioCache = new Map();
const ttsInFlight = new Map();

function applyFfmpegFilter(inFile, outFile, packCfg) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(FFMPEG_BIN)) return reject(new Error('ffmpeg_missing'));
    const filterArgs = packCfg.filterComplex
      ? ['-filter_complex', packCfg.filterComplex]
      : ['-af', packCfg.ffmpegFilter];
    execFile(
      FFMPEG_BIN,
      ['-y', '-i', inFile, ...filterArgs, '-c:a', 'libmp3lame', '-ar', '24000', '-b:a', '96k', outFile],
      { timeout: 8000, maxBuffer: 256 * 1024 },
      (err) => {
        if (err) return reject(err);
        resolve();
      }
    );
  });
}

async function synthesizeBaiduWithFilter(text, spd, ffmpegFilter) {
  const rawBuf = await synthesizeBaiduTts(text, spd);
  if (!ffmpegFilter) return rawBuf;
  const id = crypto.randomBytes(6).toString('hex');
  const tmpFile = path.join(os.tmpdir(), `poker_bd_${id}.mp3`);
  const fxFile = path.join(os.tmpdir(), `poker_bd_${id}_fx.mp3`);
  const cleanup = () => {
    fs.promises.unlink(tmpFile).catch(() => {});
    fs.promises.unlink(fxFile).catch(() => {});
  };
  try {
    await fs.promises.writeFile(tmpFile, rawBuf);
    await applyFfmpegFilter(tmpFile, fxFile, { ffmpegFilter });
    const out = await fs.promises.readFile(fxFile);
    cleanup();
    return out && out.length >= 200 ? out : rawBuf;
  } catch (err) {
    console.warn('Baidu ffmpeg filter fallback:', err.message);
    cleanup();
    return rawBuf;
  }
}

// Persistent async Python edge-tts worker (eliminates ~0.8s Python cold-start on every Edge TTS synthesis)
const EDGE_TTS_PY = path.join(path.dirname(EDGE_TTS_BIN), 'python');
const EDGE_WORKER_CODE = `
import sys, json, asyncio, edge_tts

async def handle(job):
    jid = job.get("id")
    try:
        kwargs = {"rate": job.get("rate") or "+0%"}
        if job.get("pitch"):
            kwargs["pitch"] = job["pitch"]
        comm = edge_tts.Communicate(job["text"], job["voice"], **kwargs)
        await comm.save(job["out"])
        sys.stdout.write(json.dumps({"id": jid, "ok": True}) + "\\n")
        sys.stdout.flush()
    except Exception as e:
        sys.stdout.write(json.dumps({"id": jid, "ok": False, "err": str(e)[:180]}) + "\\n")
        sys.stdout.flush()

async def main():
    loop = asyncio.get_running_loop()
    reader = asyncio.StreamReader()
    protocol = asyncio.StreamReaderProtocol(reader)
    await loop.connect_read_pipe(lambda: protocol, sys.stdin)
    while True:
        line = await reader.readline()
        if not line:
            break
        try:
            job = json.loads(line.decode("utf-8").strip())
        except Exception:
            continue
        asyncio.create_task(handle(job))

asyncio.run(main())
`.trim();

let edgeWorkerProc = null;
let edgeWorkerBuf = '';
let edgeWorkerSeq = 0;
const edgeWorkerPending = new Map();

function killEdgeWorker() {
  if (edgeWorkerProc) {
    try {
      edgeWorkerProc.kill('SIGTERM');
    } catch (_) {}
    edgeWorkerProc = null;
  }
}

function ensureEdgeWorker() {
  if (edgeWorkerProc && !edgeWorkerProc.killed && edgeWorkerProc.exitCode === null) {
    return edgeWorkerProc;
  }
  if (!fs.existsSync(EDGE_TTS_PY)) return null;
  const proc = spawn(EDGE_TTS_PY, ['-u', '-c', EDGE_WORKER_CODE], {
    stdio: ['pipe', 'pipe', 'pipe']
  });
  edgeWorkerProc = proc;
  edgeWorkerBuf = '';
  proc.stdout.on('data', (chunk) => {
    edgeWorkerBuf += chunk.toString('utf8');
    let nl;
    while ((nl = edgeWorkerBuf.indexOf('\n')) >= 0) {
      const line = edgeWorkerBuf.slice(0, nl).trim();
      edgeWorkerBuf = edgeWorkerBuf.slice(nl + 1);
      if (!line) continue;
      try {
        const msg = JSON.parse(line);
        const pending = edgeWorkerPending.get(msg.id);
        if (pending) {
          edgeWorkerPending.delete(msg.id);
          clearTimeout(pending.timer);
          if (msg.ok) pending.resolve();
          else pending.reject(new Error(msg.err || 'edge_worker_err'));
        }
      } catch (_) {}
    }
  });
  proc.on('exit', () => {
    if (edgeWorkerProc === proc) edgeWorkerProc = null;
    for (const [id, p] of edgeWorkerPending.entries()) {
      clearTimeout(p.timer);
      p.reject(new Error('edge_worker_exited'));
      edgeWorkerPending.delete(id);
    }
  });
  proc.on('error', () => {
    if (edgeWorkerProc === proc) edgeWorkerProc = null;
  });
  return proc;
}

function runEdgeSynthesisToFile(text, packCfg, tmpFile) {
  const proc = ensureEdgeWorker();
  if (proc && proc.stdin && !proc.stdin.destroyed) {
    return new Promise((resolve, reject) => {
      const id = ++edgeWorkerSeq;
      const timer = setTimeout(() => {
        edgeWorkerPending.delete(id);
        reject(new Error('edge_worker_timeout'));
      }, 6500);
      edgeWorkerPending.set(id, { resolve, reject, timer });
      try {
        proc.stdin.write(
          JSON.stringify({
            id,
            text,
            voice: packCfg.voice,
            rate: packCfg.rate || '+8%',
            pitch: packCfg.pitch || '',
            out: tmpFile
          }) + '\n'
        );
      } catch (err) {
        clearTimeout(timer);
        edgeWorkerPending.delete(id);
        reject(err);
      }
    });
  }
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(EDGE_TTS_BIN)) return reject(new Error('edge_tts_missing'));
    const args = ['--voice', packCfg.voice, `--rate=${packCfg.rate}`];
    if (packCfg.pitch) args.push(`--pitch=${packCfg.pitch}`);
    args.push('--text', text, '--write-media', tmpFile);
    execFile(EDGE_TTS_BIN, args, { timeout: 7500, maxBuffer: 256 * 1024 }, (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

async function synthesizeEdgeTts(text, packCfg) {
  const id = crypto.randomBytes(6).toString('hex');
  const tmpFile = path.join(os.tmpdir(), `poker_tts_${id}.mp3`);
  const fxFile = path.join(os.tmpdir(), `poker_tts_${id}_fx.mp3`);
  const cleanup = () => {
    fs.promises.unlink(tmpFile).catch(() => {});
    fs.promises.unlink(fxFile).catch(() => {});
  };
  try {
    await runEdgeSynthesisToFile(text, packCfg, tmpFile);
    let finalFile = tmpFile;
    if (packCfg.filterComplex || packCfg.ffmpegFilter) {
      try {
        await applyFfmpegFilter(tmpFile, fxFile, packCfg);
        finalFile = fxFile;
      } catch (fxErr) {
        console.warn('TTS ffmpeg filter fallback:', fxErr.message);
      }
    }
    const buf = await fs.promises.readFile(finalFile);
    cleanup();
    if (!buf || buf.length < 200) throw new Error('edge_tts_empty');
    return buf;
  } catch (err) {
    cleanup();
    throw err;
  }
}

async function synthesizeBaiduTts(text, spd) {
  const url = `https://fanyi.baidu.com/gettts?lan=zh&text=${encodeURIComponent(text)}&spd=${spd}&source=web`;
  const upstream = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'
    },
    signal: AbortSignal.timeout(6500)
  });
  if (!upstream.ok) throw new Error('baidu_tts_http_' + upstream.status);
  const buf = Buffer.from(await upstream.arrayBuffer());
  if (buf.length < 200) throw new Error('baidu_tts_empty');
  return buf;
}

// Measure exact active-speech RMS directly from 16-bit PCM WAV (<1ms) to lock every clip to -15.5 dB with ZERO noise pumping or loudnorm short-clip bugs
function computeWavSpeechGainDb(wavBuf, targetDb = -15.5) {
  try {
    if (!wavBuf || wavBuf.length < 64 || wavBuf.toString('ascii', 0, 4) !== 'RIFF') return 0;
    const dataIdx = wavBuf.indexOf(Buffer.from('data'), 12);
    if (dataIdx < 0 || dataIdx + 8 >= wavBuf.length) return 0;
    const start = dataIdx + 8;
    const sampleCount = Math.floor((wavBuf.length - start) / 2);
    if (sampleCount < 480) return 0;
    const win = 480; // ~20ms at 24kHz
    let sumActiveSq = 0;
    let activeSamples = 0;
    for (let i = 0; i + win <= sampleCount; i += win) {
      let frameSq = 0;
      const base = start + i * 2;
      for (let j = 0; j < win; j++) {
        const s = wavBuf.readInt16LE(base + j * 2) / 32768;
        frameSq += s * s;
      }
      const frameRms = Math.sqrt(frameSq / win);
      if (frameRms > 0.012) {
        sumActiveSq += frameSq;
        activeSamples += win;
      }
    }
    if (activeSamples < 480) return 0;
    const activeRms = Math.sqrt(sumActiveSq / activeSamples);
    const activeDb = 20 * Math.log10(activeRms + 1e-9);
    const gain = targetDb - activeDb;
    return Math.max(-8, Math.min(18, Math.round(gain * 10) / 10));
  } catch (_) {
    return 0;
  }
}

function buildTtsLevelingFilter(gainDb = 0) {
  const g = Number.isFinite(gainDb) ? gainDb.toFixed(1) : '0.0';
  return `silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,highpass=f=85,volume=${g}dB,acompressor=threshold=-16dB:ratio=3:attack=5:release=80:knee=6:makeup=1,alimiter=limit=0.92:attack=5:release=50,apad=pad_dur=0.45`;
}

function prepareCosyVoiceText(text) {
  let s = String(text || '').trim();
  if (!s) return '';
  // Replace mid-sentence exclamation marks with commas to prevent CosyVoice2 volume spikes & pause hallucinations
  s = s.replace(/[！!]+(?=.)/g, '，');
  // End with a Chinese period so CosyVoice2's EOS finishes the final syllable completely without swallowing it
  s = s.replace(/[！!。\.…]+$/, '。');
  if (!/[。？?]$/.test(s)) s += '。';
  return s;
}

async function normalizeTtsBuffer(rawBuf, inputExt = 'mp3') {
  if (!fs.existsSync(FFMPEG_BIN)) return rawBuf;
  const id = crypto.randomBytes(6).toString('hex');
  const tmpIn = path.join(os.tmpdir(), `poker_norm_${id}_in.${inputExt}`);
  const tmpOut = path.join(os.tmpdir(), `poker_norm_${id}_out.mp3`);
  const cleanup = () => {
    fs.promises.unlink(tmpIn).catch(() => {});
    fs.promises.unlink(tmpOut).catch(() => {});
  };
  try {
    const gainDb = inputExt === 'wav' ? computeWavSpeechGainDb(rawBuf, -15.5) : 0;
    await fs.promises.writeFile(tmpIn, rawBuf);
    await applyFfmpegFilter(tmpIn, tmpOut, { ffmpegFilter: buildTtsLevelingFilter(gainDb) });
    const leveled = await fs.promises.readFile(tmpOut);
    cleanup();
    return leveled && leveled.length >= 200 ? leveled : rawBuf;
  } catch (err) {
    console.warn('TTS loudness leveling fallback:', err.message);
    cleanup();
    return rawBuf;
  }
}

async function synthesizeSiliconFlowTts(text) {
  if (!SILICONFLOW_API_KEY || !SILICONFLOW_VOICE_URI) {
    throw new Error('siliconflow_unconfigured');
  }
  const safeText = prepareCosyVoiceText(text);
  const useWav = fs.existsSync(FFMPEG_BIN);
  const upstream = await fetch('https://api.siliconflow.cn/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SILICONFLOW_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'FunAudioLLM/CosyVoice2-0.5B',
      voice: SILICONFLOW_VOICE_URI,
      input: safeText,
      response_format: useWav ? 'wav' : 'mp3',
      // Keep CosyVoice2 at native speed=1.0; speed>1.0 causes EOS early-stop (swallowing final char) & prosody swings
      speed: 1.0
    }),
    signal: AbortSignal.timeout(12000)
  });
  if (!upstream.ok) {
    const errTxt = await upstream.text().catch(() => '');
    throw new Error(`siliconflow_http_${upstream.status}:${errTxt.slice(0, 120)}`);
  }
  const buf = Buffer.from(await upstream.arrayBuffer());
  if (buf.length < 200) throw new Error('siliconflow_empty');
  return await normalizeTtsBuffer(buf, useWav ? 'wav' : 'mp3');
}

async function generateTtsAudio(raw, packId, spd, voiceOverride = '') {
  const packKey = TTS_PACK_VOICES[packId] ? packId : 'jianghu';
  let cfg;
  let keyPrefix;
  if (TTS_APPLE_PRESETS[voiceOverride]) {
    cfg = TTS_APPLE_PRESETS[voiceOverride];
    keyPrefix = cfg.packDynamicTingting ? `${voiceOverride}_${packKey}` : voiceOverride;
  } else if (voiceOverride === 'apple') {
    cfg = TTS_APPLE_PRESETS[activeApplePreset] || TTS_APPLE_PRESETS.tingting_classic;
    keyPrefix = cfg.packDynamicTingting ? `apple_${activeApplePreset}_${packKey}` : `apple_${activeApplePreset}`;
  } else if (TTS_TIMBRE_VOICES[voiceOverride]) {
    cfg = TTS_TIMBRE_VOICES[voiceOverride];
    keyPrefix = voiceOverride;
  } else {
    cfg = TTS_PACK_VOICES[packKey];
    keyPrefix = packKey;
  }
  const sfVer = cfg.engineType === 'siliconflow' && SILICONFLOW_VOICE_URI ? `_${SILICONFLOW_VOICE_URI.slice(-8)}` : '';
  const cacheKey = `${keyPrefix}${sfVer}:${raw}`;
  const cached = ttsAudioCache.get(cacheKey);
  if (cached) return cached;

  // Persistent disk cache for both cloned CosyVoice2 and Edge TTS so repeated lines play in ~2ms & survive restarts!
  const diskHash = crypto.createHash('sha1').update(cacheKey).digest('hex');
  const diskPath = path.join(ttsDiskCacheDir, `${diskHash}.mp3`);
  if (cfg.engineType === 'siliconflow' || !cfg.engineType) {
    try {
      const diskBuf = await fs.promises.readFile(diskPath);
      if (diskBuf && diskBuf.length >= 200) {
        const tag = cfg.engineType === 'siliconflow' ? 'cosyvoice2-disk-cache' : 'edge-disk-cache';
        const entry = { buf: diskBuf, engine: `${tag}:${keyPrefix}` };
        if (ttsAudioCache.size >= 1200) {
          const oldestKey = ttsAudioCache.keys().next().value;
          if (oldestKey) ttsAudioCache.delete(oldestKey);
        }
        ttsAudioCache.set(cacheKey, entry);
        return entry;
      }
    } catch (_) {}
  }

  if (ttsInFlight.has(cacheKey)) {
    return ttsInFlight.get(cacheKey);
  }

  const work = (async () => {
    let buf = null;
    let engine =
      cfg.engineType === 'siliconflow'
        ? `cosyvoice2-clone:${keyPrefix}`
        : cfg.engineType === 'baidu'
          ? `baidu-tingting:${keyPrefix}`
          : `edge:${keyPrefix}:${cfg.voice}`;
    let cacheToDisk = false;
    try {
      if (cfg.engineType === 'siliconflow') {
        buf = await synthesizeSiliconFlowTts(raw);
        cacheToDisk = true;
      } else if (cfg.engineType === 'baidu') {
        const curve = TINGTING_PACK_PITCH[packKey] || TINGTING_PACK_PITCH.drama;
        const filter = `asetrate=16000*${curve.p},aresample=24000,atempo=${curve.t},equalizer=f=2800:t=q:w=1.6:g=4,highpass=f=180,volume=1.18,apad=pad_dur=0.35`;
        buf = await synthesizeBaiduWithFilter(raw, cfg.spd || 5, filter);
      } else {
        buf = await synthesizeEdgeTts(raw, cfg);
        cacheToDisk = true;
      }
    } catch (primaryErr) {
      console.warn(`TTS primary fallback (${keyPrefix}):`, primaryErr.message);
      engine = 'baidu-fallback';
      buf = await synthesizeBaiduTts(raw, spd);
    }
    if (cacheToDisk && buf && buf.length >= 200) {
      fs.promises
        .mkdir(ttsDiskCacheDir, { recursive: true })
        .then(() => fs.promises.writeFile(diskPath, buf))
        .catch(() => {});
    }
    const entry = { buf, engine };
    if (ttsAudioCache.size >= 1200) {
      const oldestKey = ttsAudioCache.keys().next().value;
      if (oldestKey) ttsAudioCache.delete(oldestKey);
    }
    ttsAudioCache.set(cacheKey, entry);
    return entry;
  })();

  ttsInFlight.set(cacheKey, work);
  try {
    return await work;
  } finally {
    ttsInFlight.delete(cacheKey);
  }
}

app.get('/api/tts', async (req, res) => {
  const raw = String(req.query.text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  if (!raw) return res.status(400).json({ error: 'empty_text' });

  const packId = String(req.query.pack || 'jianghu').trim().toLowerCase();
  const voiceOverride = String(req.query.voice || '').trim().toLowerCase();
  const spd = Math.max(3, Math.min(7, Math.round(Number(req.query.spd) || 5)));

  try {
    const { buf, engine } = await generateTtsAudio(raw, packId, spd, voiceOverride);
    console.log(`[TTS] pack=${packId} voice=${voiceOverride || 'auto'} engine=${engine} len=${buf.length}`);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('X-TTS-Engine', engine);
    res.setHeader('Cache-Control', 'no-store');
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
      if (m) {
        const total = buf.length;
        const start = m[1] === '' ? Math.max(0, total - Number(m[2])) : Number(m[1]);
        const end = m[2] === '' ? total - 1 : Math.min(total - 1, Number(m[2]));
        if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start <= end && start < total) {
          const chunk = buf.subarray(start, end + 1);
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
          res.setHeader('Content-Length', String(chunk.length));
          res.end(chunk);
          return;
        }
      }
    }
    res.setHeader('Content-Length', String(buf.length));
    res.end(buf);
  } catch (err) {
    console.warn('TTS error:', err.message);
    res.status(502).json({ error: 'tts_timeout' });
  }
});

app.get('/api/tts/apple-preset', (_req, res) => {
  res.json({
    active: activeApplePreset,
    presets: Object.values(TTS_APPLE_PRESETS).map((p) => ({ id: p.id, name: p.name, desc: p.desc }))
  });
});

app.post('/api/tts/apple-preset', (req, res) => {
  const id = String(req.body?.preset || '').trim();
  if (!setActiveApplePreset(id)) {
    return res.status(400).json({ error: 'invalid_preset' });
  }
  console.log(`[TTS] activeApplePreset switched -> ${id}`);
  res.json({ ok: true, active: activeApplePreset });
});

app.post(
  '/api/tts/upload-sample',
  express.raw({ type: '*/*', limit: '25mb' }),
  async (req, res) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length < 100) {
        return res.status(400).json({ error: 'empty_file' });
      }
      const ext = String(req.headers['x-file-ext'] || 'mp4').replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'mp4';
      const rawPath = path.join(dataDir, `user_voice_sample.${ext}`);
      const mp3Path = path.join(dataDir, 'user_voice_sample.mp3');
      fs.mkdirSync(dataDir, { recursive: true });
      await fs.promises.writeFile(rawPath, buf);
      if (fs.existsSync(FFMPEG_BIN)) {
        await new Promise((resolve, reject) => {
          execFile(
            FFMPEG_BIN,
            ['-y', '-i', rawPath, '-vn', '-c:a', 'libmp3lame', '-ar', '24000', '-ac', '1', '-b:a', '96k', mp3Path],
            { timeout: 15000, maxBuffer: 512 * 1024 },
            (err) => (err ? reject(err) : resolve())
          );
        });
      }
      console.log(`[TTS] User sample uploaded: ${rawPath} (${buf.length} bytes)`);
      res.json({ ok: true, bytes: buf.length, hasMp3: fs.existsSync(mp3Path) });
    } catch (err) {
      console.warn('Upload sample error:', err.message);
      res.status(500).json({ error: 'upload_failed', detail: err.message });
    }
  }
);

app.get('/tts-lab', (_req, res) => {
  const presetsJson = JSON.stringify(
    Object.values(TTS_APPLE_PRESETS).map((p) => ({ id: p.id, name: p.name, desc: p.desc }))
  );
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1" />
  <title>🎙️ 熊猫牌桌记分 · 音色试听调音台</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:#f4f6fb;color:#171c2b;padding:18px 16px 40px}
    .card{background:#fff;border-radius:18px;padding:16px;margin-bottom:14px;box-shadow:0 8px 24px -12px rgba(15,23,42,.14);border:1px solid #e6eaf5}
    h1{font-size:19px;margin:0 0 6px}
    .sub{font-size:13px;color:#64748b;margin:0 0 12px;line-height:1.5}
    .native-box{background:#eef2ff;border:1px solid #c7d2fe;border-radius:14px;padding:12px}
    .upload-box{background:#ecfdf5;border:1px dashed #34d399;border-radius:14px;padding:14px;margin-top:12px;text-align:center}
    .voice-meta{font-size:12px;color:#3730a3;margin-top:8px;word-break:break-all;font-family:monospace}
    .row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0;border-top:1px solid #eef1f7}
    .row:first-child{border-top:0;padding-top:4px}
    .p-name{font-size:15px;font-weight:800}
    .p-desc{font-size:12px;color:#64748b;margin-top:3px}
    .btns{display:flex;gap:8px;flex-shrink:0}
    button,.file-btn{border:0;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;display:inline-block}
    .btn-play{background:#eef2ff;color:#3235b8}
    .btn-use{background:#3235b8;color:#fff}
    .btn-use.active{background:#059669}
    .btn-native{background:#111827;color:#fff;width:100%;padding:11px;font-size:14px}
    .file-btn{background:#059669;color:#fff;padding:10px 18px;font-size:14px}
    .toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;display:none}
  </style>
</head>
<body>
  <div class="card">
    <h1>🎙️ 苹果「婷婷」高仿对比调音台</h1>
    <p class="sub">可直接把苹果手机录屏（MP4 / MOV / 语音）传到这里让我听，也可以对比下方 6 套云端音色。</p>
    <div class="upload-box">
      <label class="file-btn">📤 上传录屏/录音文件给 AI 听
        <input id="fileIn" type="file" accept="video/*,audio/*,.mp4,.mov,.m4a,.mp3,.wav" style="display:none" onchange="uploadSample(this)" />
      </label>
      <div id="upStatus" class="voice-meta" style="color:#065f46">支持直接选相册 MP4 录屏或录音（最大 25MB）</div>
    </div>
    <div class="native-box" style="margin-top:12px">
      <button class="btn-native" onclick="playNative()">📱 播放当前手机浏览器原声（婷婷）</button>
      <div id="nativeInfo" class="voice-meta">点击上方按钮可现场对比你手机的苹果「婷婷」原声…</div>
    </div>
  </div>
  <div class="card" id="list"></div>
  <div class="toast" id="toast"></div>
  <script>
    const SAMPLE = '家人们谁懂啊！今天这手气简直遥遥领先，汗流浃背了吧老弟！';
    const presets = ${presetsJson};
    let activeId = ${JSON.stringify(activeApplePreset)};
    let audio = new Audio();
    function toast(msg){const t=document.getElementById('toast');t.textContent=msg;t.style.display='block';setTimeout(()=>t.style.display='none',2200);}
    async function uploadSample(input){
      const f = input.files && input.files[0];
      if(!f) return;
      const st = document.getElementById('upStatus');
      st.textContent = '正在上传并提取音频（' + (f.size/1024/1024).toFixed(2) + ' MB）…';
      try{
        const ext = (f.name.split('.').pop() || 'mp4').toLowerCase();
        const r = await fetch('/api/tts/upload-sample', { method:'POST', headers:{'X-File-Ext': ext, 'Content-Type':'application/octet-stream'}, body: f });
        const d = await r.json();
        if(r.ok && d.ok){ st.textContent = '✅ 上传成功！回到聊天里跟我说一声「传好了」我就能马上听！'; toast('✅ 上传成功'); }
        else { st.textContent = '❌ 上传失败：' + (d.error || r.status); }
      }catch(e){ st.textContent = '❌ 网络错误：' + e.message; }
    }
    function playNative(){
      if(!('speechSynthesis' in window)){document.getElementById('nativeInfo').textContent='当前环境不支持 speechSynthesis';return;}
      const voices = speechSynthesis.getVoices() || [];
      const zh = voices.filter(v => /zh|cmn|chinese/i.test(v.lang));
      const picked = zh.find(v => /zh[-_]cn/i.test(v.lang) && /tingting|xiaoxiao|yunxi|yunjian|meijia|natural|google/i.test(v.name)) || zh.find(v => /zh[-_]cn/i.test(v.lang)) || zh[0];
      document.getElementById('nativeInfo').textContent = picked ? ('检测到手机原声：' + picked.name + ' (' + picked.lang + ') | 共 ' + zh.length + ' 个中文语音') : '使用系统默认中文语音';
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(SAMPLE);
      u.lang = 'zh-CN';
      if(picked) u.voice = picked;
      u.rate = 1.11; u.pitch = 1.12;
      speechSynthesis.speak(u);
    }
    function playPreset(id){
      audio.pause();
      audio = new Audio('/api/tts?text=' + encodeURIComponent(SAMPLE) + '&pack=drama&voice=' + encodeURIComponent(id) + '&t=' + Date.now());
      audio.play().catch(()=>toast('播放失败请重试'));
    }
    async function usePreset(id){
      const r = await fetch('/api/tts/apple-preset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({preset:id})});
      if(r.ok){activeId=id;render();toast('✅ 已同步到小程序！切回小程序即可试听');}
    }
    function render(){
      document.getElementById('list').innerHTML = presets.map(p => \`
        <div class="row">
          <div>
            <div class="p-name">\${p.name}</div>
            <div class="p-desc">\${p.desc}</div>
          </div>
          <div class="btns">
            <button class="btn-play" onclick="playPreset('\${p.id}')">试听</button>
            <button class="btn-use \${activeId===p.id?'active':''}" onclick="usePreset('\${p.id}')">\${activeId===p.id?'使用中':'用这个'}</button>
          </div>
        </div>\`).join('');
    }
    render();
  </script>
</body>
</html>`);
});

// Create a new room
app.post('/api/rooms', (req, res) => {
  const playerId = resolveActorId(req, req.body?.playerId);
  if (!playerId) return res.status(400).json({ error: '缺少玩家标识' });

  const name = cleanStr(req.body?.playerName, 16, '房主');
  const avatar = cleanStr(req.body?.avatar, 80, 'meme_panda_rich');
  const maxSeats = Math.min(12, Math.max(2, Math.round(Number(req.body?.maxSeats) || 4)));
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
    requireTakeApproval: true,
    adFreeUntil: 0,
    adFreeSponsorId: null,
    adFreeSponsorName: null,
    epoch: 1,
    createdAt: now,
    updatedAt: now,
    seats: [{ id: playerId, isVirtual: false, name, avatar, joinedAt: now }],
    transfers: []
  };

  rooms.set(roomCode, room);
  recordRecentRoom(playerId, roomCode);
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

  const playerId = resolveActorId(req, req.body?.playerId);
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
      const cap = Math.min(12, Math.max(2, Number(room.maxSeats) || 4));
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
  } else {
    const savedProfile = profiles.get(playerId);
    const nextName = cleanStr(req.body?.playerName, 16) || cleanStr(savedProfile?.name, 16);
    const nextAvatar = cleanStr(req.body?.avatar, 80) || cleanStr(savedProfile?.avatar, 80);
    let changed = false;
    if (nextName && nextName !== existing.name) {
      existing.name = nextName;
      changed = true;
    }
    if (nextAvatar && nextAvatar !== existing.avatar) {
      existing.avatar = nextAvatar;
      changed = true;
    }
    if (changed) {
      upsertProfile(playerId, existing.name, existing.avatar);
      room.updatedAt = Date.now();
      scheduleSave();
    }
  }
  recordRecentRoom(playerId, room.roomCode);

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'room_state', room: snapshot });
  res.json({ room: snapshot });
});

app.post('/api/rooms/:code/seats', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId);
  if (actorId !== room.hostId) return res.status(403).json({ error: '仅房主可添加线下代记座位' });
  const cap = Math.min(12, Math.max(2, Number(room.maxSeats) || 4));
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

  const actorId = resolveActorId(req, req.body?.actorId);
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

  const actorId = resolveActorId(req, req.body?.actorId);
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
    syncProfileToActiveRooms(seat.id, seat.name, seat.avatar, room.roomCode);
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

  const actorId = resolveActorId(req, req.query.actorId || req.body?.actorId);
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

  const createdBy = resolveActorId(req, req.body?.createdBy);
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

  // Enforce take-score approval on single-player non-virtual take transfers when room setting is enabled
  if (
    room.requireTakeApproval !== false &&
    items.length === 1 &&
    items[0].toId === createdBy &&
    items[0].fromId !== createdBy &&
    items[0].fromId !== POT_ID
  ) {
    const fromSeat = room.seats.find((s) => s.id === items[0].fromId);
    if (fromSeat && !fromSeat.isVirtual) {
      return res.status(403).json({
        error: '当前房间已开启「拿分需对方同意」，请通过拿分申请等待对方确认',
        requireTakeApproval: true
      });
    }
  }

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

// Create a single-player take-score approval request (30s TTL, target must approve via popup)
app.post('/api/rooms/:code/take-requests', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId || req.body?.toId);
  const toSeat = room.seats.find((s) => s.id === actorId);
  if (!toSeat) return res.status(403).json({ error: '请先入座后再发起拿分' });

  const fromId = cleanStr(req.body?.fromId, 64);
  const fromSeat = room.seats.find((s) => s.id === fromId);
  if (!fromSeat || fromId === actorId) {
    return res.status(400).json({ error: '请选择有效的被拿分牌友' });
  }

  const amount = round2(req.body?.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
    return res.status(400).json({ error: '请输入大于 0 的有效分值' });
  }
  const tag = cleanStr(req.body?.tag, 16);

  // If approval is turned off or target is an offline virtual seat, commit directly
  if (room.requireTakeApproval === false || fromSeat.isVirtual) {
    const transfer = {
      id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      createdBy: actorId,
      epoch: room.epoch || 1,
      items: [{ fromId, toId: actorId, amount }],
      tag,
      createdAt: Date.now()
    };
    room.transfers.push(transfer);
    room.updatedAt = Date.now();
    scheduleSave();
    const snapshot = buildPublicRoomSnapshot(room);
    broadcastToRoom(room.roomCode, { type: 'transfer_added', transfer, room: snapshot });
    return res.status(201).json({ direct: true, transfer, room: snapshot });
  }

  const active = getActiveTakeRequests(room.roomCode);
  if (active.some((r) => r.fromId === fromId && r.toId === actorId)) {
    return res.status(409).json({
      error: `你向【${fromSeat.name}】发起的拿分申请还在等待确认，请稍候或先撤回`,
      room: buildPublicRoomSnapshot(room)
    });
  }
  if (active.filter((r) => r.toId === actorId).length >= 3) {
    return res.status(429).json({ error: '同时最多发起 3 条待确认拿分申请' });
  }

  const now = Date.now();
  const takeReq = {
    id: 'tr_' + now + '_' + Math.random().toString(36).slice(2, 6),
    roomCode: room.roomCode,
    fromId: fromSeat.id,
    fromName: fromSeat.name,
    fromAvatar: fromSeat.avatar,
    toId: toSeat.id,
    toName: toSeat.name,
    toAvatar: toSeat.avatar,
    amount,
    tag,
    createdAt: now,
    expiresAt: now + TAKE_REQUEST_TTL_MS
  };

  active.push(takeReq);
  roomTakeRequests.set(room.roomCode, active);

  const timer = setTimeout(() => {
    const expired = removeTakeRequest(room.roomCode, takeReq.id);
    if (!expired) return;
    const liveRoom = rooms.get(room.roomCode);
    if (!liveRoom) return;
    broadcastToRoom(room.roomCode, {
      type: 'take_request_expired',
      request: expired,
      room: buildPublicRoomSnapshot(liveRoom)
    });
  }, TAKE_REQUEST_TTL_MS + 120);
  timer.unref();
  takeRequestTimers.set(takeReq.id, timer);

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, { type: 'take_request_created', request: takeReq, room: snapshot });
  res.status(201).json({ request: takeReq, room: snapshot });
});

// Respond to a pending take-score request: approve / reject (by fromId) or cancel (by toId)
app.post('/api/rooms/:code/take-requests/:reqId/respond', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId);
  const action = cleanStr(req.body?.action, 16);
  if (!['approve', 'reject', 'cancel'].includes(action)) {
    return res.status(400).json({ error: '无效操作' });
  }

  const reqId = cleanStr(req.params.reqId, 64);
  const active = getActiveTakeRequests(room.roomCode);
  const existing = active.find((r) => r.id === reqId);
  if (!existing) {
    return res.status(404).json({ error: '该拿分申请已超时或已处理', room: buildPublicRoomSnapshot(room) });
  }

  if (action === 'cancel') {
    if (actorId !== existing.toId) {
      return res.status(403).json({ error: '仅发起人可撤回该拿分申请' });
    }
    removeTakeRequest(room.roomCode, reqId);
    const snapshot = buildPublicRoomSnapshot(room);
    broadcastToRoom(room.roomCode, {
      type: 'take_request_resolved',
      status: 'cancelled',
      request: existing,
      room: snapshot
    });
    return res.json({ status: 'cancelled', request: existing, room: snapshot });
  }

  if (actorId !== existing.fromId) {
    return res.status(403).json({ error: '仅被拿分本人可同意或拒绝该申请' });
  }

  removeTakeRequest(room.roomCode, reqId);

  if (action === 'reject') {
    const snapshot = buildPublicRoomSnapshot(room);
    broadcastToRoom(room.roomCode, {
      type: 'take_request_resolved',
      status: 'rejected',
      request: existing,
      room: snapshot
    });
    return res.json({ status: 'rejected', request: existing, room: snapshot });
  }

  // Approved: commit transfer attributed to the approving payer (fromId) so normal self-given undo remains consistent
  const transfer = {
    id: 'tx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    createdBy: existing.fromId,
    requestedBy: existing.toId,
    epoch: room.epoch || 1,
    items: [{ fromId: existing.fromId, toId: existing.toId, amount: existing.amount }],
    tag: existing.tag || '',
    createdAt: Date.now()
  };

  room.transfers.push(transfer);
  room.updatedAt = Date.now();
  scheduleSave();

  const snapshot = buildPublicRoomSnapshot(room);
  broadcastToRoom(room.roomCode, {
    type: 'transfer_added',
    transfer,
    approvedRequest: existing,
    room: snapshot
  });
  return res.json({ status: 'approved', transfer, request: existing, room: snapshot });
});

app.delete('/api/rooms/:code/transfers/:txId', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.query.actorId || req.body?.actorId);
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

// Room settings (host can rename/reset/toggle redPositive/requireTakeApproval; any seated player can toggle pot/dealer)
app.patch('/api/rooms/:code/settings', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId);
  if (!room.seats.some((s) => s.id === actorId)) {
    return res.status(403).json({ error: '请先入座' });
  }

  const isHostActor = actorId === room.hostId;
  if (
    req.body?.name !== undefined ||
    req.body?.redPositive !== undefined ||
    req.body?.requireTakeApproval !== undefined ||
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
      room.maxSeats = Math.min(12, reqMax);
    }
  }
  if (typeof req.body?.redPositive === 'boolean') room.redPositive = req.body.redPositive;
  if (typeof req.body?.requireTakeApproval === 'boolean') room.requireTakeApproval = req.body.requireTakeApproval;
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

  const actorId = resolveActorId(req, req.body?.actorId);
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

  const clientEventId = cleanStr(req.body?.clientEventId, 48);
  const event = {
    id: clientEventId || ('ev_' + now + '_' + Math.random().toString(36).slice(2, 5)),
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

  console.log(`[INTERACT] room=${room.roomCode} kind=${kind} key=${voiceKey || propType || takeoverType} actor=${actor.name}`);
  recordRecentEvent(room.roomCode, event);
  broadcastToRoom(room.roomCode, { type: 'table_interact', event });
  res.json({ ok: true, event });
});

// Real-time Synced Table Mini-Games: Random Dealer Draw, Dice Roll (1-3), Party Roulette
app.post('/api/rooms/:code/tool', (req, res) => {
  const room = rooms.get(String(req.params.code || '').trim());
  if (!room) return res.status(404).json({ error: '未找到该房间' });

  const actorId = resolveActorId(req, req.body?.actorId);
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
wss.on('error', (err) => console.warn('WSS error:', err?.message || err));

wss.on('connection', (ws, req) => {
  ws.on('error', () => {});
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
  killEdgeWorker();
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
  // Boot persistent edge-tts worker early so cold Edge requests skip Python startup
  ensureEdgeWorker();
  setTimeout(async () => {
    const runBatch = async (label, items, delayMs = 100) => {
      let ok = 0;
      let fresh = 0;
      for (const item of items) {
        if (shuttingDown) break;
        try {
          const res = await generateTtsAudio(item.text, item.pack, 5, item.voice || '');
          ok += 1;
          if (res && !String(res.engine || '').includes('cache')) {
            fresh += 1;
            if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
          }
        } catch (_) {}
      }
      console.log(`[TTS Prewarm:${label}] Ready: ${ok}/${items.length} (fresh synth: ${fresh})`);
    };

    // 1) Primary cloned Apple Tingting voice (all 18 pack samples + 66 quick taunts)
    await runBatch('apple', TTS_PREWARM_SAMPLES, 100);

    // 2) Free Edge TTS: all 84 lines for auto (随风格男声) + all 18 pack samples across all 6 named timbres
    const edgeAutoItems = TTS_PREWARM_SAMPLES.map((x) => ({ pack: x.pack, voice: '', text: x.text }));
    await runBatch('edge-auto', edgeAutoItems, 80);

    const sampleItems = TTS_PREWARM_SAMPLES.filter((x) => x.isSample);
    const namedTimbres = ['yunxi', 'yunjian', 'yunyang', 'xiaobei', 'shaanxi', 'xiaoxiao'];
    const timbreItems = [];
    for (const v of namedTimbres) {
      for (const s of sampleItems) {
        timbreItems.push({ pack: s.pack, voice: v, text: s.text });
      }
    }
    await runBatch('edge-timbres', timbreItems, 80);
  }, 1500).unref();
});
