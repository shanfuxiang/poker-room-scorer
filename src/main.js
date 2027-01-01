import './style.css';
import {
  AVATARS,
  AVATAR_CATEGORIES,
  getAvatarSvg,
  getAvatarsByCategory,
  isCustomAvatar,
  pickAvatarForIndex,
  pickRandomAvatar,
  compressAndUploadAvatarFile
} from './avatars.js';
import { iconSvg } from './icons.js';
import { computePlayerTitles, detectVoiceEasterEgg } from './titles.js';
import { generateScorecardPoster } from './poster.js';
import {
  VOICE_PACKS,
  POKE_PROPS,
  TAKEOVER_EFFECTS,
  VOICE_TAUNTS,
  pickRandomWildLine,
  getVoicePack,
  getVoicePackId,
  setVoicePackId,
  isSoundEnabled,
  setSoundEnabled,
  isTtsEnabled,
  setTtsEnabled,
  unlockAudio,
  playSfx,
  speakLine,
  previewVoicePack,
  announceTransferFx,
  announceUndoFx,
  announceInteractFx,
  announceToolFx,
  parseRouletteOutcome
} from './sound.js';
import {
  shootDanmaku,
  launchPropProjectile,
  showCounterAttackPill,
  fireConfetti,
  launchTableFireworks,
  launchFullScreenTakeover,
  launchScoreChips,
  showSeatBubble
} from './fx.js';

// ============================================================
// CONSTANTS, THEMES & LOCAL IDENTITY
// ============================================================
const PROFILE_KEY = 'poker_cn_profile_v1';
const PROFILE_COOKIE = 'poker_cn_prof';
const RECENT_KEY = 'poker_cn_recent_rooms_v1';
const THEME_KEY = 'poker_cn_theme_v1';
const POT_ID = '__POT__';

const THEMES = [
  { id: 'indigo', name: '典雅蓝韵', swatch: '#3b38c2', desc: '经典清爽' },
  { id: 'jade', name: '翡翠牌桌', swatch: '#0e6f56', desc: '牌室质感' },
  { id: 'dark', name: '暗夜黑金', swatch: '#d4a64a', desc: '夜战护眼' }
];

const QUICK_TAGS = ['炸弹', '春天', '双上', '关门', '翻倍', '单下'];
const HYPE_TAGS = new Set(['炸弹', '春天', '双上']);
const ROULETTE_PROMPTS = ['谁请喝奶茶', '谁来洗牌发牌', '谁发群红包', '谁表演个才艺', '下局谁先出'];

const CHART_VARS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)'
];

function safeGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

function readCookie(name) {
  try {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  } catch (_) { return null; }
}

function writeCookie(name, val, days = 365) {
  try {
    const exp = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(val)}; expires=${exp}; path=/; SameSite=Lax`;
  } catch (_) {}
}

let currentTheme = safeGet(THEME_KEY) || 'indigo';
function applyTheme(id) {
  currentTheme = THEMES.some((t) => t.id === id) ? id : 'indigo';
  document.documentElement.setAttribute('data-theme', currentTheme);
  safeSet(THEME_KEY, currentTheme);
  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', currentTheme === 'jade' ? '#0c684f' : currentTheme === 'dark' ? '#0b0e15' : '#2c30aa');
  }
}
applyTheme(currentTheme);

// Unlock Web Audio on first user gesture (important for mobile Safari & WeChat)
document.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
document.addEventListener('touchstart', unlockAudio, { once: true, passive: true });

// 3-Layer Profile Persistence: localStorage + 365-day Cookie + Server /api/profiles
function loadProfile() {
  const sources = [safeGet(PROFILE_KEY), readCookie(PROFILE_COOKIE)];
  for (const raw of sources) {
    if (!raw) continue;
    try {
      const p = JSON.parse(raw);
      if (p && p.id) {
        safeSet(PROFILE_KEY, JSON.stringify(p));
        writeCookie(PROFILE_COOKIE, JSON.stringify(p), 365);
        return p;
      }
    } catch (_) {}
  }
  const fresh = {
    id: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
    name: '',
    avatar: pickAvatarForIndex(Math.floor(Math.random() * AVATARS.length))
  };
  const serialized = JSON.stringify(fresh);
  safeSet(PROFILE_KEY, serialized);
  writeCookie(PROFILE_COOKIE, serialized, 365);
  return fresh;
}

function saveProfile(syncRemote = true) {
  const serialized = JSON.stringify({ id: profile.id, name: profile.name || '', avatar: profile.avatar || 'bunny' });
  safeSet(PROFILE_KEY, serialized);
  writeCookie(PROFILE_COOKIE, serialized, 365);
  if (syncRemote && profile.id) {
    fetch(`/api/profiles/${encodeURIComponent(profile.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: profile.name || '', avatar: profile.avatar || 'bunny' })
    }).catch(() => {});
  }
}

async function syncProfileFromServer() {
  if (!profile.id) return;
  try {
    const data = await apiJson(`/api/profiles/${encodeURIComponent(profile.id)}`);
    const srv = data?.profile;
    if (srv) {
      let changed = false;
      if (!profile.name && srv.name) { profile.name = srv.name; changed = true; }
      if (!isCustomAvatar(profile.avatar) && isCustomAvatar(srv.avatar)) { profile.avatar = srv.avatar; changed = true; }
      if (changed) saveProfile(false);
    } else if (profile.name || isCustomAvatar(profile.avatar)) {
      saveProfile(true);
    }
  } catch (_) {}
}

function triggerAvatarFilePicker(onUploaded) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = 'image/*';
  inp.style.display = 'none';
  document.body.appendChild(inp);
  inp.addEventListener('change', async () => {
    const file = inp.files?.[0];
    inp.remove();
    if (!file) return;
    showToast('正在裁剪上传头像…');
    try {
      const url = await compressAndUploadAvatarFile(file);
      playSfx('coin');
      showToast('自定义头像上传成功！');
      onUploaded(url);
    } catch (err) {
      showToast(err.message || '头像上传失败');
    }
  });
  inp.click();
}

function loadRecentRooms() {
  const raw = safeGet(RECENT_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (_) { return []; }
}

function rememberRoom(r) {
  if (!r || !r.roomCode) return;
  recentRooms = recentRooms.filter((x) => x.roomCode !== r.roomCode);
  recentRooms.unshift({
    roomCode: r.roomCode,
    name: r.name,
    seatsCount: (r.seats || []).length,
    updatedAt: Date.now()
  });
  recentRooms = recentRooms.slice(0, 10);
  safeSet(RECENT_KEY, JSON.stringify(recentRooms));
}

// ============================================================
// CLIENT STATE
// ============================================================
const profile = loadProfile();
let recentRooms = loadRecentRooms();
let serverInfo = { lanOrigin: null, port: null };

let activeRoomCode = readRoomCodeFromUrl();
let activeRoom = null;
let viewState = activeRoomCode ? 'loading_room' : 'lobby';
let ws = null;
let wsConnected = false;
let reconnectTimer = null;
let pingTimer = null;

const LAYOUT_KEY = 'poker_cn_layout_v1';
const SEAT_PRESETS = [
  { count: 2, label: '2人', sub: '单挑' },
  { count: 3, label: '3人', sub: '斗地主' },
  { count: 4, label: '4人', sub: '经典桌' },
  { count: 5, label: '5人', sub: '围坐' },
  { count: 6, label: '6人', sub: '大桌' }
];

let flashDeltas = {};
let activeRoomTab = 0; // 0: 牌桌, 1: 流水, 2: 走势榜 (swipeable left/right!)
let layoutMode = safeGet(LAYOUT_KEY) || 'table'; // 'table' (围坐) | 'list' (列表)
let lobbySeatCount = 4;
let ledgerFilterSeatId = '';
let ledgerFilterTag = '';
let openSwipeCardId = null;
let detailsTab = 'log';
let chartInspectStep = null;
let toastTimer = null;
let busy = false;
let lastToolResult = null;
let rouletteAnimTimer = null;

// ============================================================
// HELPERS
// ============================================================
function readRoomCodeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('room') || '').trim();
  return /^[0-9]{6,10}$/.test(raw) ? raw : null;
}

function setRoomCodeInUrl(code) {
  const url = new URL(window.location.href);
  if (code) url.searchParams.set('room', code);
  else url.searchParams.delete('room');
  window.history.replaceState({}, '', url.toString());
  activeRoomCode = code;
}

function getShareUrl(code) {
  const loc = window.location;
  const isLocalHost = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
  const baseOrigin = isLocalHost && serverInfo.lanOrigin ? serverInfo.lanOrigin : loc.origin;
  return `${baseOrigin}/?room=${encodeURIComponent(code)}`;
}

function formatCodeSpaced(code) {
  const s = String(code || '');
  return s.length === 8 ? `${s.slice(0, 4)} ${s.slice(4)}` : s;
}

function round2(n) { return Math.round((Number(n) || 0) * 100) / 100; }

function formatSigned(n) {
  const v = round2(n);
  if (v > 0) return '+' + v;
  if (v < 0) return String(v);
  return '0';
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function scoreColor(val) {
  const v = round2(val);
  if (v === 0) return 'var(--ink-muted)';
  const redPos = activeRoom ? activeRoom.redPositive !== false : true;
  if (redPos) return v > 0 ? 'var(--pos-red)' : 'var(--neg-green)';
  return v > 0 ? 'var(--neg-green)' : 'var(--pos-red)';
}

function getSeats() { return activeRoom?.seats || []; }
function getTransfers() { return activeRoom?.transfers || []; }
function getSeat(id) { return getSeats().find((s) => s.id === id); }
function getSeatName(id) {
  if (id === POT_ID) return '公池锅底';
  const s = getSeat(id);
  return s ? s.name : '已离座';
}
function isHost() { return Boolean(activeRoom && activeRoom.hostId === profile.id); }

async function apiJson(url, options = {}) {
  const { timeoutMs = 10000, ...fetchOpts } = options;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(fetchOpts.headers || {}) },
      signal: ctrl ? ctrl.signal : undefined,
      ...fetchOpts
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `请求失败 (${res.status})`);
      err.status = res.status;
      err.isNetwork = res.status >= 500 || res.status === 408 || res.status === 429;
      throw err;
    }
    return data;
  } catch (err) {
    if (err?.name === 'AbortError') {
      const te = new Error('网络请求超时，请检查信号后重试');
      te.isNetwork = true;
      throw te;
    }
    if (err && err.status === undefined) err.isNetwork = true;
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Bridge wrapper for legacy tap/undo chime calls
function playChime(kind) {
  playSfx(kind === 'give' ? 'chip' : kind);
}

function renderDiceFaceSvg(val, size = 56) {
  const pipsMap = {
    1: [[50, 50]],
    2: [[28, 28], [72, 72]],
    3: [[28, 28], [50, 50], [72, 72]],
    4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]]
  };
  const pips = pipsMap[val] || pipsMap[1];
  const color = val === 1 || val === 4 ? '#e5423b' : '#1e293b';
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 100 100" class="inline-block dice-tumble">
      <rect x="4" y="4" width="92" height="92" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      ${pips.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${val === 1 ? 13 : 9}" fill="${color}"/>`).join('')}
    </svg>
  `;
}

// ============================================================
// SCORE, METRICS & SERIES
// ============================================================
function computeScores(roomObj = activeRoom) {
  const map = { [POT_ID]: 0 };
  for (const s of roomObj?.seats || []) map[s.id] = 0;
  for (const tx of roomObj?.transfers || []) {
    for (const it of tx.items || []) {
      if (map[it.fromId] === undefined) map[it.fromId] = 0;
      if (map[it.toId] === undefined) map[it.toId] = 0;
      map[it.fromId] = round2(map[it.fromId] - Number(it.amount || 0));
      map[it.toId] = round2(map[it.toId] + Number(it.amount || 0));
    }
  }
  return map;
}

function getLeaderId(roomObj = activeRoom) {
  const scores = computeScores(roomObj);
  const seats = roomObj?.seats || [];
  if (!seats.length) return null;
  const sorted = [...seats].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  return (scores[sorted[0].id] || 0) > 0 ? sorted[0].id : null;
}

function computeMetrics(roomObj = activeRoom) {
  const scores = computeScores(roomObj);
  const metrics = {};
  for (const s of roomObj?.seats || []) {
    metrics[s.id] = {
      score: round2(scores[s.id] || 0),
      inCount: 0,
      outCount: 0,
      maxIn: 0,
      streak: 0,
      bestStreak: 0,
      lastDelta: null
    };
  }
  for (const tx of roomObj?.transfers || []) {
    const net = {};
    for (const it of tx.items || []) {
      net[it.fromId] = round2((net[it.fromId] || 0) - Number(it.amount || 0));
      net[it.toId] = round2((net[it.toId] || 0) + Number(it.amount || 0));
    }
    for (const [sid, delta] of Object.entries(net)) {
      const m = metrics[sid];
      if (!m) continue;
      m.lastDelta = delta;
      if (delta > 0) {
        m.inCount++;
        if (delta > m.maxIn) m.maxIn = delta;
        m.streak = m.streak > 0 ? m.streak + 1 : 1;
        if (m.streak > m.bestStreak) m.bestStreak = m.streak;
      } else if (delta < 0) {
        m.outCount++;
        m.streak = m.streak < 0 ? m.streak - 1 : -1;
      }
    }
  }
  return metrics;
}

function computeSeries(roomObj = activeRoom) {
  const cur = {};
  for (const s of roomObj?.seats || []) cur[s.id] = 0;
  const series = [{ ...cur }];
  for (const tx of roomObj?.transfers || []) {
    for (const it of tx.items || []) {
      if (cur[it.fromId] !== undefined) cur[it.fromId] = round2(cur[it.fromId] - Number(it.amount || 0));
      if (cur[it.toId] !== undefined) cur[it.toId] = round2(cur[it.toId] + Number(it.amount || 0));
    }
    series.push({ ...cur });
  }
  return series;
}

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  if (points.length === 2) return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)} L ${points[1][0].toFixed(1)} ${points[1][1].toFixed(1)}`;
  let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

// ============================================================
// WEBSOCKET CONNECTION
// ============================================================
function disconnectWs() {
  clearTimeout(reconnectTimer);
  clearInterval(pingTimer);
  reconnectTimer = null;
  pingTimer = null;
  wsConnected = false;
  if (ws) {
    try { ws.onclose = null; ws.close(); } catch (_) {}
    ws = null;
  }
}

let wsReconnectAttempts = 0;

const handledTransferIds = new Set();

function applyIncomingTransfer(roomSnap, tx) {
  if (!roomSnap) return;
  const txId = tx?.id;
  if (txId && handledTransferIds.has(txId)) {
    if (!activeRoom || (roomSnap.updatedAt || 0) >= (activeRoom.updatedAt || 0)) {
      activeRoom = roomSnap;
      rememberRoom(activeRoom);
    }
    return;
  }
  if (txId) {
    if (handledTransferIds.size > 200) handledTransferIds.clear();
    handledTransferIds.add(txId);
  }

  const prevLeader = getLeaderId(activeRoom);
  activeRoom = roomSnap;
  rememberRoom(activeRoom);
  const flashes = {};
  if (tx && tx.items) {
    for (const it of tx.items) {
      flashes[it.fromId] = round2((flashes[it.fromId] || 0) - Number(it.amount || 0));
      flashes[it.toId] = round2((flashes[it.toId] || 0) + Number(it.amount || 0));
    }
    flashDeltas = flashes;
    const nextMetrics = computeMetrics(activeRoom);
    const easterEgg = detectVoiceEasterEgg(prevLeader, activeRoom.seats || [], nextMetrics, flashes);
    announceTransferFx(tx, { getSeatName, potId: POT_ID, easterEgg });

    let topWinId = null;
    let topWinAmt = 0;
    for (const [sid, d] of Object.entries(flashes)) {
      if (sid !== POT_ID && d > topWinAmt) { topWinAmt = d; topWinId = sid; }
    }
    const topWinnerName = topWinId ? getSeatName(topWinId) : '';
    const isPotSweep = tx.items.length === 1 && tx.items[0].fromId === POT_ID;

    if (tx.tag === '炸弹' || tx.tag === '2v2炸弹') {
      launchFullScreenTakeover('king_bomb', {
        title: '🚀 炸弹轰炸 · 全场起立！',
        subtitle: topWinnerName ? `${topWinnerName} 一发炸弹豪揽 +${topWinAmt} 分！` : '超级炸弹引爆牌桌！'
      });
    } else if (tx.tag === '春天' || tx.tag === '2v2双下') {
      launchFullScreenTakeover('spring_bloom', {
        title: tx.tag === '2v2双下' ? '🏆 2v2 完美双下 · 配合无敌！' : '🌸 春天清场 · 零封全桌！',
        subtitle: topWinnerName ? `${topWinnerName} 强势拿下 +${topWinAmt} 分！` : '完美清场零封！'
      });
    } else if (easterEgg) {
      shootDanmaku('✨', easterEgg.toast, { highlight: true });
      launchFullScreenTakeover('gold_rain', {
        title: easterEgg.toast,
        subtitle: (easterEgg.winnerName || topWinnerName) ? `${easterEgg.winnerName || topWinnerName} 势不可挡，财神附体！` : '连胜战神降临！'
      });
    } else if (topWinAmt >= 20 || (isPotSweep && topWinAmt >= 8)) {
      launchFullScreenTakeover('gold_rain', {
        title: isPotSweep ? `👑 ${topWinnerName} 端走全部锅底！` : `💰 ${topWinnerName} 单局狂揽 +${topWinAmt} 分！`,
        subtitle: '满屏金币雨降临，牌桌收割机！'
      });
    } else if (tx.tag && HYPE_TAGS.has(tx.tag)) {
      fireConfetti(true);
    }
    setTimeout(() => { flashDeltas = {}; }, 1750);
  }
  chartInspectStep = null;
  renderApp();
  if (tx && tx.items && activeRoomTab === 0) {
    requestAnimationFrame(() => launchScoreChips(tx.items, { potId: POT_ID }));
  }
}

function connectWs(roomCode) {
  disconnectWs();
  if (!roomCode) return;
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const url = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(roomCode)}&playerId=${encodeURIComponent(profile.id)}`;

  const socket = new WebSocket(url);
  ws = socket;

  socket.onopen = () => {
    wsConnected = true;
    wsReconnectAttempts = 0;
    requestWakeLock();
    flushPendingTransfers();
    renderApp();
    pingTimer = setInterval(() => {
      if (socket.readyState === 1) {
        try { socket.send(JSON.stringify({ type: 'ping' })); } catch (_) {}
      }
    }, 20000);
  };

  socket.onmessage = (evt) => {
    try {
      const msg = JSON.parse(evt.data);
      if (msg.type === 'room_state' && msg.room) {
        activeRoom = msg.room;
        rememberRoom(activeRoom);
        renderApp();
      } else if (msg.type === 'transfer_added' && msg.room) {
        applyIncomingTransfer(msg.room, msg.transfer);
      } else if (msg.type === 'transfer_undone' && msg.room) {
        activeRoom = msg.room;
        rememberRoom(activeRoom);
        const tx = msg.transfer;
        const flashes = {};
        if (tx && tx.items) {
          for (const it of tx.items) {
            flashes[it.fromId] = round2((flashes[it.fromId] || 0) + Number(it.amount || 0));
            flashes[it.toId] = round2((flashes[it.toId] || 0) - Number(it.amount || 0));
          }
          flashDeltas = flashes;
          setTimeout(() => { flashDeltas = {}; }, 1750);
        }
        announceUndoFx(tx, { actorName: msg.actorName, getSeatName, potId: POT_ID });
        const items = tx?.items || [];
        let undoDesc = '一笔给分';
        if (items.length === 1 && items[0].fromId !== POT_ID && items[0].toId !== POT_ID) {
          undoDesc = `${getSeatName(items[0].fromId)} → ${getSeatName(items[0].toId)} ${items[0].amount}分`;
        } else if (items.length > 0) {
          const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
          undoDesc = `共 ${tot}分`;
        }
        const handPrefix = msg.handNo ? `#${msg.handNo} ` : '';
        shootDanmaku('↩️', `${msg.actorName || '玩家'} 撤回了 ${handPrefix}${undoDesc}`, { highlight: true });
        chartInspectStep = null;
        renderApp();
      } else if (msg.type === 'presence' && activeRoom) {
        activeRoom.onlineIds = msg.onlineIds || [];
        renderApp();
      } else if (msg.type === 'table_interact' && msg.event) {
        handleTableInteractEvent(msg.event);
      } else if (msg.type === 'tool_result') {
        handleToolResultEvent(msg);
      }
    } catch (_) {}
  };

  socket.onclose = () => {
    wsConnected = false;
    clearInterval(pingTimer);
    pingTimer = null;
    if (viewState === 'room' && activeRoomCode === roomCode) {
      renderApp();
      const delay = Math.min(8000, 1500 * Math.pow(1.6, wsReconnectAttempts));
      wsReconnectAttempts = Math.min(6, wsReconnectAttempts + 1);
      reconnectTimer = setTimeout(() => {
        if (viewState === 'room' && activeRoomCode === roomCode) connectWs(roomCode);
      }, Math.round(delay));
    }
  };
}

function handleTableInteractEvent(ev) {
  announceInteractFx(ev);

  if (ev.kind === 'takeover') {
    const fx = TAKEOVER_EFFECTS.find((x) => x.id === ev.takeoverType) || TAKEOVER_EFFECTS[0];
    launchFullScreenTakeover(fx.id, {
      title: ev.text || fx.name,
      subtitle: ev.targetName ? `${ev.actorName} 锁定 ${ev.targetName} 释放全屏大招！` : fx.desc,
      actorName: ev.actorName
    });
    shootDanmaku(fx.emoji, `${ev.actorName} 释放了【${fx.name}】！`, { highlight: true });
    return;
  }

  if (ev.kind === 'fireworks') {
    launchFullScreenTakeover('grand_fireworks', {
      title: `🎆 ${ev.actorName} 承包全桌烟花！`,
      subtitle: '祝各位牌友今晚把把天胡、手感火热！',
      actorName: ev.actorName
    });
    shootDanmaku('🎆', `${ev.actorName} 点燃了全桌庆祝烟花！`, { highlight: true });
    return;
  }

  if (ev.kind === 'taunt') {
    shootDanmaku(ev.emoji || '🎙️', `${ev.actorName}：${ev.text}`, { highlight: true });
    if (activeRoomTab === 0 && ev.actorId) showSeatBubble(ev.actorId, ev.emoji || '🎙️', ev.text);
    if (ev.voiceKey === 'cheers') fireConfetti(false);
    return;
  }

  if (ev.kind === 'poke' && ev.targetId) {
    const prop = POKE_PROPS.find((p) => p.id === ev.propType) || POKE_PROPS[0];
    const combo = ev.combo || 1;
    launchPropProjectile({
      actorId: ev.actorId,
      targetId: ev.targetId,
      propType: prop.id,
      emoji: ev.emoji || prop.emoji,
      combo
    });
    const comboStr = combo >= 2 ? ` ×${combo}连击！` : '';
    shootDanmaku(ev.emoji || prop.emoji, `${ev.actorName} → ${ev.targetName}：${ev.text || prop.label}${comboStr}`, { highlight: combo >= 3 });

    // Vibrate & offer 1-tap counter-attack when another player hits YOU
    if (ev.targetId === profile.id && ev.actorId !== profile.id && prop.isHostile) {
      try { navigator.vibrate?.(prop.id === 'bomb' ? [120, 40, 120] : [70, 40, 70]); } catch (_) {}
      showCounterAttackPill({
        actorName: ev.actorName,
        emoji: ev.emoji || prop.emoji,
        onCounter: () => {
          sendInteract({
            kind: 'poke',
            propType: 'bomb',
            emoji: '💣',
            text: '反手一发大炸弹回敬！',
            targetId: ev.actorId
          });
        }
      });
    }
    return;
  }

  shootDanmaku(ev.emoji || '💬', `${ev.actorName}：${ev.text}`);
  if (activeRoomTab === 0 && ev.actorId) showSeatBubble(ev.actorId, ev.emoji || '💬', ev.text);
}

function animateRouletteSpotlight(seats, winnerId, { badgeText = '🎯 中签' } = {}, onDone) {
  clearTimeout(rouletteAnimTimer);
  // Ensure any open right-swipe card tray is closed so it never visually collides with spotlight
  openSwipeCardId = null;
  document.querySelectorAll('.card-swipe-wrap').forEach((w) => w.classList.remove('is-open', 'is-swiping'));
  document.querySelectorAll('.card-swipe-front').forEach((el) => { el.style.transform = ''; });
  document.querySelectorAll('.roulette-badge').forEach((el) => el.remove());

  if (!seats.length) { onDone(); return; }
  const steps = Math.max(8, seats.length * 3);
  let i = 0;
  const tick = () => {
    document.querySelectorAll('[data-card-id]').forEach((el) => el.classList.remove('roulette-active'));
    if (i >= steps) {
      const winEl = document.querySelector(`[data-card-id="${CSS.escape(String(winnerId))}"]`);
      if (winEl) {
        winEl.classList.add('roulette-active');
        const badge = document.createElement('span');
        badge.className = 'roulette-badge';
        badge.textContent = badgeText;
        winEl.appendChild(badge);
        setTimeout(() => {
          winEl.classList.remove('roulette-active');
          badge.remove();
        }, 3200);
      }
      onDone();
      return;
    }
    const cur = seats[i % seats.length];
    const el = document.querySelector(`[data-card-id="${CSS.escape(String(cur.id))}"]`);
    if (el) el.classList.add('roulette-active');
    playSfx('tick');
    i++;
    const delay = 65 + Math.round((i / steps) * (i / steps) * 190);
    rouletteAnimTimer = setTimeout(tick, delay);
  };
  tick();
}

function handleToolResultEvent(msg) {
  lastToolResult = msg;
  if (msg.room) {
    activeRoom = msg.room;
    rememberRoom(activeRoom);
  }

  if (msg.tool === 'roulette') {
    if (activeRoomTab !== 0) {
      activeRoomTab = 0;
      renderApp();
    }
    const seats = getSeats();
    const outcome = parseRouletteOutcome(msg.prompt, msg.winnerName);
    const badgeText = outcome.kind === 'order' ? '⚡ 先手' : '🎯 中签';
    animateRouletteSpotlight(seats, msg.winnerId, { badgeText }, () => {
      announceToolFx(msg);
      shootDanmaku('🎡', `命运转盘【${msg.prompt}】→ ${outcome.statement}！`, { highlight: true });
      fireConfetti(true);
      const box = document.getElementById('tool-live-result');
      if (box) box.innerHTML = renderToolResultCard(msg);
    });
    return;
  }

  if (msg.tool === 'countdown_stop') {
    stopShotClockLocal();
    return;
  }

  if (msg.tool === 'countdown') {
    announceToolFx(msg);
    startShotClockLocal(msg);
    shootDanmaku('⏱️', `${msg.actorName} 开启了 ${msg.seconds || 30} 秒出牌倒计时！`, { highlight: true });
    return;
  }

  announceToolFx(msg);
  if (msg.tool === 'draw_dealer' || msg.tool === 'rotate_dealer') {
    const isRotate = msg.tool === 'rotate_dealer';
    const suffix = isRotate
      ? '（顺时针轮庄）'
      : msg.assignDealer
      ? msg.isRepeatDealer
        ? '（蝉联庄家！）'
        : '（已戴庄徽章）'
      : '';
    shootDanmaku(
      isRotate ? '🔄' : '🎯',
      isRotate
        ? `${msg.actorName} 顺时针轮庄 → 请【${msg.winnerName}】接棒坐庄！`
        : `${msg.actorName} 发起抽庄 → 恭喜【${msg.winnerName}】中签${suffix}`,
      { highlight: true }
    );
    fireConfetti(false);
    renderApp();
    const box = document.getElementById('tool-live-result');
    if (box) box.innerHTML = renderToolResultCard(msg);
    const dealerLbl = document.getElementById('tool-current-dealer');
    if (dealerLbl) dealerLbl.textContent = `当前庄：${activeRoom.dealerId ? getSeatName(activeRoom.dealerId) : '未设'}`;
  } else if (msg.tool === 'roll_dice') {
    const diceTxt = msg.dice.join(' + ');
    shootDanmaku('🎲', `${msg.actorName} ${msg.dice.length > 1 ? `${msg.dice.length}颗骰子` : ''}摇出了 ${msg.sum} 点${msg.dice.length > 1 ? ` (${diceTxt})` : ''}`, { highlight: true });
    const box = document.getElementById('tool-live-result');
    if (box) box.innerHTML = renderToolResultCard(msg);
  } else if (msg.tool === 'shuffle_seats') {
    const orderTxt = (msg.orderNames || []).join(' → ');
    shootDanmaku('🌪️', `${msg.actorName} 发起大风吹换座！新排位：${orderTxt}`, { highlight: true });
    fireConfetti(false);
    renderApp();
    const box = document.getElementById('tool-live-result');
    if (box) box.innerHTML = renderToolResultCard(msg);
  }
}

let shotClockTimer = null;
function stopShotClockLocal() {
  if (shotClockTimer) {
    clearInterval(shotClockTimer);
    shotClockTimer = null;
  }
  const el = document.getElementById('shot-clock-bar');
  if (el) el.remove();
}

function startShotClockLocal(msg) {
  stopShotClockLocal();
  const secs = Math.max(5, Math.min(60, Number(msg.seconds) || 30));
  const endsAt = Date.now() + secs * 1000;
  let lastTickSec = secs;

  const bar = document.createElement('div');
  bar.id = 'shot-clock-bar';
  bar.className = 'fixed top-16 left-1/2 -translate-x-1/2 z-50 px-3.5 py-2 rounded-full shadow-lg border flex items-center gap-2.5 text-xs font-extrabold';
  bar.style.cssText = 'background: var(--surface); border-color: var(--amber); color: var(--ink); max-width: 92vw;';
  bar.innerHTML = `
    <span class="text-sm leading-none">⏱️</span>
    <span id="shot-clock-num" class="num text-base font-black" style="color: var(--amber)">${secs}s</span>
    <span class="truncate max-w-[140px]" style="color: var(--ink-muted)">${escapeHtml(msg.actorName || '牌友')} 催牌中</span>
    <button type="button" id="btn-stop-shot-clock" class="btn-press px-2.5 py-1 rounded-full text-[11px] font-bold"
      style="background: var(--surface-subtle); color: var(--ink)">已出牌</button>
  `;
  document.body.appendChild(bar);
  document.getElementById('btn-stop-shot-clock')?.addEventListener('click', () => {
    stopShotClockLocal();
    runRoomTool('countdown_stop');
  });

  shotClockTimer = setInterval(() => {
    const rem = Math.ceil((endsAt - Date.now()) / 1000);
    const numEl = document.getElementById('shot-clock-num');
    if (rem <= 0) {
      stopShotClockLocal();
      announceToolFx({ tool: 'countdown_done' });
      try { navigator.vibrate?.([140, 60, 140]); } catch (_) {}
      shootDanmaku('⏰', '倒计时结束！请立刻出牌！', { highlight: true });
      return;
    }
    if (rem !== lastTickSec) {
      lastTickSec = rem;
      if (numEl) {
        numEl.textContent = `${rem}s`;
        if (rem <= 5) {
          numEl.style.color = 'var(--pos-red)';
          bar.style.borderColor = 'var(--pos-red)';
          playSfx('tick');
          try { navigator.vibrate?.(18); } catch (_) {}
        }
      }
    }
  }, 200);
}

function renderToolResultCard(msg) {
  if (!msg) return '';
  if (msg.tool === 'roll_dice') {
    return `
      <div class="p-4 rounded-2xl border text-center space-y-2.5" style="background: var(--surface-subtle); border-color: var(--brand)">
        <div class="text-xs font-semibold" style="color: var(--ink-muted)">${escapeHtml(msg.actorName)} 摇出的点数（全桌同步）</div>
        <div class="flex items-center justify-center gap-3">
          ${(msg.dice || []).map((v) => renderDiceFaceSvg(v, 54)).join('')}
        </div>
        <div class="text-lg font-extrabold num" style="color: var(--brand)">合计 ${msg.sum} 点</div>
      </div>
    `;
  }
  if (msg.tool === 'draw_dealer' || msg.tool === 'rotate_dealer') {
    const wsSeat = getSeat(msg.winnerId);
    const isRotate = msg.tool === 'rotate_dealer';
    return `
      <div class="p-4 rounded-2xl border text-center space-y-2" style="background: var(--surface-subtle); border-color: var(--amber)">
        <div class="text-xs font-semibold" style="color: var(--amber)">${isRotate ? '🔄 顺时针轮庄结果' : '🎯 全桌同步抽庄结果'}</div>
        <div class="flex items-center justify-center gap-2.5">
          ${wsSeat ? `<div class="w-11 h-11 rounded-2xl overflow-hidden border-2" style="border-color: var(--amber)">${getAvatarSvg(wsSeat.avatar)}</div>` : ''}
          <div class="text-xl font-extrabold">${escapeHtml(msg.winnerName)}</div>
        </div>
        <div class="text-xs" style="color: var(--ink-muted)">${isRotate ? '已顺时针移交「庄」徽章' : msg.assignDealer ? (msg.isRepeatDealer ? '强势蝉联，继续佩戴「庄」徽章' : '已自动佩戴「庄」徽章') : '仅随机点名，未改动庄家'}</div>
      </div>
    `;
  }
  if (msg.tool === 'shuffle_seats') {
    const names = msg.orderNames || [];
    return `
      <div class="p-4 rounded-2xl border text-center space-y-2" style="background: var(--surface-subtle); border-color: var(--brand)">
        <div class="text-xs font-semibold" style="color: var(--brand)">🌪️ 大风吹 · 新顺时针排位</div>
        <div class="flex items-center justify-center gap-1.5 flex-wrap">
          ${names.map((nm, i) => `
            <span class="px-2 py-0.5 rounded-full text-xs font-extrabold border" style="background: var(--surface); border-color: var(--border-soft)">${i + 1}. ${escapeHtml(nm)}</span>
          `).join('')}
        </div>
        <div class="text-xs" style="color: var(--ink-muted)">由 ${escapeHtml(msg.actorName)} 发起 · 全员牌桌方位已同步更新</div>
      </div>
    `;
  }
  if (msg.tool === 'roulette') {
    const wsSeat = getSeat(msg.winnerId);
    const outcome = parseRouletteOutcome(msg.prompt, msg.winnerName);
    return `
      <div class="p-4 rounded-2xl border text-center space-y-2" style="background: var(--surface-subtle); border-color: var(--pos-red)">
        <div class="text-xs font-semibold" style="color: var(--pos-red)">🎡 命运转盘 · ${escapeHtml(msg.prompt)}</div>
        <div class="flex items-center justify-center gap-2.5">
          ${wsSeat ? `<div class="w-11 h-11 rounded-2xl overflow-hidden border-2" style="border-color: var(--pos-red)">${getAvatarSvg(wsSeat.avatar)}</div>` : ''}
          <div class="text-xl font-extrabold">${escapeHtml(msg.winnerName)}</div>
        </div>
        <div class="text-xs font-bold" style="color: var(--ink)">${escapeHtml(outcome.statement)}</div>
        <div class="text-xs" style="color: var(--ink-muted)">由 ${escapeHtml(msg.actorName)} 发起 · ${outcome.kind === 'order' ? '气势拿出来！' : '愿玩服输哦！'}</div>
      </div>
    `;
  }
  return '';
}

let lastResyncAt = 0;
async function resyncActiveRoom(force = false) {
  if (viewState !== 'room' || !activeRoomCode) return;
  const now = Date.now();
  if (!force && now - lastResyncAt < 1800) return;
  lastResyncAt = now;
  if (!ws || ws.readyState !== 1) connectWs(activeRoomCode);
  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(activeRoomCode)}`);
    if (data?.room && viewState === 'room' && activeRoomCode === data.room.roomCode) {
      const changed =
        !activeRoom ||
        activeRoom.updatedAt !== data.room.updatedAt ||
        (activeRoom.transfers || []).length !== (data.room.transfers || []).length ||
        (activeRoom.seats || []).length !== (data.room.seats || []).length;
      activeRoom = data.room;
      rememberRoom(activeRoom);
      if (changed) renderApp();
    }
  } catch (_) {}
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && viewState === 'room' && activeRoomCode) {
    requestWakeLock();
    resyncActiveRoom(false);
    flushPendingTransfers();
  }
});

window.addEventListener('online', () => {
  wsReconnectAttempts = 0;
  if (viewState === 'room' && activeRoomCode) {
    resyncActiveRoom(true);
    flushPendingTransfers(true);
    showToast('网络已恢复，正在同步最新分数');
  }
});

window.addEventListener('offline', () => {
  if (viewState === 'room' && activeRoomCode) {
    showToast('网络已断开，记分将自动暂存并在恢复后补发');
  }
});

// Weak-network fallback: when WS is down or pending queue is non-empty, quietly poll/flush every 5.5s
setInterval(() => {
  if (document.visibilityState !== 'visible') return;
  if (pendingTransfers.length > 0) flushPendingTransfers();
  if (viewState === 'room' && activeRoomCode && !wsConnected) {
    resyncActiveRoom(false);
  }
}, 5500);

// ============================================================
// ROOM ACTIONS
// ============================================================
async function createNewRoom(nickname, avatar, maxSeats = 4) {
  if (busy) return;
  busy = true;
  renderApp();
  try {
    profile.name = nickname.trim().slice(0, 16) || '房主';
    profile.avatar = avatar || profile.avatar;
    saveProfile();
    const data = await apiJson('/api/rooms', {
      method: 'POST',
      body: JSON.stringify({
        playerId: profile.id,
        playerName: profile.name,
        avatar: profile.avatar,
        maxSeats: Math.min(8, Math.max(2, Number(maxSeats) || 4))
      })
    });
    activeRoom = data.room;
    activeRoomTab = 0;
    rememberRoom(activeRoom);
    setRoomCodeInUrl(activeRoom.roomCode);
    viewState = 'room';
    connectWs(activeRoom.roomCode);
    renderApp();
    openInviteQrSheet();
  } catch (err) {
    showToast(err.message || '创建房间失败');
  } finally {
    busy = false;
    renderApp();
  }
}

async function openRoomByCode(code) {
  viewState = 'loading_room';
  setRoomCodeInUrl(code);
  renderApp();
  try {
    const data = await apiJson(`/api/rooms/${encodeURIComponent(code)}`);
    activeRoom = data.room;
    const alreadySeated = (activeRoom.seats || []).some((s) => s.id === profile.id);
    if (alreadySeated) {
      rememberRoom(activeRoom);
      viewState = 'room';
      connectWs(code);
    } else {
      viewState = 'invite_join';
    }
    renderApp();
  } catch (_) {
    activeRoom = null;
    viewState = 'not_found';
    renderApp();
  }
}

async function confirmJoinRoom(code, nickname, avatar, claimSeatId = '') {
  if (busy) return;
  busy = true;
  renderApp();
  try {
    profile.name = nickname.trim().slice(0, 16) || `玩家${(activeRoom?.seats?.length || 0) + 1}`;
    profile.avatar = avatar || profile.avatar;
    saveProfile();
    const data = await apiJson(`/api/rooms/${encodeURIComponent(code)}/join`, {
      method: 'POST',
      body: JSON.stringify({
        playerId: profile.id,
        playerName: profile.name,
        avatar: profile.avatar,
        ...(claimSeatId ? { claimSeatId } : {})
      })
    });
    activeRoom = data.room;
    rememberRoom(activeRoom);
    viewState = 'room';
    connectWs(code);
    showToast(claimSeatId ? `已接管代记位并入座 ${activeRoom.name}` : `已入座 ${activeRoom.name}`);
  } catch (err) {
    showToast(err.message || '加入房间失败');
  } finally {
    busy = false;
    renderApp();
  }
}

function leaveToLobby() {
  stopShotClockLocal();
  releaseWakeLock();
  disconnectWs();
  activeRoom = null;
  lastToolResult = null;
  ledgerFilterSeatId = '';
  ledgerFilterTag = '';
  setRoomCodeInUrl(null);
  viewState = 'lobby';
  renderApp();
}

const LAST_AMT_KEY = 'poker_cn_last_amt_v1';
const OVT_BASE_KEY = 'poker_cn_ovt_base_v1';
let lastTransferSubmitAt = 0;
let wakeLockSentinel = null;

function getSavedLastAmt() {
  const v = Number(safeGet(LAST_AMT_KEY));
  return Number.isFinite(v) && v > 0 && v <= 9999 ? round2(v) : 0;
}

function getSavedOvtBase() {
  const v = Number(safeGet(OVT_BASE_KEY));
  return Number.isFinite(v) && v > 0 && v <= 999 ? round2(v) : 2;
}

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    }
  } catch (_) {}
}

function releaseWakeLock() {
  try {
    if (wakeLockSentinel) {
      wakeLockSentinel.release().catch(() => {});
      wakeLockSentinel = null;
    }
  } catch (_) {}
}

/**
 * Computes direct head-to-head net balance between seatA and seatB:
 * positive means seatA has net won from seatB; negative means seatA has net given to seatB.
 */
function computeHeadToHead(seatA, seatB) {
  let net = 0;
  let hands = 0;
  for (const tx of activeRoom?.transfers || []) {
    let touched = false;
    for (const it of tx.items || []) {
      const amt = Number(it.amount || 0);
      if (it.fromId === seatB && it.toId === seatA) { net += amt; touched = true; }
      else if (it.fromId === seatA && it.toId === seatB) { net -= amt; touched = true; }
    }
    if (touched) hands += 1;
  }
  return { net: round2(net), hands };
}

const PENDING_TX_KEY = 'poker_cn_pending_tx_v1';
let pendingTransfers = loadPendingTransfers();
let flushingPending = false;

function loadPendingTransfers() {
  try {
    const raw = JSON.parse(safeGet(PENDING_TX_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const cutoff = Date.now() - 24 * 3600 * 1000;
    return raw.filter((x) => x && x.clientTxId && x.roomCode && Array.isArray(x.items) && x.items.length && (x.createdAt || 0) >= cutoff).slice(0, 20);
  } catch (_) {
    return [];
  }
}

function savePendingTransfers() {
  safeSet(PENDING_TX_KEY, JSON.stringify(pendingTransfers.slice(0, 20)));
}

function getRoomPendingTransfers(roomCode = activeRoom?.roomCode) {
  if (!roomCode) return [];
  return pendingTransfers.filter((p) => p.roomCode === roomCode);
}

function buildTransferSummary(items) {
  if (items.length === 1 && items[0].fromId !== POT_ID && items[0].toId !== POT_ID) {
    return `${getSeatName(items[0].fromId)} → ${getSeatName(items[0].toId)} ${items[0].amount}分`;
  }
  if (items.length > 1) {
    const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
    return `已记 ${items.length} 笔（共 ${tot} 分）`;
  }
  return '已记分';
}

async function postTransferWithRetry(roomCode, payload, { maxAttempts = 3, showRetryToast = false } = {}) {
  const delays = [600, 1400, 2400];
  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (attempt > 1) {
      if (showRetryToast) showToast(`信号较弱，正在第 ${attempt}/${maxAttempts} 次重试…`, { duration: 1800 });
      await new Promise((r) => setTimeout(r, delays[attempt - 2] || 1400));
    }
    try {
      return await apiJson(`/api/rooms/${encodeURIComponent(roomCode)}/transfers`, {
        method: 'POST',
        timeoutMs: attempt === 1 ? 6500 : 8000,
        body: JSON.stringify(payload)
      });
    } catch (err) {
      lastErr = err;
      if (!err?.isNetwork) throw err; // Business 4xx error — do not retry
    }
  }
  throw lastErr;
}

async function flushPendingTransfers(manual = false) {
  if (flushingPending || !pendingTransfers.length) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (manual) showToast('当前仍无网络，恢复后会自动补发');
    return;
  }
  flushingPending = true;
  let sentCount = 0;
  try {
    while (pendingTransfers.length > 0) {
      const job = pendingTransfers[0];
      try {
        const res = await postTransferWithRetry(
          job.roomCode,
          { clientTxId: job.clientTxId, createdBy: job.createdBy, items: job.items, tag: job.tag },
          { maxAttempts: 2, showRetryToast: false }
        );
        pendingTransfers.shift();
        savePendingTransfers();
        sentCount++;
        if (res?.room && activeRoom?.roomCode === job.roomCode) {
          applyIncomingTransfer(res.room, res.transfer);
        }
      } catch (err) {
        if (!err?.isNetwork) {
          // Non-retryable 4xx (e.g. room reset/pot empty) — drop stale item and notify
          pendingTransfers.shift();
          savePendingTransfers();
          showToast(`待补发记录已取消：${err.message || '状态已变更'}`);
          continue;
        }
        break; // Still weak/offline; keep remaining queue intact for next retry
      }
    }
    if (sentCount > 0) {
      showToast(`弱网补发成功！已同步 ${sentCount} 笔给分`);
      renderApp();
    } else if (manual && pendingTransfers.length > 0) {
      showToast('当前信号仍不稳定，稍后会自动继续补发');
    }
  } finally {
    flushingPending = false;
  }
}

async function submitTransfer(items, tag) {
  if (!activeRoom) return false;
  const now = Date.now();
  if (now - lastTransferSubmitAt < 450) return false;
  lastTransferSubmitAt = now;
  const roomCode = activeRoom.roomCode;
  const clientTxId = 'ctx_' + now + '_' + Math.random().toString(36).slice(2, 8);
  const summary = buildTransferSummary(items);
  const payload = { clientTxId, createdBy: profile.id, items, tag };

  try {
    const res = await postTransferWithRetry(roomCode, payload, { maxAttempts: 3, showRetryToast: true });
    requestWakeLock();
    if (items.length === 1 && items[0].fromId !== POT_ID && items[0].toId !== POT_ID) {
      safeSet(LAST_AMT_KEY, String(items[0].amount));
    }
    // Immediately apply room snapshot & effects from HTTP response so weak/dead WS never stalls the UI!
    if (res?.room && activeRoom?.roomCode === roomCode) {
      applyIncomingTransfer(res.room, res.transfer);
    }
    const txId = res?.transfer?.id;
    if (txId) {
      if (canUndoTransfer(res.transfer)) {
        showToast(summary, {
          actionLabel: '撤回',
          duration: 3500,
          onAction: () => undoTransfer(txId)
        });
      } else {
        showToast(summary, { duration: 2400 });
      }
    }
    return true;
  } catch (err) {
    if (err?.isNetwork) {
      // Truly offline or severe packet loss: park in persistent outbox queue instead of losing the score!
      pendingTransfers.push({
        clientTxId,
        roomCode,
        createdBy: profile.id,
        items,
        tag: tag || '',
        summary,
        createdAt: Date.now()
      });
      savePendingTransfers();
      renderApp();
      showToast('弱网已暂存待发队列，信号恢复将自动补发', { duration: 3400 });
      return true;
    }
    showToast(err.message || '记分失败');
    return false;
  }
}

async function reorderSeats(orderIds) {
  if (!activeRoom) return false;
  try {
    const res = await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/seats/reorder`, {
      method: 'PATCH',
      body: JSON.stringify({ actorId: profile.id, order: orderIds })
    });
    if (res?.room) {
      activeRoom = res.room;
      renderApp();
    }
    return true;
  } catch (err) {
    showToast(err.message || '调整顺序失败');
    return false;
  }
}

function canUndoTransfer(tx) {
  if (!tx || tx.createdBy !== profile.id) return false;
  const items = Array.isArray(tx.items) ? tx.items : [];
  return items.length > 0 && items.every((it) => it.fromId === profile.id);
}

function undoTransfer(txId, onDone) {
  if (!activeRoom || !txId) return;
  const transfers = getTransfers();
  const idx = transfers.findIndex((t) => t.id === txId);
  const tx = idx >= 0 ? transfers[idx] : null;
  if (!tx) { showToast('该笔记录已不存在'); return; }
  if (!canUndoTransfer(tx)) { showToast('只能撤回自己给出的分值记录'); return; }
  playSfx('tap');

  const itemsHtml = (tx.items || []).map((it) => {
    const fp = getSeat(it.fromId);
    const tp = getSeat(it.toId);
    return `
      <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
        <div class="flex items-center gap-1.5 min-w-0">
          ${fp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(fp.avatar)}</span>` : it.fromId === POT_ID ? '<span>🪙</span>' : ''}
          <strong class="truncate">${escapeHtml(getSeatName(it.fromId))}</strong>
          <span class="text-xs" style="color: var(--ink-muted)">→</span>
          ${tp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(tp.avatar)}</span>` : it.toId === POT_ID ? '<span>🪙</span>' : ''}
          <strong class="truncate">${escapeHtml(getSeatName(it.toId))}</strong>
        </div>
        <span class="font-extrabold num shrink-0" style="color:${scoreColor(it.amount)}">${it.amount} 分</span>
      </div>
    `;
  }).join('');

  openSheet(
    '确认撤回这笔记录？',
    `
      <div class="space-y-3">
        <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: color-mix(in srgb, var(--pos-red) 35%, var(--border-soft))">
          <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
            <div class="flex items-center gap-1.5">
              <span class="px-1.5 py-0.5 rounded-md font-bold num" style="background: var(--surface); color: var(--ink)">#${idx + 1}</span>
              <span class="num">${formatTime(tx.createdAt)}</span>
              ${tx.tag ? `<span class="px-2 py-0.5 rounded-full font-semibold" style="background: var(--brand-soft); color: var(--brand)">${escapeHtml(tx.tag)}</span>` : ''}
            </div>
            <span>待撤回</span>
          </div>
          <div class="space-y-1.5">${itemsHtml}</div>
        </div>
        <div class="text-xs leading-relaxed px-1" style="color: var(--ink-muted)">
          撤回后全桌积分将实时回退，并同步发送弹幕与语音播报提醒所有牌友。
        </div>
      </div>
    `,
    `
      <button type="button" id="btn-undo-cancel" class="btn-press px-4 py-2.5 rounded-xl text-xs font-bold border" style="border-color: var(--border-soft); background: var(--surface); color: var(--ink)">取消</button>
      <button type="button" id="btn-undo-confirm" class="btn-press flex-1 py-2.5 rounded-xl text-xs font-extrabold text-white" style="background: var(--pos-red)">确认撤回</button>
    `
  );

  document.getElementById('btn-undo-cancel').addEventListener('click', () => {
    playSfx('tap');
    closeSheet();
  });

  const confirmBtn = document.getElementById('btn-undo-confirm');
  let undoing = false;
  confirmBtn.addEventListener('click', async () => {
    if (undoing) return;
    undoing = true;
    confirmBtn.disabled = true;
    confirmBtn.textContent = '撤回中…';
    try {
      const res = await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/transfers/${encodeURIComponent(txId)}?actorId=${encodeURIComponent(profile.id)}`, {
        method: 'DELETE'
      });
      if (res?.room && activeRoom?.roomCode === res.room.roomCode) {
        activeRoom = res.room;
        rememberRoom(activeRoom);
        renderApp();
      }
      closeSheet();
      showToast('已撤回该笔记录');
      if (typeof onDone === 'function') onDone();
    } catch (err) {
      undoing = false;
      confirmBtn.disabled = false;
      confirmBtn.textContent = '确认撤回';
      showToast(err.message || '撤回失败');
    }
  });
}

async function sendInteract(payload) {
  if (!activeRoom) return;
  try {
    await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/interact`, {
      method: 'POST',
      body: JSON.stringify({ actorId: profile.id, ...payload })
    });
  } catch (err) {
    showToast(err.message || '发送失败');
  }
}

async function runRoomTool(action, extra = {}) {
  if (!activeRoom) return;
  try {
    await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/tool`, {
      method: 'POST',
      body: JSON.stringify({ actorId: profile.id, action, ...extra })
    });
  } catch (err) {
    showToast(err.message || '操作失败');
  }
}

async function patchRoomSettings(patch) {
  if (!activeRoom) return false;
  try {
    await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/settings`, {
      method: 'PATCH',
      body: JSON.stringify({ actorId: profile.id, ...patch })
    });
    return true;
  } catch (err) {
    showToast(err.message || '设置保存失败');
    return false;
  }
}

function cycleTheme() {
  const idx = THEMES.findIndex((t) => t.id === currentTheme);
  const next = THEMES[(idx + 1) % THEMES.length];
  applyTheme(next.id);
  playChime('tap');
  showToast(`已切换皮肤：${next.name}`);
  renderApp();
}

// ============================================================
// TOAST, BARRAGE STAGE & BOTTOM SHEET
// ============================================================
function ensureOverlayDom() {
  if (document.getElementById('overlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div id="barrage-stage" class="fixed top-4 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-1.5 pointer-events-none w-full max-w-[440px] px-3"></div>
    <div id="overlay" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style="background: rgba(9, 13, 24, 0.58); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);">
      <div id="sheet" class="w-full max-w-[460px] card-surface rounded-t-[28px] sm:rounded-[28px] max-h-[88vh] flex flex-col overflow-hidden shadow-2xl sheet-in">
        <div class="pt-2.5 pb-0.5 flex justify-center sm:hidden">
          <div class="sheet-handle"></div>
        </div>
        <div class="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0" style="border-color: var(--border-soft)">
          <h2 id="sheet-title" class="text-[15px] font-extrabold tracking-tight truncate">操作</h2>
          <button id="sheet-close" type="button" class="btn-press w-8 h-8 rounded-full flex items-center justify-center" style="background: var(--surface-subtle); color: var(--ink-muted)" aria-label="关闭">${iconSvg('X', 15)}</button>
        </div>
        <div id="sheet-body" class="p-4 overflow-y-auto space-y-4"></div>
        <div id="sheet-footer" class="hidden px-4 py-3 border-t flex items-center justify-end gap-2 shrink-0" style="border-color: var(--border-soft); background: var(--surface-subtle)"></div>
      </div>
    </div>
    <div id="toast" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-xl whitespace-nowrap items-center gap-2.5 cursor-pointer" style="display: none; background: var(--ink); color: var(--surface)"></div>
  `;
  document.body.appendChild(wrap);
  const sheetEl = document.getElementById('sheet');
  document.getElementById('sheet-close').addEventListener('click', closeSheet);
  document.getElementById('overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSheet();
  });
  document.getElementById('toast').addEventListener('click', hideToast);

  // Native right-swipe (iOS/WeChat back) & down-swipe to dismiss bottom sheet
  let sStartX = 0, sStartY = 0, sMode = null, sMoved = 0;
  sheetEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (e.target.closest('input, textarea, select, [data-no-swipe]')) return;
    sStartX = e.touches[0].clientX;
    sStartY = e.touches[0].clientY;
    sMode = null;
    sMoved = 0;
    sheetEl.style.transition = 'none';
  }, { passive: true });

  sheetEl.addEventListener('touchmove', (e) => {
    if (!sStartX && !sStartY) return;
    const dx = e.touches[0].clientX - sStartX;
    const dy = e.touches[0].clientY - sStartY;
    if (!sMode) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      const bodyEl = document.getElementById('sheet-body');
      const atTop = !bodyEl || bodyEl.scrollTop <= 2;
      if (dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) sMode = 'right';
      else if (dy > 12 && atTop && Math.abs(dy) > Math.abs(dx) * 1.25) sMode = 'down';
      else { sStartX = 0; sStartY = 0; return; }
    }
    if (sMode === 'right' && dx > 0) {
      sMoved = dx;
      sheetEl.style.transform = `translate3d(${dx}px, 0, 0)`;
    } else if (sMode === 'down' && dy > 0) {
      sMoved = dy;
      sheetEl.style.transform = `translate3d(0, ${dy}px, 0)`;
    }
  }, { passive: true });

  sheetEl.addEventListener('touchend', () => {
    sheetEl.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
    if (sMode && sMoved > 82) {
      sheetEl.style.transform = sMode === 'right' ? 'translate3d(100%, 0, 0)' : 'translate3d(0, 100%, 0)';
      setTimeout(() => {
        closeSheet();
        sheetEl.style.transform = '';
      }, 170);
    } else {
      sheetEl.style.transform = '';
    }
    sStartX = 0; sStartY = 0; sMode = null; sMoved = 0;
  }, { passive: true });
}

function hideToast() {
  clearTimeout(toastTimer);
  toastTimer = null;
  const el = document.getElementById('toast');
  if (!el) return;
  el.style.display = 'none';
  el.classList.add('hidden');
  el.classList.remove('inline-flex');
}

function showToast(msg, opts = {}) {
  ensureOverlayDom();
  const el = document.getElementById('toast');
  el.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  if (opts?.actionLabel && typeof opts.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opts.actionLabel;
    btn.className = 'px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-400 text-slate-950 active:scale-95 transition-transform';
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      hideToast();
      opts.onAction();
    });
    el.appendChild(btn);
  }
  el.classList.remove('hidden');
  el.style.display = 'inline-flex';
  clearTimeout(toastTimer);
  const ms = Math.max(1200, Math.min(5000, Number(opts?.duration) || 2400));
  toastTimer = setTimeout(hideToast, ms);
}

let activeSheetCleanup = null;
function setSheetCleanup(fn) {
  if (activeSheetCleanup) {
    try { activeSheetCleanup(); } catch (_) {}
  }
  activeSheetCleanup = typeof fn === 'function' ? fn : null;
}

function openSheet(title, bodyHtml, footerHtml) {
  setSheetCleanup(null);
  ensureOverlayDom();
  document.getElementById('sheet-title').textContent = title;
  document.getElementById('sheet-body').innerHTML = bodyHtml;
  const footer = document.getElementById('sheet-footer');
  if (footerHtml) {
    footer.innerHTML = footerHtml;
    footer.classList.remove('hidden');
  } else {
    footer.innerHTML = '';
    footer.classList.add('hidden');
  }
  document.getElementById('overlay').classList.remove('hidden');
}

function closeSheet() {
  setSheetCleanup(null);
  const ov = document.getElementById('overlay');
  if (ov) ov.classList.add('hidden');
}

async function copyText(text, successMsg) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast(successMsg || '已复制');
      return;
    }
  } catch (_) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(successMsg || '已复制');
  } catch (_) {
    openSheet(
      '请手动复制',
      `<textarea readonly rows="5" class="w-full p-3 rounded-xl text-xs border" style="background: var(--surface-subtle); border-color: var(--border-soft)">${escapeHtml(text)}</textarea>`,
      ''
    );
  }
}

// ============================================================
// RENDER ROUTER
// ============================================================
function renderApp() {
  ensureOverlayDom();
  const root = document.getElementById('app');

  if (viewState === 'loading_room') {
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-3" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xl" style="background: var(--brand-soft); color: var(--brand)">♠</div>
        <div class="text-sm font-semibold">正在进入房间 ${escapeHtml(activeRoomCode || '')}…</div>
      </div>
    `;
    return;
  }

  if (viewState === 'not_found') {
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col items-center justify-center max-w-[460px] mx-auto sm:rounded-[30px] sm:border p-6 text-center gap-4" style="border-color: var(--border-soft)">
        <div class="w-12 h-12 rounded-2xl flex items-center justify-center" style="background: var(--pos-red-soft); color: var(--pos-red)">${iconSvg('X', 22)}</div>
        <div class="text-base font-bold">未找到房间 ${escapeHtml(activeRoomCode || '')}</div>
        <p class="text-xs" style="color: var(--ink-muted)">请核对 8 位房间号是否正确，或返回大厅创建新房间</p>
        <button id="btn-back-lobby" type="button" class="btn-press btn-brand px-5 py-2.5 rounded-xl text-sm font-bold">返回房间大厅</button>
      </div>
    `;
    document.getElementById('btn-back-lobby').addEventListener('click', leaveToLobby);
    return;
  }

  if (viewState === 'invite_join' && activeRoom) { renderInviteJoinView(root); return; }
  if (viewState === 'room' && activeRoom) { renderRoomView(root); return; }
  renderLobbyView(root);
}

// ============================================================
// SHARED AVATAR GALLERY (20 爆款表情包 + 8 经典萌宠 + 随机 + 相册上传)
// ============================================================
function buildAvatarGalleryHtml({ selectedId, category = 'abstract', prefix = 'av' }) {
  const list = getAvatarsByCategory(category);
  return `
    <div class="space-y-2" data-av-gallery="${prefix}">
      <div class="flex items-center justify-between gap-1">
        <div class="inline-flex items-center gap-0.5 p-0.5 rounded-xl border text-[11px] shrink-0" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          ${AVATAR_CATEGORIES.map((c) => {
            const active = c.id === category;
            return `
              <button type="button" data-av-cat="${c.id}"
                class="${prefix}-cat-btn btn-press px-2 py-1 rounded-lg font-bold transition-all whitespace-nowrap"
                style="${active ? 'background: var(--surface); color: var(--brand); box-shadow: 0 1px 2px rgba(15,23,42,0.08)' : 'color: var(--ink-muted)'}">
                ${c.label}
              </button>
            `;
          }).join('')}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" id="${prefix}-rand-btn" title="随机换头像"
            class="btn-press px-2 py-1 rounded-lg text-[11px] font-bold border whitespace-nowrap"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)">
            🎲 随机
          </button>
          <button type="button" id="${prefix}-upload-btn" title="从相册上传照片"
            class="btn-press btn-soft-brand px-2 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap">
            📷 相册
          </button>
        </div>
      </div>

      <div class="grid grid-cols-5 gap-1.5 max-h-[236px] overflow-y-auto py-0.5 pr-0.5">
        ${list.map((av) => {
          const active = selectedId === av.id;
          return `
            <button type="button" data-av-id="${av.id}"
              class="${prefix}-pick-btn btn-press p-1 rounded-xl border-2 flex flex-col items-center gap-0.5 transition-transform ${active ? 'scale-[1.03]' : 'opacity-90 hover:opacity-100'}"
              style="${active ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent; background: var(--surface-subtle)'}">
              <div class="w-11 h-11 rounded-lg overflow-hidden shadow-2xs">${getAvatarSvg(av.id)}</div>
              <span class="text-[10px] font-semibold leading-tight truncate max-w-full" style="color: ${active ? 'var(--brand)' : 'var(--ink-muted)'}">${av.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function bindAvatarGallery(container, { prefix = 'av', onCategory, onPick, onRandom, onUpload }) {
  container.querySelectorAll(`.${prefix}-cat-btn`).forEach((b) => {
    b.addEventListener('click', () => {
      playSfx('tap');
      onCategory(b.dataset.avCat);
    });
  });
  container.querySelectorAll(`.${prefix}-pick-btn`).forEach((b) => {
    b.addEventListener('click', () => {
      playChime('tap');
      onPick(b.dataset.avId);
    });
  });
  const randBtn = document.getElementById(`${prefix}-rand-btn`);
  if (randBtn) {
    randBtn.addEventListener('click', () => {
      playSfx('dice');
      onRandom();
    });
  }
  const upBtn = document.getElementById(`${prefix}-upload-btn`);
  if (upBtn) upBtn.addEventListener('click', onUpload);
}

const FUN_NICKNAMES = [
  '摸鱼牌王', '炸弹专业户', '稳如卡皮巴拉', '牌桌显眼包',
  '今晚买单王', '清场小能手', '天选大地主', '顺子收割机',
  '牌桌慈善家', '绝地翻盘王', '顺风局战神', '发牌姬本姬',
  '偷塔老六', '欧气爆棚哥', '淡定水豚君', '王炸收藏家'
];

function pickRandomNickname(cur = '') {
  const pool = FUN_NICKNAMES.filter((n) => n !== cur);
  return pool[Math.floor(Math.random() * pool.length)] || FUN_NICKNAMES[0];
}

// ============================================================
// VIEW A: LOBBY
// ============================================================
function renderLobbyView(root) {
  let pickedAvatar = profile.avatar;
  let avCategory = AVATARS.find((a) => a.id === pickedAvatar)?.category || 'abstract';

  const paint = () => {
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-6 pb-8 select-none">
          <div class="absolute right-4 top-5 pointer-events-none opacity-15 flex -space-x-3" aria-hidden="true">
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold -rotate-12">♠A</div>
            <div class="w-11 h-14 rounded-xl border border-white/50 bg-white/15 flex flex-col items-center justify-center text-sm font-bold rotate-6 translate-y-1">♥K</div>
          </div>

          <div class="relative z-10 flex items-start justify-between gap-2">
            <div class="space-y-1.5">
              <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-xs font-medium">
                ${iconSvg('Sparkles', 12)}
                <span>免登录 · 扫码实时联机</span>
              </div>
              <h1 class="text-2xl font-extrabold tracking-tight pt-0.5">多人打牌记分</h1>
              <p class="text-xs opacity-80">多人数围坐牌桌 · 爆款表情包头像 · 随机趣味语音</p>
            </div>
            <button id="btn-lobby-theme" type="button" title="切换皮肤主题"
              class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0" aria-label="切换皮肤">
              ${iconSvg('Palette', 17)}
            </button>
          </div>
        </header>

        <main class="flex-1 px-4 -mt-4 pb-5 space-y-3.5 relative z-10">
          <section class="kpi-bridge rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3">
              <button id="btn-lobby-upload-av" type="button" title="点我从相册上传头像"
                class="btn-press relative w-14 h-14 rounded-2xl overflow-hidden border-2 shadow-sm shrink-0 group" style="border-color: var(--brand)">
                ${getAvatarSvg(pickedAvatar)}
                <span class="absolute inset-x-0 bottom-0 py-0.5 text-[10px] font-bold text-white text-center" style="background: rgba(15,23,42,0.62)">相册</span>
              </button>
              <div class="flex-1 min-w-0">
                <label class="text-xs font-medium block mb-1" style="color: var(--ink-muted)">我的牌桌昵称（下次打开自动记住）</label>
                <div class="flex items-center gap-1.5">
                  <input id="lobby-name-inp" type="text" maxlength="16" value="${escapeHtml(profile.name)}" placeholder="输入昵称（如：祥、林66）"
                    class="flex-1 min-w-0 px-3.5 py-2 rounded-xl text-sm font-bold border focus:outline-none"
                    style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
                  <button id="btn-lobby-rand-name" type="button" title="随机生成搞笑牌桌昵称"
                    class="btn-press w-9 h-9 rounded-xl border flex items-center justify-center text-base shrink-0"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">🎲</button>
                </div>
              </div>
            </div>

            ${buildAvatarGalleryHtml({ selectedId: pickedAvatar, category: avCategory, prefix: 'lav' })}

            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium" style="color: var(--ink-muted)">开桌人数（按人数自动围坐排位）</span>
                <span class="font-bold" style="color: var(--brand)">${lobbySeatCount} 人桌</span>
              </div>
              <div class="grid grid-cols-5 gap-1.5">
                ${SEAT_PRESETS.map((sp) => {
                  const active = lobbySeatCount === sp.count;
                  return `
                    <button type="button" data-seat-count="${sp.count}"
                      class="btn-seat-count btn-press py-2 rounded-xl border-2 text-center transition-all"
                      style="${active ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink)'}">
                      <div class="text-xs font-extrabold leading-tight">${sp.label}</div>
                      <div class="text-[10px] mt-0.5 leading-tight" style="color: ${active ? 'var(--brand)' : 'var(--ink-muted)'}">${sp.sub}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <button id="btn-create-room" type="button" ${busy ? 'disabled' : ''}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
              ${iconSvg('QrCode', 17)}
              <span>${busy ? '正在创建房间…' : `开 ${lobbySeatCount} 人桌（生成二维码）`}</span>
            </button>
          </section>

          <section class="card-surface rounded-2xl p-4 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-sm font-bold">输入房号或粘贴邀请链接加入</span>
              <span class="text-[11px]" style="color: var(--ink-muted)">自动识别房号</span>
            </div>
            <div class="flex items-center gap-2">
              <input id="join-code-inp" type="text" placeholder="输入 8 位房号或粘贴微信邀请文案…"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-bold tracking-wide num border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-join-code" type="button" ${busy ? 'disabled' : ''}
                class="btn-press btn-soft-brand px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">
                进房
              </button>
            </div>
          </section>

          <section class="card-surface rounded-2xl p-3.5 space-y-2.5">
            <div class="flex items-center justify-between text-xs font-semibold" style="color: var(--ink-muted)">
              <span class="inline-flex items-center gap-1.5">${iconSvg('Palette', 15)}<span>牌桌皮肤</span></span>
              <span class="text-[11px] opacity-80">三套棋牌室主题一键切换</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5">
              ${THEMES.map((t) => `
                <button type="button" data-pick-theme="${t.id}"
                  class="btn-pick-theme btn-press py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 whitespace-nowrap"
                  style="${currentTheme === t.id ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">
                  <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background: ${t.swatch}"></span>
                  <span>${t.name}</span>
                </button>
              `).join('')}
            </div>
          </section>

          ${recentRooms.length > 0 ? `
            <section class="card-surface rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold">最近去过的房间</span>
                <span class="text-xs" style="color: var(--ink-muted)">点击秒进</span>
              </div>
              <div class="space-y-2">
                ${recentRooms.slice(0, 6).map((r) => `
                  <div class="w-full p-2.5 pl-3 rounded-xl border flex items-center justify-between gap-2"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <button type="button" data-reenter="${escapeHtml(r.roomCode)}" class="btn-reenter btn-press flex-1 min-w-0 text-left flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="text-sm font-bold truncate">${escapeHtml(r.name)}</div>
                        <div class="text-xs mt-0.5 num" style="color: var(--ink-muted)">房号 ${escapeHtml(formatCodeSpaced(r.roomCode))} · ${r.seatsCount} 人</div>
                      </div>
                      <span class="inline-flex items-center gap-0.5 text-xs font-bold shrink-0" style="color: var(--brand)">进入 ${iconSvg('ChevronRight', 14)}</span>
                    </button>
                    <button type="button" data-rm-recent="${escapeHtml(r.roomCode)}" title="移出最近记录"
                      class="btn-rm-recent btn-press w-7 h-7 rounded-lg flex items-center justify-center shrink-0 opacity-60 hover:opacity-100"
                      style="color: var(--ink-muted)">${iconSvg('X', 14)}</button>
                  </div>
                `).join('')}
              </div>
            </section>
          ` : ''}
        </main>
      </div>
    `;

    const nameInp = document.getElementById('lobby-name-inp');
    nameInp.addEventListener('change', () => {
      profile.name = nameInp.value.trim();
      saveProfile();
    });
    document.getElementById('btn-lobby-rand-name').addEventListener('click', () => {
      const nextName = pickRandomNickname(nameInp.value.trim());
      nameInp.value = nextName;
      profile.name = nextName;
      saveProfile();
      playSfx('dice');
    });
    const doUploadLobby = () => {
      profile.name = nameInp.value.trim();
      triggerAvatarFilePicker((url) => {
        pickedAvatar = url;
        profile.avatar = url;
        saveProfile();
        paint();
      });
    };
    document.getElementById('btn-lobby-upload-av').addEventListener('click', doUploadLobby);
    bindAvatarGallery(root, {
      prefix: 'lav',
      onCategory: (cat) => { profile.name = nameInp.value.trim(); avCategory = cat; paint(); },
      onPick: (id) => {
        profile.name = nameInp.value.trim();
        pickedAvatar = id;
        profile.avatar = id;
        saveProfile();
        paint();
      },
      onRandom: () => {
        profile.name = nameInp.value.trim();
        pickedAvatar = pickRandomAvatar(pickedAvatar);
        avCategory = AVATARS.find((a) => a.id === pickedAvatar)?.category || 'abstract';
        profile.avatar = pickedAvatar;
        saveProfile();
        paint();
      },
      onUpload: doUploadLobby
    });

    document.getElementById('btn-lobby-theme').addEventListener('click', cycleTheme);
    root.querySelectorAll('.btn-seat-count').forEach((b) => {
      b.addEventListener('click', () => {
        profile.name = nameInp.value.trim();
        lobbySeatCount = Number(b.dataset.seatCount) || 4;
        playSfx('tap');
        paint();
      });
    });
    root.querySelectorAll('.btn-pick-theme').forEach((b) => {
      b.addEventListener('click', () => { applyTheme(b.dataset.pickTheme); playChime('tap'); paint(); });
    });
    document.getElementById('btn-create-room').addEventListener('click', () => {
      createNewRoom(nameInp.value.trim() || '房主', pickedAvatar, lobbySeatCount);
    });
    const extractRoomCode = (raw) => {
      const s = String(raw || '').trim();
      const urlMatch = s.match(/[?&]room=(\d{6,10})/i);
      if (urlMatch) return urlMatch[1];
      const numMatch = s.match(/\b(\d{6,10})\b/);
      if (numMatch) return numMatch[1];
      return s.replace(/\D/g, '');
    };
    const joinInp = document.getElementById('join-code-inp');
    joinInp.addEventListener('paste', () => {
      setTimeout(() => {
        const extracted = extractRoomCode(joinInp.value);
        if (extracted.length >= 6 && extracted.length <= 10 && joinInp.value.trim() !== extracted) {
          joinInp.value = extracted;
          showToast(`已自动识别房号：${extracted}`);
        }
      }, 10);
    });
    const doJoin = () => {
      const code = extractRoomCode(joinInp.value);
      if (code.length < 6 || code.length > 10) { showToast('请输入 6–10 位数字房间号或粘贴邀请链接'); return; }
      profile.name = nameInp.value.trim();
      profile.avatar = pickedAvatar;
      saveProfile();
      openRoomByCode(code);
    };
    document.getElementById('btn-join-code').addEventListener('click', doJoin);
    joinInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });
    root.querySelectorAll('.btn-reenter').forEach((b) => {
      b.addEventListener('click', () => openRoomByCode(b.dataset.reenter));
    });
    root.querySelectorAll('.btn-rm-recent').forEach((b) => {
      b.addEventListener('click', () => {
        const code = b.dataset.rmRecent;
        recentRooms = recentRooms.filter((r) => r.roomCode !== code);
        safeSet(RECENT_KEY, JSON.stringify(recentRooms));
        playSfx('tap');
        paint();
      });
    });
  };

  paint();
}

// ============================================================
// VIEW B: INVITE JOIN
// ============================================================
function renderInviteJoinView(root) {
  let pickedAvatar = profile.avatar;
  let avCategory = AVATARS.find((a) => a.id === pickedAvatar)?.category || 'abstract';
  const virtualSeats = (activeRoom?.seats || []).filter((s) => s.isVirtual);
  const isFullWithVirtual = (activeRoom?.seats?.length || 0) >= (activeRoom?.maxSeats || 4) && virtualSeats.length > 0;
  let claimSeatId = isFullWithVirtual ? virtualSeats[0].id : '';

  const paint = () => {
    const seatsNow = activeRoom.seats || [];
    const scoresNow = computeScores(activeRoom);
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-7 pb-10 text-center space-y-1.5">
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full glass-pill text-xs font-semibold num">
            <span>房号 ${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}</span>
            <span>·</span>
            <span>${seatsNow.length}/${activeRoom.maxSeats || 4} 人在座</span>
          </div>
          <h1 class="text-xl font-extrabold tracking-tight pt-1">${escapeHtml(activeRoom.name)}</h1>
          <p class="text-xs opacity-85">填好昵称挑个爆款表情包头像，下次打开自动记住</p>
        </header>

        <main class="flex-1 px-4 -mt-5 pb-6 flex flex-col justify-start relative z-10">
          <section class="kpi-bridge rounded-2xl p-5 space-y-4">
            <div class="text-center space-y-1.5">
              <div class="flex items-center justify-center -space-x-2">
                ${seatsNow.slice(0, 6).map((s) => `
                  <div class="w-12 h-12 rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color: var(--surface)" title="${escapeHtml(s.name)}">${getAvatarSvg(s.avatar)}</div>
                `).join('')}
              </div>
              <div class="text-xs truncate px-2" style="color: var(--ink-muted)">
                已在座：${seatsNow.map((s) => escapeHtml(s.name)).join('、') || '等你开局'}
              </div>
            </div>

            ${virtualSeats.length > 0 ? `
              <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: color-mix(in srgb, var(--amber) 38%, var(--border-soft))">
                <div class="text-xs font-bold flex items-center justify-between gap-2">
                  <span>🪑 认领线下代记位（直接继承积分）</span>
                  ${!isFullWithVirtual ? `<button type="button" data-claim-id="" class="btn-claim-seat text-[11px] font-semibold ${!claimSeatId ? 'underline' : 'opacity-65'}" style="color: var(--brand)">开新座位</button>` : ''}
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                  ${virtualSeats.map((vs) => {
                    const active = claimSeatId === vs.id;
                    const sc = scoresNow[vs.id] || 0;
                    return `
                      <button type="button" data-claim-id="${escapeHtml(vs.id)}" class="btn-claim-seat btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold"
                        style="${active ? 'border-color: var(--amber); background: var(--amber-soft); color: var(--amber)' : 'border-color: var(--border-soft); background: var(--surface); color: var(--ink)'}">
                        <span class="w-5 h-5 rounded-md overflow-hidden shrink-0">${getAvatarSvg(vs.avatar)}</span>
                        <span>${escapeHtml(vs.name)}</span>
                        <span class="num text-[11px] opacity-80">${formatSigned(sc)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}

            <div class="flex items-center gap-3">
              <button id="btn-invite-upload-av" type="button" title="从相册上传头像"
                class="btn-press relative w-14 h-14 rounded-2xl overflow-hidden border-2 shrink-0 shadow-xs" style="border-color: var(--brand)">
                ${getAvatarSvg(pickedAvatar)}
                <span class="absolute inset-x-0 bottom-0 py-0.5 text-[10px] font-bold text-white text-center" style="background: rgba(15,23,42,0.62)">相册</span>
              </button>
              <div class="flex-1 min-w-0 space-y-1">
                <label class="text-xs font-medium block" style="color: var(--ink-muted)">输入你的昵称</label>
                <div class="flex items-center gap-1.5">
                  <input id="invite-name-inp" type="text" maxlength="16" value="${escapeHtml(profile.name)}" placeholder="如：玩家${seatsNow.length + 1}"
                    class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                    style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
                  <button id="btn-invite-rand-name" type="button" title="随机生成搞笑牌桌昵称"
                    class="btn-press w-10 h-10 rounded-xl border flex items-center justify-center text-base shrink-0"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">🎲</button>
                </div>
              </div>
            </div>

            ${buildAvatarGalleryHtml({ selectedId: pickedAvatar, category: avCategory, prefix: 'iav' })}

            <button id="btn-confirm-join" type="button" ${busy ? 'disabled' : ''}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${busy ? '正在入座…' : claimSeatId ? `认领「${escapeHtml(virtualSeats.find((v) => v.id === claimSeatId)?.name || '代记位')}」并入座` : '立即入座'}
            </button>
            <button id="btn-cancel-join" type="button" class="w-full text-center text-xs font-medium hover:underline" style="color: var(--ink-muted)">
              返回大厅
            </button>
          </section>
        </main>
      </div>
    `;

    const nameInp = document.getElementById('invite-name-inp');
    document.getElementById('btn-invite-rand-name').addEventListener('click', () => {
      const nextName = pickRandomNickname(nameInp.value.trim());
      nameInp.value = nextName;
      profile.name = nextName;
      saveProfile();
      playSfx('dice');
    });
    root.querySelectorAll('.btn-claim-seat').forEach((b) => {
      b.addEventListener('click', () => {
        profile.name = nameInp.value.trim();
        claimSeatId = b.dataset.claimId || '';
        playSfx('tap');
        paint();
      });
    });
    const doUploadInvite = () => {
      profile.name = nameInp.value.trim();
      triggerAvatarFilePicker((url) => {
        pickedAvatar = url;
        profile.avatar = url;
        saveProfile();
        paint();
      });
    };
    document.getElementById('btn-invite-upload-av').addEventListener('click', doUploadInvite);
    bindAvatarGallery(root, {
      prefix: 'iav',
      onCategory: (cat) => { profile.name = nameInp.value.trim(); avCategory = cat; paint(); },
      onPick: (id) => {
        profile.name = nameInp.value.trim();
        pickedAvatar = id;
        profile.avatar = id;
        saveProfile();
        paint();
      },
      onRandom: () => {
        profile.name = nameInp.value.trim();
        pickedAvatar = pickRandomAvatar(pickedAvatar);
        avCategory = AVATARS.find((a) => a.id === pickedAvatar)?.category || 'abstract';
        profile.avatar = pickedAvatar;
        saveProfile();
        paint();
      },
      onUpload: doUploadInvite
    });
    const submitJoin = () => confirmJoinRoom(activeRoom.roomCode, nameInp.value.trim(), pickedAvatar, claimSeatId);
    document.getElementById('btn-confirm-join').addEventListener('click', submitJoin);
    nameInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitJoin(); });
    document.getElementById('btn-cancel-join').addEventListener('click', leaveToLobby);
  };

  paint();
}

// ============================================================
// VIEW C: ACTIVE ROOM (WITH ALL 5 FUN FEATURES CLEANLY INTEGRATED)
// ============================================================
function renderTitlePill(titleObj) {
  if (!titleObj) return '';
  const styles = {
    amber: 'background: var(--amber-soft); color: var(--amber);',
    red: 'background: var(--pos-red-soft); color: var(--pos-red);',
    green: 'background: var(--neg-green-soft); color: var(--neg-green);',
    brand: 'background: var(--brand-soft); color: var(--brand);',
    muted: 'background: var(--surface-subtle); color: var(--ink-muted);'
  };
  return `<span class="px-1.5 py-[1px] rounded-md text-xs font-bold leading-tight shrink-0" style="${styles[titleObj.tone] || styles.muted}">${escapeHtml(titleObj.text)}</span>`;
}

function renderRoomView(root) {
  const seats = getSeats();
  const transfers = getTransfers();
  const onlineSet = new Set(activeRoom.onlineIds || []);
  const metrics = computeMetrics();
  const series = computeSeries();
  const titles = computePlayerTitles(seats, metrics, transfers, series);
  const maxAbs = Math.max(1, ...seats.map((s) => Math.abs(metrics[s.id]?.score || 0)));
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const topSeat = sorted[0];
  const topScore = topSeat ? metrics[topSeat.id].score : 0;
  const leaderId = topScore > 0 ? topSeat.id : null;

  const potBalance = round2(activeRoom.potBalance || 0);
  const showPot = Boolean(activeRoom.potEnabled || potBalance > 0);
  const totalSum = round2(seats.reduce((sum, s) => sum + (metrics[s.id]?.score || 0), 0) + potBalance);
  const balanced = Math.abs(totalSum) < 0.01;
  const lastTx = transfers.length ? transfers[transfers.length - 1] : null;
  const canUndoLast = canUndoTransfer(lastTx);

  root.innerHTML = `
    <div class="phone-shell min-h-[100dvh] sm:min-h-0 flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">

      <!-- SLEEK TOP HEADER (Row 1) -->
      <header class="hero-header rounded-b-[22px] px-3.5 py-2.5 select-none">
        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]" aria-hidden="true" viewBox="0 0 460 120" preserveAspectRatio="xMidYMid slice">
          <text x="26" y="64" font-size="48" fill="currentColor" transform="rotate(-14 26 64)">♠</text>
          <text x="395" y="96" font-size="48" fill="currentColor" transform="rotate(-12 395 96)">♦</text>
        </svg>

        <div class="relative z-10 flex items-center justify-between gap-2">
          <button id="btn-home" type="button" title="返回房间大厅"
            class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0 focus:outline-none" aria-label="房间大厅">
            ${iconSvg('Home', 16)}
          </button>

          <button id="btn-open-qr-top" type="button" title="点击显示房间二维码"
            class="btn-press flex-1 min-w-0 flex flex-col items-center px-1.5 py-0.5 rounded-xl hover:bg-black/10">
            <h1 class="text-[15px] font-extrabold tracking-tight truncate max-w-full leading-tight">${escapeHtml(activeRoom.name)}</h1>
            <span class="text-[11px] opacity-90 flex items-center gap-1 mt-0.5 leading-none">
              <span class="w-1.5 h-1.5 rounded-full inline-block ${wsConnected ? 'pulse-dot' : ''}" style="background: ${wsConnected ? '#4ade80' : '#fbbf24'}"></span>
              <span>${wsConnected ? `${seats.length}/${activeRoom.maxSeats || 4}人` : '重连中'}</span>
              <span class="opacity-50">·</span>
              <span class="inline-flex items-center gap-0.5 font-semibold">${iconSvg('QrCode', 10)} 扫码进房</span>
            </span>
          </button>

          <div class="glass-pill flex items-center rounded-full h-9 px-1 shrink-0">
            <button id="btn-theme-cycle" type="button" title="切换皮肤主题"
              class="btn-press w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="切换皮肤">
              ${iconSvg('Palette', 14)}
            </button>
            <span class="w-px h-3.5 bg-current opacity-20"></span>
            <button id="btn-voice-toggle" type="button" role="switch" aria-checked="${isSoundEnabled()}" title="${isSoundEnabled() ? '点击静音' : '点击开启语音音效'}"
              class="btn-press w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10 ${isSoundEnabled() ? '' : 'opacity-50'}" aria-label="声音开关">
              ${isSoundEnabled() ? iconSvg('Volume2', 14) : iconSvg('VolumeX', 14)}
            </button>
            <span class="w-px h-3.5 bg-current opacity-20"></span>
            <button id="btn-room-menu" type="button" title="房间设置与调座"
              class="btn-press w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="房间设置">
              ${iconSvg('SlidersHorizontal', 14)}
            </button>
          </div>
        </div>
      </header>

      <!-- UNIFIED TAB + LAYOUT ROW (Row 2) -->
      <div class="px-3.5 pt-2 pb-1.5 flex items-center gap-2" data-no-swipe>
        <div class="flex-1 min-w-0 grid grid-cols-3 gap-0.5 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <button type="button" data-rtab="0" class="btn-rtab py-1.5 rounded-xl font-bold transition-all"
            style="${activeRoomTab === 0 ? 'background: var(--surface); color: var(--ink); box-shadow: 0 2px 8px -3px rgba(15,23,42,0.16)' : 'color: var(--ink-muted)'}">
            ♠ 牌桌
          </button>
          <button type="button" data-rtab="1" class="btn-rtab py-1.5 rounded-xl font-bold transition-all inline-flex items-center justify-center gap-1"
            style="${activeRoomTab === 1 ? 'background: var(--surface); color: var(--ink); box-shadow: 0 2px 8px -3px rgba(15,23,42,0.16)' : 'color: var(--ink-muted)'}">
            <span>📜 流水</span>
            ${transfers.length > 0 ? `<span class="text-[10px] px-1.5 py-[1px] rounded-full num font-extrabold" style="background: var(--brand-soft); color: var(--brand)">${transfers.length}</span>` : ''}
          </button>
          <button type="button" data-rtab="2" class="btn-rtab py-1.5 rounded-xl font-bold transition-all"
            style="${activeRoomTab === 2 ? 'background: var(--surface); color: var(--ink); box-shadow: 0 2px 8px -3px rgba(15,23,42,0.16)' : 'color: var(--ink-muted)'}">
            📈 走势
          </button>
        </div>

        <button id="btn-layout-toggle" type="button" title="切换围坐牌桌 / 列表模式"
          class="toolbar-chip btn-press px-2.5 py-2 rounded-2xl text-xs font-bold shrink-0 whitespace-nowrap">
          ${layoutMode === 'table' ? '🪑 围坐' : '☰ 列表'}
        </button>

        ${seats.length < (activeRoom.maxSeats || 4) ? `
          <button id="btn-add-seat" type="button" title="邀请或添加代记位"
            class="toolbar-chip-accent btn-press w-9 h-9 rounded-2xl flex items-center justify-center shrink-0">
            ${iconSvg('UserPlus', 15)}
          </button>
        ` : ''}
      </div>

      ${!wsConnected && wsReconnectAttempts > 0 ? `
        <div class="px-3.5 pb-1">
          <button id="btn-force-resync" type="button" class="btn-press w-full py-1.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-between gap-2"
            style="background: var(--amber-soft); border-color: color-mix(in srgb, var(--amber) 38%, transparent); color: var(--amber)">
            <span>⚠️ 实时连接中断，正在自动重连…</span>
            <span class="underline shrink-0">立即同步</span>
          </button>
        </div>
      ` : ''}

      ${(() => {
        const roomPending = getRoomPendingTransfers(activeRoom.roomCode);
        if (!roomPending.length) return '';
        return `
          <div class="px-3.5 pb-1">
            <div class="w-full py-1.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-between gap-2"
              style="background: var(--brand-soft); border-color: color-mix(in srgb, var(--brand) 38%, transparent); color: var(--brand)">
              <span class="truncate">⏳ 弱网待补发 ${roomPending.length} 笔（${escapeHtml(roomPending[0].summary || '记分')}）</span>
              <div class="flex items-center gap-2 shrink-0">
                <button id="btn-flush-pending" type="button" class="btn-press underline font-extrabold">立即重发</button>
                <button id="btn-clear-pending" type="button" class="btn-press opacity-75 hover:opacity-100">取消</button>
              </div>
            </div>
          </div>
        `;
      })()}

      <!-- SWIPEABLE 3-PAGE ROOM VIEWPORT -->
      <div id="room-swipe-viewport" class="swipe-viewport flex-1">
        <div id="room-swipe-track" class="swipe-track" style="transform: translate3d(-${activeRoomTab * 33.333333}%, 0, 0);">

          <!-- ==================== PANE 0: 牌桌记分 (支持 2-8 人俯视围坐 / 列表) ==================== -->
          <div class="swipe-pane ${activeRoomTab !== 0 ? 'is-inactive' : ''} px-3.5 pb-24 space-y-2">
            ${layoutMode === 'table'
              ? buildPokerTableViewHtml({ seats, metrics, titles, onlineSet, leaderId, potBalance, showPot })
              : `
                ${showPot ? `
                  <div class="pt-1">
                    <div class="pot-banner rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2">
                      <div class="flex items-center gap-2">
                        <span class="w-8 h-8 rounded-xl flex items-center justify-center" style="background: var(--amber-soft); color: var(--amber)">${iconSvg('Coins', 17)}</span>
                        <div>
                          <div class="text-xs font-semibold" style="color: var(--amber)">公池锅底</div>
                          <div class="text-base font-extrabold num leading-tight">${potBalance} 分</div>
                        </div>
                      </div>
                      <div class="flex items-center gap-1.5 flex-wrap">
                        ${([[1, 2, 5], [2, 5, 10], [5, 10, 20]][Math.max(0, Math.min(2, Number(safeGet('poker_cn_preset_tier_v1')) || 0))] || [1, 2, 5]).map((a) => `
                          <button type="button" data-pot-ante="${a}" class="btn-pot-ante btn-press px-2 py-1.5 rounded-lg text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">全员+${a}</button>
                        `).join('')}
                        <button type="button" id="btn-pot-sweep" ${potBalance <= 0 ? 'disabled' : ''} class="btn-press btn-brand px-2.5 py-1.5 rounded-lg text-xs font-bold">收/分锅底</button>
                      </div>
                    </div>
                  </div>
                ` : ''}

                <!-- COLUMN LABELS -->
                <div class="grid grid-cols-[1fr_72px_82px] sm:grid-cols-[1fr_84px_88px] items-center px-2.5 sm:px-3.5 pt-1.5 pb-0.5 gap-1.5 sm:gap-2 text-xs font-medium select-none" style="color: var(--ink-muted)">
                  <div>玩家 · 右滑快操作 / 点头像</div>
                  <div class="text-center">得分</div>
                  <div class="text-right pr-2">操作</div>
                </div>

                <!-- PLAYER CARDS (WITH RIGHT-SWIPE QUICK ACTION TRAY) -->
                <div class="space-y-2.5">
                  ${seats.map((s) => {
                    const m = metrics[s.id] || { score: 0, inCount: 0, outCount: 0, streak: 0, lastDelta: null };
                    const isSelf = s.id === profile.id;
                    const isRoomOwner = s.id === activeRoom.hostId;
                    const isDealer = s.id === activeRoom.dealerId;
                    const isLeader = leaderId === s.id;
                    const isOnline = onlineSet.has(s.id);
                    const col = scoreColor(m.score);
                    const flash = flashDeltas[s.id];
                    const titleObj = titles[s.id];
                    const barPct = m.score === 0 ? 0 : Math.max(8, Math.round((Math.abs(m.score) / maxAbs) * 100));
                    const isTrayOpen = !isSelf && openSwipeCardId === s.id;

                    let cornerBadge = '';
                    if (isSelf) {
                      cornerBadge = `<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold shadow-xs whitespace-nowrap" style="background: var(--brand); color: var(--brand-ink)">自己</span>`;
                    } else if (isRoomOwner) {
                      cornerBadge = `<span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-xs leading-tight font-bold badge-host shadow-xs whitespace-nowrap">房主</span>`;
                    }

                    let statusTxt = s.isVirtual ? '代记位' : isOnline ? '在线' : '离线';
                    let subHtml = `<span class="text-xs inline-flex items-center gap-1" style="color: var(--ink-muted)">${!s.isVirtual ? `<span class="w-1.5 h-1.5 rounded-full inline-block" style="background:${isOnline ? 'var(--neg-green)' : 'var(--border-soft)'}"></span>` : ''}${isSelf && isRoomOwner ? '房主 · ' : ''}${statusTxt}</span>`;
                    if (m.streak >= 2) {
                      subHtml = `<span class="text-xs font-semibold inline-flex items-center gap-0.5" style="color: var(--amber)">${iconSvg('Flame', 12)} ${m.streak}连收</span>`;
                    } else if (m.lastDelta !== null) {
                      subHtml = `<span class="text-xs num" style="color: var(--ink-muted)">上笔 <strong style="color:${scoreColor(m.lastDelta)}">${formatSigned(m.lastDelta)}</strong></span>`;
                    }

                    const cardInner = `
                      <article data-card-id="${escapeHtml(s.id)}" class="player-card card-swipe-front ${isSelf ? 'player-card-self' : ''} ${isLeader && !isSelf ? 'player-card-leader' : ''} rounded-2xl relative overflow-hidden"
                        style="${isTrayOpen ? 'transform: translate3d(204px, 0, 0);' : ''}">
                        <div class="${isSelf ? 'flex items-center justify-between' : 'grid grid-cols-[1fr_72px_76px] sm:grid-cols-[1fr_84px_82px] items-center'} px-3 sm:px-3.5 py-3.5 gap-2">
                          <button type="button" data-seat-profile="${escapeHtml(s.id)}" class="btn-seat-profile flex items-center gap-2.5 sm:gap-3 min-w-0 ${isSelf ? 'flex-1' : ''} text-left focus:outline-none group">
                            <div class="relative w-12 h-12 rounded-2xl shrink-0 border-2 shadow-xs" style="border-color: ${!s.isVirtual && isOnline ? 'color-mix(in srgb, var(--neg-green) 55%, var(--border-soft))' : 'var(--border-soft)'}">
                              <div class="w-full h-full rounded-[14px] overflow-hidden">${getAvatarSvg(s.avatar)}</div>
                              ${isLeader ? `
                                <span title="当前领跑" class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: var(--surface); border-color: var(--gold-ring); color: var(--amber)">
                                  ${iconSvg('Crown', 12)}
                                </span>
                              ` : ''}
                              ${isDealer ? `
                                <span title="当前庄家" class="absolute -top-2 -right-1.5 w-5 h-5 rounded-full text-xs font-extrabold flex items-center justify-center shadow-xs badge-host">庄</span>
                              ` : ''}
                              ${cornerBadge}
                            </div>
                            <div class="min-w-0 flex-1 space-y-0.5">
                              <div class="flex items-center gap-1.5 min-w-0">
                                <span class="text-sm font-extrabold truncate group-hover:underline">${escapeHtml(s.name)}</span>
                                ${renderTitlePill(titleObj)}
                              </div>
                              <div class="truncate">${subHtml}</div>
                            </div>
                          </button>

                          ${isSelf
                            ? `<div class="shrink-0 relative">
                                <span class="inline-flex items-center justify-center px-3.5 py-1.5 rounded-2xl text-2xl font-black num tracking-tight leading-none ${flash ? 'score-bump' : ''}"
                                  style="background: ${m.score > 0 ? 'var(--pos-red-soft)' : m.score < 0 ? 'var(--neg-green-soft)' : 'var(--surface-subtle)'}; color: ${col}">${formatSigned(m.score)}</span>
                                ${flash ? `<span class="delta-pop absolute -top-4 right-0 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${scoreColor(flash)}">${formatSigned(flash)}</span>` : ''}
                              </div>`
                            : `<div class="text-center relative">
                                <div class="text-2xl font-extrabold num tracking-tight leading-none ${flash ? 'score-bump' : ''}" style="color: ${col}">${formatSigned(m.score)}</div>
                                ${flash ? `<span class="delta-pop absolute -top-4 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${scoreColor(flash)}">${formatSigned(flash)}</span>` : ''}
                              </div>
                              <div class="flex justify-end">
                                <button type="button" data-give-to="${escapeHtml(s.id)}" class="btn-give btn-give-pill btn-press w-[74px] sm:w-[80px] py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1">${iconSvg('Send', 12)}<span>给分</span></button>
                              </div>`
                          }
                        </div>
                        <div class="h-[3px] w-full" style="background: var(--surface-subtle)">
                          <div class="h-full transition-all duration-300 rounded-r-full" style="width:${barPct}%; background:${col}; opacity:${m.score === 0 ? 0 : 0.78};"></div>
                        </div>
                      </article>
                    `;

                    if (isSelf) return cardInner;
                    const swipeTier = Math.max(0, Math.min(2, Number(safeGet('poker_cn_preset_tier_v1')) || 0));
                    const swipeAmts = [[1, 5], [5, 10], [10, 20]][swipeTier] || [1, 5];
                    return `
                      <div class="card-swipe-wrap ${isTrayOpen ? 'is-open' : ''}" data-swipe-card-id="${escapeHtml(s.id)}">
                        <div class="card-swipe-tray">
                          <button type="button" data-qgive-id="${escapeHtml(s.id)}" data-qgive-amt="${swipeAmts[0]}"
                            class="btn-qgive btn-press h-11 px-2.5 rounded-xl text-xs font-extrabold btn-brand shrink-0">给+${swipeAmts[0]}</button>
                          <button type="button" data-qgive-id="${escapeHtml(s.id)}" data-qgive-amt="${swipeAmts[1]}"
                            class="btn-qgive btn-press h-11 px-2.5 rounded-xl text-xs font-extrabold btn-brand shrink-0">给+${swipeAmts[1]}</button>
                          <button type="button" data-qpoke-id="${escapeHtml(s.id)}" data-qpoke-type="tomato"
                            class="btn-qpoke btn-press w-11 h-11 rounded-xl text-xl flex items-center justify-center border shrink-0"
                            style="background: var(--surface); border-color: var(--border-soft)" title="砸番茄">🍅</button>
                          <button type="button" data-qpoke-id="${escapeHtml(s.id)}" data-qpoke-type="bomb"
                            class="btn-qpoke btn-press w-11 h-11 rounded-xl text-xl flex items-center justify-center border shrink-0"
                            style="background: var(--surface); border-color: var(--border-soft)" title="丢炸弹">💣</button>
                        </div>
                        ${cardInner}
                      </div>
                    `;
                  }).join('')}
                </div>
              `
            }

            <!-- ONE-TAP VOICE TAUNT & DANMAKU BAR -->
            <section class="pt-0.5" data-no-swipe>
              <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-fade-x py-1 pr-6">
                <button type="button" id="btn-quick-wild"
                  class="toolbar-chip-accent btn-press shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold">
                  <span>🎲</span>
                  <span>随机整活</span>
                </button>
                ${VOICE_TAUNTS.map((t) => `
                  <button type="button" data-quick-taunt="${t.key}"
                    class="btn-quick-taunt toolbar-chip btn-press shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold">
                    <span>${t.emoji}</span>
                    <span>${t.label}</span>
                  </button>
                `).join('')}
                <button type="button" id="btn-open-danmaku"
                  class="toolbar-chip-accent btn-press shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold">
                  <span>💬</span>
                  <span>发弹幕</span>
                </button>
              </div>
            </section>

            <!-- COMPACT LIVE ACTIVITY FEED CARD -->
            <section class="pt-0.5">
              <div class="card-surface rounded-2xl overflow-hidden">
                <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-2 h-2 rounded-full shrink-0" style="background: ${balanced ? 'var(--neg-green)' : 'var(--amber)'}"></span>
                    <span class="text-xs font-bold truncate">${balanced ? '牌桌动态 · 左滑看全部流水' : `牌桌动态 · 差额 ${formatSigned(totalSum)}`}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    ${lastTx && Array.isArray(lastTx.items) && lastTx.items.length > 0 && lastTx.items.every((it) => (it.fromId === POT_ID || Boolean(getSeat(it.fromId))) && (it.toId === POT_ID || Boolean(getSeat(it.toId))))
                      ? `<button id="btn-feed-repeat" type="button" title="按上一笔再记一次" class="btn-press inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold" style="background: var(--brand-soft); color: var(--brand)">⚡ 再记</button>`
                      : ''}
                    ${canUndoLast ? `<button id="btn-feed-undo" type="button" class="btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">${iconSvg('RotateCcw', 12)}<span>撤回</span></button>` : ''}
                    <button id="btn-feed-more" type="button" class="text-xs font-bold hover:underline" style="color: var(--brand)">流水 →</button>
                  </div>
                </div>
                <div class="p-3">
                  ${transfers.length === 0
                    ? `<div class="py-2 text-center space-y-2.5">
                        <div class="text-xs leading-relaxed" style="color: var(--ink-muted)">
                          ${seats.length < (activeRoom.maxSeats || 4)
                            ? `当前 ${seats.length}/${activeRoom.maxSeats || 4} 人已入座，点牌桌空位或下方二维码让牌友扫码秒进！`
                            : '牌友已全员就位！点牌友「给分」秒记账，点头像可查交手战绩或砸道具！'}
                        </div>
                        <button id="btn-feed-qr" type="button" class="btn-press btn-soft-brand px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5">
                          ${iconSvg('QrCode', 14)}
                          <span>打开房间二维码（${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}）</span>
                        </button>
                      </div>`
                    : `<div class="divide-y" style="border-color: var(--border-soft)">
                        ${transfers.slice(-3).reverse().map((tx, rIdx) => {
                          const realIdx = transfers.length - 1 - rIdx;
                          const items = tx.items || [];
                          let lineHtml = '';
                          if (items.every((x) => x.toId === POT_ID)) {
                            const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
                            lineHtml = `<span>下锅底 → <strong>🪙 公池锅底</strong> <strong class="num" style="color:var(--amber)">+${tot}分</strong></span>`;
                          } else if (items.length === 1 && items[0].fromId === POT_ID) {
                            lineHtml = `<strong>${escapeHtml(getSeatName(items[0].toId))}</strong> <span style="color: var(--ink-muted)">收走锅底</span> <strong class="num" style="color:${scoreColor(items[0].amount)}">+${items[0].amount}分</strong>`;
                          } else if (items.length > 1 && items.every((x) => x.fromId === POT_ID)) {
                            const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
                            const names = items.map((x) => escapeHtml(getSeatName(x.toId))).join(' &amp; ');
                            lineHtml = `<strong>${names}</strong> <span style="color: var(--ink-muted)">平分锅底</span> <strong class="num" style="color:${scoreColor(tot)}">共 ${tot}分</strong>`;
                          } else if (items.length === 1) {
                            const it = items[0];
                            lineHtml = `<strong>${escapeHtml(getSeatName(it.fromId))}</strong> <span style="color: var(--ink-muted)">给</span> <strong>${escapeHtml(getSeatName(it.toId))}</strong> <strong class="num" style="color:${scoreColor(it.amount)}">${it.amount}分</strong>`;
                          } else {
                            const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
                            const sameFrom = items.every((x) => x.fromId === items[0].fromId);
                            const sameTo = items.every((x) => x.toId === items[0].toId);
                            if (sameFrom) lineHtml = `<strong>${escapeHtml(getSeatName(items[0].fromId))}</strong> <span style="color: var(--ink-muted)">批量给 ${items.length} 人</span> <strong class="num" style="color:${scoreColor(-tot)}">共 ${tot}分</strong>`;
                            else if (sameTo) lineHtml = `<strong>${escapeHtml(getSeatName(items[0].toId))}</strong> <span style="color: var(--ink-muted)">收 ${items.length} 人</span> <strong class="num" style="color:${scoreColor(tot)}">+${tot}分</strong>`;
                            else if (items.length === 2 && !sameFrom && !sameTo) {
                              const each = items[0].amount === items[1].amount ? items[0].amount : null;
                              lineHtml = `<strong>${escapeHtml(getSeatName(items[0].toId))} &amp; ${escapeHtml(getSeatName(items[1].toId))}</strong> <span style="color: var(--ink-muted)">搭档胜</span> <strong class="num" style="color:${scoreColor(each || tot)}">${each ? `各+${each}分` : `+${tot}分`}</strong>`;
                            } else lineHtml = `<span>多人互转 ${items.length} 笔</span>`;
                          }
                          return `
                            <div class="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                              <div class="flex items-center gap-1.5 min-w-0 truncate">
                                <span class="px-1.5 py-0.5 rounded-md font-bold num shrink-0" style="background: var(--surface-subtle); color: var(--ink-muted)">#${realIdx + 1}</span>
                                <span class="truncate">${lineHtml}</span>
                                ${tx.tag ? `<span class="px-1.5 py-0.5 rounded-full font-semibold shrink-0" style="background: var(--brand-soft); color: var(--brand)">${escapeHtml(tx.tag)}</span>` : ''}
                              </div>
                              <span class="num shrink-0" style="color: var(--ink-muted)">${formatTime(tx.createdAt)}</span>
                            </div>
                          `;
                        }).join('')}
                      </div>`
                  }
                </div>
              </div>
            </section>
          </div>

          <!-- ==================== PANE 1: 完整给分流水 (右滑返回牌桌) ==================== -->
          <div class="swipe-pane ${activeRoomTab !== 1 ? 'is-inactive' : ''} px-3.5 pb-24 space-y-3">
            ${buildInlineLedgerHtml()}
          </div>

          <!-- ==================== PANE 2: 走势曲线与江湖榜 (右滑返回流水) ==================== -->
          <div class="swipe-pane ${activeRoomTab !== 2 ? 'is-inactive' : ''} px-3.5 pb-24 space-y-3">
            <div class="card-surface rounded-2xl p-3.5 space-y-3">
              ${buildTrendAndAwardsHtml()}
            </div>
          </div>

        </div>
      </div>

      <!-- EXECUTIVE 5-KEY GOLDEN THUMB DOCK (真正固定吸底，微信首屏常驻触手可及) -->
      <footer class="dock-footer fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] z-30 px-3 py-2 flex items-center gap-1.5 sm:sticky sm:left-auto sm:translate-x-0">
        <button id="btn-dock-batch" type="button" ${seats.length < 2 ? 'disabled' : ''}
          class="btn-brand btn-press flex-1 h-[44px] px-3 rounded-[14px] text-[13px] font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap">
          ${iconSvg('Layers', 15)}
          <span>批量 / 1v3</span>
        </button>

        <button id="btn-tools-sheet" type="button" title="抽庄 / 骰子 / 命运转盘"
          class="dock-icon-btn btn-press shrink-0">
          <span class="leading-none" style="color: var(--amber)">${iconSvg('Dices', 16)}</span>
          <span class="text-[10px] font-bold leading-none">玩法</span>
        </button>

        <button id="btn-voice-pack" type="button" title="${isSoundEnabled() ? (isTtsEnabled() ? '切换 5 套特色语音包' : '仅拟真音效模式 · 点击设置语音') : '点击开启或切换语音包'}"
          class="dock-icon-btn btn-press shrink-0">
          <span class="text-[15px] leading-none">${!isSoundEnabled() ? '🔇' : isTtsEnabled() ? getVoicePack().emoji : '🔔'}</span>
          <span class="text-[10px] font-bold leading-none">${!isSoundEnabled() ? '静音' : isTtsEnabled() ? '语音' : '仅音效'}</span>
        </button>

        <button id="btn-dock-takeover" type="button" title="全屏霸屏大招"
          class="dock-icon-btn dock-icon-btn-hot btn-press shrink-0">
          <span class="text-[15px] leading-none">💥</span>
          <span class="text-[10px] font-extrabold leading-none">霸屏</span>
        </button>

        <button id="btn-dock-poster" type="button" title="生成战绩海报图"
          class="dock-icon-btn btn-press shrink-0">
          <span class="leading-none" style="color: var(--brand)">${iconSvg('ImageDown', 16)}</span>
          <span class="text-[10px] font-bold leading-none">战报</span>
        </button>
      </footer>
    </div>
  `;

  document.getElementById('btn-home').addEventListener('click', leaveToLobby);
  document.getElementById('btn-open-qr-top').addEventListener('click', openInviteQrSheet);
  const feedQr = document.getElementById('btn-feed-qr');
  if (feedQr) feedQr.addEventListener('click', openInviteQrSheet);

  document.getElementById('btn-theme-cycle').addEventListener('click', cycleTheme);
  document.getElementById('btn-room-menu').addEventListener('click', openRoomSettingsSheet);
  document.getElementById('btn-feed-more').addEventListener('click', () => switchRoomTab(1));
  document.getElementById('btn-dock-poster').addEventListener('click', openPosterPreviewSheet);
  document.getElementById('btn-dock-takeover').addEventListener('click', openTakeoverSheet);
  const dockBatchBtn = document.getElementById('btn-dock-batch');
  if (dockBatchBtn) dockBatchBtn.addEventListener('click', () => openBatchGiveSheet('give'));

  document.getElementById('btn-layout-toggle').addEventListener('click', () => {
    layoutMode = layoutMode === 'table' ? 'list' : 'table';
    safeSet(LAYOUT_KEY, layoutMode);
    openSwipeCardId = null;
    playSfx('tap');
    showToast(layoutMode === 'table' ? '已切换：俯视围坐牌桌' : '已切换：经典列表模式');
    renderApp();
  });

  root.querySelectorAll('.btn-rtab').forEach((b) => {
    b.addEventListener('click', () => switchRoomTab(Number(b.dataset.rtab)));
  });

  const feedRepeat = document.getElementById('btn-feed-repeat');
  if (feedRepeat && lastTx && Array.isArray(lastTx.items) && lastTx.items.length > 0) {
    let repeatArmTimer = null;
    feedRepeat.addEventListener('click', async () => {
      const items = lastTx.items;
      if (items.length === 1 && items[0].fromId !== POT_ID && items[0].toId !== POT_ID) {
        playSfx('tap');
        openSingleGiveSheet(items[0].fromId, items[0].toId, items[0].amount);
        return;
      }
      if (feedRepeat.dataset.armed !== '1') {
        feedRepeat.dataset.armed = '1';
        feedRepeat.textContent = '确认再记?';
        feedRepeat.style.background = 'var(--amber-soft)';
        feedRepeat.style.color = 'var(--amber)';
        playSfx('tap');
        clearTimeout(repeatArmTimer);
        repeatArmTimer = setTimeout(() => {
          feedRepeat.dataset.armed = '0';
          feedRepeat.textContent = '⚡ 再记';
          feedRepeat.style.background = 'var(--brand-soft)';
          feedRepeat.style.color = 'var(--brand)';
        }, 3500);
        return;
      }
      clearTimeout(repeatArmTimer);
      feedRepeat.dataset.armed = '0';
      await submitTransfer(items.map((it) => ({ fromId: it.fromId, toId: it.toId, amount: Number(it.amount) })), lastTx.tag || '');
    });
  }

  const feedUndo = document.getElementById('btn-feed-undo');
  if (feedUndo && lastTx) feedUndo.addEventListener('click', () => undoTransfer(lastTx.id));

  const forceResyncBtn = document.getElementById('btn-force-resync');
  if (forceResyncBtn) {
    forceResyncBtn.addEventListener('click', () => {
      wsReconnectAttempts = 0;
      playSfx('tap');
      resyncActiveRoom(true);
      flushPendingTransfers(true);
      showToast('正在重新连接并同步最新分数…');
    });
  }
  const flushPendingBtn = document.getElementById('btn-flush-pending');
  if (flushPendingBtn) {
    flushPendingBtn.addEventListener('click', () => {
      playSfx('tap');
      flushPendingTransfers(true);
    });
  }
  const clearPendingBtn = document.getElementById('btn-clear-pending');
  if (clearPendingBtn) {
    clearPendingBtn.addEventListener('click', () => {
      pendingTransfers = pendingTransfers.filter((p) => p.roomCode !== activeRoom.roomCode);
      savePendingTransfers();
      playSfx('tap');
      showToast('已清空本房待补发记录');
      renderApp();
    });
  }

  const addSeatBtn = document.getElementById('btn-add-seat');
  if (addSeatBtn) addSeatBtn.addEventListener('click', openAddSeatSheet);
  document.getElementById('btn-tools-sheet').addEventListener('click', openToolsSheet);
  document.getElementById('btn-voice-pack').addEventListener('click', () => openVoiceAndInteractSheet('voice'));
  document.getElementById('btn-open-danmaku').addEventListener('click', () => openVoiceAndInteractSheet('taunt'));

  const hintMutedOnce = () => {
    if (!isSoundEnabled() && !window.__pokerMuteHinted) {
      window.__pokerMuteHinted = true;
      showToast('弹幕已发！点顶部 🔇 可开启语音播报');
    }
  };

  const quickWildBtn = document.getElementById('btn-quick-wild');
  if (quickWildBtn) {
    quickWildBtn.addEventListener('click', () => {
      hintMutedOnce();
      const w = pickRandomWildLine();
      sendInteract({ kind: 'taunt', voiceKey: 'wild', sfx: w.sfx, emoji: w.emoji, text: w.text });
    });
  }

  root.querySelectorAll('.btn-quick-taunt').forEach((btn) => {
    btn.addEventListener('click', () => {
      hintMutedOnce();
      const t = VOICE_TAUNTS.find((x) => x.key === btn.dataset.quickTaunt);
      if (!t) return;
      const packId = getVoicePackId();
      const pool = t.lines[packId] || t.lines.jianghu;
      const line = pool[Math.floor(Math.random() * pool.length)];
      sendInteract({ kind: 'taunt', voiceKey: t.key, emoji: t.emoji, text: line });
    });
  });

  document.getElementById('btn-voice-toggle').addEventListener('click', () => {
    const next = !isSoundEnabled();
    setSoundEnabled(next);
    if (next) {
      playSfx('coin');
      if (isTtsEnabled()) {
        speakLine(`${getVoicePack().name}已开启`);
        showToast(`语音已开启：${getVoicePack().name}`);
      } else {
        showToast('仅拟真音效已开启（未开念字）');
      }
    } else {
      showToast('已关闭语音与音效');
    }
    renderApp();
  });

  // Pot quick buttons
  root.querySelectorAll('.btn-pot-ante').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ante = Number(btn.dataset.potAnte);
      const items = seats.map((s) => ({ fromId: s.id, toId: POT_ID, amount: ante }));
      await submitTransfer(items, '锅底');
    });
  });
  const sweepBtn = document.getElementById('btn-pot-sweep');
  if (sweepBtn) sweepBtn.addEventListener('click', openPotSweepSheet);

  const batchBtn = document.getElementById('btn-batch-give');
  if (batchBtn) batchBtn.addEventListener('click', () => openBatchGiveSheet('give'));
  const ovtCenterBtn = document.getElementById('btn-center-ovt');
  if (ovtCenterBtn) ovtCenterBtn.addEventListener('click', () => openBatchGiveSheet('ovt'));

  root.querySelectorAll('.btn-give').forEach((btn) => {
    btn.addEventListener('click', () => openSingleGiveSheet(profile.id, btn.dataset.giveTo));
  });

  root.querySelectorAll('.btn-empty-seat').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSfx('tap');
      openAddSeatSheet();
    });
  });

  root.querySelectorAll('.btn-seat-profile').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (openSwipeCardId) { openSwipeCardId = null; renderApp(); return; }
      openSeatProfileSheet(btn.dataset.seatProfile);
    });
  });

  // Right-swipe tray quick actions
  root.querySelectorAll('.btn-qgive').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const toId = btn.dataset.qgiveId;
      const amt = Number(btn.dataset.qgiveAmt);
      openSwipeCardId = null;
      await submitTransfer([{ fromId: profile.id, toId, amount: amt }], '');
    });
  });
  root.querySelectorAll('.btn-qpoke').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const toId = btn.dataset.qpokeId;
      const ptype = btn.dataset.qpokeType;
      const prop = POKE_PROPS.find((p) => p.id === ptype) || POKE_PROPS[1];
      openSwipeCardId = null;
      renderApp();
      await sendInteract({ kind: 'poke', propType: prop.id, emoji: prop.emoji, text: prop.label, targetId: toId });
    });
  });

  // Inline Ledger (Pane 1) & Trend (Pane 2) bindings
  root.querySelectorAll('.btn-il-fp').forEach((b) => {
    b.addEventListener('click', () => { ledgerFilterSeatId = b.dataset.ilFp; playSfx('tap'); renderApp(); });
  });
  root.querySelectorAll('.btn-il-tag').forEach((b) => {
    b.addEventListener('click', () => {
      const t = b.dataset.ilTag || '';
      ledgerFilterTag = ledgerFilterTag === t ? '' : t;
      playSfx('tap');
      renderApp();
    });
  });
  root.querySelectorAll('.btn-il-del').forEach((b) => {
    b.addEventListener('click', () => undoTransfer(b.dataset.ilDel));
  });
  root.querySelectorAll('.btn-il-replay').forEach((b) => {
    let armTimer = null;
    b.addEventListener('click', async () => {
      const tx = getTransfers().find((t) => t.id === b.dataset.ilReplay);
      if (!tx || !Array.isArray(tx.items) || !tx.items.length) return;
      const validIds = new Set([...getSeats().map((s) => s.id), POT_ID]);
      const items = tx.items.filter((it) => validIds.has(it.fromId) && validIds.has(it.toId) && it.fromId !== it.toId && Number(it.amount) > 0);
      if (!items.length) { showToast('相关座位已变动，无法复记'); return; }
      if (items.length === 1 && items[0].fromId !== POT_ID && items[0].toId !== POT_ID) {
        playSfx('tap');
        openSingleGiveSheet(items[0].fromId, items[0].toId, items[0].amount);
        return;
      }
      if (b.dataset.armed !== '1') {
        b.dataset.armed = '1';
        b.innerHTML = '<span>确认再记?</span>';
        b.style.color = 'var(--amber)';
        playSfx('tap');
        clearTimeout(armTimer);
        armTimer = setTimeout(() => {
          b.dataset.armed = '0';
          b.innerHTML = '<span>⚡</span><span>复记</span>';
          b.style.color = 'var(--brand)';
        }, 3500);
        return;
      }
      clearTimeout(armTimer);
      b.dataset.armed = '0';
      await submitTransfer(items.map((it) => ({ fromId: it.fromId, toId: it.toId, amount: Number(it.amount) })), tx.tag || '');
    });
  });
  const ilCsv = document.getElementById('btn-il-csv');
  if (ilCsv) ilCsv.addEventListener('click', exportCSV);
  const ilCopy = document.getElementById('btn-il-copy');
  if (ilCopy) ilCopy.addEventListener('click', () => copyText(generatePureScoreReport(), '已复制积分战报'));

  bindTrendChartInteractions(root);

  bindRoomSwipeGestures(root);
}

function switchRoomTab(idx) {
  const next = Math.max(0, Math.min(2, idx));
  if (next !== activeRoomTab) {
    activeRoomTab = next;
    openSwipeCardId = null;
    playSfx('tap');
    renderApp();
    window.scrollTo(0, 0);
  }
}

// ============================================================
// VISUAL TOP-DOWN POKER TABLE SEATING (2 / 3 / 4 / 5 / 6 / 7-8 人围坐)
// Always anchors "自己" at the bottom seat (南位)
// ============================================================
function buildPokerTableViewHtml({ seats, metrics, titles, onlineSet, leaderId, potBalance, showPot }) {
  const tableCount = Math.min(8, Math.max(2, seats.length, Number(activeRoom?.maxSeats) || 4));
  const selfIdx = seats.findIndex((s) => s.id === profile.id);

  // Build clockwise circular slot array starting from Self at index 0 (Bottom)
  const orderedSeats =
    selfIdx >= 0
      ? [...seats.slice(selfIdx), ...seats.slice(0, selfIdx)]
      : [...seats];
  const slots = Array.from({ length: tableCount }, (_, i) => orderedSeats[i] || null);

  const renderSeatNode = (seat, posLabel = '', compact = false) => {
    if (!seat) {
      return `
        <button type="button" class="btn-empty-seat btn-press seat-empty-slot rounded-2xl ${compact ? 'px-2 py-3' : 'px-3 py-3.5'} w-full flex flex-col items-center justify-center gap-1 text-center">
          <span class="w-9 h-9 rounded-xl border border-dashed flex items-center justify-center text-base font-bold" style="border-color: currentColor">+</span>
          <span class="text-[11px] font-bold leading-tight">${posLabel || '空位'}</span>
          <span class="text-[10px] opacity-75">点此邀人</span>
        </button>
      `;
    }
    const m = metrics[seat.id] || { score: 0, streak: 0, lastDelta: null };
    const isDealer = seat.id === activeRoom.dealerId;
    const isLeader = leaderId === seat.id;
    const isOnline = onlineSet.has(seat.id);
    const col = scoreColor(m.score);
    const scoreBg =
      m.score > 0
        ? (activeRoom.redPositive !== false ? 'var(--pos-red-soft)' : 'var(--neg-green-soft)')
        : m.score < 0
        ? (activeRoom.redPositive !== false ? 'var(--neg-green-soft)' : 'var(--pos-red-soft)')
        : 'var(--surface-subtle)';
    const flash = flashDeltas[seat.id];
    const titleObj = titles[seat.id];

    return `
      <div data-card-id="${escapeHtml(seat.id)}" class="seat-node ${isLeader ? 'seat-node-leader' : ''} rounded-2xl ${compact ? 'px-2 py-2' : 'px-2.5 py-2.5'} flex flex-col items-center text-center relative">
        ${flash ? `<span class="delta-pop absolute -top-3 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap z-20" style="background: var(--surface); border-color: var(--border-soft); color:${scoreColor(flash)}">${formatSigned(flash)}</span>` : ''}
        <button type="button" data-seat-profile="${escapeHtml(seat.id)}" class="btn-seat-profile flex flex-col items-center gap-1 w-full focus:outline-none group">
          <div class="relative ${compact ? 'w-11 h-11' : 'w-12 h-12'} rounded-2xl border-2 shrink-0 shadow-xs"
            style="border-color: ${isLeader ? 'var(--gold-ring)' : !seat.isVirtual && isOnline ? 'color-mix(in srgb, var(--neg-green) 60%, var(--border-soft))' : 'var(--border-soft)'}">
            <div class="w-full h-full rounded-[13px] overflow-hidden">${getAvatarSvg(seat.avatar)}</div>
            ${isLeader ? `<span title="当前领跑" class="absolute -top-2 -left-1.5 w-[18px] h-[18px] rounded-full border flex items-center justify-center shadow-xs" style="background: linear-gradient(180deg, #fffbeb 0%, #fde68a 100%); border-color: var(--gold-ring); color: var(--amber)">${iconSvg('Crown', 10)}</span>` : ''}
            ${isDealer ? `<span title="当前庄家" class="absolute -top-2 -right-1.5 w-[18px] h-[18px] rounded-full text-[10px] font-extrabold flex items-center justify-center shadow-xs badge-host">庄</span>` : ''}
            ${m.streak >= 2 ? `<span title="${m.streak}连收火热中" class="absolute -bottom-1.5 -left-1.5 px-1 py-[1px] rounded-full text-[9px] font-black leading-none text-white shadow-xs" style="background: linear-gradient(135deg, #f97316, #ef4444)">🔥${m.streak}</span>` : ''}
            ${!seat.isVirtual ? `<span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2" style="border-color: var(--surface); background: ${isOnline ? 'var(--neg-green)' : 'var(--border-soft)'}"></span>` : ''}
          </div>
          <div class="text-xs font-extrabold truncate max-w-full leading-tight group-hover:underline">${escapeHtml(seat.name)}</div>
          ${titleObj ? `<div class="scale-90 -my-0.5">${renderTitlePill(titleObj)}</div>` : (posLabel ? `<div class="text-[10px] font-medium leading-tight" style="color: var(--ink-muted)">${posLabel}</div>` : '')}
        </button>

        <div class="seat-score-pill ${compact ? 'text-[15px]' : 'text-[17px]'} font-black leading-tight mt-1 ${flash ? 'score-bump' : ''}" style="color: ${col}; background: ${scoreBg}">${formatSigned(m.score)}</div>

        <button type="button" data-give-to="${escapeHtml(seat.id)}"
          class="btn-give btn-press btn-give-pill w-full mt-1.5 py-1 rounded-full text-[11px] font-extrabold tracking-wide">
          给分
        </button>
      </div>
    `;
  };

  const renderSelfBottomBar = (selfSeat) => {
    if (!selfSeat) return '';
    const m = metrics[selfSeat.id] || { score: 0, streak: 0, lastDelta: null };
    const isDealer = selfSeat.id === activeRoom.dealerId;
    const isLeader = leaderId === selfSeat.id;
    const col = scoreColor(m.score);
    const scoreBg =
      m.score > 0
        ? (activeRoom.redPositive !== false ? 'var(--pos-red-soft)' : 'var(--neg-green-soft)')
        : m.score < 0
        ? (activeRoom.redPositive !== false ? 'var(--neg-green-soft)' : 'var(--pos-red-soft)')
        : 'var(--surface-subtle)';
    const flash = flashDeltas[selfSeat.id];
    const titleObj = titles[selfSeat.id];
    let subHtml = `<span class="text-xs" style="color: var(--ink-muted)">${isHost() ? '房主 · ' : ''}点头像换抽象表情包</span>`;
    if (m.streak >= 2) subHtml = `<span class="text-xs font-semibold inline-flex items-center gap-0.5" style="color: var(--amber)">${iconSvg('Flame', 12)} ${m.streak}连收</span>`;
    else if (m.lastDelta !== null) subHtml = `<span class="text-xs num" style="color: var(--ink-muted)">上笔 <strong style="color:${scoreColor(m.lastDelta)}">${formatSigned(m.lastDelta)}</strong></span>`;

    return `
      <div data-card-id="${escapeHtml(selfSeat.id)}" class="seat-node seat-node-self rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 relative">
        <button type="button" data-seat-profile="${escapeHtml(selfSeat.id)}" class="btn-seat-profile flex items-center gap-3 min-w-0 flex-1 text-left focus:outline-none group">
          <div class="relative w-12 h-12 rounded-2xl shrink-0 border-2 shadow-xs" style="border-color: var(--brand)">
            <div class="w-full h-full rounded-[13px] overflow-hidden">${getAvatarSvg(selfSeat.avatar)}</div>
            ${isLeader ? `<span class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: linear-gradient(180deg, #fffbeb 0%, #fde68a 100%); border-color: var(--gold-ring); color: var(--amber)">${iconSvg('Crown', 11)}</span>` : ''}
            ${isDealer ? `<span class="absolute -top-2 -right-1.5 w-5 h-5 rounded-full text-xs font-extrabold flex items-center justify-center shadow-xs badge-host">庄</span>` : ''}
            <span class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-[1px] rounded-full text-[10px] leading-tight font-bold whitespace-nowrap shadow-xs" style="background: var(--brand); color: var(--brand-ink)">自己</span>
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-1.5 min-w-0">
              <span class="text-[15px] font-extrabold truncate group-hover:underline">${escapeHtml(selfSeat.name)}</span>
              ${renderTitlePill(titleObj)}
            </div>
            <div class="truncate">${subHtml}</div>
          </div>
        </button>

        <div class="text-right relative shrink-0">
          <div class="seat-score-pill text-[24px] font-black num leading-tight px-3 py-1 ${flash ? 'score-bump' : ''}" style="color: ${col}; background: ${scoreBg}">${formatSigned(m.score)}</div>
          ${flash ? `<span class="delta-pop absolute -top-4 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${scoreColor(flash)}">${formatSigned(flash)}</span>` : ''}
        </div>
      </div>
    `;
  };

  const centerFeltHtml = showPot
    ? `
      <div class="poker-table-felt flex flex-col items-center justify-center text-center min-h-[120px] space-y-1.5">
        <div class="text-[11px] font-bold text-amber-200 flex items-center gap-1 tracking-wide">
          <span>🪙</span><span>公池锅底</span>
        </div>
        <div class="text-xl font-black num leading-none text-white drop-shadow-xs">${potBalance} 分</div>
        <div class="flex items-center justify-center gap-1 flex-wrap pt-0.5">
          ${([[1, 2, 5], [2, 5, 10], [5, 10, 20]][Math.max(0, Math.min(2, Number(safeGet('poker_cn_preset_tier_v1')) || 0))] || [1, 2, 5]).map((a) => `
            <button type="button" data-pot-ante="${a}" class="btn-pot-ante btn-press px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/15 hover:bg-white/25 text-white border border-white/25">全+${a}</button>
          `).join('')}
        </div>
        <button type="button" id="btn-pot-sweep" ${potBalance <= 0 ? 'disabled' : ''}
          class="btn-press px-3.5 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 disabled:opacity-40 shadow-sm">
          收/分锅底
        </button>
      </div>
    `
    : `
      <div class="poker-table-felt flex flex-col items-center justify-center text-center min-h-[118px] space-y-1.5">
        <div class="text-[11px] tracking-[0.28em] text-amber-200/75 font-bold">♠ ♥ ♣ ♦</div>
        <div class="text-[13px] font-extrabold tracking-wide text-white drop-shadow-xs">${tableCount} 人牌桌</div>
        <div class="text-[10px] px-2 py-0.5 rounded-full bg-black/25 text-white/85 border border-white/10 num">第 ${activeRoom.epoch || 1} 轮 · ${getTransfers().length > 0 ? `${getTransfers().length} 笔` : `${seats.length}/${tableCount}人`}</div>
        ${seats.length >= 2 ? `
          <button type="button" id="btn-center-ovt"
            class="btn-press mt-0.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/16 hover:bg-white/25 text-white border border-white/30 inline-flex items-center gap-1 shadow-xs">
            <span>⚔️</span><span>${seats.length === 4 ? '1v3 / 2v2' : '1v3快算'}</span>
          </button>
        ` : ''}
      </div>
    `;

  let tableBodyHtml = '';
  if (tableCount === 2) {
    tableBodyHtml = `
      <div class="flex justify-center">
        <div class="w-[152px]">${renderSeatNode(slots[1], '对家', false)}</div>
      </div>
      <div class="px-4">${centerFeltHtml}</div>
    `;
  } else if (tableCount === 3) {
    tableBodyHtml = `
      <div class="grid grid-cols-2 gap-3 px-2">
        ${renderSeatNode(slots[1], '上家', false)}
        ${renderSeatNode(slots[2], '下家', false)}
      </div>
      <div class="px-3">${centerFeltHtml}</div>
    `;
  } else if (tableCount === 4) {
    tableBodyHtml = `
      <div class="flex justify-center">
        <div class="w-[132px]">${renderSeatNode(slots[2], '对家', true)}</div>
      </div>
      <div class="grid grid-cols-[98px_1fr_98px] sm:grid-cols-[110px_1fr_110px] items-center gap-2">
        ${renderSeatNode(slots[1], '上家', true)}
        ${centerFeltHtml}
        ${renderSeatNode(slots[3], '下家', true)}
      </div>
    `;
  } else if (tableCount === 5) {
    tableBodyHtml = `
      <div class="grid grid-cols-2 gap-2.5 px-5">
        ${renderSeatNode(slots[2], '左上', true)}
        ${renderSeatNode(slots[3], '右上', true)}
      </div>
      <div class="grid grid-cols-[94px_1fr_94px] sm:grid-cols-[106px_1fr_106px] items-center gap-2">
        ${renderSeatNode(slots[1], '左位', true)}
        ${centerFeltHtml}
        ${renderSeatNode(slots[4], '右位', true)}
      </div>
    `;
  } else if (tableCount === 6) {
    tableBodyHtml = `
      <div class="grid grid-cols-3 gap-1.5">
        ${renderSeatNode(slots[2], '左上', true)}
        ${renderSeatNode(slots[3], '对家', true)}
        ${renderSeatNode(slots[4], '右上', true)}
      </div>
      <div class="grid grid-cols-[92px_1fr_92px] sm:grid-cols-[104px_1fr_104px] items-center gap-2">
        ${renderSeatNode(slots[1], '左位', true)}
        ${centerFeltHtml}
        ${renderSeatNode(slots[5], '右位', true)}
      </div>
    `;
  } else {
    tableBodyHtml = `
      <div class="grid grid-cols-3 gap-1.5">
        ${renderSeatNode(slots[2], '3号位', true)}
        ${renderSeatNode(slots[3], '4号位', true)}
        ${renderSeatNode(slots[4], '5号位', true)}
      </div>
      <div class="grid grid-cols-[92px_1fr_92px] sm:grid-cols-[104px_1fr_104px] items-center gap-2">
        <div class="space-y-1.5">
          ${renderSeatNode(slots[1], '2号位', true)}
          ${slots[6] !== undefined ? renderSeatNode(slots[6], '7号位', true) : ''}
        </div>
        ${centerFeltHtml}
        <div class="space-y-1.5">
          ${renderSeatNode(slots[5], '6号位', true)}
          ${tableCount >= 8 ? renderSeatNode(slots[7], '8号位', true) : ''}
        </div>
      </div>
    `;
  }

  return `
    <div class="poker-table-stage space-y-2.5 mt-1">
      ${tableBodyHtml}
      <div class="pt-0.5">
        ${renderSelfBottomBar(slots[0])}
      </div>
    </div>
  `;
}

function buildInlineLedgerHtml() {
  const seats = getSeats();
  const transfers = getTransfers();
  const tagMap = new Map();
  transfers.forEach((tx) => {
    if (tx.tag) tagMap.set(tx.tag, (tagMap.get(tx.tag) || 0) + 1);
  });
  const tagEntries = [...tagMap.entries()].sort((a, b) => b[1] - a[1]);
  if (ledgerFilterTag && !tagMap.has(ledgerFilterTag)) ledgerFilterTag = '';

  const filtered = transfers
    .map((tx, idx) => ({ tx, idx }))
    .filter(({ tx }) => !ledgerFilterSeatId || (tx.items || []).some((it) => it.fromId === ledgerFilterSeatId || it.toId === ledgerFilterSeatId))
    .filter(({ tx }) => !ledgerFilterTag || tx.tag === ledgerFilterTag)
    .reverse();

  let summaryStripHtml = '';
  if (ledgerFilterSeatId && transfers.length > 0) {
    let totalIn = 0;
    let totalOut = 0;
    filtered.forEach(({ tx }) => {
      (tx.items || []).forEach((it) => {
        const a = Number(it.amount) || 0;
        if (it.toId === ledgerFilterSeatId) totalIn += a;
        if (it.fromId === ledgerFilterSeatId) totalOut += a;
      });
    });
    totalIn = round2(totalIn);
    totalOut = round2(totalOut);
    const net = round2(totalIn - totalOut);
    summaryStripHtml = `
      <div class="grid grid-cols-3 gap-2 p-2.5 rounded-xl border text-center" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div>
          <div class="text-[11px]" style="color: var(--ink-muted)">净得分</div>
          <div class="text-sm font-black num" style="color:${scoreColor(net)}">${formatSigned(net)}</div>
        </div>
        <div>
          <div class="text-[11px]" style="color: var(--ink-muted)">累计收分</div>
          <div class="text-sm font-extrabold num" style="color: var(--pos-red)">+${totalIn}</div>
        </div>
        <div>
          <div class="text-[11px]" style="color: var(--ink-muted)">累计出分 (${filtered.length}笔)</div>
          <div class="text-sm font-extrabold num" style="color: var(--neg-green)">-${totalOut}</div>
        </div>
      </div>
    `;
  }

  const tagStripHtml = tagEntries.length > 0
    ? `
      <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" data-no-swipe>
        <button type="button" data-il-tag="" class="btn-il-tag btn-press px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border"
          style="${!ledgerFilterTag ? 'background: var(--brand-soft); color: var(--brand); border-color: color-mix(in srgb, var(--brand) 32%, transparent)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">全部牌型</button>
        ${tagEntries.map(([tag, cnt]) => {
          const active = ledgerFilterTag === tag;
          return `
            <button type="button" data-il-tag="${escapeHtml(tag)}" class="btn-il-tag btn-press px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap border"
              style="${active ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${escapeHtml(tag)} ×${cnt}</button>
          `;
        }).join('')}
      </div>
    `
    : '';

  return `
    <div class="card-surface rounded-2xl p-3.5 space-y-2.5">
      <div class="flex items-center justify-between gap-2" data-no-swipe>
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button type="button" data-il-fp="" class="btn-il-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
            style="${!ledgerFilterSeatId ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">全部</button>
          ${seats.map((s) => `
            <button type="button" data-il-fp="${escapeHtml(s.id)}" class="btn-il-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
              style="${ledgerFilterSeatId === s.id ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${escapeHtml(s.name)}</button>
          `).join('')}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" id="btn-il-copy" class="btn-press px-2 py-1 rounded-lg text-xs font-semibold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">复制</button>
          <button type="button" id="btn-il-csv" class="btn-press px-2 py-1 rounded-lg text-xs font-semibold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">CSV</button>
        </div>
      </div>
      ${tagStripHtml}
      ${summaryStripHtml}

      ${filtered.length === 0
        ? `<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">暂无给分流水 · 右滑即可返回牌桌</div>`
        : `<div class="space-y-2">${filtered.map(({ tx, idx }) => {
            const canDel = canUndoTransfer(tx);
            const validIds = new Set([...seats.map((s) => s.id), POT_ID]);
            const canReplay = Array.isArray(tx.items) && tx.items.length > 0 && tx.items.every((it) => validIds.has(it.fromId) && validIds.has(it.toId));
            return `
              <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
                  <div class="flex items-center gap-1.5">
                    <span class="px-1.5 py-0.5 rounded-md font-bold num" style="background: var(--surface); color: var(--ink)">#${idx + 1}</span>
                    <span class="num">${formatTime(tx.createdAt)}</span>
                    ${tx.tag ? `<span class="px-2 py-0.5 rounded-full font-semibold" style="background: var(--brand-soft); color: var(--brand)">${escapeHtml(tx.tag)}</span>` : ''}
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    ${canReplay ? `<button type="button" data-il-replay="${escapeHtml(tx.id)}" class="btn-il-replay inline-flex items-center gap-0.5 font-semibold hover:underline" style="color: var(--brand)"><span>⚡</span><span>复记</span></button>` : ''}
                    ${canDel ? `<button type="button" data-il-del="${escapeHtml(tx.id)}" class="btn-il-del inline-flex items-center gap-1 font-semibold hover:underline" style="color: var(--pos-red)">${iconSvg('RotateCcw', 12)}<span>撤回</span></button>` : ''}
                  </div>
                </div>
                <div class="space-y-1">
                  ${(tx.items || []).map((it) => {
                    const fp = getSeat(it.fromId);
                    const tp = getSeat(it.toId);
                    return `
                      <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <div class="flex items-center gap-1.5 min-w-0">
                          ${fp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(fp.avatar)}</span>` : it.fromId === POT_ID ? '<span>🪙</span>' : ''}
                          <strong class="truncate">${escapeHtml(getSeatName(it.fromId))}</strong>
                          <span class="text-xs" style="color: var(--ink-muted)">→</span>
                          ${tp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(tp.avatar)}</span>` : it.toId === POT_ID ? '<span>🪙</span>' : ''}
                          <strong class="truncate">${escapeHtml(getSeatName(it.toId))}</strong>
                        </div>
                        <span class="font-extrabold num shrink-0" style="color:${scoreColor(it.amount)}">${it.amount} 分</span>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}</div>`
      }
    </div>
  `;
}

// ============================================================
// SMOOTH TOUCH-FOLLOW SWIPE GESTURES (PAGE SWIPE + CARD RIGHT-SWIPE)
// ============================================================
function bindRoomSwipeGestures(root) {
  const viewport = document.getElementById('room-swipe-viewport');
  const track = document.getElementById('room-swipe-track');
  if (!viewport || !track) return;

  let startX = 0, startY = 0, startTime = 0;
  let gestureType = null; // 'page' | 'card' | 'vertical'
  let cardWrap = null;
  let cardFront = null;
  let cardId = null;
  let cardInitialOffset = 0;
  let lastDx = 0;

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (e.target.closest('[data-no-swipe]')) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    startTime = Date.now();
    gestureType = null;
    lastDx = 0;
    cardWrap = e.target.closest('[data-swipe-card-id]');
    cardFront = cardWrap ? cardWrap.querySelector('.card-swipe-front') : null;
    cardId = cardWrap ? cardWrap.dataset.swipeCardId : null;
    cardInitialOffset = cardId && openSwipeCardId === cardId ? 204 : 0;
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (!startTime) return;
    const dx = e.touches[0].clientX - startX;
    const dy = e.touches[0].clientY - startY;

    if (!gestureType) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        gestureType = 'vertical';
        return;
      }
      // On Pane 0, swiping RIGHT on an opponent card (or swiping LEFT on an open card) moves the card!
      if (activeRoomTab === 0 && cardFront && (dx > 0 || cardInitialOffset > 0)) {
        gestureType = 'card';
        cardFront.classList.add('dragging');
        if (cardWrap) cardWrap.classList.add('is-swiping');
      } else {
        gestureType = 'page';
        track.classList.add('dragging', 'is-peeking');
      }
    }

    lastDx = dx;
    if (gestureType === 'card' && cardFront) {
      const raw = cardInitialOffset + dx;
      const clamped = Math.max(0, Math.min(220, raw));
      cardFront.style.transform = `translate3d(${clamped}px, 0, 0)`;
    } else if (gestureType === 'page') {
      const vw = viewport.clientWidth || 380;
      let effDx = dx;
      if ((activeRoomTab === 0 && dx > 0) || (activeRoomTab === 2 && dx < 0)) {
        effDx = dx * 0.28; // rubber band at edges
      }
      const pct = -(activeRoomTab * 33.333333) + (effDx / vw) * 33.333333;
      track.style.transform = `translate3d(${pct}%, 0, 0)`;
    }
  }, { passive: true });

  viewport.addEventListener('touchend', () => {
    if (!startTime) return;
    const dt = Math.max(1, Date.now() - startTime);
    const velocity = Math.abs(lastDx) / dt;

    if (gestureType === 'card' && cardFront) {
      cardFront.classList.remove('dragging');
      const finalX = cardInitialOffset + lastDx;
      const shouldOpen = finalX > 76 || (lastDx > 35 && velocity > 0.35);
      openSwipeCardId = shouldOpen ? cardId : null;
      // Close any other open card
      root.querySelectorAll('.card-swipe-wrap').forEach((w) => {
        w.classList.remove('is-open', 'is-swiping');
      });
      root.querySelectorAll('.card-swipe-front').forEach((el) => {
        el.style.transform = '';
      });
      if (shouldOpen) {
        if (cardWrap) cardWrap.classList.add('is-open');
        cardFront.style.transform = 'translate3d(204px, 0, 0)';
        playSfx('tap');
      }
    } else if (gestureType === 'page') {
      track.classList.remove('dragging', 'is-peeking');
      const threshold = velocity > 0.4 ? 32 : 68;
      let nextTab = activeRoomTab;
      if (lastDx < -threshold && activeRoomTab < 2) nextTab = activeRoomTab + 1;
      else if (lastDx > threshold && activeRoomTab > 0) nextTab = activeRoomTab - 1;
      if (nextTab !== activeRoomTab) {
        activeRoomTab = nextTab;
        openSwipeCardId = null;
        playSfx('tap');
        renderApp();
        window.scrollTo(0, 0);
      } else {
        track.style.transform = `translate3d(-${activeRoomTab * 33.333333}%, 0, 0)`;
      }
    }

    startTime = 0;
    gestureType = null;
  }, { passive: true });
}

// ============================================================
// NEW SHEET: 全屏霸屏动效发射台 (6 CINEMA TAKEOVER EFFECTS)
// ============================================================
function openTakeoverSheet() {
  const others = getSeats().filter((s) => s.id !== profile.id);
  let targetId = '';

  const render = () => {
    openSheet(
      '💥 全屏霸屏动效（全桌同步）',
      `
        <div class="space-y-3">
          ${others.length ? `
            <div class="space-y-1.5">
              <div class="text-xs font-semibold" style="color: var(--ink-muted)">释放对象（可锁定某位牌友精准打击）</div>
              <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                <button type="button" data-tk-target="" class="btn-tk-target btn-press shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border"
                  style="${!targetId ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)'}">全桌广播</button>
                ${others.map((s) => `
                  <button type="button" data-tk-target="${escapeHtml(s.id)}" class="btn-tk-target btn-press shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border"
                    style="${targetId === s.id ? 'border-color: var(--pos-red); background: var(--pos-red-soft); color: var(--pos-red)' : 'background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)'}">
                    <span class="w-4 h-4 rounded-full overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</span>
                    <span>${escapeHtml(s.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <p class="text-xs" style="color: var(--ink-muted)">点任意特效，全桌手机将<strong>同步炸出 3 秒全屏动画 + 电影音效 + 特色语音</strong>！（记「炸弹」「春天」「2v2双下」也会自动触发）</p>
          <div class="grid grid-cols-2 gap-2.5">
            ${TAKEOVER_EFFECTS.map((fx) => `
              <button type="button" data-fire-takeover="${fx.id}"
                class="btn-fire-takeover btn-press p-3.5 rounded-2xl border-2 text-left space-y-1.5 relative overflow-hidden"
                style="background: var(--surface-subtle); border-color: color-mix(in srgb, ${fx.accent} 42%, var(--border-soft))">
                <div class="flex items-center justify-between">
                  <span class="text-3xl leading-none">${fx.emoji}</span>
                  <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full text-white" style="background: ${fx.accent}">霸屏</span>
                </div>
                <div class="text-sm font-extrabold">${escapeHtml(fx.name)}</div>
                <div class="text-[11px] leading-snug" style="color: var(--ink-muted)">${escapeHtml(fx.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `,
      ''
    );

    document.querySelectorAll('.btn-tk-target').forEach((b) => {
      b.addEventListener('click', () => {
        targetId = b.dataset.tkTarget || '';
        playSfx('tap');
        render();
      });
    });

    document.querySelectorAll('.btn-fire-takeover').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const fx = TAKEOVER_EFFECTS.find((x) => x.id === btn.dataset.fireTakeover);
        if (!fx) return;
        closeSheet();
        await sendInteract({
          kind: 'takeover',
          takeoverType: fx.id,
          emoji: fx.emoji,
          text: fx.name,
          ...(targetId ? { targetId } : {})
        });
      });
    });
  };

  render();
}

// ============================================================
// UPGRADED SHEET A: 语音嘴炮 / 弹幕 / 特色语音包
// ============================================================
function openVoiceAndInteractSheet(initialTab = 'taunt') {
  let tab = initialTab;

  const render = () => {
    const curPackId = getVoicePackId();
    const tabsHtml = `
      <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <button type="button" data-vitab="taunt" class="btn-vitab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
          style="${tab === 'taunt' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('Megaphone', 13)}<span>语音嘴炮 & 弹幕</span></button>
        <button type="button" data-vitab="voice" class="btn-vitab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
          style="${tab === 'voice' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('Volume2', 13)}<span>特色语音包</span></button>
      </div>
    `;

    const soundOn = isSoundEnabled();
    const ttsOn = isTtsEnabled();
    const contentHtml =
      tab === 'voice'
        ? `
          <div class="space-y-2.5">
            <div class="p-3 rounded-2xl border flex items-center justify-between gap-2.5" style="background: ${soundOn ? 'var(--brand-soft)' : 'var(--surface-subtle)'}; border-color: ${soundOn ? 'color-mix(in srgb, var(--brand) 38%, var(--border-soft))' : 'var(--border-soft)'}">
              <div class="min-w-0">
                <div class="text-xs font-extrabold flex items-center gap-1.5">
                  <span>${!soundOn ? '🔇' : ttsOn ? '🔊' : '🔔'}</span>
                  <span>${!soundOn ? '声音总开关已关闭' : ttsOn ? '语音 + 拟真音效全开' : '仅拟真音效（静音念字）'}</span>
                </div>
                <div class="text-[11px] mt-0.5" style="color: var(--ink-muted)">${!soundOn ? '点击开启或任选下方语音包，立即发声' : ttsOn ? '给分、抽庄、转盘、嘴炮均会同步播报' : '保留积分、骰子、炸弹等音效，不念人声'}</div>
              </div>
              <button id="btn-sheet-sound-toggle" type="button" role="switch" aria-checked="${soundOn}" class="shrink-0">
                <span class="switch-track ${soundOn ? 'on' : ''}">
                  <span class="switch-thumb"></span>
                </span>
              </button>
            </div>
            <div class="px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-opacity ${soundOn ? '' : 'opacity-65'}" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="min-w-0">
                <div class="text-xs font-bold flex items-center gap-1.5">
                  <span>🗣️</span>
                  <span>语音播报念字</span>
                </div>
                <div class="text-[11px] mt-0.5" style="color: var(--ink-muted)">关闭后安静打牌，仅保留清脆积分与道具音效</div>
              </div>
              <button id="btn-sheet-tts-toggle" type="button" role="switch" aria-checked="${soundOn && ttsOn}" class="shrink-0">
                <span class="switch-track ${soundOn && ttsOn ? 'on' : ''}">
                  <span class="switch-thumb"></span>
                </span>
              </button>
            </div>
            ${VOICE_PACKS.map((p) => {
              const active = p.id === curPackId;
              return `
                <div class="p-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 transition-all"
                  style="${active ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: var(--border-soft); background: var(--surface-subtle)'}">
                  <button type="button" data-pick-vpack="${p.id}" class="btn-pick-vpack flex-1 min-w-0 text-left flex items-center gap-2.5">
                    <span class="text-2xl leading-none shrink-0">${p.emoji}</span>
                    <div class="min-w-0">
                      <div class="text-sm font-extrabold flex items-center gap-1.5">
                        <span>${escapeHtml(p.name)}</span>
                        ${active ? `<span class="text-[11px] px-1.5 py-0.5 rounded-full font-bold" style="background: var(--brand); color: var(--brand-ink)">使用中</span>` : ''}
                      </div>
                      <div class="text-xs mt-0.5 truncate" style="color: var(--ink-muted)">${escapeHtml(p.desc)}</div>
                    </div>
                  </button>
                  <button type="button" data-preview-vpack="${p.id}"
                    class="btn-preview-vpack btn-press px-2.5 py-1.5 rounded-xl text-xs font-bold border shrink-0"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--brand)">
                    🔊 试听
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `
        : `
          <div class="space-y-3.5">
            <button type="button" id="btn-sheet-wild"
              class="btn-press w-full py-3 px-3.5 rounded-2xl text-xs font-extrabold text-white shadow-sm flex items-center justify-between gap-2"
              style="background: linear-gradient(135deg, var(--brand), #8b5cf6)">
              <div class="flex items-center gap-2">
                <span class="text-lg leading-none">🎲</span>
                <div class="text-left">
                  <div class="text-sm font-extrabold leading-tight">随机整活喊一句</div>
                  <div class="text-[11px] opacity-85 font-medium mt-0.5">每次抽一句爆笑随机台词 + 音效弹幕不重样</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/20 shrink-0">来一句</span>
            </button>

            <div class="grid grid-cols-2 gap-2">
              ${VOICE_TAUNTS.map((t) => `
                <button type="button" data-sheet-taunt="${t.key}" class="btn-sheet-taunt btn-press p-2.5 rounded-2xl border text-left flex items-center gap-2"
                  style="background: var(--surface-subtle); border-color: var(--border-soft)">
                  <span class="text-xl leading-none shrink-0">${t.emoji}</span>
                  <div class="min-w-0">
                    <div class="text-xs font-extrabold">${escapeHtml(t.label)}</div>
                    <div class="text-[11px] truncate mt-0.5" style="color: var(--ink-muted)">多句随机语音+弹幕</div>
                  </div>
                </button>
              `).join('')}
            </div>

            <button type="button" id="btn-sheet-fireworks"
              class="btn-press w-full py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5"
              style="background: var(--amber-soft); border-color: color-mix(in srgb, var(--amber) 35%, transparent); color: var(--amber)">
              <span>🎆</span>
              <span>点燃全桌同步烟花（全员放礼花）</span>
            </button>

            <div class="flex items-center gap-2 pt-1">
              <input id="custom-barrage-inp" type="text" maxlength="36" placeholder="输入自定义弹幕，横屏飘过全桌…"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-send-custom-barrage" type="button" class="btn-press btn-brand px-4 py-2.5 rounded-xl text-xs font-bold shrink-0">发射</button>
            </div>
          </div>
        `;

    openSheet(
      tab === 'voice' ? '特色语音风格包（5 套可选）' : '牌桌语音嘴炮 & 弹幕',
      `<div class="space-y-3.5">${tabsHtml}${contentHtml}</div>`,
      ''
    );

    document.querySelectorAll('.btn-vitab').forEach((b) => {
      b.addEventListener('click', () => { tab = b.dataset.vitab; playSfx('tap'); render(); });
    });

    if (tab === 'voice') {
      document.getElementById('btn-sheet-sound-toggle')?.addEventListener('click', () => {
        const next = !isSoundEnabled();
        setSoundEnabled(next);
        if (next) {
          playSfx('coin');
          if (isTtsEnabled()) {
            speakLine(`${getVoicePack().name}已开启`);
            showToast(`语音已开启：${getVoicePack().name}`);
          } else {
            showToast('仅拟真音效已开启（未开念字）');
          }
        } else {
          showToast('已关闭语音与音效');
        }
        renderApp();
        render();
      });
      document.getElementById('btn-sheet-tts-toggle')?.addEventListener('click', () => {
        if (!isSoundEnabled()) {
          setTtsEnabled(true);
          setSoundEnabled(true);
          playSfx('coin');
          speakLine(`${getVoicePack().name}已开启`);
          showToast(`已开启语音与音效：${getVoicePack().name}`);
        } else {
          const nextTts = !isTtsEnabled();
          setTtsEnabled(nextTts);
          playSfx('tap');
          if (nextTts) {
            speakLine('语音播报已开启');
            showToast('已开启语音播报念字');
          } else {
            showToast('已切换为「仅拟真音效」模式');
          }
        }
        renderApp();
        render();
      });
      document.querySelectorAll('.btn-pick-vpack').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.pickVpack;
          setVoicePackId(id);
          if (!isTtsEnabled()) setTtsEnabled(true);
          if (!isSoundEnabled()) setSoundEnabled(true);
          previewVoicePack(id);
          renderApp();
          render();
          showToast(`已切换：${getVoicePack(id).name}`);
        });
      });
      document.querySelectorAll('.btn-preview-vpack').forEach((b) => {
        b.addEventListener('click', () => {
          const wasOff = !isSoundEnabled() || !isTtsEnabled();
          if (!isTtsEnabled()) setTtsEnabled(true);
          if (!isSoundEnabled()) setSoundEnabled(true);
          previewVoicePack(b.dataset.previewVpack);
          if (wasOff) {
            renderApp();
            render();
          }
        });
      });
    } else {
      document.getElementById('btn-sheet-wild').addEventListener('click', async () => {
        const w = pickRandomWildLine();
        await sendInteract({ kind: 'taunt', voiceKey: 'wild', sfx: w.sfx, emoji: w.emoji, text: w.text });
        closeSheet();
      });
      document.querySelectorAll('.btn-sheet-taunt').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const t = VOICE_TAUNTS.find((x) => x.key === btn.dataset.sheetTaunt);
          if (!t) return;
          const pool = t.lines[getVoicePackId()] || t.lines.jianghu;
          const line = pool[Math.floor(Math.random() * pool.length)];
          await sendInteract({ kind: 'taunt', voiceKey: t.key, emoji: t.emoji, text: line });
          closeSheet();
        });
      });
      document.getElementById('btn-sheet-fireworks').addEventListener('click', async () => {
        await sendInteract({ kind: 'fireworks', emoji: '🎆', text: '全桌烟花走起！' });
        closeSheet();
      });
      const sendCustom = async () => {
        const inp = document.getElementById('custom-barrage-inp');
        const txt = (inp.value || '').trim();
        if (!txt) return;
        await sendInteract({ kind: 'barrage', emoji: '💬', text: txt });
        closeSheet();
      };
      document.getElementById('btn-send-custom-barrage').addEventListener('click', sendCustom);
      document.getElementById('custom-barrage-inp').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendCustom(); });
    }
  };

  render();
}

// ============================================================
// UPGRADED SHEET B: 抽庄 / 摇骰子 / 命运大转盘 / 锅底
// ============================================================
function openToolsSheet() {
  let pickedPrompt = ROULETTE_PROMPTS[0];
  let customPrompt = '';

  const render = () => {
    const activePrompt = customPrompt.trim() || pickedPrompt;
    openSheet(
      '牌桌玩法盒（全桌同步）',
      `
        <div class="space-y-3.5">
          <div id="tool-live-result">${renderToolResultCard(lastToolResult)}</div>

          <!-- Synced Party Roulette -->
          <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs font-bold flex items-center gap-1.5">
              <span>🎡</span>
              <span>全桌命运大转盘（随机点名）</span>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${ROULETTE_PROMPTS.map((pr) => {
                const isSel = !customPrompt.trim() && pickedPrompt === pr;
                return `
                  <button type="button" data-rprompt="${escapeHtml(pr)}" class="btn-rprompt btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                    style="${isSel ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft); color: var(--ink-muted)'}">${escapeHtml(pr)}</button>
                `;
              }).join('')}
            </div>
            <input id="inp-custom-roulette" type="text" maxlength="20" value="${escapeHtml(customPrompt)}"
              placeholder="或自定义题目，如：谁去拿外卖、谁请夜宵…"
              class="w-full px-3 py-2 rounded-xl text-xs font-semibold border focus:outline-none"
              style="background: var(--surface); border-color: ${customPrompt.trim() ? 'var(--brand)' : 'var(--border-soft)'}; color: var(--ink)" />
            <button type="button" id="btn-run-roulette" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold">
              🎡 开始转盘：<span id="roulette-btn-label">${escapeHtml(activePrompt)}</span>
            </button>
          </div>

          <!-- Lucky Dealer Draw / Rotate & 1-3 Dice & Shot Clock -->
          <div class="grid grid-cols-1 gap-2.5">
            <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="min-w-0">
                <div class="text-xs font-bold flex items-center gap-1.5">
                  <span style="color: var(--amber)">${iconSvg('Shuffle', 14)}</span>
                  <span>庄家抽签 / 顺时针轮庄</span>
                </div>
                <div id="tool-current-dealer" class="text-xs mt-0.5 truncate" style="color: var(--ink-muted)">当前庄：${activeRoom.dealerId ? escapeHtml(getSeatName(activeRoom.dealerId)) : '未设'}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" id="btn-rotate-dealer" class="btn-press px-2.5 py-2 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">➡️ 轮庄</button>
                <button type="button" id="btn-draw-assign" class="btn-press btn-soft-brand px-3 py-2 rounded-xl text-xs font-bold">随机抽庄</button>
              </div>
            </div>

            ${isHost() && getSeats().length >= 2 ? `
              <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                <div class="min-w-0">
                  <div class="text-xs font-bold flex items-center gap-1.5">
                    <span>🌪️</span>
                    <span>大风吹 · 随机抓阄换座</span>
                  </div>
                  <div class="text-xs mt-0.5 truncate" style="color: var(--ink-muted)">房主一键重排顺时针围坐，换个新对家转运</div>
                </div>
                <button type="button" id="btn-shuffle-seats-tool" class="btn-press btn-soft-brand px-3 py-2 rounded-xl text-xs font-bold shrink-0">随机换座</button>
              </div>
            ` : ''}

            <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="text-xs font-bold flex items-center gap-1.5">
                <span style="color: var(--brand)">${iconSvg('Dices', 14)}</span>
                <span>同步摇骰子（1~3 颗）</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <button type="button" id="btn-roll-1" class="btn-press py-2 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">🎲 1 颗</button>
                <button type="button" id="btn-roll-2" class="btn-press py-2 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">🎲🎲 2 颗</button>
                <button type="button" id="btn-roll-3" class="btn-press py-2 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">🎲×3 颗</button>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div>
                <div class="text-xs font-bold flex items-center gap-1.5">
                  <span>⏱️</span>
                  <span>全桌催牌倒计时</span>
                </div>
                <div class="text-xs mt-0.5" style="color: var(--ink-muted)">全员屏幕同步读秒，最后 5 秒滴答响铃</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" id="btn-cd-15" class="btn-press px-2.5 py-2 rounded-xl text-xs font-bold border" style="background: var(--surface); border-color: var(--border-soft)">15秒</button>
                <button type="button" id="btn-cd-30" class="btn-press btn-soft-brand px-2.5 py-2 rounded-xl text-xs font-bold">30秒</button>
              </div>
            </div>
          </div>

          <!-- Public Pot Mode Toggle -->
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div>
              <div class="text-xs font-bold flex items-center gap-1.5">
                <span style="color: var(--amber)">${iconSvg('Coins', 14)}</span>
                <span>公池 / 锅底栏</span>
              </div>
              <div class="text-xs mt-0.5" style="color: var(--ink-muted)">比牌/趣味彩头局：全员下锅底，赢家一键端走</div>
            </div>
            <button id="btn-toggle-pot" type="button" role="switch" aria-checked="${Boolean(activeRoom.potEnabled)}" class="shrink-0">
              <span class="switch-track ${activeRoom.potEnabled ? 'on' : ''}">
                <span class="switch-thumb"></span>
              </span>
            </button>
          </div>
        </div>
      `,
      ''
    );

    document.querySelectorAll('.btn-rprompt').forEach((b) => {
      b.addEventListener('click', () => { pickedPrompt = b.dataset.rprompt; customPrompt = ''; playSfx('tap'); render(); });
    });
    const customInp = document.getElementById('inp-custom-roulette');
    if (customInp) {
      customInp.addEventListener('input', () => {
        customPrompt = customInp.value;
        const lbl = document.getElementById('roulette-btn-label');
        if (lbl) lbl.textContent = customPrompt.trim() || pickedPrompt;
      });
    }
    document.getElementById('btn-run-roulette').addEventListener('click', () => {
      const promptToUse = customPrompt.trim() || pickedPrompt;
      closeSheet();
      runRoomTool('roulette', { prompt: promptToUse });
    });
    document.getElementById('btn-rotate-dealer').addEventListener('click', () => runRoomTool('rotate_dealer'));
    document.getElementById('btn-draw-assign').addEventListener('click', () => runRoomTool('draw_dealer', { assignDealer: true }));
    const shufToolBtn = document.getElementById('btn-shuffle-seats-tool');
    if (shufToolBtn) {
      shufToolBtn.addEventListener('click', () => {
        closeSheet();
        runRoomTool('shuffle_seats');
      });
    }
    document.getElementById('btn-roll-1').addEventListener('click', () => runRoomTool('roll_dice', { count: 1 }));
    document.getElementById('btn-roll-2').addEventListener('click', () => runRoomTool('roll_dice', { count: 2 }));
    document.getElementById('btn-roll-3').addEventListener('click', () => runRoomTool('roll_dice', { count: 3 }));
    document.getElementById('btn-cd-15').addEventListener('click', () => { closeSheet(); runRoomTool('countdown', { seconds: 15 }); });
    document.getElementById('btn-cd-30').addEventListener('click', () => { closeSheet(); runRoomTool('countdown', { seconds: 30 }); });
    document.getElementById('btn-toggle-pot').addEventListener('click', async () => {
      const nextPot = !activeRoom.potEnabled;
      const ok = await patchRoomSettings({ potEnabled: nextPot });
      if (ok) {
        activeRoom.potEnabled = nextPot;
        playSfx('tap');
        render();
      }
    });
  };

  render();
}

function openPotSweepSheet() {
  const potBalance = round2(activeRoom?.potBalance || 0);
  if (potBalance <= 0) { showToast('当前锅底为 0'); return; }
  const seats = getSeats();
  const pickedIds = new Set(seats.some((s) => s.id === profile.id) ? [profile.id] : seats[0] ? [seats[0].id] : []);

  const computeShares = () => {
    const winners = seats.filter((s) => pickedIds.has(s.id));
    const n = winners.length;
    if (!n) return new Map();
    const base = Math.floor((potBalance / n) * 100) / 100;
    const rem = round2(potBalance - base * n);
    const map = new Map();
    winners.forEach((w, idx) => {
      map.set(w.id, round2(base + (idx === 0 ? rem : 0)));
    });
    return map;
  };

  const render = () => {
    const shares = computeShares();
    const winCount = shares.size;
    const isSplit = winCount > 1;
    const perPreview = winCount > 0 ? round2(potBalance / winCount) : 0;

    openSheet(
      `收走 / 平分锅底（共 ${potBalance} 分）`,
      `
        <div class="space-y-3">
          <p class="text-xs" style="color: var(--ink-muted)">单选 1 人独吞，或<strong>多选平局赢家自动平分</strong>公池的 <strong>${potBalance} 分</strong>：</p>
          <div class="grid grid-cols-2 gap-2">
            ${seats.map((s) => {
              const sel = pickedIds.has(s.id);
              const share = shares.get(s.id) || 0;
              return `
                <button type="button" data-sweep-id="${escapeHtml(s.id)}" class="btn-sweep-pick btn-press p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 text-left"
                  style="${sel ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: var(--border-soft); background: var(--surface-subtle)'}">
                  <div class="flex items-center gap-2 min-w-0">
                    <div class="w-9 h-9 rounded-xl overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</div>
                    <span class="text-xs font-bold truncate">${escapeHtml(s.name)}</span>
                  </div>
                  ${sel ? `<span class="text-xs font-extrabold num shrink-0" style="color: var(--pos-red)">+${share}</span>` : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `,
      `
        <button type="button" id="btn-sweep-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
        <button type="button" id="btn-sweep-ok" ${winCount === 0 ? 'disabled' : ''} class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">
          ${isSplit ? `确认 ${winCount} 人平分（约 +${perPreview}）` : `确认收走 ${potBalance} 分`}
        </button>
      `
    );
    document.querySelectorAll('.btn-sweep-pick').forEach((b) => {
      b.addEventListener('click', () => {
        const sid = b.dataset.sweepId;
        if (pickedIds.has(sid)) {
          if (pickedIds.size > 1) pickedIds.delete(sid);
        } else {
          pickedIds.add(sid);
        }
        playChime('tap');
        render();
      });
    });
    document.getElementById('btn-sweep-cancel').addEventListener('click', closeSheet);
    document.getElementById('btn-sweep-ok').addEventListener('click', async () => {
      const finalShares = computeShares();
      const items = [];
      finalShares.forEach((amt, sid) => {
        if (amt > 0) items.push({ fromId: POT_ID, toId: sid, amount: amt });
      });
      if (!items.length) return;
      const ok = await submitTransfer(items, items.length > 1 ? '平分锅底' : '收锅底');
      if (ok) closeSheet();
    });
  };
  render();
}

// ============================================================
// NEW SHEET C: 高清 PNG 战绩海报预览与保存
// ============================================================
function openPosterPreviewSheet() {
  const seats = getSeats();
  const metrics = computeMetrics();
  const series = computeSeries();
  const transfers = getTransfers();
  const titles = computePlayerTitles(seats, metrics, transfers, series);
  const history = Array.isArray(activeRoom?.epochHistory) ? activeRoom.epochHistory : [];
  const hasFullNight = history.length > 0;
  let posterScope = 'round'; // 'round' | 'full_night'
  let posterTheme = currentTheme;
  let currentDataUrl = '';

  const buildFullNightData = () => {
    const totalMap = new Map();
    seats.forEach((s) => totalMap.set(s.id, { seat: s, score: round2(metrics[s.id]?.score || 0) }));
    history.forEach((ep) => {
      (ep.standings || []).forEach((st) => {
        const cur = totalMap.get(st.id) || { seat: { id: st.id, name: st.name, avatar: st.avatar }, score: 0 };
        cur.score = round2(cur.score + (Number(st.score) || 0));
        totalMap.set(st.id, cur);
      });
    });
    const fullSeats = [...totalMap.values()].map((x) => x.seat);
    const fullMetrics = {};
    totalMap.forEach((v, id) => { fullMetrics[id] = { score: v.score, inCount: 0, outCount: 0 }; });
    return { fullSeats, fullMetrics };
  };

  const buildWeChatScoreText = () => {
    if (posterScope === 'full_night' && hasFullNight) return generateFullNightReport();
    const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
    const medals = ['🥇', '🥈', '🥉'];
    const lines = [
      `♠ ${activeRoom.name}（第 ${activeRoom.epoch || 1} 轮 · 共 ${transfers.length} 笔）`,
      '————————————',
      ...sorted.map((s, i) => {
        const sc = formatSigned(metrics[s.id]?.score || 0);
        const tt = titles[s.id] ? `【${titles[s.id].text}】` : '';
        return `${medals[i] || `${i + 1}.`} ${s.name}${tt}：${sc} 分`;
      }),
      '————————————',
      `房号 ${activeRoom.roomCode} · 牌局记分战报`
    ];
    return lines.join('\n');
  };

  const renderPoster = async () => {
    openSheet(
      '牌局战绩海报（含玩家头像）',
      `
        <div class="space-y-3 text-center">
          ${hasFullNight ? `
            <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <button type="button" data-pscope="round" class="btn-pscope py-1.5 rounded-xl font-bold"
                style="${posterScope === 'round' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">本轮战报（第 ${activeRoom.epoch || 1} 轮）</button>
              <button type="button" data-pscope="full_night" class="btn-pscope py-1.5 rounded-xl font-bold"
                style="${posterScope === 'full_night' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">📚 全晚总榜（共 ${activeRoom.epoch || 1} 轮）</button>
            </div>
          ` : ''}
          <div class="grid grid-cols-3 gap-1.5">
            ${THEMES.map((t) => `
              <button type="button" data-ptheme="${t.id}" class="btn-ptheme btn-press py-1.5 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 whitespace-nowrap"
                style="${posterTheme === t.id ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">
                <span class="w-2 h-2 rounded-full shrink-0" style="background: ${t.swatch}"></span>
                <span>${t.name}</span>
              </button>
            `).join('')}
          </div>
          <div id="poster-img-wrap" class="rounded-2xl overflow-hidden border shadow-md min-h-[260px] flex items-center justify-center" style="border-color: var(--border-soft); background: var(--surface-subtle)">
            <div class="text-xs font-semibold py-16" style="color: var(--ink-muted)">正在绘制高清头像战报…</div>
          </div>
          <p class="text-xs" style="color: var(--ink-muted)">微信内可<strong>长按上方图片</strong>保存，或直接转发到微信群炫耀！</p>
        </div>
      `,
      `
        <button type="button" id="btn-copy-scoretext" class="btn-press btn-soft-brand px-3.5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0">${iconSvg('Copy', 14)}<span>${posterScope === 'full_night' ? '复制全晚总榜' : '复制文字战报'}</span></button>
        <button type="button" id="btn-download-poster" disabled class="btn-press btn-brand flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">${iconSvg('Download', 14)}<span>保存高清 PNG</span></button>
      `
    );

    document.querySelectorAll('.btn-pscope').forEach((b) => {
      b.addEventListener('click', () => {
        posterScope = b.dataset.pscope;
        playSfx('tap');
        renderPoster();
      });
    });

    document.querySelectorAll('.btn-ptheme').forEach((b) => {
      b.addEventListener('click', () => {
        posterTheme = b.dataset.ptheme;
        playSfx('tap');
        renderPoster();
      });
    });

    document.getElementById('btn-copy-scoretext').addEventListener('click', () => {
      copyText(buildWeChatScoreText(), posterScope === 'full_night' ? '全晚累计总榜已复制！' : '文字战报已复制，去微信群粘贴吧！');
    });

    const dlBtn = document.getElementById('btn-download-poster');
    dlBtn.addEventListener('click', () => {
      if (!currentDataUrl) return;
      const a = document.createElement('a');
      a.href = currentDataUrl;
      a.download = `${activeRoom.name}_${posterScope === 'full_night' ? '全晚总榜海报' : '战绩海报'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('已开始保存战绩海报');
    });

    const myTheme = posterTheme;
    const myScope = posterScope;
    let posterArgs = { room: activeRoom, seats, metrics, series, titles, themeId: myTheme, mode: 'round', epochCount: activeRoom.epoch || 1 };
    if (myScope === 'full_night' && hasFullNight) {
      const { fullSeats, fullMetrics } = buildFullNightData();
      posterArgs = { room: activeRoom, seats: fullSeats, metrics: fullMetrics, series: [], titles: {}, themeId: myTheme, mode: 'full_night', epochCount: activeRoom.epoch || 1 };
    }
    const dataUrl = await generateScorecardPoster(posterArgs);
    if (myTheme !== posterTheme || myScope !== posterScope) return;
    currentDataUrl = dataUrl;
    const wrap = document.getElementById('poster-img-wrap');
    if (wrap) wrap.innerHTML = `<img src="${dataUrl}" alt="牌局战绩海报" class="w-full h-auto block" />`;
    if (dlBtn) dlBtn.disabled = false;
  };

  renderPoster();
}

// ============================================================
// QR POSTER, SINGLE GIVE, BATCH + 1v3 FAST CALC, DETAILS, PROFILE, SETTINGS
// ============================================================
function openInviteQrSheet() {
  if (!activeRoom) return;
  const shareUrl = getShareUrl(activeRoom.roomCode);
  const qrSrc = `/api/qr?text=${encodeURIComponent(shareUrl)}`;
  const seatsCount = getSeats().length;
  const maxSeats = activeRoom.maxSeats || 4;

  openSheet(
    '邀请牌友扫码进房',
    `
      <div class="space-y-3.5">
        <div class="qr-poster rounded-3xl p-5 text-center space-y-3 shadow-lg">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/15">
              <span>♠ ♥ ♣ ♦</span>
              <span>当前 ${seatsCount}/${maxSeats} 人已入座</span>
            </div>
            <div class="text-lg font-extrabold tracking-tight">${escapeHtml(activeRoom.name)}</div>
          </div>
          <div class="inline-block p-3.5 rounded-2xl bg-white shadow-md">
            <img src="${qrSrc}" alt="房间二维码" class="w-44 h-44 block" />
          </div>
          <div class="space-y-0.5">
            <div class="text-xs opacity-80">点击下方 8 位房间号即可复制</div>
            <button type="button" id="btn-qr-code-tap" class="btn-press inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 transition-colors">
              <span class="text-2xl font-extrabold tracking-widest num">${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}</span>
            </button>
          </div>
        </div>
        <div class="p-2.5 rounded-xl border text-xs break-all font-mono text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
          ${escapeHtml(shareUrl)}
        </div>
      </div>
    `,
    `
      <button type="button" id="btn-qr-copy-code" class="btn-press btn-soft-brand px-4 py-2.5 rounded-xl text-xs font-bold shrink-0">复制房号</button>
      <button type="button" id="btn-qr-copy" class="btn-press btn-brand flex-1 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">${iconSvg('Copy', 14)}<span>复制链接发微信群</span></button>
    `
  );

  const copyOnlyCode = () => copyText(activeRoom.roomCode, `已复制房间号：${activeRoom.roomCode}`);
  document.getElementById('btn-qr-code-tap').addEventListener('click', copyOnlyCode);
  document.getElementById('btn-qr-copy-code').addEventListener('click', copyOnlyCode);
  document.getElementById('btn-qr-copy').addEventListener('click', () => {
    copyText(`【${activeRoom.name}】房间号：${activeRoom.roomCode}\n点开直接进房同步记分：${shareUrl}`, '已复制微信邀请链接');
  });
}

// ============================================================
// CLEAN, UNCLUTTERED SINGLE GIVE SHEET (WECHAT PAY STYLE)
// ============================================================
function openSingleGiveSheet(fromId, toId, prefillVal = '') {
  let curFrom = fromId;
  let curTo = toId;
  let pickSide = null; // null | 'from' | 'to'
  let rawVal = prefillVal !== '' && Number(prefillVal) > 0 ? String(round2(Number(prefillVal))) : '';
  let selectedTag = '';
  let showTags = false;
  let submitting = false;
  const savedLast = getSavedLastAmt();
  const PRESET_TIERS = [
    { label: '小分', vals: [1, 2, 5, 10] },
    { label: '中分', vals: [5, 10, 20, 50] },
    { label: '大分', vals: [10, 20, 50, 100] }
  ];
  let tierIdx = Math.max(0, Math.min(2, Number(safeGet('poker_cn_preset_tier_v1')) || 0));
  const tapHaptic = () => { try { navigator.vibrate?.(8); } catch (_) {} };

  const renderBody = () => {
    const seats = getSeats();
    const scores = computeScores();
    const fromP = getSeat(curFrom);
    const toP = getSeat(curTo);
    if (!fromP || !toP) { closeSheet(); return; }
    const fromCur = round2(scores[curFrom] || 0);
    const toCur = round2(scores[curTo] || 0);
    const numVal = round2(Number(rawVal) || 0);
    const curTier = PRESET_TIERS[tierIdx] || PRESET_TIERS[0];
    const presets = curTier.vals;
    const showLastChip = savedLast > 0 && !presets.includes(savedLast);
    const isSelfGiving = curFrom === profile.id;
    const isSelfReceiving = curTo === profile.id;
    const sheetTitle = isSelfGiving
      ? `给 ${toP.name} 分`
      : isSelfReceiving
      ? `收 ${fromP.name} 分`
      : `代记：${fromP.name} → ${toP.name}`;
    const actionVerb = isSelfGiving ? '给' : isSelfReceiving ? '收' : '记';
    const dirLabel = isSelfReceiving ? '收分' : '给分';

    openSheet(
      sheetTitle,
      `
        <div class="space-y-3">
          <!-- 1. Clickable From -> To Pill (点任一玩家可快速换人，支持代记任意两人) -->
          <div class="px-2.5 py-2 rounded-2xl border flex items-center justify-between gap-1.5" style="background: var(--surface-subtle); border-color: ${isSelfReceiving ? 'color-mix(in srgb, var(--pos-red) 35%, var(--border-soft))' : 'var(--border-soft)'}">
            <button type="button" id="btn-pick-from" title="点我切换出分玩家"
              class="btn-press flex items-center gap-2 min-w-0 flex-1 text-left p-1 rounded-xl border transition-colors"
              style="${pickSide === 'from' ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent'}">
              <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(fromP.avatar)}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate flex items-center gap-0.5">${escapeHtml(fromP.name)}<span class="opacity-50">${iconSvg('ChevronDown', 10)}</span></div>
                <div id="preview-from-bal" class="text-[11px] num" style="color: var(--ink-muted)">
                  ${formatSigned(fromCur)}${numVal > 0 ? ` → <strong style="color:${scoreColor(fromCur - numVal)}">${formatSigned(fromCur - numVal)}</strong>` : ''}
                </div>
              </div>
            </button>

            <button type="button" id="btn-swap-dir" title="点我互换出分/收分方向"
              class="btn-press px-2.5 py-1.5 rounded-full text-[11px] font-extrabold shrink-0 inline-flex items-center gap-1 border"
              style="${isSelfReceiving
                ? 'background: var(--pos-red-soft); color: var(--pos-red); border-color: color-mix(in srgb, var(--pos-red) 32%, transparent)'
                : 'background: var(--brand-soft); color: var(--brand); border-color: color-mix(in srgb, var(--brand) 28%, transparent)'}">
              <span>${dirLabel}</span>
              ${iconSvg('ArrowLeftRight', 11)}
            </button>

            <button type="button" id="btn-pick-to" title="点我切换收分玩家"
              class="btn-press flex items-center justify-end gap-2 min-w-0 flex-1 text-right p-1 rounded-xl border transition-colors"
              style="${pickSide === 'to' ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent'}">
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate flex items-center justify-end gap-0.5"><span class="opacity-50">${iconSvg('ChevronDown', 10)}</span>${escapeHtml(toP.name)}</div>
                <div id="preview-to-bal" class="text-[11px] num" style="color: var(--ink-muted)">
                  ${formatSigned(toCur)}${numVal > 0 ? ` → <strong style="color:${scoreColor(toCur + numVal)}">${formatSigned(toCur + numVal)}</strong>` : ''}
                </div>
              </div>
              <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(toP.avatar)}</div>
            </button>
          </div>

          ${pickSide ? `
            <div class="p-2 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: color-mix(in srgb, var(--brand) 30%, var(--border-soft))">
              <div class="text-[11px] font-bold px-1" style="color: var(--brand)">选择${pickSide === 'from' ? '出分方（扣分）' : '收分方（加分）'}：</div>
              <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                ${seats.map((s) => {
                  const isCur = (pickSide === 'from' ? curFrom : curTo) === s.id;
                  return `
                    <button type="button" data-switch-seat="${escapeHtml(s.id)}"
                      class="btn-switch-seat btn-press shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold"
                      style="${isCur ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface); color: var(--ink)'}">
                      <span class="w-5 h-5 rounded-md overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</span>
                      <span>${escapeHtml(s.name)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- 2. Hero Score Display (no native keyboard popup!) -->
          <div class="px-4 py-3 rounded-2xl border-2 text-center relative" style="border-color: ${isSelfReceiving ? 'var(--pos-red)' : 'var(--brand)'}; background: var(--surface)">
            <div class="flex items-baseline justify-center gap-1.5">
              <span id="give-amount-display" class="text-4xl font-black num tracking-tight leading-none" style="color: ${numVal > 0 ? (isSelfReceiving ? 'var(--pos-red)' : 'var(--ink)') : 'var(--ink-muted)'}">
                ${rawVal ? escapeHtml(rawVal) : '0'}
              </span>
              <span class="text-sm font-bold" style="color: var(--ink-muted)">分</span>
            </div>
            <div class="mt-2 flex items-center justify-center gap-1.5 flex-wrap">
              ${showLastChip ? `
                <button type="button" id="btn-use-last-amt"
                  class="btn-press inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                  style="background: var(--amber-soft); border-color: color-mix(in srgb, var(--amber) 35%, transparent); color: var(--amber)">
                  <span>⚡ 上次 ${savedLast} 分</span>
                </button>
              ` : ''}
              <button type="button" id="btn-cycle-tier" title="切换小分 / 中分 / 大分快捷分值"
                class="btn-press inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
                <span>分值：${curTier.label} ↻</span>
              </button>
              <button type="button" id="btn-toggle-gtags"
                class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors"
                style="${selectedTag ? 'background: var(--brand-soft); border-color: color-mix(in srgb, var(--brand) 30%, transparent); color: var(--brand)' : 'background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)'}">
                <span>${selectedTag ? `牌型：${escapeHtml(selectedTag)}` : '+ 牌型备注'}</span>
                ${iconSvg('ChevronDown', 11)}
              </button>
            </div>
          </div>

          <!-- Optional Collapsible Tag Row -->
          ${showTags ? `
            <div class="flex items-center justify-center gap-1.5 flex-wrap">
              ${QUICK_TAGS.map((t) => `
                <button type="button" data-g-tag="${t}" class="btn-g-tag btn-press px-3 py-1 rounded-full text-xs font-semibold border"
                  style="${selectedTag === t ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${t}</button>
              `).join('')}
            </div>
          ` : ''}

          <!-- 3. Single Airy Quick-Add Row -->
          <div class="grid grid-cols-5 gap-1.5">
            ${presets.map((v) => `
              <button type="button" data-preset="${v}" class="btn-preset btn-press py-2 rounded-xl text-xs font-extrabold border"
                style="${savedLast === v ? 'border-color: color-mix(in srgb, var(--brand) 45%, transparent); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle)'}">+${v}</button>
            `).join('')}
            <button type="button" id="btn-double-val" class="btn-press py-2 rounded-xl text-xs font-extrabold badge-host">×2</button>
          </div>

          <!-- 4. WeChat Pay Style 3+1 Keypad (Tall Confirm Button) -->
          <div class="grid grid-cols-4 gap-2 select-none">
            <button type="button" data-key="1" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">1</button>
            <button type="button" data-key="2" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">2</button>
            <button type="button" data-key="3" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">3</button>
            <button type="button" data-key="清零" class="btn-key btn-press h-12 rounded-xl text-xs font-bold" style="background: var(--surface-subtle); color: var(--ink-muted)">清零</button>

            <button type="button" data-key="4" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">4</button>
            <button type="button" data-key="5" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">5</button>
            <button type="button" data-key="6" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">6</button>
            <button type="button" id="btn-confirm-give" ${numVal <= 0 || submitting ? 'disabled' : ''}
              class="btn-press btn-brand row-span-3 rounded-2xl text-sm font-extrabold flex flex-col items-center justify-center gap-1 px-1">
              ${iconSvg('Send', 16)}
              <span id="confirm-give-label" class="leading-tight text-center">${submitting ? '提交中' : numVal > 0 ? `确认${actionVerb}\n${numVal}分` : `确认${actionVerb}分`}</span>
            </button>

            <button type="button" data-key="7" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">7</button>
            <button type="button" data-key="8" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">8</button>
            <button type="button" data-key="9" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">9</button>

            <button type="button" data-key="." class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">.</button>
            <button type="button" data-key="0" class="btn-key btn-press keypad-key h-12 rounded-xl text-lg font-bold">0</button>
            <button type="button" data-key="⌫" class="btn-key btn-press keypad-key h-12 rounded-xl text-base font-bold" style="color: var(--ink-muted)">⌫</button>
          </div>
        </div>
      `,
      ''
    );

    const dispEl = document.getElementById('give-amount-display');
    const confirmBtn = document.getElementById('btn-confirm-give');
    const confirmLbl = document.getElementById('confirm-give-label');
    const fromBalEl = document.getElementById('preview-from-bal');
    const toBalEl = document.getElementById('preview-to-bal');

    const syncDisplay = () => {
      const v = round2(Number(rawVal) || 0);
      if (dispEl) {
        dispEl.textContent = rawVal || '0';
        dispEl.style.color = v > 0 ? (isSelfReceiving ? 'var(--pos-red)' : 'var(--ink)') : 'var(--ink-muted)';
      }
      if (confirmBtn) confirmBtn.disabled = !(v > 0) || submitting;
      if (confirmLbl) confirmLbl.textContent = submitting ? '提交中' : v > 0 ? `确认${actionVerb}${v}分` : `确认${actionVerb}分`;
      if (fromBalEl) fromBalEl.innerHTML = `${formatSigned(fromCur)}${v > 0 ? ` → <strong style="color:${scoreColor(fromCur - v)}">${formatSigned(fromCur - v)}</strong>` : ''}`;
      if (toBalEl) toBalEl.innerHTML = `${formatSigned(toCur)}${v > 0 ? ` → <strong style="color:${scoreColor(toCur + v)}">${formatSigned(toCur + v)}</strong>` : ''}`;
    };

    document.getElementById('btn-cycle-tier').addEventListener('click', () => {
      tierIdx = (tierIdx + 1) % PRESET_TIERS.length;
      safeSet('poker_cn_preset_tier_v1', String(tierIdx));
      tapHaptic();
      playSfx('tap');
      renderBody();
    });

    document.getElementById('btn-pick-from').addEventListener('click', () => {
      pickSide = pickSide === 'from' ? null : 'from';
      tapHaptic();
      playSfx('tap');
      renderBody();
    });
    document.getElementById('btn-pick-to').addEventListener('click', () => {
      pickSide = pickSide === 'to' ? null : 'to';
      tapHaptic();
      playSfx('tap');
      renderBody();
    });
    document.querySelectorAll('.btn-switch-seat').forEach((b) => {
      b.addEventListener('click', () => {
        const picked = b.dataset.switchSeat;
        if (pickSide === 'from') {
          if (picked === curTo) [curFrom, curTo] = [curTo, curFrom];
          else curFrom = picked;
        } else if (pickSide === 'to') {
          if (picked === curFrom) [curFrom, curTo] = [curTo, curFrom];
          else curTo = picked;
        }
        pickSide = null;
        tapHaptic();
        playSfx('tap');
        renderBody();
      });
    });

    const useLastBtn = document.getElementById('btn-use-last-amt');
    if (useLastBtn) {
      useLastBtn.addEventListener('click', () => {
        rawVal = String(savedLast);
        tapHaptic();
        playSfx('tap');
        syncDisplay();
      });
    }

    document.getElementById('btn-swap-dir').addEventListener('click', () => { [curFrom, curTo] = [curTo, curFrom]; pickSide = null; tapHaptic(); playSfx('tap'); renderBody(); });
    document.getElementById('btn-toggle-gtags').addEventListener('click', () => { showTags = !showTags; tapHaptic(); playSfx('tap'); renderBody(); });
    document.querySelectorAll('.btn-preset').forEach((btn) => {
      btn.addEventListener('click', () => { rawVal = String(round2((Number(rawVal) || 0) + Number(btn.dataset.preset))); tapHaptic(); playSfx('tap'); syncDisplay(); });
    });
    document.getElementById('btn-double-val').addEventListener('click', () => {
      const cur = round2(Number(rawVal) || 0);
      if (cur > 0) { rawVal = String(round2(cur * 2)); tapHaptic(); playSfx('tap'); syncDisplay(); }
    });
    const applyKey = (k) => {
      if (k === '⌫') rawVal = rawVal.slice(0, -1);
      else if (k === '清零') rawVal = '';
      else if (k === '.') { if (!rawVal.includes('.')) rawVal = (rawVal || '0') + '.'; }
      else {
        if (rawVal === '0' && k === '0') rawVal = '0';
        else if (rawVal.length < 7) rawVal = rawVal === '0' ? k : rawVal + k;
      }
      tapHaptic();
      playSfx('tap');
      syncDisplay();
    };
    document.querySelectorAll('.btn-key').forEach((btn) => {
      btn.addEventListener('click', () => applyKey(btn.dataset.key));
    });
    document.querySelectorAll('.btn-g-tag').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTag = selectedTag === btn.dataset.gTag ? '' : btn.dataset.gTag;
        showTags = false;
        tapHaptic();
        playSfx('tap');
        renderBody();
      });
    });

    const submit = async () => {
      const val = round2(Number(rawVal) || 0);
      if (val <= 0 || submitting) return;
      submitting = true;
      tapHaptic();
      syncDisplay();
      const ok = await submitTransfer([{ fromId: curFrom, toId: curTo, amount: val }], selectedTag);
      submitting = false;
      if (ok) closeSheet();
      else syncDisplay();
    };
    confirmBtn.addEventListener('click', submit);

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); applyKey(e.key); }
      else if (e.key === '.') { e.preventDefault(); applyKey('.'); }
      else if (e.key === 'Backspace') { e.preventDefault(); applyKey('⌫'); }
      else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') { e.preventDefault(); applyKey('清零'); }
      else if (e.key === '*' || e.key === 'x' || e.key === 'X') {
        const cur = round2(Number(rawVal) || 0);
        if (cur > 0) { e.preventDefault(); rawVal = String(round2(cur * 2)); playSfx('tap'); syncDisplay(); }
      } else if (e.key === '/') {
        const cur = round2(Number(rawVal) || 0);
        if (cur > 0) { e.preventDefault(); rawVal = String(round2(cur / 2)); playSfx('tap'); syncDisplay(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      }
    };
    window.addEventListener('keydown', onKey);
    setSheetCleanup(() => window.removeEventListener('keydown', onKey));
  };

  renderBody();
}

// ============================================================
// CLEAN, SPACIOUS BATCH & 1v3 SHEET
// ============================================================
function openBatchGiveSheet(initialMode) {
  const seats = getSeats();
  const has2v2 = seats.length === 4;
  let mode = initialMode || 'give'; // give | collect | ovt | team2v2
  let batchDir = mode === 'collect' ? 'collect' : 'give';
  if (has2v2 && (mode === 'give' || mode === 'collect')) mode = 'batch';
  const others = seats.filter((s) => s.id !== profile.id);
  const amounts = {};
  others.forEach((s) => { amounts[s.id] = ''; });
  let selectedTag = '';
  let showBatchTags = false;
  let submitting = false;

  // 1v3 quick calc state (remembers your group's last base score!)
  let ovtLandlordId = activeRoom.dealerId && getSeat(activeRoom.dealerId) ? activeRoom.dealerId : profile.id;
  let ovtLandlordWins = true;
  let ovtBase = getSavedOvtBase();
  let ovtBombs = 0;
  let ovtSpring = false;

  // 2v2 partner quick calc state (for 4-player games: default opposite seats as partners!)
  const selfIdx = Math.max(0, seats.findIndex((s) => s.id === profile.id));
  let teamWinners = has2v2 ? [seats[selfIdx].id, seats[(selfIdx + 2) % 4].id] : [];
  let teamBase = getSavedOvtBase();
  let teamBombs = 0;
  let teamDoubleDown = false;

  const renderBody = () => {
    const selfP = getSeat(profile.id);
    if (!selfP) { closeSheet(); return; }
    const scores = computeScores();
    const selfCur = round2(scores[profile.id] || 0);

    const tabsHtml = has2v2
      ? `
        <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <button type="button" data-bmode="batch" class="btn-bmode py-2 rounded-xl font-bold"
            style="${mode === 'batch' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">批量记分</button>
          <button type="button" data-bmode="ovt" class="btn-bmode py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1"
            style="${mode === 'ovt' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('Swords', 13)}<span>1v3快算</span></button>
          <button type="button" data-bmode="team2v2" class="btn-bmode py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1"
            style="${mode === 'team2v2' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}"><span>🤝</span><span>2v2搭档</span></button>
        </div>
      `
      : `
        <div class="grid grid-cols-3 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <button type="button" data-bmode="give" class="btn-bmode py-2 rounded-xl font-bold"
            style="${mode === 'give' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">我给多人</button>
          <button type="button" data-bmode="collect" class="btn-bmode py-2 rounded-xl font-bold"
            style="${mode === 'collect' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">多人给我</button>
          <button type="button" data-bmode="ovt" class="btn-bmode py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1"
            style="${mode === 'ovt' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('Swords', 13)}<span>1v3快算</span></button>
        </div>
      `;

    if (mode === 'team2v2' && has2v2) {
      const winnerSet = new Set(teamWinners);
      const teamLosers = seats.filter((s) => !winnerSet.has(s.id)).map((s) => s.id);
      const mult = Math.pow(2, teamBombs) * (teamDoubleDown ? 2 : 1);
      const unit = round2(Math.max(0, Number(teamBase) || 0) * mult);

      openSheet(
        '2v2 搭档快算（双扣/掼蛋/升级）',
        `
          <div class="space-y-3.5">
            ${tabsHtml}
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold" style="color: var(--ink-muted)">点选 2 位本局赢家（默认对家搭档）</span>
                <button type="button" id="btn-2v2-flip" class="btn-press btn-soft-brand px-2.5 py-1 rounded-full text-[11px] font-bold">⇄ 互换胜负</button>
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${seats.map((s) => {
                  const isW = winnerSet.has(s.id);
                  return `
                    <button type="button" data-t2v2-seat="${escapeHtml(s.id)}" class="btn-t2v2-seat btn-press p-2.5 rounded-xl border-2 flex items-center justify-between gap-2 text-left"
                      style="${isW ? 'border-color: var(--pos-red); background: var(--pos-red-soft)' : 'border-color: var(--border-soft); background: var(--surface-subtle)'}">
                      <div class="flex items-center gap-2 min-w-0">
                        <div class="w-8 h-8 rounded-lg overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</div>
                        <div class="min-w-0">
                          <div class="text-xs font-bold truncate">${escapeHtml(s.name)}</div>
                          <div class="text-[10px] font-semibold" style="color:${isW ? 'var(--pos-red)' : 'var(--ink-muted)'}">${isW ? '胜方搭档' : '负方搭档'}</div>
                        </div>
                      </div>
                      <span data-t2v2-delta="${escapeHtml(s.id)}" class="text-xs font-extrabold num shrink-0" style="color:${scoreColor(isW ? unit : -unit)}">${formatSigned(isW ? unit : -unit)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold shrink-0" style="color: var(--ink-muted)">底分</span>
                <div class="flex items-center gap-1 flex-wrap justify-end">
                  ${[1, 2, 5, 10].map((b) => `
                    <button type="button" data-t2v2-base="${b}" class="btn-t2v2-base btn-press w-8 py-1 rounded-lg font-bold border"
                      style="${Number(teamBase) === b ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft)'}">${b}</button>
                  `).join('')}
                  <input id="inp-t2v2-base" type="number" inputmode="decimal" step="any" min="0" value="${escapeHtml(String(teamBase))}"
                    class="w-14 py-1 px-1.5 rounded-lg text-center font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" aria-label="自定义底分" />
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 text-xs pt-2.5 border-t" style="border-color: var(--border-soft)">
                <div class="inline-flex items-center gap-2">
                  <span class="font-semibold" style="color: var(--ink-muted)">💣 炸弹</span>
                  <button type="button" id="btn-t2v2-bminus" class="btn-press w-7 h-7 rounded-lg border font-bold flex items-center justify-center" style="background: var(--surface); border-color: var(--border-soft)">${iconSvg('Minus', 13)}</button>
                  <span class="font-extrabold text-sm num min-w-[18px] text-center">${teamBombs}</span>
                  <button type="button" id="btn-t2v2-bplus" class="btn-press w-7 h-7 rounded-lg border font-bold flex items-center justify-center" style="background: var(--surface); border-color: var(--border-soft)">${iconSvg('Plus', 13)}</button>
                </div>
                <button type="button" id="btn-t2v2-dd" class="btn-press px-3 py-1.5 rounded-xl font-bold border"
                  style="${teamDoubleDown ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft)'}">🏆 双下 ×2</button>
              </div>
            </div>
          </div>
        `,
        `
          <div class="mr-auto text-xs">
            <span style="color: var(--ink-muted)">×${mult} 倍 · 胜方每人</span>
            <strong id="t2v2-footer-unit" class="text-sm num ml-1" style="color:${scoreColor(unit)}">+${unit} 分</strong>
          </div>
          <button type="button" id="btn-t2v2-submit" ${unit <= 0 || submitting || teamWinners.length !== 2 ? 'disabled' : ''} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
            ${submitting ? '提交中…' : '一键记分'}
          </button>
        `
      );

      document.querySelectorAll('.btn-bmode').forEach((b) => {
        b.addEventListener('click', () => { mode = b.dataset.bmode; playSfx('tap'); renderBody(); });
      });
      document.getElementById('btn-2v2-flip').addEventListener('click', () => {
        teamWinners = teamLosers.slice(0, 2);
        playSfx('tap');
        renderBody();
      });
      document.querySelectorAll('.btn-t2v2-seat').forEach((b) => {
        b.addEventListener('click', () => {
          const sid = b.dataset.t2v2Seat;
          if (!teamWinners.includes(sid)) {
            teamWinners = [teamWinners[1] || teamWinners[0], sid].filter(Boolean);
            playSfx('tap');
            renderBody();
          }
        });
      });
      document.querySelectorAll('.btn-t2v2-base').forEach((b) => {
        b.addEventListener('click', () => {
          teamBase = Number(b.dataset.t2v2Base);
          safeSet(OVT_BASE_KEY, String(teamBase));
          playSfx('tap');
          renderBody();
        });
      });
      const sync2v2Live = () => {
        const u = round2(Math.max(0, Number(teamBase) || 0) * mult);
        document.querySelectorAll('[data-t2v2-delta]').forEach((el) => {
          const isW = winnerSet.has(el.dataset.t2v2Delta);
          const val = isW ? u : -u;
          el.textContent = formatSigned(val);
          el.style.color = scoreColor(val);
        });
        const fEl = document.getElementById('t2v2-footer-unit');
        if (fEl) { fEl.textContent = `+${u} 分`; fEl.style.color = scoreColor(u); }
        const subBtn = document.getElementById('btn-t2v2-submit');
        if (subBtn) subBtn.disabled = u <= 0 || submitting || teamWinners.length !== 2;
      };
      document.getElementById('inp-t2v2-base').addEventListener('input', (e) => {
        const v = Number(e.target.value);
        teamBase = Number.isFinite(v) && v >= 0 ? v : 0;
        if (teamBase > 0) safeSet(OVT_BASE_KEY, String(teamBase));
        sync2v2Live();
      });
      document.getElementById('inp-t2v2-base').addEventListener('change', () => renderBody());
      document.getElementById('btn-t2v2-bminus').addEventListener('click', () => { teamBombs = Math.max(0, teamBombs - 1); playSfx('tap'); renderBody(); });
      document.getElementById('btn-t2v2-bplus').addEventListener('click', () => { teamBombs = Math.min(8, teamBombs + 1); playSfx('tap'); renderBody(); });
      document.getElementById('btn-t2v2-dd').addEventListener('click', () => { teamDoubleDown = !teamDoubleDown; playSfx('tap'); renderBody(); });
      document.getElementById('btn-t2v2-submit').addEventListener('click', async () => {
        const finalUnit = round2(Math.max(0, Number(teamBase) || 0) * mult);
        if (finalUnit <= 0 || submitting || teamWinners.length !== 2 || teamLosers.length !== 2) return;
        const items = [
          { fromId: teamLosers[0], toId: teamWinners[0], amount: finalUnit },
          { fromId: teamLosers[1], toId: teamWinners[1], amount: finalUnit }
        ];
        const autoTag = teamDoubleDown ? '2v2双下' : teamBombs > 0 ? '2v2炸弹' : '2v2';
        submitting = true;
        renderBody();
        const ok = await submitTransfer(items, autoTag);
        submitting = false;
        if (ok) closeSheet();
        else renderBody();
      });
      return;
    }

    if (mode === 'ovt') {
      const othersOfLL = seats.filter((s) => s.id !== ovtLandlordId);
      const mult = Math.pow(2, ovtBombs) * (ovtSpring ? 2 : 1);
      const unit = round2(Math.max(0, Number(ovtBase) || 0) * mult);
      const llDelta = round2((ovtLandlordWins ? 1 : -1) * unit * othersOfLL.length);
      const farmerDelta = round2((ovtLandlordWins ? -1 : 1) * unit);

      openSheet(
        '1v3 翻倍快算',
        `
          <div class="space-y-3.5">
            ${tabsHtml}
            <div class="space-y-2">
              <div class="text-xs font-semibold" style="color: var(--ink-muted)">选出本局地主 / 独打方</div>
              <div class="grid grid-cols-2 gap-2">
                ${seats.map((s) => {
                  const isLL = s.id === ovtLandlordId;
                  return `
                    <button type="button" data-ovt-ll="${escapeHtml(s.id)}" class="btn-ovt-ll btn-press p-2.5 rounded-xl border-2 flex items-center justify-between gap-2 text-left"
                      style="${isLL ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: var(--border-soft); background: var(--surface-subtle)'}">
                      <div class="flex items-center gap-2 min-w-0">
                        <div class="w-8 h-8 rounded-lg overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</div>
                        <span class="text-xs font-bold truncate">${escapeHtml(s.name)}</span>
                      </div>
                      <span data-ovt-delta="${escapeHtml(s.id)}" class="text-xs font-extrabold num shrink-0" style="color:${scoreColor(isLL ? llDelta : farmerDelta)}">${formatSigned(isLL ? llDelta : farmerDelta)}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <button type="button" data-ovt-win="1" class="btn-ovt-win btn-press py-2.5 rounded-xl text-xs font-bold border-2"
                style="${ovtLandlordWins ? 'border-color: var(--pos-red); background: var(--pos-red-soft); color: var(--pos-red)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">地主胜（1收多）</button>
              <button type="button" data-ovt-win="0" class="btn-ovt-win btn-press py-2.5 rounded-xl text-xs font-bold border-2"
                style="${!ovtLandlordWins ? 'border-color: var(--neg-green); background: var(--neg-green-soft); color: var(--neg-green)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">闲家胜（1赔多）</button>
            </div>

            <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold shrink-0" style="color: var(--ink-muted)">底分</span>
                <div class="flex items-center gap-1 flex-wrap justify-end">
                  ${[1, 2, 5, 10].map((b) => `
                    <button type="button" data-ovt-base="${b}" class="btn-ovt-base btn-press w-8 py-1 rounded-lg font-bold border"
                      style="${Number(ovtBase) === b ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft)'}">${b}</button>
                  `).join('')}
                  <input id="inp-ovt-base" type="number" inputmode="decimal" step="any" min="0" value="${escapeHtml(String(ovtBase))}"
                    class="w-14 py-1 px-1.5 rounded-lg text-center font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" aria-label="自定义底分" />
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 text-xs pt-2.5 border-t" style="border-color: var(--border-soft)">
                <div class="inline-flex items-center gap-2">
                  <span class="font-semibold" style="color: var(--ink-muted)">💣 炸弹</span>
                  <button type="button" id="btn-ovt-bminus" class="btn-press w-7 h-7 rounded-lg border font-bold flex items-center justify-center" style="background: var(--surface); border-color: var(--border-soft)">${iconSvg('Minus', 13)}</button>
                  <span class="font-extrabold text-sm num min-w-[18px] text-center">${ovtBombs}</span>
                  <button type="button" id="btn-ovt-bplus" class="btn-press w-7 h-7 rounded-lg border font-bold flex items-center justify-center" style="background: var(--surface); border-color: var(--border-soft)">${iconSvg('Plus', 13)}</button>
                </div>
                <button type="button" id="btn-ovt-spring" class="btn-press px-3 py-1.5 rounded-xl font-bold border"
                  style="${ovtSpring ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft)'}">🌸 春天 ×2</button>
              </div>
            </div>
          </div>
        `,
        `
          <div class="mr-auto text-xs">
            <span style="color: var(--ink-muted)">×${mult} 倍 · 庄家</span>
            <strong id="ovt-footer-delta" class="text-sm num ml-1" style="color:${scoreColor(llDelta)}">${formatSigned(llDelta)} 分</strong>
          </div>
          <button type="button" id="btn-ovt-submit" ${unit <= 0 || submitting ? 'disabled' : ''} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
            ${submitting ? '提交中…' : '一键记分'}
          </button>
        `
      );

      document.querySelectorAll('.btn-bmode').forEach((b) => {
        b.addEventListener('click', () => { mode = b.dataset.bmode; playSfx('tap'); renderBody(); });
      });
      document.querySelectorAll('.btn-ovt-ll').forEach((b) => {
        b.addEventListener('click', () => { ovtLandlordId = b.dataset.ovtLl; playSfx('tap'); renderBody(); });
      });
      document.querySelectorAll('.btn-ovt-win').forEach((b) => {
        b.addEventListener('click', () => { ovtLandlordWins = b.dataset.ovtWin === '1'; playSfx('tap'); renderBody(); });
      });
      document.querySelectorAll('.btn-ovt-base').forEach((b) => {
        b.addEventListener('click', () => {
          ovtBase = Number(b.dataset.ovtBase);
          safeSet(OVT_BASE_KEY, String(ovtBase));
          playSfx('tap');
          renderBody();
        });
      });
      const syncOvtLive = () => {
        const u = round2(Math.max(0, Number(ovtBase) || 0) * mult);
        const ld = round2((ovtLandlordWins ? 1 : -1) * u * othersOfLL.length);
        const fd = round2((ovtLandlordWins ? -1 : 1) * u);
        document.querySelectorAll('[data-ovt-delta]').forEach((el) => {
          const val = el.dataset.ovtDelta === ovtLandlordId ? ld : fd;
          el.textContent = formatSigned(val);
          el.style.color = scoreColor(val);
        });
        const fEl = document.getElementById('ovt-footer-delta');
        if (fEl) { fEl.textContent = `${formatSigned(ld)} 分`; fEl.style.color = scoreColor(ld); }
        const subBtn = document.getElementById('btn-ovt-submit');
        if (subBtn) subBtn.disabled = u <= 0 || submitting;
      };
      document.getElementById('inp-ovt-base').addEventListener('input', (e) => {
        const v = Number(e.target.value);
        ovtBase = Number.isFinite(v) && v >= 0 ? v : 0;
        if (ovtBase > 0) safeSet(OVT_BASE_KEY, String(ovtBase));
        syncOvtLive();
      });
      document.getElementById('inp-ovt-base').addEventListener('change', () => renderBody());
      document.getElementById('btn-ovt-bminus').addEventListener('click', () => { ovtBombs = Math.max(0, ovtBombs - 1); playSfx('tap'); renderBody(); });
      document.getElementById('btn-ovt-bplus').addEventListener('click', () => { ovtBombs = Math.min(8, ovtBombs + 1); playSfx('tap'); renderBody(); });
      document.getElementById('btn-ovt-spring').addEventListener('click', () => { ovtSpring = !ovtSpring; playSfx('tap'); renderBody(); });
      document.getElementById('btn-ovt-submit').addEventListener('click', async () => {
        const finalUnit = round2(Math.max(0, Number(ovtBase) || 0) * mult);
        if (finalUnit <= 0 || submitting) return;
        const items = othersOfLL.map((f) =>
          ovtLandlordWins
            ? { fromId: f.id, toId: ovtLandlordId, amount: finalUnit }
            : { fromId: ovtLandlordId, toId: f.id, amount: finalUnit }
        );
        const autoTag = ovtSpring ? '春天' : ovtBombs > 0 ? '炸弹' : '';
        submitting = true;
        renderBody();
        const ok = await submitTransfer(items, autoTag);
        submitting = false;
        if (ok) closeSheet();
        else renderBody();
      });
      return;
    }

    const total = round2(others.reduce((sum, p) => sum + Math.max(0, round2(Number(amounts[p.id]) || 0)), 0));
    const isGive = has2v2 ? batchDir === 'give' : mode === 'give';
    const selfAfter = round2(selfCur + (isGive ? -total : total));

    openSheet(
      isGive ? '我给多人分' : '多人给我分',
      `
        <div class="space-y-3.5">
          ${tabsHtml}

          ${has2v2 ? `
            <div class="grid grid-cols-2 gap-1.5 text-xs">
              <button type="button" data-bdir="give" class="btn-bdir btn-press py-2 rounded-xl font-bold border-2"
                style="${isGive ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">↗ 我给多人（出分）</button>
              <button type="button" data-bdir="collect" class="btn-bdir btn-press py-2 rounded-xl font-bold border-2"
                style="${!isGive ? 'border-color: var(--pos-red); background: var(--pos-red-soft); color: var(--pos-red)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">↙ 多人给我（收分）</button>
            </div>
          ` : ''}

          <!-- Clean One-Line Uniform Quick-Fill + All ×2 -->
          <div class="flex items-center justify-between gap-1.5 text-xs">
            <span class="font-semibold shrink-0" style="color: var(--ink-muted)">全员同分</span>
            <div class="flex items-center gap-1 flex-wrap justify-end">
              ${[1, 2, 5, 10, 20].map((v) => `
                <button type="button" data-uni="${v}" class="btn-uni btn-press px-2 py-1.5 rounded-lg border font-bold" style="border-color: var(--border-soft); background: var(--surface-subtle)">${v}</button>
              `).join('')}
              <button type="button" id="btn-uni-double" title="所有已填分数翻倍" class="btn-press px-2 py-1.5 rounded-lg font-extrabold badge-host">×2</button>
              <button type="button" id="btn-uni-clear" class="btn-press px-1.5 py-1.5 rounded-lg font-medium" style="color: var(--ink-muted)">清零</button>
            </div>
          </div>

          <!-- Spacious Player Rows with Clean - [Input] + Stepper -->
          <div class="space-y-2">
            ${others.map((p) => {
              const valNum = round2(Number(amounts[p.id]) || 0);
              return `
                <div class="px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-3" style="border-color: ${valNum > 0 ? 'color-mix(in srgb, var(--brand) 38%, var(--border-soft))' : 'var(--border-soft)'}; background: var(--surface-subtle)">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(p.avatar)}</div>
                    <div class="min-w-0">
                      <div class="text-sm font-bold truncate">${escapeHtml(p.name)}</div>
                      <div class="text-xs num" style="color: var(--ink-muted)">当前 ${formatSigned(scores[p.id] || 0)}</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-b-step-id="${escapeHtml(p.id)}" data-b-step="-1"
                      class="btn-b-step btn-press w-8 h-9 rounded-xl border flex items-center justify-center"
                      style="border-color: var(--border-soft); background: var(--surface); color: var(--ink-muted)">${iconSvg('Minus', 14)}</button>
                    <input type="number" inputmode="decimal" step="any" min="0" data-b-inp="${escapeHtml(p.id)}" value="${escapeHtml(amounts[p.id])}" placeholder="0"
                      class="b-inp w-16 h-9 px-2 rounded-xl text-center text-base font-extrabold num border focus:outline-none"
                      style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
                    <button type="button" data-b-step-id="${escapeHtml(p.id)}" data-b-step="1"
                      class="btn-b-step btn-press w-8 h-9 rounded-xl border flex items-center justify-center"
                      style="border-color: var(--border-soft); background: var(--surface); color: var(--brand)">${iconSvg('Plus', 14)}</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Optional Collapsible Tag -->
          <div class="flex flex-col items-center gap-2">
            <button type="button" id="btn-toggle-btags" class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border"
              style="${selectedTag ? 'background: var(--brand-soft); border-color: color-mix(in srgb, var(--brand) 30%, transparent); color: var(--brand)' : 'background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)'}">
              <span>${selectedTag ? `牌型：${escapeHtml(selectedTag)}` : '+ 添加牌型备注（可选）'}</span>
              ${iconSvg('ChevronDown', 12)}
            </button>
            ${showBatchTags ? `
              <div class="flex items-center justify-center gap-1.5 flex-wrap">
                ${QUICK_TAGS.map((t) => `
                  <button type="button" data-bt="${t}" class="btn-bt btn-press px-3 py-1 rounded-full text-xs font-semibold border"
                    style="${selectedTag === t ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${t}</button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `,
      `
        <div class="mr-auto text-xs space-y-0.5">
          <div>
            <span style="color: var(--ink-muted)">${escapeHtml(selfP.name)} 合计</span>
            <strong id="batch-total-text" class="text-sm num ml-1" style="color:${scoreColor(isGive ? -total : total)}">${total > 0 ? formatSigned(isGive ? -total : total) : '0'} 分</strong>
          </div>
          <div id="batch-after-text" class="num" style="color: var(--ink-muted)">记分后 ${formatSigned(selfAfter)} 分</div>
        </div>
        <button type="button" id="btn-batch-submit" ${total <= 0 || submitting ? 'disabled' : ''} class="btn-press btn-brand px-5 py-2.5 rounded-xl text-xs font-bold">
          ${submitting ? '提交中…' : isGive ? '确认给分' : '确认收分'}
        </button>
      `
    );

    const refreshTotal = () => {
      const t = round2(others.reduce((s, p) => s + Math.max(0, round2(Number(amounts[p.id]) || 0)), 0));
      const after = round2(selfCur + (isGive ? -t : t));
      const el = document.getElementById('batch-total-text');
      const afterEl = document.getElementById('batch-after-text');
      const btn = document.getElementById('btn-batch-submit');
      if (el) { el.textContent = `${t > 0 ? formatSigned(isGive ? -t : t) : '0'} 分`; el.style.color = scoreColor(isGive ? -t : t); }
      if (afterEl) afterEl.textContent = `记分后 ${formatSigned(after)} 分`;
      if (btn) btn.disabled = !(t > 0) || submitting;
    };

    document.querySelectorAll('.btn-bmode').forEach((b) => {
      b.addEventListener('click', () => { mode = b.dataset.bmode; playSfx('tap'); renderBody(); });
    });
    document.querySelectorAll('.btn-bdir').forEach((b) => {
      b.addEventListener('click', () => { batchDir = b.dataset.bdir; playSfx('tap'); renderBody(); });
    });
    document.querySelectorAll('.btn-uni').forEach((b) => {
      b.addEventListener('click', () => { others.forEach((p) => { amounts[p.id] = b.dataset.uni; }); playSfx('tap'); renderBody(); });
    });
    document.getElementById('btn-uni-clear').addEventListener('click', () => {
      others.forEach((p) => { amounts[p.id] = ''; }); playSfx('tap'); renderBody();
    });
    document.getElementById('btn-uni-double').addEventListener('click', () => {
      let changed = false;
      others.forEach((p) => {
        const cur = round2(Number(amounts[p.id]) || 0);
        if (cur > 0) { amounts[p.id] = String(round2(cur * 2)); changed = true; }
      });
      if (changed) { playSfx('tap'); renderBody(); }
    });
    document.querySelectorAll('.btn-b-step').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.bStepId;
        const delta = Number(b.dataset.bStep);
        const next = Math.max(0, round2((Number(amounts[id]) || 0) + delta));
        amounts[id] = next > 0 ? String(next) : '';
        playSfx('tap');
        renderBody();
      });
    });
    document.querySelectorAll('.b-inp').forEach((inp) => {
      inp.addEventListener('input', () => { amounts[inp.dataset.bInp] = inp.value; refreshTotal(); });
    });
    document.getElementById('btn-toggle-btags').addEventListener('click', () => {
      showBatchTags = !showBatchTags;
      playSfx('tap');
      renderBody();
    });
    document.querySelectorAll('.btn-bt').forEach((b) => {
      b.addEventListener('click', () => {
        selectedTag = selectedTag === b.dataset.bt ? '' : b.dataset.bt;
        showBatchTags = false;
        playSfx('tap');
        renderBody();
      });
    });
    document.getElementById('btn-batch-submit').addEventListener('click', async () => {
      if (submitting) return;
      const items = [];
      others.forEach((p) => {
        const amt = round2(Number(amounts[p.id]) || 0);
        if (amt > 0) items.push(isGive ? { fromId: profile.id, toId: p.id, amount: amt } : { fromId: p.id, toId: profile.id, amount: amt });
      });
      if (!items.length) return;
      submitting = true;
      refreshTotal();
      const ok = await submitTransfer(items, selectedTag);
      submitting = false;
      if (ok) closeSheet();
      else refreshTotal();
    });
  };

  renderBody();
}

function openDetailsSheet(initialTab) {
  if (initialTab) detailsTab = initialTab;
  let filterSeatId = '';

  const renderDetails = () => {
    const seats = getSeats();
    const transfers = getTransfers();
    let contentHtml = '';
    let footerHtml = '';

    if (detailsTab === 'log') {
      const filtered = transfers
        .map((tx, idx) => ({ tx, idx }))
        .filter(({ tx }) => !filterSeatId || (tx.items || []).some((it) => it.fromId === filterSeatId || it.toId === filterSeatId))
        .reverse();

      contentHtml = `
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <button type="button" data-fp="" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                style="${!filterSeatId ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">全部</button>
              ${seats.map((s) => `
                <button type="button" data-fp="${escapeHtml(s.id)}" class="btn-fp btn-press px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap border"
                  style="${filterSeatId === s.id ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${escapeHtml(s.name)}</button>
              `).join('')}
            </div>
            <button type="button" id="btn-export-csv" class="btn-press inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0" style="border-color: var(--border-soft); background: var(--surface)">
              ${iconSvg('Download', 12)}<span>CSV</span>
            </button>
          </div>

          ${filtered.length === 0
            ? `<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">暂无给分记录</div>`
            : `<div class="space-y-2">${filtered.map(({ tx, idx }) => {
                const canDel = canUndoTransfer(tx);
                return `
                  <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="flex items-center justify-between gap-2 text-xs" style="color: var(--ink-muted)">
                      <div class="flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded-md font-bold num" style="background: var(--surface); color: var(--ink)">#${idx + 1}</span>
                        <span class="num">${formatTime(tx.createdAt)}</span>
                        ${tx.tag ? `<span class="px-2 py-0.5 rounded-full font-semibold" style="background: var(--brand-soft); color: var(--brand)">${escapeHtml(tx.tag)}</span>` : ''}
                      </div>
                      ${canDel ? `<button type="button" data-del-tx="${escapeHtml(tx.id)}" class="btn-del-tx inline-flex items-center gap-1 font-semibold hover:underline" style="color: var(--pos-red)">${iconSvg('RotateCcw', 12)}<span>撤回</span></button>` : ''}
                    </div>
                    <div class="space-y-1.5">
                      ${(tx.items || []).map((it) => {
                        const fp = getSeat(it.fromId);
                        const tp = getSeat(it.toId);
                        return `
                          <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
                            <div class="flex items-center gap-1.5 min-w-0">
                              ${fp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(fp.avatar)}</span>` : it.fromId === POT_ID ? '<span>🪙</span>' : ''}
                              <strong class="truncate">${escapeHtml(getSeatName(it.fromId))}</strong>
                              <span class="text-xs" style="color: var(--ink-muted)">→</span>
                              ${tp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(tp.avatar)}</span>` : it.toId === POT_ID ? '<span>🪙</span>' : ''}
                              <strong class="truncate">${escapeHtml(getSeatName(it.toId))}</strong>
                            </div>
                            <span class="font-extrabold num shrink-0" style="color:${scoreColor(it.amount)}">${it.amount} 分</span>
                          </div>
                        `;
                      }).join('')}
                    </div>
                  </div>
                `;
              }).join('')}</div>`
          }
        </div>
      `;

      footerHtml = `
        <button type="button" id="btn-copy-score-summary" class="btn-press btn-soft-brand flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${iconSvg('Copy', 14)}<span>复制文字战报</span>
        </button>
        <button type="button" id="btn-open-poster-from-details" class="btn-press btn-brand flex-1 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${iconSvg('ImageDown', 14)}<span>生成战绩海报图</span>
        </button>
      `;
    } else {
      contentHtml = buildTrendAndAwardsHtml();
      footerHtml = `
        <button type="button" id="btn-open-poster-from-details" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${iconSvg('ImageDown', 14)}<span>生成战绩海报图发微信群</span>
        </button>
      `;
    }

    openSheet(
      '给分详情',
      `
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-dtab="log" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${detailsTab === 'log' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('ListOrdered', 14)}<span>给分流水 (${transfers.length})</span></button>
            <button type="button" data-dtab="trend" class="btn-dtab py-2 rounded-xl font-bold inline-flex items-center justify-center gap-1.5"
              style="${detailsTab === 'trend' ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">${iconSvg('TrendingUp', 14)}<span>走势与榜单</span></button>
          </div>
          ${contentHtml}
        </div>
      `,
      footerHtml
    );

    document.querySelectorAll('.btn-dtab').forEach((b) => {
      b.addEventListener('click', () => { detailsTab = b.dataset.dtab; playChime('tap'); renderDetails(); });
    });
    document.querySelectorAll('.btn-fp').forEach((b) => {
      b.addEventListener('click', () => { filterSeatId = b.dataset.fp; playChime('tap'); renderDetails(); });
    });
    document.querySelectorAll('.btn-del-tx').forEach((b) => {
      b.addEventListener('click', () => undoTransfer(b.dataset.delTx, () => setTimeout(() => renderDetails(), 220)));
    });
    const csvBtn = document.getElementById('btn-export-csv');
    if (csvBtn) csvBtn.addEventListener('click', exportCSV);
    const copyBtn = document.getElementById('btn-copy-score-summary');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(generatePureScoreReport(), '已复制积分战报'));
    const posterBtn = document.getElementById('btn-open-poster-from-details');
    if (posterBtn) posterBtn.addEventListener('click', openPosterPreviewSheet);

    bindTrendChartInteractions(document);
  };

  renderDetails();
}

function bindTrendChartInteractions(container) {
  if (!container) return;
  container.querySelectorAll('.btn-copy-full-night').forEach((btn) => {
    btn.addEventListener('click', () => copyText(generateFullNightReport(), '已复制全晚累计总榜'));
  });

  container.querySelectorAll('.mini-chart-svg').forEach((svg) => {
    const wrap = svg.closest('.trend-chart-wrap');
    if (!wrap) return;
    const seats = getSeats();
    const series = computeSeries();
    const n = series.length;
    if (n <= 1) return;

    const W = 420, H = 216;
    const pad = { top: 18, right: 16, bottom: 28, left: 40 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    let minV = 0, maxV = 0;
    series.forEach((row) => seats.forEach((s) => {
      const v = row[s.id] || 0;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }));
    if (minV === maxV) { minV = -10; maxV = 10; }
    const span = maxV - minV;
    const yMin = minV - span * 0.16;
    const yMax = maxV + span * 0.16;
    const xPos = (idx) => pad.left + (idx / (n - 1)) * plotW;
    const yPos = (v) => pad.top + ((yMax - v) / (yMax - yMin)) * plotH;

    const cursorLine = svg.querySelector('.mini-chart-cursor');
    const stepLabel = wrap.querySelector('.mini-chart-step-label');

    const setStep = (s) => {
      const clamped = Math.max(0, Math.min(n - 1, s));
      if (chartInspectStep === clamped) return;
      chartInspectStep = clamped;
      const cx = xPos(clamped).toFixed(1);
      if (cursorLine) {
        cursorLine.setAttribute('x1', cx);
        cursorLine.setAttribute('x2', cx);
      }
      if (stepLabel) {
        stepLabel.textContent = clamped === 0 ? '开局起点（左右拖动曲线查看任意局次）' : `第 ${clamped} 笔累计（左右拖动曲线查看任意局次）`;
      }
      const row = series[clamped] || {};
      seats.forEach((seat) => {
        const val = row[seat.id] || 0;
        const dot = svg.querySelector(`.mini-chart-dot[data-dot-seat="${CSS.escape(seat.id)}"]`);
        if (dot) {
          dot.setAttribute('cx', cx);
          dot.setAttribute('cy', yPos(val).toFixed(1));
        }
        const valEl = wrap.querySelector(`.mini-chart-val[data-readout-seat="${CSS.escape(seat.id)}"]`);
        if (valEl) valEl.textContent = formatSigned(val);
      });
    };

    const pickFromClientX = (clientX) => {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((clientX - rect.left) / rect.width) * W;
      const ratio = Math.max(0, Math.min(1, (svgX - pad.left) / Math.max(1, plotW)));
      setStep(Math.round(ratio * (n - 1)));
    };

    svg.addEventListener('click', (e) => pickFromClientX(e.clientX));
    svg.addEventListener('mousemove', (e) => {
      if (e.buttons === 1 || e.pointerType !== 'touch') pickFromClientX(e.clientX);
    });
    svg.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) pickFromClientX(e.touches[0].clientX);
    }, { passive: true });
    svg.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) {
        e.preventDefault();
        pickFromClientX(e.touches[0].clientX);
      }
    }, { passive: false });
  });
}

function buildEpochHistoryHtml(seats, curMetrics) {
  const history = Array.isArray(activeRoom?.epochHistory) ? activeRoom.epochHistory : [];
  if (!history.length) return '';

  // Compute full-night cumulative score across all completed rounds + current round
  const totalMap = new Map();
  seats.forEach((s) => totalMap.set(s.id, { id: s.id, name: s.name, avatar: s.avatar, score: round2(curMetrics[s.id]?.score || 0) }));
  history.forEach((ep) => {
    (ep.standings || []).forEach((st) => {
      const cur = totalMap.get(st.id) || { id: st.id, name: st.name, avatar: st.avatar, score: 0 };
      cur.score = round2(cur.score + (Number(st.score) || 0));
      totalMap.set(st.id, cur);
    });
  });
  const totalStandings = [...totalMap.values()].sort((a, b) => b.score - a.score);

  return `
    <div class="space-y-2.5 pt-1">
      <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: color-mix(in srgb, var(--amber) 35%, var(--border-soft))">
        <div class="flex items-center justify-between gap-2 text-xs">
          <span class="font-bold">📚 全晚累计总榜（共 ${activeRoom.epoch || 1} 轮）</span>
          <button type="button" class="btn-copy-full-night btn-press px-2.5 py-0.5 rounded-full text-[11px] font-bold border shrink-0"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--brand)">📋 复制总榜</button>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          ${totalStandings.map((st, idx) => `
            <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs" style="background: var(--surface); border-color: var(--border-soft)">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-[11px] font-bold shrink-0">${['🥇', '🥈', '🥉'][idx] || `#${idx + 1}`}</span>
                <span class="truncate font-bold">${escapeHtml(st.name)}</span>
              </div>
              <span class="font-extrabold num shrink-0" style="color:${scoreColor(st.score)}">${formatSigned(st.score)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="space-y-1.5">
        ${[...history].reverse().map((ep) => `
          <div class="p-2.5 rounded-xl border text-xs space-y-1" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center justify-between" style="color: var(--ink-muted)">
              <span class="font-bold" style="color: var(--ink)">第 ${ep.epoch} 轮归档</span>
              <span class="num">${ep.txCount} 笔 · ${formatTime(ep.endedAt)}</span>
            </div>
            <div class="flex items-center gap-x-2.5 gap-y-1 flex-wrap">
              ${(ep.standings || []).map((st) => `
                <span class="num"><span style="color: var(--ink-muted)">${escapeHtml(st.name)}</span> <strong style="color:${scoreColor(st.score)}">${formatSigned(st.score)}</strong></span>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function buildTrendAndAwardsHtml() {
  const seats = getSeats();
  const series = computeSeries();
  const metrics = computeMetrics();
  const historyHtml = buildEpochHistoryHtml(seats, metrics);
  if (series.length <= 1) {
    return `
      <div class="space-y-3">
        <div class="text-center py-8 text-xs" style="color: var(--ink-muted)">本轮记录至少 1 笔给分后生成平滑积分曲线与趣味榜单</div>
        ${historyHtml}
      </div>
    `;
  }
  const n = series.length;
  const step = chartInspectStep !== null && chartInspectStep < n ? chartInspectStep : n - 1;
  const W = 420, H = 216;
  const pad = { top: 18, right: 16, bottom: 28, left: 40 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  let minV = 0, maxV = 0;
  series.forEach((row) => seats.forEach((s) => {
    const v = row[s.id] || 0;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }));
  if (minV === maxV) { minV = -10; maxV = 10; }
  const span = maxV - minV;
  const yMin = minV - span * 0.16;
  const yMax = maxV + span * 0.16;
  const xPos = (idx) => pad.left + (idx / (n - 1)) * plotW;
  const yPos = (v) => pad.top + ((yMax - v) / (yMax - yMin)) * plotH;

  let grid = '';
  for (let t = 0; t <= 4; t++) {
    const val = round2(yMin + ((yMax - yMin) * t) / 4);
    const y = yPos(val);
    grid += `<line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="var(--border-soft)" stroke-dasharray="3 3" />
             <text x="${pad.left - 6}" y="${y + 4}" text-anchor="end" fill="var(--ink-muted)" font-size="12">${Math.round(val)}</text>`;
  }
  const yZero = yPos(0);
  const zeroLine = `<line x1="${pad.left}" y1="${yZero}" x2="${W - pad.right}" y2="${yZero}" stroke="var(--ink-muted)" stroke-opacity="0.45" />`;

  let lines = '';
  seats.forEach((s, pi) => {
    const col = CHART_VARS[pi % CHART_VARS.length];
    const pts = series.map((row, idx) => [xPos(idx), yPos(row[s.id] || 0)]);
    const smoothD = buildSmoothPath(pts);
    lines += `<path d="${smoothD}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" />`;
    lines += `<circle class="mini-chart-dot" data-dot-seat="${escapeHtml(s.id)}" cx="${pts[step][0].toFixed(1)}" cy="${pts[step][1].toFixed(1)}" r="4.8" fill="${col}" stroke="var(--surface)" stroke-width="2.2" />`;
  });

  const xStep = Math.max(1, Math.ceil((n - 1) / 6));
  let xLabels = '';
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1 || i % xStep === 0) {
      xLabels += `<text x="${xPos(i)}" y="${H - 6}" text-anchor="middle" fill="var(--ink-muted)" font-size="12">${i === 0 ? '起点' : '#' + i}</text>`;
    }
  }
  const colW = plotW / Math.max(1, n - 1);
  let hits = '';
  for (let i = 0; i < n; i++) {
    hits += `<rect data-step="${i}" x="${Math.max(pad.left, xPos(i) - colW / 2)}" y="${pad.top}" width="${Math.max(14, colW)}" height="${plotH}" fill="transparent" class="mini-chart-hit cursor-pointer" />`;
  }

  const readout = seats.map((s, pi) => `
    <span class="inline-flex items-center gap-1 text-xs num">
      <span class="w-2.5 h-2.5 rounded-full" style="background:${CHART_VARS[pi % CHART_VARS.length]}"></span>
      <span style="color: var(--ink-muted)">${escapeHtml(s.name)}</span>
      <strong class="mini-chart-val" data-readout-seat="${escapeHtml(s.id)}">${formatSigned(series[step][s.id] || 0)}</strong>
    </span>
  `).join('');

  const byScore = [...seats].sort((a, b) => metrics[b.id].score - metrics[a.id].score);
  const byMaxIn = [...seats].sort((a, b) => metrics[b.id].maxIn - metrics[a.id].maxIn);
  const byStreak = [...seats].sort((a, b) => metrics[b.id].bestStreak - metrics[a.id].bestStreak);
  const mvp = byScore[0];
  const donor = byScore[byScore.length - 1];
  const bigWin = byMaxIn[0];
  const streakKing = byStreak[0];

  const awards = [
    { icon: 'Trophy', label: '当前MVP', name: mvp.name, val: `${formatSigned(metrics[mvp.id].score)} 分`, color: scoreColor(metrics[mvp.id].score) },
    { icon: 'Sparkles', label: '单笔最猛', name: bigWin.name, val: `+${metrics[bigWin.id].maxIn} 分`, color: 'var(--brand)' },
    { icon: 'Flame', label: '最长连收', name: streakKing.name, val: `${metrics[streakKing.id].bestStreak} 连收`, color: 'var(--amber)' },
    { icon: 'HeartHandshake', label: '牌桌慈善', name: donor.name, val: `${formatSigned(metrics[donor.id].score)} 分`, color: scoreColor(metrics[donor.id].score) }
  ];

  // Top 3 pairwise net score flows ("牌桌宿敌榜")
  const pairNet = new Map();
  getTransfers().forEach((tx) => {
    (tx.items || []).forEach((it) => {
      if (it.fromId === POT_ID || it.toId === POT_ID || it.fromId === it.toId) return;
      const amt = Number(it.amount) || 0;
      if (amt <= 0) return;
      const [a, b] = it.fromId < it.toId ? [it.fromId, it.toId] : [it.toId, it.fromId];
      const key = `${a}__${b}`;
      const cur = pairNet.get(key) || { a, b, netAtoB: 0 };
      cur.netAtoB += it.fromId === a ? amt : -amt;
      pairNet.set(key, cur);
    });
  });
  const topPairs = [...pairNet.values()]
    .map((p) => {
      const net = round2(Math.abs(p.netAtoB));
      if (net <= 0) return null;
      const giverId = p.netAtoB > 0 ? p.a : p.b;
      const takerId = p.netAtoB > 0 ? p.b : p.a;
      return { giver: getSeat(giverId), taker: getSeat(takerId), giverId, takerId, net };
    })
    .filter((x) => x && x.giver && x.taker)
    .sort((x, y) => y.net - x.net)
    .slice(0, 3);

  const nemesisHtml = topPairs.length
    ? `
      <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold">🎯 牌桌宿敌榜（净送分 Top ${topPairs.length}）</span>
          <span class="text-[11px]" style="color: var(--ink-muted)">纯积分互交统计</span>
        </div>
        <div class="space-y-1.5">
          ${topPairs.map((p) => `
            <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-xs" style="background: var(--surface); border-color: var(--border-soft)">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-5 h-5 rounded-md overflow-hidden shrink-0">${getAvatarSvg(p.giver.avatar)}</span>
                <strong class="truncate max-w-[74px]">${escapeHtml(p.giver.name)}</strong>
                <span class="text-[11px] shrink-0" style="color: var(--ink-muted)">净送 →</span>
                <span class="w-5 h-5 rounded-md overflow-hidden shrink-0">${getAvatarSvg(p.taker.avatar)}</span>
                <strong class="truncate max-w-[74px]">${escapeHtml(p.taker.name)}</strong>
              </div>
              <span class="font-extrabold num shrink-0" style="color: var(--pos-red)">${p.net} 分</span>
            </div>
          `).join('')}
        </div>
      </div>
    `
    : '';

  const statsTableHtml = `
    <div class="p-3 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
      <div class="flex items-center justify-between text-xs">
        <span class="font-bold">📊 全员收支明细（第 ${activeRoom.epoch || 1} 轮）</span>
        <span class="text-[11px]" style="color: var(--ink-muted)">收/出笔数 · 最高单笔</span>
      </div>
      <div class="space-y-1.5">
        ${byScore.map((s, idx) => {
          const m = metrics[s.id] || { score: 0, inCount: 0, outCount: 0, maxIn: 0 };
          return `
            <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border text-xs" style="background: var(--surface); border-color: var(--border-soft)">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="text-[11px] font-bold shrink-0 w-5 text-center">${['🥇', '🥈', '🥉'][idx] || `#${idx + 1}`}</span>
                <span class="w-5 h-5 rounded-md overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</span>
                <strong class="truncate max-w-[78px]">${escapeHtml(s.name)}</strong>
              </div>
              <div class="flex items-center gap-2.5 shrink-0 num">
                <span class="text-[11px]" style="color: var(--ink-muted)">收${m.inCount}/出${m.outCount}</span>
                ${m.maxIn > 0 ? `<span class="text-[11px] font-semibold" style="color: var(--brand)">顶+${m.maxIn}</span>` : ''}
                <span class="font-extrabold min-w-[42px] text-right" style="color:${scoreColor(m.score)}">${formatSigned(m.score)}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  return `
    <div class="trend-chart-wrap space-y-3.5">
      <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="mini-chart-step-label text-xs font-bold">${step === 0 ? '开局起点（左右拖动曲线查看任意局次）' : `第 ${step} 笔累计（左右拖动曲线查看任意局次）`}</div>
        <div class="flex items-center gap-x-3 gap-y-1 flex-wrap">${readout}</div>
      </div>
      <svg viewBox="0 0 ${W} ${H}" data-no-swipe class="mini-chart-svg w-full h-auto block select-none touch-none">
        ${grid}
        ${zeroLine}
        <line class="mini-chart-cursor" x1="${xPos(step)}" y1="${pad.top}" x2="${xPos(step)}" y2="${H - pad.bottom}" stroke="var(--brand)" stroke-opacity="0.45" stroke-dasharray="3 3" />
        ${lines}
        ${xLabels}
        ${hits}
      </svg>
      <div class="grid grid-cols-2 gap-2">
        ${awards.map((a) => `
          <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color:${a.color}">${iconSvg(a.icon, 13)}</span>
              <span>${a.label}</span>
            </div>
            <div class="flex items-baseline justify-between gap-1">
              <span class="text-xs font-bold truncate">${escapeHtml(a.name)}</span>
              <span class="text-xs font-extrabold num shrink-0" style="color:${a.color}">${a.val}</span>
            </div>
          </div>
        `).join('')}
      </div>
      ${statsTableHtml}
      ${nemesisHtml}
      ${historyHtml}
    </div>
  `;
}

// UPGRADED SEAT PROFILE & 6-PROP COMBO LAUNCHER
function openSeatProfileSheet(seatId) {
  const s = getSeat(seatId);
  if (!s) return;
  const isSelf = s.id === profile.id;
  const canEdit = isSelf || (s.isVirtual && isHost());
  const isDealer = activeRoom.dealerId === s.id;
  let chosenAvatar = s.avatar;
  let avCategory = AVATARS.find((a) => a.id === chosenAvatar)?.category || 'abstract';
  let localCombo = { id: '', count: 0 };

  const renderBody = () => {
    const m = computeMetrics(activeRoom)[s.id] || { score: 0, inCount: 0, outCount: 0, streak: 0 };
    const h2h = !isSelf ? computeHeadToHead(profile.id, s.id) : null;
    const h2hLabel = !h2h || h2h.hands === 0
      ? '本轮暂未直接交手'
      : h2h.net > 0
      ? `你净赢对方 ${formatSigned(h2h.net)} 分（${h2h.hands}笔）`
      : h2h.net < 0
      ? `你净输对方 ${formatSigned(h2h.net)} 分（${h2h.hands}笔）`
      : `你俩交手打平（${h2h.hands}笔）`;

    openSheet(
      isSelf ? '我的资料与庄家标记' : `战绩与互动 · ${s.name}`,
      `
        <div class="space-y-4">
          ${!isSelf ? `
            <!-- Opponent Mini Stats + Head-to-Head Card + Give / Collect Actions -->
            <div class="p-3 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-12 h-12 rounded-2xl overflow-hidden border-2 shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(s.avatar)}</div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-1.5">
                    <span class="text-sm font-extrabold truncate">${escapeHtml(s.name)}</span>
                    <span class="text-xs font-black num px-1.5 py-0.5 rounded-full shrink-0" style="background: var(--surface); color: ${scoreColor(m.score)}">${formatSigned(m.score)}分</span>
                  </div>
                  <div class="text-[11px] font-semibold mt-0.5 truncate" style="color: ${h2h && h2h.net !== 0 ? scoreColor(h2h.net) : 'var(--ink-muted)'}">${h2hLabel}</div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2 pt-2 border-t" style="border-color: var(--border-soft)">
                <button type="button" id="btn-profile-quick-give"
                  class="btn-press btn-brand py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1">
                  <span>💸</span><span>给他分</span>
                </button>
                <button type="button" id="btn-profile-quick-collect"
                  class="btn-press py-2 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1"
                  style="background: var(--pos-red-soft); border-color: color-mix(in srgb, var(--pos-red) 32%, transparent); color: var(--pos-red)">
                  <span>💰</span><span>收他分</span>
                </button>
              </div>
            </div>

            <!-- 6-Prop Combo Launcher (Stays open so you can combo spam!) -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-semibold" style="color: var(--ink-muted)">点道具飞屏暴击（连点可触发连击！）</span>
                <span id="poke-combo-hint" class="font-extrabold" style="color: var(--pos-red)">${localCombo.count >= 2 ? `🔥 ${localCombo.count} 连击中!` : ''}</span>
              </div>
              <div class="grid grid-cols-3 gap-2">
                ${POKE_PROPS.map((p, idx) => `
                  <button type="button" data-poke-idx="${idx}" class="btn-poke btn-press p-3 rounded-2xl border flex flex-col items-center gap-1.5"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <span class="text-3xl leading-none">${p.emoji}</span>
                    <span class="text-xs font-bold">${p.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Dealer quick button -->
          <div class="flex items-center justify-between p-3 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div>
              <div class="font-bold">${isDealer ? '当前已是本局「庄家」' : `将 ${escapeHtml(s.name)} 设为「庄家」`}</div>
              <div style="color: var(--ink-muted)">头像右上角会显示金色「庄」徽章</div>
            </div>
            <button type="button" id="btn-set-dealer" class="btn-press px-3 py-1.5 rounded-xl font-bold ${isDealer ? 'badge-host' : 'btn-soft-brand'}">
              ${isDealer ? '取消庄' : '设为庄'}
            </button>
          </div>

          ${isHost() && !isSelf && !s.isVirtual ? `
            <div class="flex items-center justify-between p-3 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
              <div>
                <div class="font-bold">移交房主给 ${escapeHtml(s.name)}</div>
                <div style="color: var(--ink-muted)">移交后对方可调座、改房名和清零重开</div>
              </div>
              <button type="button" id="btn-transfer-host" class="btn-press px-3 py-1.5 rounded-xl font-bold border" style="background: var(--surface); border-color: var(--border-soft); color: var(--amber)">
                👑 移交房主
              </button>
            </div>
          ` : ''}

          ${canEdit ? `
            <div class="flex items-center gap-3">
              <button id="btn-seat-upload-av" type="button" title="从相册上传头像"
                class="btn-press relative w-14 h-14 rounded-2xl overflow-hidden border-2 shrink-0 shadow-xs" style="border-color: var(--brand)">
                ${getAvatarSvg(chosenAvatar)}
                <span class="absolute inset-x-0 bottom-0 py-0.5 text-[10px] font-bold text-white text-center" style="background: rgba(15,23,42,0.62)">相册</span>
              </button>
              <label class="flex-1 min-w-0 block space-y-1">
                <span class="text-xs font-medium" style="color: var(--ink-muted)">修改昵称（永久记住）</span>
                <input id="edit-seat-name" type="text" maxlength="16" value="${escapeHtml(s.name)}"
                  class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                  style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              </label>
            </div>
            ${buildAvatarGalleryHtml({ selectedId: chosenAvatar, category: avCategory, prefix: 'sav' })}
          ` : ''}
        </div>
      `,
      canEdit
        ? `
          ${s.isVirtual && isHost() ? `<button type="button" id="btn-rm-seat" class="mr-auto px-3 py-2 rounded-xl text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">移出座位</button>` : ''}
          <button type="button" id="btn-s-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
          <button type="button" id="btn-s-save" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">保存资料</button>
        `
        : ''
    );

    const qGiveBtn = document.getElementById('btn-profile-quick-give');
    if (qGiveBtn) {
      qGiveBtn.addEventListener('click', () => {
        playSfx('tap');
        openSingleGiveSheet(profile.id, s.id);
      });
    }
    const qCollectBtn = document.getElementById('btn-profile-quick-collect');
    if (qCollectBtn) {
      qCollectBtn.addEventListener('click', () => {
        playSfx('tap');
        openSingleGiveSheet(s.id, profile.id);
      });
    }

    document.querySelectorAll('.btn-poke').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prop = POKE_PROPS[Number(btn.dataset.pokeIdx)];
        if (!prop) return;
        if (localCombo.id === prop.id) localCombo.count++;
        else localCombo = { id: prop.id, count: 1 };
        const hint = document.getElementById('poke-combo-hint');
        if (hint) hint.textContent = localCombo.count >= 2 ? `🔥 ${prop.emoji} ${localCombo.count} 连击中!` : `已发出 ${prop.emoji}，连点可连击`;
        await sendInteract({
          kind: 'poke',
          propType: prop.id,
          emoji: prop.emoji,
          text: prop.label,
          targetId: s.id
        });
      });
    });

    document.getElementById('btn-set-dealer').addEventListener('click', async () => {
      await patchRoomSettings({ dealerId: isDealer ? null : s.id });
      playChime('tap');
      closeSheet();
      showToast(isDealer ? '已取消庄家标记' : `已将「${s.name}」设为庄家`);
    });

    const transferHostBtn = document.getElementById('btn-transfer-host');
    if (transferHostBtn) {
      transferHostBtn.addEventListener('click', async () => {
        const ok = await patchRoomSettings({ transferHostId: s.id });
        if (ok) {
          playSfx('coin');
          closeSheet();
          showToast(`已将房主移交给「${s.name}」`);
        }
      });
    }

    if (!canEdit) return;
    const syncEditName = () => {
      const nv = document.getElementById('edit-seat-name')?.value?.trim();
      if (nv) s.name = nv;
    };
    const doUploadSeat = () => {
      syncEditName();
      triggerAvatarFilePicker((url) => {
        chosenAvatar = url;
        renderBody();
      });
    };
    document.getElementById('btn-seat-upload-av').addEventListener('click', doUploadSeat);
    bindAvatarGallery(document, {
      prefix: 'sav',
      onCategory: (cat) => { syncEditName(); avCategory = cat; renderBody(); },
      onPick: (id) => { syncEditName(); chosenAvatar = id; renderBody(); },
      onRandom: () => {
        syncEditName();
        chosenAvatar = pickRandomAvatar(chosenAvatar);
        avCategory = AVATARS.find((a) => a.id === chosenAvatar)?.category || 'abstract';
        renderBody();
      },
      onUpload: doUploadSeat
    });
    const rmBtn = document.getElementById('btn-rm-seat');
    if (rmBtn) {
      rmBtn.addEventListener('click', async () => {
        try {
          await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/seats/${encodeURIComponent(s.id)}?actorId=${encodeURIComponent(profile.id)}`, { method: 'DELETE' });
          showToast('已移出该座位');
          closeSheet();
        } catch (err) { showToast(err.message || '移出失败'); }
      });
    }
    document.getElementById('btn-s-cancel').addEventListener('click', closeSheet);
    document.getElementById('btn-s-save').addEventListener('click', async () => {
      const nv = document.getElementById('edit-seat-name').value.trim() || s.name;
      try {
        await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/seats/${encodeURIComponent(s.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ actorId: profile.id, name: nv, avatar: chosenAvatar })
        });
        if (s.id === profile.id) { profile.name = nv; profile.avatar = chosenAvatar; saveProfile(); }
        showToast('资料已同步');
        closeSheet();
      } catch (err) { showToast(err.message || '保存失败'); }
    });
  };

  renderBody();
}

function openAddSeatSheet() {
  if (!isHost()) { openInviteQrSheet(); return; }
  const seats = getSeats();
  const defaultName = `玩家${seats.length + 1}`;
  const defaultAv = pickAvatarForIndex(seats.length);
  openSheet(
    '添加玩家（扫码或代记）',
    `
      <div class="space-y-3">
        <button type="button" id="btn-switch-qr" class="btn-press btn-soft-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${iconSvg('QrCode', 14)}<span>让牌友扫码自己入座（推荐）</span>
        </button>
        <div class="text-xs text-center" style="color: var(--ink-muted)">—— 或直接添加线下代记座位 ——</div>
        <label class="block space-y-1.5">
          <span class="text-xs font-medium" style="color: var(--ink-muted)">代记玩家昵称</span>
          <input id="new-seat-name" type="text" maxlength="16" value="${defaultName}"
            class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
            style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
        </label>
      </div>
    `,
    `
      <button type="button" id="btn-add-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
      <button type="button" id="btn-add-confirm" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">添加代记位</button>
    `
  );
  document.getElementById('btn-switch-qr').addEventListener('click', openInviteQrSheet);
  const inp = document.getElementById('new-seat-name');
  const save = async () => {
    const nm = inp.value.trim() || defaultName;
    try {
      await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/seats`, {
        method: 'POST',
        body: JSON.stringify({ actorId: profile.id, name: nm, avatar: defaultAv })
      });
      showToast(`已添加代记座位「${nm}」`);
      closeSheet();
    } catch (err) { showToast(err.message || '添加失败'); }
  };
  document.getElementById('btn-add-cancel').addEventListener('click', closeSheet);
  document.getElementById('btn-add-confirm').addEventListener('click', save);
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
}

function openRoomSettingsSheet() {
  const host = isHost();
  const seats = getSeats();
  let resetArmed = false;
  let resetArmTimer = null;

  openSheet(
    '房间与主题设置',
    `
      <div class="space-y-4 text-xs">
        <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="font-bold flex items-center gap-1.5">${iconSvg('Palette', 14)}<span>牌桌皮肤（仅自己生效）</span></div>
          <div class="grid grid-cols-3 gap-2">
            ${THEMES.map((t) => `
              <button type="button" data-stheme="${t.id}" class="btn-stheme btn-press p-2.5 rounded-xl border-2 text-left space-y-1"
                style="${currentTheme === t.id ? 'border-color: var(--brand); background: var(--surface)' : 'border-color: transparent; background: var(--surface)'}">
                <span class="w-4 h-4 rounded-full inline-block" style="background: ${t.swatch}"></span>
                <div class="font-bold">${t.name}</div>
                <div style="color: var(--ink-muted)">${t.desc}</div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <div class="flex items-center justify-between">
            <span class="font-bold">房间号</span>
            <span class="font-extrabold text-sm num" style="color: var(--brand)">${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}</span>
          </div>
          <div class="flex items-center gap-2">
            <input id="set-room-name" type="text" maxlength="32" ${host ? '' : 'disabled'} value="${escapeHtml(activeRoom.name)}"
              class="flex-1 min-w-0 px-3 py-2 rounded-xl text-sm font-semibold border"
              style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
            ${host ? `<button type="button" id="btn-save-rname" class="btn-press btn-brand px-3.5 py-2 rounded-xl font-bold">改名</button>` : ''}
          </div>
          ${host ? `
            <div class="pt-2 border-t space-y-1.5" style="border-color: var(--border-soft)">
              <div class="flex items-center justify-between">
                <span class="font-bold">牌桌座位数（围坐排位）</span>
                <span class="num" style="color: var(--ink-muted)">当前 ${seats.length}/${activeRoom.maxSeats || 4} 人</span>
              </div>
              <div class="grid grid-cols-7 gap-1">
                ${[2, 3, 4, 5, 6, 7, 8].map((n) => {
                  const curMax = activeRoom.maxSeats || 4;
                  const tooSmall = n < seats.length;
                  return `
                    <button type="button" data-set-maxseats="${n}" ${tooSmall ? 'disabled' : ''}
                      class="btn-set-maxseats btn-press py-1.5 rounded-lg font-extrabold border disabled:opacity-35"
                      style="${curMax === n ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'background: var(--surface); border-color: var(--border-soft); color: var(--ink)'}">${n}</button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        ${host && seats.length >= 2 ? `
          <div class="p-3.5 rounded-2xl border space-y-2.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center justify-between gap-2">
              <span class="font-bold">🪑 顺时针调座（匹配现实方位）</span>
              <button type="button" id="btn-shuffle-seats-set" class="btn-press btn-soft-brand px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0">🌪️ 随机换座</button>
            </div>
            <div class="space-y-1.5">
              ${seats.map((s, idx) => `
                <div class="px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2" style="background: var(--surface); border-color: var(--border-soft)">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-5 h-5 rounded-md text-[11px] font-extrabold flex items-center justify-center shrink-0" style="background: var(--surface-subtle); color: var(--ink-muted)">${idx + 1}</span>
                    <div class="w-7 h-7 rounded-lg overflow-hidden shrink-0">${getAvatarSvg(s.avatar)}</div>
                    <span class="font-bold truncate">${escapeHtml(s.name)}</span>
                    ${s.id === profile.id ? `<span class="text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0" style="background: var(--brand-soft); color: var(--brand)">自己</span>` : ''}
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" data-move-idx="${idx}" data-move-dir="-1" ${idx === 0 ? 'disabled' : ''}
                      class="btn-move-seat btn-press w-7 h-7 rounded-lg border font-bold disabled:opacity-30"
                      style="background: var(--surface-subtle); border-color: var(--border-soft)">↑</button>
                    <button type="button" data-move-idx="${idx}" data-move-dir="1" ${idx === seats.length - 1 ? 'disabled' : ''}
                      class="btn-move-seat btn-press w-7 h-7 rounded-lg border font-bold disabled:opacity-30"
                      style="background: var(--surface-subtle); border-color: var(--border-soft)">↓</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
          <label class="flex items-center justify-between cursor-pointer">
            <span class="font-semibold">显示公池 / 锅底栏（全员同步）</span>
            <input id="opt-pot-enabled" type="checkbox" ${activeRoom.potEnabled ? 'checked' : ''} />
          </label>
          ${host ? `
            <label class="flex items-center justify-between cursor-pointer pt-2.5 border-t" style="border-color: var(--border-soft)">
              <span class="font-semibold">颜色习惯：红正绿负（牌桌默认）</span>
              <input id="opt-red-pos" type="checkbox" ${activeRoom.redPositive !== false ? 'checked' : ''} />
            </label>
            <div class="pt-2.5 border-t flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div>
                <div class="font-bold">开启新一轮（全体积分与锅底归零）</div>
                <div class="mt-0.5" style="color: var(--ink-muted)">当前第 ${activeRoom.epoch || 1} 轮 · 防误触需点两次确认</div>
              </div>
              <button type="button" id="btn-reset-epoch" class="btn-press px-3 py-1.5 rounded-lg font-bold shrink-0 transition-colors" style="background: var(--pos-red-soft); color: var(--pos-red)">清零重开</button>
            </div>
          ` : ''}
        </div>
      </div>
    `,
    ''
  );

  document.querySelectorAll('.btn-stheme').forEach((b) => {
    b.addEventListener('click', () => { applyTheme(b.dataset.stheme); playChime('tap'); renderApp(); openRoomSettingsSheet(); });
  });
  document.getElementById('opt-pot-enabled').addEventListener('change', async (e) => {
    await patchRoomSettings({ potEnabled: e.target.checked });
  });

  if (host) {
    document.querySelectorAll('.btn-set-maxseats').forEach((b) => {
      b.addEventListener('click', async () => {
        const nextMax = Number(b.dataset.setMaxseats);
        if (await patchRoomSettings({ maxSeats: nextMax })) {
          activeRoom.maxSeats = nextMax;
          playSfx('tap');
          showToast(`已调整为 ${nextMax} 人围坐桌`);
          openRoomSettingsSheet();
        }
      });
    });
    document.querySelectorAll('.btn-move-seat').forEach((b) => {
      b.addEventListener('click', async () => {
        const i = Number(b.dataset.moveIdx);
        const d = Number(b.dataset.moveDir);
        const cur = getSeats().map((x) => x.id);
        const j = i + d;
        if (j < 0 || j >= cur.length) return;
        [cur[i], cur[j]] = [cur[j], cur[i]];
        playSfx('tap');
        if (await reorderSeats(cur)) {
          showToast('已更新顺时针围坐顺序');
          openRoomSettingsSheet();
        }
      });
    });
    const shufSetBtn = document.getElementById('btn-shuffle-seats-set');
    if (shufSetBtn) {
      shufSetBtn.addEventListener('click', () => {
        closeSheet();
        runRoomTool('shuffle_seats');
      });
    }
    document.getElementById('btn-save-rname').addEventListener('click', async () => {
      const nv = document.getElementById('set-room-name').value.trim();
      if (nv && (await patchRoomSettings({ name: nv }))) showToast('房间名已更新');
    });
    document.getElementById('opt-red-pos').addEventListener('change', async (e) => {
      await patchRoomSettings({ redPositive: e.target.checked });
    });
    const resetBtn = document.getElementById('btn-reset-epoch');
    resetBtn.addEventListener('click', async () => {
      if (!resetArmed) {
        resetArmed = true;
        playSfx('tap');
        resetBtn.textContent = '再点确认清零';
        resetBtn.style.background = 'var(--pos-red)';
        resetBtn.style.color = '#ffffff';
        clearTimeout(resetArmTimer);
        resetArmTimer = setTimeout(() => {
          resetArmed = false;
          const el = document.getElementById('btn-reset-epoch');
          if (el) {
            el.textContent = '清零重开';
            el.style.background = 'var(--pos-red-soft)';
            el.style.color = 'var(--pos-red)';
          }
        }, 4000);
        return;
      }
      clearTimeout(resetArmTimer);
      if (await patchRoomSettings({ resetEpoch: true })) {
        closeSheet();
        showToast('已开启新一轮，全员积分已归零');
      }
    });
  }
}

// ============================================================
// REPORT & CSV
// ============================================================
function generatePureScoreReport() {
  const seats = getSeats();
  const metrics = computeMetrics();
  const titles = computePlayerTitles(seats, metrics, getTransfers(), computeSeries());
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const lines = [
    `【${activeRoom.name} 积分战报】`,
    `房间号：${activeRoom.roomCode} | 第 ${activeRoom.epoch || 1} 轮 | 共 ${getTransfers().length} 笔给分`,
    `————————————`
  ];
  sorted.forEach((s, i) => {
    const t = titles[s.id] ? ` [${titles[s.id].text}]` : '';
    lines.push(`第${i + 1}名 ${s.name}${t}：${formatSigned(metrics[s.id]?.score || 0)} 分`);
  });
  return lines.join('\n');
}

function generateFullNightReport() {
  const seats = getSeats();
  const curMetrics = computeMetrics();
  const history = Array.isArray(activeRoom?.epochHistory) ? activeRoom.epochHistory : [];
  const totalMap = new Map();
  seats.forEach((s) => totalMap.set(s.id, { name: s.name, score: round2(curMetrics[s.id]?.score || 0) }));
  history.forEach((ep) => {
    (ep.standings || []).forEach((st) => {
      const cur = totalMap.get(st.id) || { name: st.name, score: 0 };
      cur.score = round2(cur.score + (Number(st.score) || 0));
      totalMap.set(st.id, cur);
    });
  });
  const totalStandings = [...totalMap.values()].sort((a, b) => b.score - a.score);
  const lines = [
    `【${activeRoom.name} 全晚累计总榜】`,
    `房间号：${activeRoom.roomCode} | 共计 ${activeRoom.epoch || 1} 轮（含已归档 ${history.length} 轮）`,
    `————————————`
  ];
  totalStandings.forEach((st, idx) => {
    const medal = ['🥇', '🥈', '🥉'][idx] || `第${idx + 1}名`;
    lines.push(`${medal} ${st.name}：${formatSigned(st.score)} 分`);
  });
  return lines.join('\n');
}

function exportCSV() {
  const transfers = getTransfers();
  if (!transfers.length) { showToast('暂无流水可导出'); return; }
  const rows = [['序号', '时间', '出分方', '收分方', '分值', '牌型标签']];
  transfers.forEach((tx, i) => {
    (tx.items || []).forEach((it) => {
      rows.push([i + 1, formatTime(tx.createdAt), getSeatName(it.fromId), getSeatName(it.toId), it.amount, tx.tag || '']);
    });
  });
  const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${activeRoom.name}_给分明细.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('已导出 CSV 明细');
}

// ============================================================
// BOOTSTRAP
// ============================================================
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

async function bootstrap() {
  try {
    await Promise.all([
      apiJson('/api/server-info').then((info) => { serverInfo = info; }).catch(() => {}),
      syncProfileFromServer()
    ]);
  } catch (_) {}
  if (activeRoomCode) await openRoomByCode(activeRoomCode);
  else renderApp();
}

bootstrap();
