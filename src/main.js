import './style.css';
import confetti from 'canvas-confetti';
import { AVATARS, getAvatarSvg, pickAvatarForIndex } from './avatars.js';
import { iconSvg } from './icons.js';

// ============================================================
// CONSTANTS, THEMES & LOCAL IDENTITY
// ============================================================
const PROFILE_KEY = 'poker_cn_profile_v1';
const RECENT_KEY = 'poker_cn_recent_rooms_v1';
const THEME_KEY = 'poker_cn_theme_v1';

const THEMES = [
  { id: 'indigo', name: '典雅蓝韵', swatch: '#3b38c2', desc: '经典清爽' },
  { id: 'jade', name: '翡翠牌桌', swatch: '#0e6f56', desc: '牌室质感' },
  { id: 'dark', name: '暗夜黑金', swatch: '#d4a64a', desc: '夜战护眼' }
];

const QUICK_TAGS = ['炸弹', '春天', '双上', '关门', '翻倍', '单下', '买马', '清一色'];
const HYPE_TAGS = new Set(['炸弹', '春天', '双上', '清一色']);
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

let currentTheme = safeGet(THEME_KEY) || 'indigo';
function applyTheme(id) {
  currentTheme = THEMES.some((t) => t.id === id) ? id : 'indigo';
  document.documentElement.setAttribute('data-theme', currentTheme);
  safeSet(THEME_KEY, currentTheme);
}
applyTheme(currentTheme);

function loadProfile() {
  const raw = safeGet(PROFILE_KEY);
  if (raw) {
    try {
      const p = JSON.parse(raw);
      if (p && p.id) return p;
    } catch (_) {}
  }
  const fresh = {
    id: 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
    name: '',
    avatar: pickAvatarForIndex(Math.floor(Math.random() * AVATARS.length))
  };
  safeSet(PROFILE_KEY, JSON.stringify(fresh));
  return fresh;
}

function saveProfile() {
  safeSet(PROFILE_KEY, JSON.stringify(profile));
}

function loadRecentRooms() {
  const raw = safeGet(RECENT_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (_) {
    return [];
  }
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

let voiceEnabled = true;
let flashDeltas = {};
let detailsTab = 'log';
let chartInspectStep = null;
let toastTimer = null;
let busy = false;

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
function getSeatName(id) { const s = getSeat(id); return s ? s.name : '已离座'; }
function isHost() { return Boolean(activeRoom && activeRoom.hostId === profile.id); }

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `请求失败 (${res.status})`);
  return data;
}

// ============================================================
// CELEBRATION CONFETTI & AUDIO / VOICE
// ============================================================
function triggerCelebration(tx, flashes) {
  try {
    const myGain = flashes[profile.id] || 0;
    const isHype = tx?.tag && HYPE_TAGS.has(tx.tag);
    if (myGain >= 15 || isHype) {
      confetti({
        particleCount: isHype ? 65 : 42,
        spread: 62,
        startVelocity: 32,
        origin: { y: 0.72 },
        colors: ['#f59e0b', '#e5423b', '#3b38c2', '#10b981', '#fde047'],
        disableForReducedMotion: true
      });
    }
  } catch (_) {}
}

let audioCtx = null;
function playChime(kind) {
  if (!voiceEnabled) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (kind === 'give') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.3, now);
      osc.frequency.exponentialRampToValueAtTime(987.7, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (kind === 'tap') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(740, now);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.start(now);
      osc.stop(now + 0.032);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.09);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  } catch (_) {}
}

function speakChinese(text) {
  if (!voiceEnabled) return;
  playChime('give');
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 1.08;
      utter.volume = 0.95;
      window.speechSynthesis.speak(utter);
    }
  } catch (_) {}
}

function announceTransfer(tx) {
  const items = tx?.items || [];
  if (!items.length) return;
  if (items.length === 1) {
    const it = items[0];
    speakChinese(`${getSeatName(it.fromId)} 给 ${getSeatName(it.toId)} ${it.amount} 分`);
  } else {
    const total = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
    const sameFrom = items.every((x) => x.fromId === items[0].fromId);
    const sameTo = items.every((x) => x.toId === items[0].toId);
    if (sameFrom) speakChinese(`${getSeatName(items[0].fromId)} 批量给分，共 ${total} 分`);
    else if (sameTo) speakChinese(`${getSeatName(items[0].toId)} 收分，共 ${total} 分`);
    else speakChinese(`已记录 ${items.length} 笔给分`);
  }
}

// ============================================================
// SCORE & ANALYTICS
// ============================================================
function computeScores() {
  const map = {};
  for (const s of getSeats()) map[s.id] = 0;
  for (const tx of getTransfers()) {
    for (const it of tx.items || []) {
      if (map[it.fromId] === undefined) map[it.fromId] = 0;
      if (map[it.toId] === undefined) map[it.toId] = 0;
      map[it.fromId] = round2(map[it.fromId] - Number(it.amount || 0));
      map[it.toId] = round2(map[it.toId] + Number(it.amount || 0));
    }
  }
  return map;
}

function computeMetrics() {
  const scores = computeScores();
  const metrics = {};
  for (const s of getSeats()) {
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
  for (const tx of getTransfers()) {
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

function computeSeries() {
  const cur = {};
  for (const s of getSeats()) cur[s.id] = 0;
  const series = [{ ...cur }];
  for (const tx of getTransfers()) {
    for (const it of tx.items || []) {
      if (cur[it.fromId] !== undefined) cur[it.fromId] = round2(cur[it.fromId] - Number(it.amount || 0));
      if (cur[it.toId] !== undefined) cur[it.toId] = round2(cur[it.toId] + Number(it.amount || 0));
    }
    series.push({ ...cur });
  }
  return series;
}

// Smooth Catmull-Rom to Cubic Bezier SVG path helper
function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
  if (points.length === 2) {
    return `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)} L ${points[1][0].toFixed(1)} ${points[1][1].toFixed(1)}`;
  }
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

function connectWs(roomCode) {
  disconnectWs();
  if (!roomCode) return;
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const url = `${proto}//${window.location.host}/ws?room=${encodeURIComponent(roomCode)}&playerId=${encodeURIComponent(profile.id)}`;

  const socket = new WebSocket(url);
  ws = socket;

  socket.onopen = () => {
    wsConnected = true;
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
        activeRoom = msg.room;
        rememberRoom(activeRoom);
        const tx = msg.transfer;
        if (tx && tx.items) {
          const flashes = {};
          for (const it of tx.items) {
            flashes[it.fromId] = round2((flashes[it.fromId] || 0) - Number(it.amount || 0));
            flashes[it.toId] = round2((flashes[it.toId] || 0) + Number(it.amount || 0));
          }
          flashDeltas = flashes;
          announceTransfer(tx);
          triggerCelebration(tx, flashes);
          setTimeout(() => { flashDeltas = {}; }, 1750);
        }
        chartInspectStep = null;
        renderApp();
      } else if (msg.type === 'presence' && activeRoom) {
        activeRoom.onlineIds = msg.onlineIds || [];
        renderApp();
      }
    } catch (_) {}
  };

  socket.onclose = () => {
    wsConnected = false;
    clearInterval(pingTimer);
    pingTimer = null;
    if (viewState === 'room' && activeRoomCode === roomCode) {
      renderApp();
      reconnectTimer = setTimeout(() => {
        if (viewState === 'room' && activeRoomCode === roomCode) {
          connectWs(roomCode);
        }
      }, 2000);
    }
  };
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && viewState === 'room' && activeRoomCode) {
    if (!ws || ws.readyState !== 1) connectWs(activeRoomCode);
  }
});

// ============================================================
// ROOM ACTIONS
// ============================================================
async function createNewRoom(nickname, avatar) {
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
        avatar: profile.avatar
      })
    });
    activeRoom = data.room;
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

async function confirmJoinRoom(code, nickname, avatar) {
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
        avatar: profile.avatar
      })
    });
    activeRoom = data.room;
    rememberRoom(activeRoom);
    viewState = 'room';
    connectWs(code);
    showToast(`已入座 ${activeRoom.name}`);
  } catch (err) {
    showToast(err.message || '加入房间失败');
  } finally {
    busy = false;
    renderApp();
  }
}

function leaveToLobby() {
  disconnectWs();
  activeRoom = null;
  setRoomCodeInUrl(null);
  viewState = 'lobby';
  renderApp();
}

async function submitTransfer(items, tag) {
  if (!activeRoom) return false;
  try {
    await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/transfers`, {
      method: 'POST',
      body: JSON.stringify({ createdBy: profile.id, items, tag })
    });
    return true;
  } catch (err) {
    showToast(err.message || '给分失败');
    return false;
  }
}

async function undoTransfer(txId) {
  if (!activeRoom || !txId) return;
  try {
    await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/transfers/${encodeURIComponent(txId)}?actorId=${encodeURIComponent(profile.id)}`, {
      method: 'DELETE'
    });
    playChime('undo');
    showToast('已撤回该笔给分');
  } catch (err) {
    showToast(err.message || '撤回失败');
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
// TOAST & BOTTOM SHEET
// ============================================================
function ensureOverlayDom() {
  if (document.getElementById('overlay')) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div id="overlay" class="hidden fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style="background: rgba(10, 14, 24, 0.54); backdrop-filter: blur(4px);">
      <div id="sheet" class="w-full max-w-[460px] card-surface rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl sheet-in">
        <div class="pt-2.5 pb-0.5 flex justify-center sm:hidden">
          <div class="w-10 h-1 rounded-full" style="background: var(--border-soft)"></div>
        </div>
        <div class="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0" style="border-color: var(--border-soft)">
          <h2 id="sheet-title" class="text-base font-bold truncate">操作</h2>
          <button id="sheet-close" type="button" class="btn-press w-8 h-8 rounded-full flex items-center justify-center" style="background: var(--surface-subtle); color: var(--ink-muted)" aria-label="关闭">${iconSvg('X', 15)}</button>
        </div>
        <div id="sheet-body" class="p-4 overflow-y-auto space-y-4"></div>
        <div id="sheet-footer" class="hidden px-4 py-3 border-t flex items-center justify-end gap-2 shrink-0" style="border-color: var(--border-soft); background: var(--surface-subtle)"></div>
      </div>
    </div>
    <div id="toast" class="hidden fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold shadow-xl whitespace-nowrap" style="background: var(--ink); color: var(--surface)"></div>
  `;
  document.body.appendChild(wrap);
  document.getElementById('sheet-close').addEventListener('click', closeSheet);
  document.getElementById('overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSheet();
  });
}

function showToast(msg) {
  ensureOverlayDom();
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function openSheet(title, bodyHtml, footerHtml) {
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
// RENDER VIEWS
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

  if (viewState === 'invite_join' && activeRoom) {
    renderInviteJoinView(root);
    return;
  }

  if (viewState === 'room' && activeRoom) {
    renderRoomView(root);
    return;
  }

  renderLobbyView(root);
}

// VIEW A: LOBBY
function renderLobbyView(root) {
  let pickedAvatar = profile.avatar;

  const paint = () => {
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-6 pb-8 select-none">
          <!-- Floating decorative mini cards -->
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
              <p class="text-xs opacity-80">4 台手机毫秒同步 · 语音播报 · 清爽无广告</p>
            </div>
            <button id="btn-lobby-theme" type="button" title="切换皮肤主题"
              class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center shrink-0" aria-label="切换皮肤">
              ${iconSvg('Palette', 17)}
            </button>
          </div>
        </header>

        <main class="flex-1 px-4 -mt-4 pb-5 space-y-3.5 relative z-10">
          <!-- My Profile + Create Room Card -->
          <section class="kpi-bridge rounded-2xl p-4 space-y-3.5">
            <div class="flex items-center gap-3">
              <div class="w-13 h-13 rounded-2xl overflow-hidden border-2 shadow-sm shrink-0" style="border-color: var(--brand)">
                ${getAvatarSvg(pickedAvatar)}
              </div>
              <div class="flex-1 min-w-0">
                <label class="text-xs font-medium block mb-1" style="color: var(--ink-muted)">我的牌桌昵称</label>
                <input id="lobby-name-inp" type="text" maxlength="16" value="${escapeHtml(profile.name)}" placeholder="输入昵称（如：祥、林66）"
                  class="w-full px-3.5 py-2 rounded-xl text-sm font-bold border focus:outline-none"
                  style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              </div>
            </div>

            <div class="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              ${AVATARS.map((av) => `
                <button type="button" data-lav="${av.id}" class="btn-lav btn-press p-1 rounded-2xl border-2 shrink-0 transition-transform ${pickedAvatar === av.id ? 'scale-105' : 'opacity-80 hover:opacity-100'}"
                  style="${pickedAvatar === av.id ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent; background: var(--surface-subtle)'}">
                  <div class="w-9 h-9 rounded-xl overflow-hidden">${av.svg}</div>
                </button>
              `).join('')}
            </div>

            <button id="btn-create-room" type="button" ${busy ? 'disabled' : ''}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2">
              ${iconSvg('QrCode', 17)}
              <span>${busy ? '正在创建房间…' : '创建新房间（生成二维码）'}</span>
            </button>
          </section>

          <!-- Join Room by Code -->
          <section class="card-surface rounded-2xl p-4 space-y-2.5">
            <div class="text-sm font-bold flex items-center gap-1.5">
              <span>输入 8 位房号加入</span>
            </div>
            <div class="flex items-center gap-2">
              <input id="join-code-inp" type="text" inputmode="numeric" maxlength="10" placeholder="例如 24719250"
                class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl text-sm font-bold tracking-wider num border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
              <button id="btn-join-code" type="button" ${busy ? 'disabled' : ''}
                class="btn-press btn-soft-brand px-4 py-2.5 rounded-xl text-sm font-bold shrink-0">
                进房
              </button>
            </div>
          </section>

          <!-- Theme Quick Picker -->
          <section class="card-surface rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-xs font-semibold" style="color: var(--ink-muted)">
              ${iconSvg('Palette', 15)}
              <span>牌桌皮肤</span>
            </div>
            <div class="flex items-center gap-1.5">
              ${THEMES.map((t) => `
                <button type="button" data-pick-theme="${t.id}"
                  class="btn-pick-theme btn-press px-2.5 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5"
                  style="${currentTheme === t.id ? 'border-color: var(--brand); background: var(--brand-soft); color: var(--brand)' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">
                  <span class="w-2.5 h-2.5 rounded-full" style="background: ${t.swatch}"></span>
                  <span>${t.name}</span>
                </button>
              `).join('')}
            </div>
          </section>

          <!-- Recent Rooms -->
          ${recentRooms.length > 0 ? `
            <section class="card-surface rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-sm font-bold">最近去过的房间</span>
                <span class="text-xs" style="color: var(--ink-muted)">点击秒进</span>
              </div>
              <div class="space-y-2">
                ${recentRooms.slice(0, 6).map((r) => `
                  <button type="button" data-reenter="${escapeHtml(r.roomCode)}"
                    class="btn-reenter btn-press w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2"
                    style="background: var(--surface-subtle); border-color: var(--border-soft)">
                    <div class="min-w-0">
                      <div class="text-sm font-bold truncate">${escapeHtml(r.name)}</div>
                      <div class="text-xs mt-0.5 num" style="color: var(--ink-muted)">房号 ${escapeHtml(formatCodeSpaced(r.roomCode))} · ${r.seatsCount} 人</div>
                    </div>
                    <span class="inline-flex items-center gap-0.5 text-xs font-bold shrink-0" style="color: var(--brand)">进入 ${iconSvg('ChevronRight', 14)}</span>
                  </button>
                `).join('')}
              </div>
            </section>
          ` : ''}
        </main>
      </div>
    `;

    const nameInp = document.getElementById('lobby-name-inp');
    document.getElementById('btn-lobby-theme').addEventListener('click', cycleTheme);
    root.querySelectorAll('.btn-pick-theme').forEach((b) => {
      b.addEventListener('click', () => {
        applyTheme(b.dataset.pickTheme);
        playChime('tap');
        paint();
      });
    });

    root.querySelectorAll('.btn-lav').forEach((b) => {
      b.addEventListener('click', () => {
        profile.name = nameInp.value.trim();
        pickedAvatar = b.dataset.lav;
        profile.avatar = pickedAvatar;
        saveProfile();
        playChime('tap');
        paint();
      });
    });

    document.getElementById('btn-create-room').addEventListener('click', () => {
      const nm = nameInp.value.trim() || '房主';
      createNewRoom(nm, pickedAvatar);
    });

    const doJoin = () => {
      const code = (document.getElementById('join-code-inp').value || '').replace(/\D/g, '');
      if (code.length < 6 || code.length > 10) {
        showToast('请输入 6–10 位数字房间号');
        return;
      }
      profile.name = nameInp.value.trim();
      profile.avatar = pickedAvatar;
      saveProfile();
      openRoomByCode(code);
    };
    document.getElementById('btn-join-code').addEventListener('click', doJoin);
    document.getElementById('join-code-inp').addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });

    root.querySelectorAll('.btn-reenter').forEach((b) => {
      b.addEventListener('click', () => openRoomByCode(b.dataset.reenter));
    });
  };

  paint();
}

// VIEW B: INVITE JOIN
function renderInviteJoinView(root) {
  let pickedAvatar = profile.avatar;
  const paint = () => {
    const seatsNow = activeRoom.seats || [];
    root.innerHTML = `
      <div class="phone-shell min-h-screen sm:min-h-[680px] flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">
        <header class="hero-header rounded-b-[28px] px-5 pt-7 pb-10 text-center space-y-1.5">
          <div class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full glass-pill text-xs font-semibold num">
            <span>房号 ${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}</span>
            <span>·</span>
            <span>${seatsNow.length} 人在座</span>
          </div>
          <h1 class="text-xl font-extrabold tracking-tight pt-1">${escapeHtml(activeRoom.name)}</h1>
          <p class="text-xs opacity-85">填好昵称选个头像，马上同桌同步记分</p>
        </header>

        <main class="flex-1 px-4 -mt-5 pb-6 flex flex-col justify-start relative z-10">
          <section class="kpi-bridge rounded-2xl p-5 space-y-4">
            <div class="flex items-center justify-center -space-x-2">
              ${seatsNow.slice(0, 6).map((s) => `
                <div class="w-12 h-12 rounded-2xl overflow-hidden border-2 shadow-sm" style="border-color: var(--surface)" title="${escapeHtml(s.name)}">${getAvatarSvg(s.avatar)}</div>
              `).join('')}
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-medium block" style="color: var(--ink-muted)">输入你的昵称</label>
              <input id="invite-name-inp" type="text" maxlength="16" value="${escapeHtml(profile.name)}" placeholder="如：玩家${seatsNow.length + 1}"
                class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
                style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
            </div>

            <div class="space-y-1.5">
              <span class="text-xs font-medium block" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${AVATARS.map((av) => `
                  <button type="button" data-iav="${av.id}" class="btn-iav btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${pickedAvatar === av.id ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent; background: var(--surface-subtle)'}">
                    <div class="w-10 h-10 rounded-xl overflow-hidden">${av.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${av.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <button id="btn-confirm-join" type="button" ${busy ? 'disabled' : ''}
              class="btn-press btn-brand w-full py-3 rounded-xl text-sm font-bold">
              ${busy ? '正在入座…' : '立即入座'}
            </button>
            <button id="btn-cancel-join" type="button" class="w-full text-center text-xs font-medium hover:underline" style="color: var(--ink-muted)">
              返回大厅
            </button>
          </section>
        </main>
      </div>
    `;

    const nameInp = document.getElementById('invite-name-inp');
    root.querySelectorAll('.btn-iav').forEach((b) => {
      b.addEventListener('click', () => {
        profile.name = nameInp.value.trim();
        pickedAvatar = b.dataset.iav;
        playChime('tap');
        paint();
      });
    });
    const submitJoin = () => confirmJoinRoom(activeRoom.roomCode, nameInp.value.trim(), pickedAvatar);
    document.getElementById('btn-confirm-join').addEventListener('click', submitJoin);
    nameInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') submitJoin(); });
    document.getElementById('btn-cancel-join').addEventListener('click', leaveToLobby);
  };

  paint();
}

// VIEW C: ACTIVE ROOM (FLAGSHIP VISUAL POLISH)
function renderRoomView(root) {
  const seats = getSeats();
  const transfers = getTransfers();
  const onlineSet = new Set(activeRoom.onlineIds || []);
  const metrics = computeMetrics();
  const maxAbs = Math.max(1, ...seats.map((s) => Math.abs(metrics[s.id]?.score || 0)));
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const topSeat = sorted[0];
  const topScore = topSeat ? metrics[topSeat.id].score : 0;
  const leaderId = topScore > 0 ? topSeat.id : null;

  const totalSum = round2(seats.reduce((sum, s) => sum + (metrics[s.id]?.score || 0), 0));
  const balanced = Math.abs(totalSum) < 0.01;
  const lastTx = transfers.length ? transfers[transfers.length - 1] : null;
  const canUndoLast = Boolean(lastTx && (lastTx.createdBy === profile.id || isHost()));

  root.innerHTML = `
    <div class="phone-shell min-h-screen sm:min-h-0 flex flex-col max-w-[460px] mx-auto sm:rounded-[30px] sm:border overflow-hidden" style="border-color: var(--border-soft)">

      <!-- CURVED HERO HEADER -->
      <header class="hero-header rounded-b-[28px] px-4 pt-3.5 pb-12 select-none">
        <svg class="absolute inset-0 w-full h-full pointer-events-none opacity-[0.06]" aria-hidden="true" viewBox="0 0 460 150" preserveAspectRatio="xMidYMid slice">
          <text x="26" y="70" font-size="54" fill="currentColor" transform="rotate(-14 26 70)">♠</text>
          <text x="148" y="132" font-size="44" fill="currentColor" transform="rotate(10 148 132)">♥</text>
          <text x="310" y="54" font-size="48" fill="currentColor" transform="rotate(16 310 54)">♣</text>
          <text x="405" y="128" font-size="54" fill="currentColor" transform="rotate(-12 405 128)">♦</text>
        </svg>

        <div class="relative z-10 flex items-center justify-between gap-2">
          <button id="btn-home" type="button" title="返回房间大厅"
            class="btn-press glass-pill w-9 h-9 rounded-full flex items-center justify-center focus:outline-none" aria-label="房间大厅">
            ${iconSvg('Home', 17)}
          </button>

          <button id="btn-open-qr-top" type="button" title="点击显示房间二维码"
            class="btn-press flex-1 min-w-0 flex flex-col items-center px-2 py-0.5 rounded-xl hover:bg-black/10">
            <h1 class="text-base font-extrabold tracking-tight truncate max-w-full">${escapeHtml(activeRoom.name)}</h1>
            <span class="text-xs opacity-85 flex items-center gap-1.5 mt-0.5">
              <span class="w-2 h-2 rounded-full inline-block ${wsConnected ? 'pulse-dot' : ''}" style="background: ${wsConnected ? '#4ade80' : '#fbbf24'}"></span>
              <span>${wsConnected ? `${seats.length} 人在座 · 实时联机` : '正在重连…'}</span>
            </span>
          </button>

          <div class="glass-pill flex items-center rounded-full h-9 px-1">
            <button id="btn-theme-cycle" type="button" title="切换皮肤主题"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="切换皮肤">
              ${iconSvg('Palette', 15)}
            </button>
            <span class="w-px h-3.5 bg-current opacity-25"></span>
            <button id="btn-room-menu" type="button" title="房间设置"
              class="btn-press w-8 h-7 rounded-full flex items-center justify-center hover:bg-black/10" aria-label="房间设置">
              ${iconSvg('SlidersHorizontal', 15)}
            </button>
          </div>
        </div>
      </header>

      <!-- FLOATING OVERLAP KPI BRIDGE CARD -->
      <div class="px-3.5 -mt-8 relative z-20">
        <div class="kpi-bridge rounded-2xl p-1.5 grid grid-cols-3 divide-x" style="border-color: var(--border-soft)">
          <button id="kpi-rounds" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              ${iconSvg('ListOrdered', 13)}
              <span>已记笔数</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${transfers.length} 笔</div>
          </button>

          <button id="kpi-leader" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--ink-muted)">
              <span style="color: var(--amber)">${iconSvg('Crown', 13)}</span>
              <span>当前领跑</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate">${leaderId ? `${escapeHtml(topSeat.name)} ${formatSigned(topScore)}` : '旗鼓相当'}</div>
          </button>

          <button id="kpi-qr" type="button" class="btn-press px-2.5 py-2 text-left rounded-xl hover:opacity-85" style="border-color: var(--border-soft)">
            <div class="text-xs flex items-center gap-1" style="color: var(--brand)">
              ${iconSvg('QrCode', 13)}
              <span class="font-semibold">扫码进房</span>
            </div>
            <div class="text-sm font-extrabold num mt-1 truncate" style="color: var(--brand)">显示二维码</div>
          </button>
        </div>
      </div>

      <!-- SUB-TOOLBAR -->
      <div class="px-4 pt-3.5 pb-1.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <button id="btn-add-seat" type="button"
            class="btn-press inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)">
            <span style="color: var(--brand)">${iconSvg('UserPlus', 14)}</span>
            <span>添加玩家</span>
          </button>
          <button id="btn-my-profile" type="button"
            class="btn-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border"
            style="background: var(--surface); border-color: var(--border-soft); color: var(--ink-muted)">
            ${iconSvg('UserPen', 13)}
            <span>改名</span>
          </button>
        </div>

        <button id="btn-voice-toggle" type="button" role="switch" aria-checked="${voiceEnabled}"
          class="inline-flex items-center gap-2 text-xs font-medium">
          <span class="inline-flex items-center gap-1" style="color: var(--ink-muted)">
            ${voiceEnabled ? iconSvg('Volume2', 14) : iconSvg('VolumeX', 14)}
            <span>语音播报</span>
          </span>
          <span class="switch-track ${voiceEnabled ? 'on' : ''}">
            <span class="switch-thumb"></span>
          </span>
        </button>
      </div>

      <!-- COLUMN LABELS -->
      <div class="grid grid-cols-[1fr_76px_82px] sm:grid-cols-[1fr_88px_88px] items-center px-6 sm:px-7 pt-2 pb-1.5 gap-1.5 sm:gap-2 text-xs font-medium select-none" style="color: var(--ink-muted)">
        <div>玩家</div>
        <div class="text-center">得分</div>
        <div class="text-right pr-2">操作</div>
      </div>

      <!-- PLAYER CARDS + LIVE FEED -->
      <main class="flex-1 px-3.5 pb-4 space-y-2.5">
        <div class="space-y-2.5">
          ${seats.map((s) => {
            const m = metrics[s.id] || { score: 0, inCount: 0, outCount: 0, streak: 0, lastDelta: null };
            const isSelf = s.id === profile.id;
            const isRoomOwner = s.id === activeRoom.hostId;
            const isLeader = leaderId === s.id;
            const isOnline = onlineSet.has(s.id);
            const col = scoreColor(m.score);
            const flash = flashDeltas[s.id];
            const barPct = m.score === 0 ? 0 : Math.max(8, Math.round((Math.abs(m.score) / maxAbs) * 100));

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

            return `
              <article class="player-card ${isSelf ? 'player-card-self' : ''} ${isLeader && !isSelf ? 'player-card-leader' : ''} rounded-2xl relative overflow-hidden">
                <div class="grid grid-cols-[1fr_76px_82px] sm:grid-cols-[1fr_88px_88px] items-center px-3 sm:px-3.5 py-3.5 gap-1.5 sm:gap-2">
                  <button type="button" data-seat-profile="${escapeHtml(s.id)}" class="btn-seat-profile flex items-center gap-2.5 sm:gap-3 min-w-0 text-left focus:outline-none group">
                    <div class="relative w-12 h-12 rounded-2xl shrink-0 border-2 shadow-xs" style="border-color: ${!s.isVirtual && isOnline ? 'color-mix(in srgb, var(--neg-green) 55%, var(--border-soft))' : 'var(--border-soft)'}">
                      <div class="w-full h-full rounded-[14px] overflow-hidden">${getAvatarSvg(s.avatar)}</div>
                      ${isLeader ? `
                        <span title="当前领跑" class="absolute -top-2 -left-1.5 w-5 h-5 rounded-full border flex items-center justify-center shadow-xs" style="background: var(--surface); border-color: var(--gold-ring); color: var(--amber)">
                          ${iconSvg('Crown', 12)}
                        </span>
                      ` : ''}
                      ${cornerBadge}
                    </div>
                    <div class="min-w-0 flex-1 space-y-0.5">
                      <div class="text-sm font-extrabold truncate group-hover:underline">${escapeHtml(s.name)}</div>
                      <div class="truncate">${subHtml}</div>
                    </div>
                  </button>

                  <div class="text-center relative">
                    <div class="text-2xl font-extrabold num tracking-tight leading-none ${flash ? 'score-bump' : ''}" style="color: ${col}">${formatSigned(m.score)}</div>
                    ${flash ? `<span class="delta-pop absolute -top-4 left-1/2 px-2 py-0.5 rounded-full text-xs font-extrabold num border shadow-sm pointer-events-none whitespace-nowrap" style="background: var(--surface); border-color: var(--border-soft); color:${scoreColor(flash)}">${formatSigned(flash)}</span>` : ''}
                  </div>

                  <div class="flex justify-end">
                    ${isSelf
                      ? `<button type="button" id="btn-batch-give" ${seats.length < 2 ? 'disabled' : ''} class="btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${iconSvg('Layers', 13)}<span>批量</span></button>`
                      : `<button type="button" data-give-to="${escapeHtml(s.id)}" class="btn-give btn-press btn-brand w-[82px] sm:w-[86px] py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1">${iconSvg('Send', 13)}<span>给分</span></button>`
                    }
                  </div>
                </div>
                <div class="h-[3px] w-full" style="background: var(--surface-subtle)">
                  <div class="h-full transition-all duration-300 rounded-r-full" style="width:${barPct}%; background:${col}; opacity:${m.score === 0 ? 0 : 0.78};"></div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <!-- LIVE ACTIVITY FEED CARD -->
        <section class="pt-1.5">
          <div class="card-surface rounded-2xl overflow-hidden">
            <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" style="background: ${balanced ? 'var(--neg-green)' : 'var(--amber)'}"></span>
                <span class="text-xs font-bold truncate">${balanced ? '牌桌动态 · 账目零和平衡' : `牌桌动态 · 差额 ${formatSigned(totalSum)}`}</span>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                ${canUndoLast ? `<button id="btn-feed-undo" type="button" class="btn-press inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">${iconSvg('RotateCcw', 12)}<span>撤回</span></button>` : ''}
                <button id="btn-feed-more" type="button" class="text-xs font-semibold hover:underline" style="color: var(--brand)">全部</button>
              </div>
            </div>
            <div class="p-3">
              ${transfers.length === 0
                ? `<div class="py-2 text-center space-y-2.5">
                    <div class="text-xs leading-relaxed" style="color: var(--ink-muted)">
                      ${seats.length < 4
                        ? `当前 ${seats.length} 人在座，点下方展示房间二维码让牌友微信扫码即进！`
                        : '四位牌友已就位，打完一手点右侧「给分」或「批量」即可全桌秒同步。'}
                    </div>
                    <button id="btn-feed-qr" type="button" class="btn-press btn-soft-brand px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
                      ${iconSvg('QrCode', 14)}
                      <span>打开房间二维码（${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}）</span>
                    </button>
                  </div>`
                : `<div class="divide-y" style="border-color: var(--border-soft)">
                    ${transfers.slice(-3).reverse().map((tx, rIdx) => {
                      const realIdx = transfers.length - 1 - rIdx;
                      const items = tx.items || [];
                      let lineHtml = '';
                      if (items.length === 1) {
                        const it = items[0];
                        lineHtml = `<strong>${escapeHtml(getSeatName(it.fromId))}</strong> <span style="color: var(--ink-muted)">给</span> <strong>${escapeHtml(getSeatName(it.toId))}</strong> <strong class="num" style="color:${scoreColor(it.amount)}">${it.amount}分</strong>`;
                      } else {
                        const tot = round2(items.reduce((s, x) => s + Number(x.amount || 0), 0));
                        const sameFrom = items.every((x) => x.fromId === items[0].fromId);
                        const sameTo = items.every((x) => x.toId === items[0].toId);
                        if (sameFrom) lineHtml = `<strong>${escapeHtml(getSeatName(items[0].fromId))}</strong> <span style="color: var(--ink-muted)">批量给 ${items.length} 人</span> <strong class="num" style="color:${scoreColor(-tot)}">共 ${tot}分</strong>`;
                        else if (sameTo) lineHtml = `<strong>${escapeHtml(getSeatName(items[0].toId))}</strong> <span style="color: var(--ink-muted)">收 ${items.length} 人</span> <strong class="num" style="color:${scoreColor(tot)}">+${tot}分</strong>`;
                        else lineHtml = `<span>多人互转 ${items.length} 笔</span>`;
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
      </main>

      <!-- GLASSMORPHIC STICKY BOTTOM DOCK -->
      <footer class="sticky bottom-0 z-20 px-3.5 py-3 border-t flex items-center gap-2.5" style="background: color-mix(in srgb, var(--surface) 92%, transparent); border-color: var(--border-soft); backdrop-filter: blur(12px)">
        <button id="btn-details" type="button"
          class="btn-press flex-1 py-2.5 px-4 rounded-xl border-2 text-sm font-bold flex items-center justify-center gap-2"
          style="border-color: var(--brand); color: var(--brand); background: var(--surface)">
          ${iconSvg('ListOrdered', 16)}
          <span>给分详情</span>
          ${transfers.length > 0 ? `<span class="text-xs px-1.5 py-0.5 rounded-full num" style="background: var(--brand-soft)">${transfers.length} 笔</span>` : ''}
        </button>

        <button id="btn-dock-trend" type="button" title="积分走势与榜单"
          class="btn-press btn-soft-brand py-2.5 px-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 shrink-0">
          ${iconSvg('TrendingUp', 16)}
          <span>走势</span>
        </button>
      </footer>
    </div>
  `;

  document.getElementById('btn-home').addEventListener('click', leaveToLobby);
  document.getElementById('btn-open-qr-top').addEventListener('click', openInviteQrSheet);
  document.getElementById('kpi-qr').addEventListener('click', openInviteQrSheet);
  const feedQr = document.getElementById('btn-feed-qr');
  if (feedQr) feedQr.addEventListener('click', openInviteQrSheet);

  document.getElementById('btn-theme-cycle').addEventListener('click', cycleTheme);
  document.getElementById('btn-room-menu').addEventListener('click', openRoomSettingsSheet);
  document.getElementById('kpi-rounds').addEventListener('click', () => openDetailsSheet('log'));
  document.getElementById('kpi-leader').addEventListener('click', () => openDetailsSheet('trend'));
  document.getElementById('btn-details').addEventListener('click', () => openDetailsSheet('log'));
  document.getElementById('btn-dock-trend').addEventListener('click', () => openDetailsSheet('trend'));
  document.getElementById('btn-feed-more').addEventListener('click', () => openDetailsSheet('log'));

  const feedUndo = document.getElementById('btn-feed-undo');
  if (feedUndo && lastTx) feedUndo.addEventListener('click', () => undoTransfer(lastTx.id));

  document.getElementById('btn-add-seat').addEventListener('click', openAddSeatSheet);
  document.getElementById('btn-my-profile').addEventListener('click', () => openSeatProfileSheet(profile.id));

  document.getElementById('btn-voice-toggle').addEventListener('click', () => {
    voiceEnabled = !voiceEnabled;
    renderApp();
    if (voiceEnabled) speakChinese('语音播报已开启');
    else showToast('语音播报已关闭');
  });

  const batchBtn = document.getElementById('btn-batch-give');
  if (batchBtn) batchBtn.addEventListener('click', () => openBatchGiveSheet('give'));

  root.querySelectorAll('.btn-give').forEach((btn) => {
    btn.addEventListener('click', () => openSingleGiveSheet(profile.id, btn.dataset.giveTo));
  });

  root.querySelectorAll('.btn-seat-profile').forEach((btn) => {
    btn.addEventListener('click', () => openSeatProfileSheet(btn.dataset.seatProfile));
  });
}

// ============================================================
// SHEETS: QR POSTER, SINGLE GIVE, BATCH GIVE, DETAILS, PROFILE, SETTINGS
// ============================================================
function openInviteQrSheet() {
  if (!activeRoom) return;
  const shareUrl = getShareUrl(activeRoom.roomCode);
  const qrSrc = `/api/qr?text=${encodeURIComponent(shareUrl)}`;

  openSheet(
    '邀请牌友扫码进房',
    `
      <div class="space-y-3.5">
        <!-- Branded Poster Card -->
        <div class="qr-poster rounded-3xl p-5 text-center space-y-3.5 shadow-lg">
          <div class="space-y-0.5">
            <div class="text-xs opacity-80">♠ ♥ ♣ ♦ 多人实时联机记分</div>
            <div class="text-lg font-extrabold tracking-tight">${escapeHtml(activeRoom.name)}</div>
          </div>

          <div class="inline-block p-3.5 rounded-2xl bg-white shadow-md">
            <img src="${qrSrc}" alt="房间二维码" class="w-44 h-44 block" />
          </div>

          <div class="space-y-0.5">
            <div class="text-xs opacity-80">8 位房间号</div>
            <div class="text-2xl font-extrabold tracking-widest num">${escapeHtml(formatCodeSpaced(activeRoom.roomCode))}</div>
          </div>
        </div>

        <div class="p-2.5 rounded-xl border text-xs break-all font-mono text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">
          ${escapeHtml(shareUrl)}
        </div>
      </div>
    `,
    `<button type="button" id="btn-qr-copy" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">${iconSvg('Copy', 14)}<span>复制链接发给微信群</span></button>`
  );

  document.getElementById('btn-qr-copy').addEventListener('click', () => {
    copyText(`【${activeRoom.name}】房间号：${activeRoom.roomCode}\n点开直接进房同步记分：${shareUrl}`, '已复制房间链接');
  });
}

function openSingleGiveSheet(fromId, toId) {
  let curFrom = fromId;
  let curTo = toId;
  let rawVal = '';
  let selectedTag = '';
  let submitting = false;
  const presets = [1, 2, 5, 10, 20, 50];

  const renderBody = () => {
    const scores = computeScores();
    const fromP = getSeat(curFrom);
    const toP = getSeat(curTo);
    if (!fromP || !toP) { closeSheet(); return; }
    const fromCur = round2(scores[curFrom] || 0);
    const toCur = round2(scores[curTo] || 0);
    const numVal = round2(Number(rawVal) || 0);

    openSheet(
      '单人给分',
      `
        <div class="space-y-3.5">
          <div class="p-3.5 rounded-2xl border flex items-center justify-between gap-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(fromP.avatar)}</div>
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${escapeHtml(fromP.name)}</div>
                <div id="preview-from-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${formatSigned(fromCur)}${numVal > 0 ? ` → <strong style="color:${scoreColor(fromCur - numVal)}">${formatSigned(fromCur - numVal)}</strong>` : ''}
                </div>
              </div>
            </div>

            <button type="button" id="btn-swap-dir" title="互换出分/收分方向"
              class="btn-press btn-soft-brand px-2.5 py-1.5 rounded-full text-xs font-bold shrink-0 inline-flex items-center gap-1">
              <span>给</span>
              ${iconSvg('ArrowLeftRight', 13)}
            </button>

            <div class="flex items-center justify-end gap-2.5 min-w-0 flex-1 text-right">
              <div class="min-w-0">
                <div class="text-xs font-extrabold truncate">${escapeHtml(toP.name)}</div>
                <div id="preview-to-bal" class="text-xs num mt-0.5" style="color: var(--ink-muted)">
                  ${formatSigned(toCur)}${numVal > 0 ? ` → <strong style="color:${scoreColor(toCur + numVal)}">${formatSigned(toCur + numVal)}</strong>` : ''}
                </div>
              </div>
              <div class="w-10 h-10 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(toP.avatar)}</div>
            </div>
          </div>

          <div class="px-4 py-3 rounded-2xl border-2 flex items-baseline justify-between gap-2" style="border-color: var(--brand); background: var(--surface-subtle)">
            <span class="text-xs font-semibold" style="color: var(--ink-muted)">给分分值</span>
            <div class="flex items-baseline gap-1.5">
              <input id="give-amount-input" type="text" inputmode="decimal" value="${escapeHtml(rawVal)}" placeholder="0"
                class="w-32 text-right text-3xl font-extrabold num bg-transparent focus:outline-none" style="color: var(--ink)" />
              <span class="text-xs font-medium" style="color: var(--ink-muted)">分</span>
            </div>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            ${presets.map((v) => `
              <button type="button" data-preset="${v}" class="btn-preset btn-press flex-1 min-w-[44px] py-1.5 rounded-xl text-xs font-bold border" style="border-color: var(--border-soft); background: var(--surface-subtle)">+${v}</button>
            `).join('')}
            <button type="button" id="btn-double-val" class="btn-press px-2.5 py-1.5 rounded-xl text-xs font-extrabold badge-host">×2</button>
          </div>

          <div class="grid grid-cols-4 gap-2 select-none">
            ${['1','2','3','⌫','4','5','6','清零','7','8','9','.','0','00'].map((k) => {
              const isOp = k === '⌫' || k === '清零';
              const colSpan = k === '0' ? 'col-span-2' : '';
              return `
                <button type="button" data-key="${k}" class="btn-key btn-press ${colSpan} h-11 rounded-xl font-bold ${isOp ? 'text-xs' : 'keypad-key text-base'}"
                  style="${isOp ? 'background: var(--surface-subtle); color: var(--ink-muted)' : ''}">${k}</button>
              `;
            }).join('')}
            <button type="button" id="btn-confirm-give" ${numVal <= 0 || submitting ? 'disabled' : ''}
              class="btn-press btn-brand h-11 rounded-xl text-sm font-bold">
              ${submitting ? '…' : '确认'}
            </button>
          </div>

          <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${QUICK_TAGS.slice(0, 6).map((t) => `
              <button type="button" data-g-tag="${t}" class="btn-g-tag btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${selectedTag === t ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${t}</button>
            `).join('')}
          </div>
        </div>
      `,
      ''
    );

    const inp = document.getElementById('give-amount-input');
    const confirmBtn = document.getElementById('btn-confirm-give');
    const fromBalEl = document.getElementById('preview-from-bal');
    const toBalEl = document.getElementById('preview-to-bal');

    const syncDisplay = () => {
      inp.value = rawVal;
      const v = round2(Number(rawVal) || 0);
      confirmBtn.disabled = !(v > 0) || submitting;
      if (fromBalEl) fromBalEl.innerHTML = `${formatSigned(fromCur)}${v > 0 ? ` → <strong style="color:${scoreColor(fromCur - v)}">${formatSigned(fromCur - v)}</strong>` : ''}`;
      if (toBalEl) toBalEl.innerHTML = `${formatSigned(toCur)}${v > 0 ? ` → <strong style="color:${scoreColor(toCur + v)}">${formatSigned(toCur + v)}</strong>` : ''}`;
    };

    inp.addEventListener('input', () => {
      rawVal = inp.value.replace(/[^\d.]/g, '');
      const parts = rawVal.split('.');
      if (parts.length > 2) rawVal = parts[0] + '.' + parts.slice(1).join('');
      syncDisplay();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && round2(Number(rawVal) || 0) > 0) submit();
    });

    document.getElementById('btn-swap-dir').addEventListener('click', () => {
      [curFrom, curTo] = [curTo, curFrom];
      playChime('tap');
      renderBody();
    });
    document.querySelectorAll('.btn-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        rawVal = String(round2((Number(rawVal) || 0) + Number(btn.dataset.preset)));
        playChime('tap');
        syncDisplay();
      });
    });
    document.getElementById('btn-double-val').addEventListener('click', () => {
      const cur = round2(Number(rawVal) || 0);
      if (cur > 0) { rawVal = String(round2(cur * 2)); playChime('tap'); syncDisplay(); }
    });
    document.querySelectorAll('.btn-key').forEach((btn) => {
      btn.addEventListener('click', () => {
        const k = btn.dataset.key;
        if (k === '⌫') rawVal = rawVal.slice(0, -1);
        else if (k === '清零') rawVal = '';
        else if (k === '.') { if (!rawVal.includes('.')) rawVal = (rawVal || '0') + '.'; }
        else {
          if ((rawVal === '' || rawVal === '0') && (k === '0' || k === '00')) rawVal = '0';
          else if (rawVal.length < 7) rawVal = rawVal === '0' ? k : rawVal + k;
        }
        playChime('tap');
        syncDisplay();
      });
    });
    document.querySelectorAll('.btn-g-tag').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTag = selectedTag === btn.dataset.gTag ? '' : btn.dataset.gTag;
        playChime('tap');
        renderBody();
      });
    });

    const submit = async () => {
      const val = round2(Number(rawVal) || 0);
      if (val <= 0 || submitting) return;
      submitting = true;
      syncDisplay();
      const ok = await submitTransfer([{ fromId: curFrom, toId: curTo, amount: val }], selectedTag);
      submitting = false;
      if (ok) closeSheet();
      else syncDisplay();
    };
    confirmBtn.addEventListener('click', submit);
  };

  renderBody();
}

function openBatchGiveSheet(initialMode) {
  let mode = initialMode || 'give';
  const others = getSeats().filter((s) => s.id !== profile.id);
  const amounts = {};
  others.forEach((s) => { amounts[s.id] = ''; });
  let selectedTag = '';
  let submitting = false;

  const renderBody = () => {
    const selfP = getSeat(profile.id);
    if (!selfP) { closeSheet(); return; }
    const scores = computeScores();
    const selfCur = round2(scores[profile.id] || 0);
    const total = round2(others.reduce((sum, p) => sum + Math.max(0, round2(Number(amounts[p.id]) || 0)), 0));
    const isGive = mode === 'give';
    const selfAfter = round2(selfCur + (isGive ? -total : total));

    openSheet(
      isGive ? '批量给分' : '赢家一键收分',
      `
        <div class="space-y-3.5">
          <div class="grid grid-cols-2 gap-1 p-1 rounded-2xl border text-xs" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <button type="button" data-bmode="give" class="btn-bmode py-2 rounded-xl font-bold"
              style="${isGive ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">我给大家分（支出）</button>
            <button type="button" data-bmode="collect" class="btn-bmode py-2 rounded-xl font-bold"
              style="${!isGive ? 'background: var(--surface); color: var(--ink)' : 'color: var(--ink-muted)'}">大家给我分（收分）</button>
          </div>

          <div class="flex items-center justify-between gap-2 text-xs">
            <span class="shrink-0" style="color: var(--ink-muted)">全员同分:</span>
            <div class="flex items-center gap-1.5 flex-wrap justify-end">
              ${[1, 2, 5, 10, 20].map((v) => `
                <button type="button" data-uni="${v}" class="btn-uni btn-press px-2.5 py-1 rounded-lg border font-bold" style="border-color: var(--border-soft); background: var(--surface-subtle)">${v}</button>
              `).join('')}
              <button type="button" id="btn-uni-clear" class="btn-press px-2 py-1 rounded-lg" style="background: var(--surface-subtle); color: var(--ink-muted)">清零</button>
            </div>
          </div>

          <div class="space-y-2">
            ${others.map((p) => `
              <div class="p-2.5 rounded-2xl border flex items-center justify-between gap-2" style="border-color: var(--border-soft); background: var(--surface-subtle)">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl overflow-hidden border shrink-0" style="border-color: var(--border-soft)">${getAvatarSvg(p.avatar)}</div>
                  <div class="min-w-0">
                    <div class="text-sm font-bold truncate">${escapeHtml(p.name)}</div>
                    <div class="text-xs num" style="color: var(--ink-muted)">当前 ${formatSigned(scores[p.id] || 0)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${[1, 5, 10].map((step) => `
                    <button type="button" data-b-add-id="${escapeHtml(p.id)}" data-b-add-val="${step}" class="btn-b-add btn-press px-2 py-1 rounded-lg border text-xs font-semibold" style="border-color: var(--border-soft); background: var(--surface); color: var(--ink-muted)">+${step}</button>
                  `).join('')}
                  <input type="number" step="any" min="0" data-b-inp="${escapeHtml(p.id)}" value="${escapeHtml(amounts[p.id])}" placeholder="0"
                    class="b-inp w-16 h-8 px-2 rounded-lg text-center text-sm font-extrabold num border focus:outline-none"
                    style="background: var(--surface); border-color: var(--border-soft); color: var(--ink)" />
                </div>
              </div>
            `).join('')}
          </div>

          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-xs" style="color: var(--ink-muted)">牌型:</span>
            ${QUICK_TAGS.slice(0, 6).map((t) => `
              <button type="button" data-bt="${t}" class="btn-bt btn-press px-2.5 py-1 rounded-full text-xs font-semibold border"
                style="${selectedTag === t ? 'background: var(--brand); color: var(--brand-ink); border-color: transparent' : 'border-color: var(--border-soft); background: var(--surface-subtle); color: var(--ink-muted)'}">${t}</button>
            `).join('')}
          </div>
        </div>
      `,
      `
        <div class="mr-auto text-xs space-y-0.5">
          <div>
            <span style="color: var(--ink-muted)">${escapeHtml(selfP.name)} 合计：</span>
            <strong id="batch-total-text" class="text-sm num" style="color:${scoreColor(isGive ? -total : total)}">${total > 0 ? formatSigned(isGive ? -total : total) : '0'} 分</strong>
          </div>
          <div id="batch-after-text" class="num" style="color: var(--ink-muted)">给分后 ${formatSigned(selfAfter)} 分</div>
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
      if (afterEl) afterEl.textContent = `给分后 ${formatSigned(after)} 分`;
      if (btn) btn.disabled = !(t > 0) || submitting;
    };

    document.querySelectorAll('.btn-bmode').forEach((b) => {
      b.addEventListener('click', () => { mode = b.dataset.bmode; playChime('tap'); renderBody(); });
    });
    document.querySelectorAll('.btn-uni').forEach((b) => {
      b.addEventListener('click', () => { others.forEach((p) => { amounts[p.id] = b.dataset.uni; }); playChime('tap'); renderBody(); });
    });
    document.getElementById('btn-uni-clear').addEventListener('click', () => {
      others.forEach((p) => { amounts[p.id] = ''; }); playChime('tap'); renderBody();
    });
    document.querySelectorAll('.btn-b-add').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.bAddId;
        amounts[id] = String(round2((Number(amounts[id]) || 0) + Number(b.dataset.bAddVal)));
        playChime('tap'); renderBody();
      });
    });
    document.querySelectorAll('.b-inp').forEach((inp) => {
      inp.addEventListener('input', () => { amounts[inp.dataset.bInp] = inp.value; refreshTotal(); });
    });
    document.querySelectorAll('.btn-bt').forEach((b) => {
      b.addEventListener('click', () => { selectedTag = selectedTag === b.dataset.bt ? '' : b.dataset.bt; playChime('tap'); renderBody(); });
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
                const canDel = tx.createdBy === profile.id || isHost();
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
                              ${fp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(fp.avatar)}</span>` : ''}
                              <strong class="truncate">${escapeHtml(getSeatName(it.fromId))}</strong>
                              <span class="text-xs" style="color: var(--ink-muted)">→</span>
                              ${tp ? `<span class="w-5 h-5 rounded-md overflow-hidden shrink-0 inline-block">${getAvatarSvg(tp.avatar)}</span>` : ''}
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
        <button type="button" id="btn-copy-score-summary" class="btn-press btn-brand w-full py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5">
          ${iconSvg('Copy', 14)}<span>复制本场积分榜战报</span>
        </button>
      `;
    } else {
      contentHtml = buildTrendAndAwardsHtml();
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
      b.addEventListener('click', async () => {
        await undoTransfer(b.dataset.delTx);
        setTimeout(() => renderDetails(), 220);
      });
    });
    const csvBtn = document.getElementById('btn-export-csv');
    if (csvBtn) csvBtn.addEventListener('click', exportCSV);
    const copyBtn = document.getElementById('btn-copy-score-summary');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(generatePureScoreReport(), '已复制积分战报'));

    document.querySelectorAll('.mini-chart-hit').forEach((r) => {
      const pick = () => {
        const s = Number(r.dataset.step);
        if (chartInspectStep !== s) { chartInspectStep = s; renderDetails(); }
      };
      r.addEventListener('click', pick);
      r.addEventListener('mouseenter', pick);
    });
  };

  renderDetails();
}

function buildTrendAndAwardsHtml() {
  const seats = getSeats();
  const series = computeSeries();
  if (series.length <= 1) {
    return `<div class="text-center py-10 text-xs" style="color: var(--ink-muted)">记录至少 1 笔给分后生成平滑积分曲线与趣味榜单</div>`;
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
    lines += `<circle cx="${pts[step][0].toFixed(1)}" cy="${pts[step][1].toFixed(1)}" r="4.8" fill="${col}" stroke="var(--surface)" stroke-width="2.2" />`;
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
      <strong>${formatSigned(series[step][s.id] || 0)}</strong>
    </span>
  `).join('');

  const metrics = computeMetrics();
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

  return `
    <div class="space-y-3.5">
      <div class="p-3 rounded-2xl border space-y-1.5" style="background: var(--surface-subtle); border-color: var(--border-soft)">
        <div class="text-xs font-bold">${step === 0 ? '开局起点' : `第 ${step} 笔累计（点图查看任意局次）`}</div>
        <div class="flex items-center gap-x-3 gap-y-1 flex-wrap">${readout}</div>
      </div>
      <svg viewBox="0 0 ${W} ${H}" class="w-full h-auto block select-none">
        ${grid}
        ${zeroLine}
        <line x1="${xPos(step)}" y1="${pad.top}" x2="${xPos(step)}" y2="${H - pad.bottom}" stroke="var(--brand)" stroke-opacity="0.45" stroke-dasharray="3 3" />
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
    </div>
  `;
}

function openSeatProfileSheet(seatId) {
  const s = getSeat(seatId);
  if (!s) return;
  const canEdit = s.id === profile.id || (s.isVirtual && isHost());
  let chosenAvatar = s.avatar;

  const renderBody = () => {
    openSheet(
      canEdit ? '修改昵称与头像' : '玩家信息',
      `
        <div class="space-y-4">
          <label class="block space-y-1.5">
            <span class="text-xs font-medium" style="color: var(--ink-muted)">昵称</span>
            <input id="edit-seat-name" type="text" maxlength="16" ${canEdit ? '' : 'disabled'} value="${escapeHtml(s.name)}"
              class="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold border focus:outline-none"
              style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink)" />
          </label>
          ${canEdit ? `
            <div class="space-y-1.5">
              <span class="text-xs font-medium" style="color: var(--ink-muted)">选择头像</span>
              <div class="grid grid-cols-4 gap-2">
                ${AVATARS.map((av) => `
                  <button type="button" data-pick-av="${av.id}" class="btn-pick-av btn-press p-1.5 rounded-2xl border-2 flex flex-col items-center gap-1"
                    style="${chosenAvatar === av.id ? 'border-color: var(--brand); background: var(--brand-soft)' : 'border-color: transparent; background: var(--surface-subtle)'}">
                    <div class="w-11 h-11 rounded-xl overflow-hidden">${av.svg}</div>
                    <span class="text-xs" style="color: var(--ink-muted)">${av.label}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : `<div class="text-xs" style="color: var(--ink-muted)">其他在线牌友可在自己手机上修改昵称与头像。</div>`}
        </div>
      `,
      canEdit
        ? `
          ${s.isVirtual && isHost() ? `<button type="button" id="btn-rm-seat" class="mr-auto px-3 py-2 rounded-xl text-xs font-semibold" style="background: var(--pos-red-soft); color: var(--pos-red)">移出座位</button>` : ''}
          <button type="button" id="btn-s-cancel" class="px-3.5 py-2 rounded-xl text-xs border" style="border-color: var(--border-soft); background: var(--surface)">取消</button>
          <button type="button" id="btn-s-save" class="btn-press btn-brand px-5 py-2 rounded-xl text-xs font-bold">保存</button>
        `
        : ''
    );

    if (!canEdit) return;
    document.querySelectorAll('.btn-pick-av').forEach((b) => {
      b.addEventListener('click', () => {
        const nv = document.getElementById('edit-seat-name').value.trim();
        if (nv) s.name = nv;
        chosenAvatar = b.dataset.pickAv;
        playChime('tap');
        renderBody();
      });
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
  openSheet(
    '房间与主题设置',
    `
      <div class="space-y-4 text-xs">
        <!-- Theme Picker -->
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

        <!-- Room Info -->
        <div class="p-3.5 rounded-2xl border space-y-2" style="background: var(--surface-subtle); border-color: var(--border-soft)">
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
        </div>

        ${host ? `
          <div class="p-3.5 rounded-2xl border space-y-3" style="background: var(--surface-subtle); border-color: var(--border-soft)">
            <label class="flex items-center justify-between cursor-pointer">
              <span class="font-semibold">颜色习惯：红正绿负（牌桌默认）</span>
              <input id="opt-red-pos" type="checkbox" ${activeRoom.redPositive !== false ? 'checked' : ''} />
            </label>
            <div class="pt-2.5 border-t flex items-center justify-between gap-2" style="border-color: var(--border-soft)">
              <div>
                <div class="font-bold">开启新一轮（全体积分归零）</div>
                <div class="mt-0.5" style="color: var(--ink-muted)">当前第 ${activeRoom.epoch || 1} 轮 · 保留所有座位</div>
              </div>
              <button type="button" id="btn-reset-epoch" class="btn-press px-3 py-1.5 rounded-lg font-bold shrink-0" style="background: var(--pos-red-soft); color: var(--pos-red)">清零重开</button>
            </div>
          </div>
        ` : `<div class="p-3 rounded-xl border text-center" style="background: var(--surface-subtle); border-color: var(--border-soft); color: var(--ink-muted)">房间改名与清零重开由房主操作</div>`}
      </div>
    `,
    ''
  );

  document.querySelectorAll('.btn-stheme').forEach((b) => {
    b.addEventListener('click', () => {
      applyTheme(b.dataset.stheme);
      playChime('tap');
      renderApp();
      openRoomSettingsSheet();
    });
  });

  if (host) {
    document.getElementById('btn-save-rname').addEventListener('click', async () => {
      const nv = document.getElementById('set-room-name').value.trim();
      if (!nv) return;
      try {
        await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/settings`, {
          method: 'PATCH',
          body: JSON.stringify({ actorId: profile.id, name: nv })
        });
        showToast('房间名已更新');
      } catch (err) { showToast(err.message || '修改失败'); }
    });
    document.getElementById('opt-red-pos').addEventListener('change', async (e) => {
      try {
        await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/settings`, {
          method: 'PATCH',
          body: JSON.stringify({ actorId: profile.id, redPositive: e.target.checked })
        });
      } catch (err) { showToast(err.message || '修改失败'); }
    });
    document.getElementById('btn-reset-epoch').addEventListener('click', async () => {
      try {
        await apiJson(`/api/rooms/${encodeURIComponent(activeRoom.roomCode)}/settings`, {
          method: 'PATCH',
          body: JSON.stringify({ actorId: profile.id, resetEpoch: true })
        });
        closeSheet();
        showToast('已开启新一轮，全员积分已归零');
      } catch (err) { showToast(err.message || '操作失败'); }
    });
  }
}

// ============================================================
// REPORT & CSV
// ============================================================
function generatePureScoreReport() {
  const scores = computeScores();
  const sorted = [...getSeats()].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  const lines = [
    `【${activeRoom.name} 积分战报】`,
    `房间号：${activeRoom.roomCode} | 第 ${activeRoom.epoch || 1} 轮 | 共 ${getTransfers().length} 笔给分`,
    `————————————`
  ];
  sorted.forEach((s, i) => {
    lines.push(`第${i + 1}名 ${s.name}：${formatSigned(scores[s.id] || 0)} 分`);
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
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
});

async function bootstrap() {
  try { serverInfo = await apiJson('/api/server-info'); } catch (_) {}
  if (activeRoomCode) await openRoomByCode(activeRoomCode);
  else renderApp();
}

bootstrap();
