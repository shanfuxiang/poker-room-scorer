<template>
  <view class="page">
    <!-- Top Room Status Header -->
    <view class="room-header" v-if="room">
      <view class="room-top-row">
        <view class="room-title-box" @tap="copyRoomCode">
          <view class="room-name-line">
            <text class="ws-dot" :class="{ online: wsConnected }"></text>
            <text class="room-name">{{ room.name }}</text>
            <text class="round-pill">第{{ room.epoch }}轮</text>
          </view>
          <text class="room-code-sub">房号 {{ room.roomCode }}（点击复制）· {{ room.seats.length }}/{{ room.maxSeats }}人</text>
        </view>
        <view class="header-btns">
          <button class="icon-btn share-btn" open-type="share">分享</button>
          <view class="icon-btn" @tap="showQrModal = true">扫码</view>
          <view class="icon-btn" @tap="openPoster">战报</view>
        </view>
      </view>

      <!-- Room Ad-Free Sponsor Strip -->
      <view v-if="room.adFreeActive" class="sponsor-strip active">
        <text>👑 本场由【{{ room.adFreeSponsorName || '土豪房主' }}】赞助全桌免广告</text>
      </view>
      <view v-else class="sponsor-strip" @tap="showAdFreeModal = true">
        <text>✨ 1.9元开通「单晚全桌免广告卡」· 全桌免打扰+荣耀霸屏</text>
        <text class="sponsor-cta">去赞助 ›</text>
      </view>

      <!-- Weak-Network Outbox & Reconnect Banners -->
      <view v-if="pendingCount > 0" class="warn-strip" @tap="retryPendingOutbox">
        <text>⏳ 弱网待补发 {{ pendingCount }} 笔给分（点击立即重发）</text>
      </view>
      <view v-if="!wsConnected" class="sync-strip">
        <text>🔄 实时连接重连中，已自动启用定时同步兜底…</text>
      </view>
    </view>

    <!-- Segmented Tabs -->
    <view class="tabs" v-if="room">
      <view class="tab-item" :class="{ active: activeTab === 'table' }" @tap="activeTab = 'table'">
        <text>♠ 牌桌</text>
      </view>
      <view class="tab-item" :class="{ active: activeTab === 'ledger' }" @tap="activeTab = 'ledger'">
        <text>📜 流水 ({{ room.transfers.length }})</text>
      </view>
      <view class="tab-item" :class="{ active: activeTab === 'trend' }" @tap="activeTab = 'trend'">
        <text>📈 排行</text>
      </view>
    </view>

    <!-- TAB 1: POKER TABLE -->
    <view v-if="room && activeTab === 'table'" class="tab-body">
      <!-- Public Pot Banner -->
      <view v-if="room.potEnabled" class="pot-card">
        <view class="pot-info">
          <text class="pot-label">🪙 当前公池 / 锅底</text>
          <text class="pot-val">{{ room.potBalance }} 分</text>
        </view>
        <view class="pot-actions">
          <view class="mini-btn" @tap="anteAllToPot">全员下底</view>
          <view class="mini-btn gold" @tap="sweepPotToMe">我端走</view>
        </view>
      </view>

      <!-- Live Countdown Pill -->
      <view v-if="countdownLeft > 0" class="countdown-banner">
        <text>⏱️ 思考倒计时：{{ countdownLeft }} 秒</text>
      </view>

      <!-- Seat Grid -->
      <view class="seat-grid">
        <view
          v-for="seat in room.seats"
          :key="seat.id"
          class="seat-card"
          :class="{ me: seat.id === myId, dealer: room.dealerId === seat.id }"
          @tap="onSeatTap(seat)"
        >
          <view class="seat-badges">
            <text v-if="room.hostId === seat.id" class="tag-host">房主</text>
            <text v-if="room.dealerId === seat.id" class="tag-dealer">庄</text>
            <text v-if="seat.isVirtual" class="tag-virtual">代记</text>
            <text v-else class="online-dot" :class="{ on: isOnline(seat.id) }"></text>
          </view>

          <view class="seat-avatar" :style="{ background: getAvatarMeta(seat.avatar).bg }">
            <text class="seat-emoji">{{ getAvatarMeta(seat.avatar).emoji }}</text>
          </view>

          <text class="seat-name">{{ seat.name }}{{ seat.id === myId ? ' (我)' : '' }}</text>
          <text class="seat-score" :class="scoreClass(scores[seat.id] || 0)">
            {{ formatScore(scores[seat.id] || 0) }}
          </text>
          <text class="seat-cta">{{ seat.id === myId ? '本人座位' : '点我给分 ›' }}</text>
        </view>
      </view>

      <!-- Bottom Quick Toolbar -->
      <view class="tool-grid">
        <view class="tool-btn" @tap="openFastCalc">
          <text class="tool-ic">⚡</text>
          <text class="tool-lb">1v3/2v2</text>
        </view>
        <view class="tool-btn" @tap="showToolsModal = true">
          <text class="tool-ic">🎲</text>
          <text class="tool-lb">牌桌玩法</text>
        </view>
        <view class="tool-btn" @tap="showFunModal = true">
          <text class="tool-ic">🎉</text>
          <text class="tool-lb">互动霸屏</text>
        </view>
        <view class="tool-btn" @tap="showSettingsModal = true">
          <text class="tool-ic">⚙️</text>
          <text class="tool-lb">房间设置</text>
        </view>
      </view>
    </view>

    <!-- TAB 2: LEDGER -->
    <view v-if="room && activeTab === 'ledger'" class="tab-body">
      <view class="filter-bar">
        <view class="filter-chip" :class="{ active: ledgerFilter === 'all' }" @tap="ledgerFilter = 'all'">
          <text>全部 ({{ room.transfers.length }})</text>
        </view>
        <view class="filter-chip" :class="{ active: ledgerFilter === 'mine' }" @tap="ledgerFilter = 'mine'">
          <text>我给出的</text>
        </view>
      </view>

      <view v-if="filteredTransfers.length === 0" class="empty-box">
        <text>暂无流水记录，点击牌友头像即可快速给分</text>
      </view>

      <view v-else class="tx-list">
        <view v-for="tx in filteredTransfers" :key="tx.id" class="tx-card">
          <view class="tx-head">
            <text class="tx-time">{{ formatTime(tx.createdAt) }}</text>
            <text v-if="tx.tag" class="tx-tag">{{ tx.tag }}</text>
            <view class="tx-actions">
              <text class="tx-act repeat" @tap="repeatTransfer(tx)">⚡ 复记</text>
              <text v-if="canUndo(tx)" class="tx-act undo" @tap="confirmUndo(tx)">撤回</text>
            </view>
          </view>
          <view v-for="(it, i) in tx.items" :key="i" class="tx-line">
            <text class="tx-from">{{ seatName(it.fromId) }}</text>
            <text class="tx-arrow">→</text>
            <text class="tx-to">{{ seatName(it.toId) }}</text>
            <text class="tx-amt">+{{ it.amount }} 分</text>
          </view>
        </view>
      </view>

      <!-- Banner Ad on Ledger Tab (auto-hidden if VIP or Room Ad-Free) -->
      <view v-if="showBanner" class="ad-slot">
        <!-- #ifdef MP-WEIXIN -->
        <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
        <!-- #endif -->
        <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showAdFreeModal = true">
          <text class="ad-tag">广告位</text>
          <text class="ad-desc">1.9元单晚全桌免广告，点此一键关闭本桌全部广告</text>
        </view>
      </view>
    </view>

    <!-- TAB 3: TREND & RANKING -->
    <view v-if="room && activeTab === 'trend'" class="tab-body">
      <view class="rank-card">
        <view class="card-head">
          <text class="card-title">本轮实时积分榜</text>
          <text class="link-btn" @tap="openPoster">生成海报 ›</text>
        </view>
        <view v-for="(row, idx) in rankedSeats" :key="row.id" class="rank-item">
          <text class="rank-idx">{{ idx === 0 ? '👑' : idx + 1 }}</text>
          <view class="rank-mid">
            <view class="rank-name-row">
              <text class="rank-name">{{ row.name }}</text>
              <text class="rank-stat">赢{{ row.inCount }}次 / 给{{ row.outCount }}次</text>
            </view>
            <view class="bar-track">
              <view
                class="bar-fill"
                :class="scoreClass(row.score)"
                :style="{ width: barWidth(row.score) + '%' }"
              ></view>
            </view>
          </view>
          <text class="rank-val" :class="scoreClass(row.score)">{{ formatScore(row.score) }}</text>
        </view>
      </view>

      <view class="rank-card" v-if="room.epochHistory && room.epochHistory.length > 0">
        <view class="card-head">
          <text class="card-title">历史已完成轮次 ({{ room.epochHistory.length }})</text>
        </view>
        <view v-for="ep in room.epochHistory" :key="ep.epoch" class="epoch-row">
          <text class="epoch-title">第 {{ ep.epoch }} 轮（{{ ep.txCount }} 手）</text>
          <text class="epoch-top">榜首：{{ ep.standings[0]?.name || '-' }} ({{ formatScore(ep.standings[0]?.score || 0) }})</text>
        </view>
      </view>

      <view v-if="showBanner" class="ad-slot">
        <!-- #ifdef MP-WEIXIN -->
        <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
        <!-- #endif -->
        <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showAdFreeModal = true">
          <text class="ad-tag">广告位</text>
          <text class="ad-desc">开通 VIP 或 1.9 元全桌免广告卡即可永久隐藏</text>
        </view>
      </view>
    </view>

    <!-- Fullscreen Takeover Toast Overlay -->
    <view v-if="takeoverBanner" class="takeover-overlay" @tap="takeoverBanner = null">
      <view class="takeover-box">
        <text class="takeover-emoji">{{ takeoverBanner.emoji }}</text>
        <text class="takeover-title">{{ takeoverBanner.title }}</text>
        <text class="takeover-sub">{{ takeoverBanner.sub }}</text>
      </view>
    </view>

    <!-- MODAL: GIVE SCORE KEYPAD -->
    <view v-if="giveTarget" class="modal-mask" @tap="giveTarget = null">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">给【{{ giveTarget.name }}】记分</text>
          <text class="modal-close" @tap="giveTarget = null">✕</text>
        </view>
        <view class="give-display">
          <text class="give-amt">{{ giveAmount || 0 }}</text>
          <text class="give-unit">分</text>
          <view class="tier-btn" @tap="cycleTier">分值：{{ currentTier.label }} ↻</view>
        </view>
        <view class="preset-row">
          <view v-for="p in currentTier.presets" :key="p" class="preset-btn" @tap="addGiveAmount(p)">
            <text>+{{ p }}</text>
          </view>
          <view class="preset-btn mul" @tap="doubleGiveAmount">
            <text>×2</text>
          </view>
        </view>
        <view class="custom-row">
          <input
            class="custom-input"
            type="digit"
            v-model="giveAmountStr"
            placeholder="或直接输入任意分值"
            placeholder-style="color:#64748b"
          />
          <view class="clear-btn" @tap="clearGiveAmount">清零</view>
        </view>
        <view class="tag-row">
          <view
            v-for="tg in QUICK_TAGS"
            :key="tg"
            class="tag-chip"
            :class="{ active: giveTag === tg }"
            @tap="giveTag = giveTag === tg ? '' : tg"
          >
            <text>{{ tg }}</text>
          </view>
        </view>
        <button class="btn-primary" :loading="submitting" @tap="submitSingleGive">
          确认给 {{ giveTarget.name }} {{ giveAmount || 0 }} 分
        </button>
      </view>
    </view>

    <!-- MODAL: 1v3 / 2v2 FAST CALC -->
    <view v-if="showFastCalcModal" class="modal-mask" @tap="showFastCalcModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">⚡ 1v3 / 多人速算</text>
          <text class="modal-close" @tap="showFastCalcModal = false">✕</text>
        </view>
        <text class="sub-label">选择本局大赢家（其他在座牌友各付底分）：</text>
        <view class="chip-wrap">
          <view
            v-for="s in room?.seats || []"
            :key="s.id"
            class="pick-chip"
            :class="{ active: fastWinnerId === s.id }"
            @tap="fastWinnerId = s.id"
          >
            <text>{{ s.name }}</text>
          </view>
        </view>
        <text class="sub-label">每人应付分值：</text>
        <view class="preset-row">
          <view v-for="v in [2, 5, 10, 20, 50]" :key="v" class="preset-btn" :class="{ active: fastBase === v }" @tap="fastBase = v">
            <text>{{ v }}分</text>
          </view>
        </view>
        <button class="btn-primary" :loading="submitting" @tap="submitFastCalc">
          确认速算：赢家收 {{ fastBase * Math.max(0, (room?.seats?.length || 1) - 1) }} 分
        </button>
      </view>
    </view>

    <!-- MODAL: GAMEPLAY TOOLS -->
    <view v-if="showToolsModal" class="modal-mask" @tap="showToolsModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">🎲 牌桌互动工具</text>
          <text class="modal-close" @tap="showToolsModal = false">✕</text>
        </view>
        <view class="action-grid">
          <view class="action-tile" @tap="runTool('draw_dealer')">🎯 随机抽庄</view>
          <view class="action-tile" @tap="runTool('rotate_dealer')">🔄 顺时针轮庄</view>
          <view class="action-tile" @tap="runTool('roll_dice', { count: 2 })">🎲 掷 2 颗骰子</view>
          <view class="action-tile" @tap="runTool('countdown', { seconds: 30 })">⏱️ 30秒倒计时</view>
          <view class="action-tile" @tap="runTool('roulette', { prompt: randomRoulettePrompt() })">🎡 命运转盘</view>
          <view class="action-tile" @tap="runTool('shuffle_seats')">🌪️ 大风吹换座</view>
        </view>
      </view>
    </view>

    <!-- MODAL: FUN & TAKEOVER -->
    <view v-if="showFunModal" class="modal-mask" @tap="showFunModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">🎉 互动嘴炮 & 全屏霸屏</text>
          <text class="modal-close" @tap="showFunModal = false">✕</text>
        </view>
        <text class="sub-label">快捷牌桌热梗（全桌实时可见）：</text>
        <view class="chip-wrap">
          <view v-for="t in QUICK_TAUNTS" :key="t.key" class="pick-chip" @tap="sendTaunt(t)">
            <text>{{ t.emoji }} {{ t.label }}</text>
          </view>
        </view>
        <text class="sub-label">全屏特效霸屏：</text>
        <view class="action-grid">
          <view v-for="ef in TAKEOVER_EFFECTS" :key="ef.id" class="action-tile" @tap="sendTakeover(ef)">
            <text>{{ ef.emoji }} {{ ef.name }}</text>
            <text v-if="ef.premium && !takeoverUnlocked" class="lock-mini">🔒</text>
          </view>
        </view>
      </view>
    </view>

    <!-- MODAL: ROOM SETTINGS -->
    <view v-if="showSettingsModal && room" class="modal-mask" @tap="showSettingsModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">⚙️ 房间设置</text>
          <text class="modal-close" @tap="showSettingsModal = false">✕</text>
        </view>
        <view class="setting-row">
          <text>开启公池 / 锅底栏</text>
          <switch :checked="room.potEnabled" color="#3b82f6" @change="toggleSetting('potEnabled', $event.detail.value)" />
        </view>
        <view class="setting-row" v-if="isHost">
          <text>红涨绿跌配色</text>
          <switch :checked="room.redPositive" color="#f43f5e" @change="toggleSetting('redPositive', $event.detail.value)" />
        </view>
        <view class="setting-actions" v-if="isHost">
          <button class="btn-secondary" @tap="addVirtualSeat">+ 添加线下代记座位</button>
          <button class="btn-danger" @tap="confirmResetEpoch">🔄 清零开启新一轮（保留历史总榜）</button>
        </view>
        <text v-else class="vip-footnote">当前房主：{{ seatName(room.hostId) }}（仅房主可改人数/清零）</text>
      </view>
    </view>

    <!-- MODAL: 1.9元 ROOM AD-FREE PASS -->
    <view v-if="showAdFreeModal && room" class="modal-mask" @tap="showAdFreeModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">👑 单晚全桌免广告卡</text>
          <text class="modal-close" @tap="showAdFreeModal = false">✕</text>
        </view>
        <view class="adfree-hero">
          <text class="adfree-price">{{ isVip ? 'VIP 免费赞助' : PRICING.roomAdFreePrice }}</text>
          <text class="adfree-desc">{{ PRICING.roomAdFreeDesc }}</text>
        </view>
        <button class="btn-gold" @tap="activateRoomAdFree">
          {{ isVip ? '👑 使用 VIP 特权立即赞助全桌' : '✨ 立即赞助本场全桌免广告' }}
        </button>
        <text class="vip-footnote">
          {{ authState.wechatPayEnabled ? '由微信支付安全结算' : '当前为测试体验模式，点击即可模拟赞助并触发全桌金色霸屏' }}
        </text>
      </view>
    </view>

    <!-- MODAL: INVITE WXACODE / QR -->
    <view v-if="showQrModal && room" class="modal-mask" @tap="showQrModal = false">
      <view class="modal-sheet qr-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">📱 面对面扫码入座</text>
          <text class="modal-close" @tap="showQrModal = false">✕</text>
        </view>
        <image class="qr-img" :src="wxacodeUrl" mode="aspectFit" />
        <text class="qr-code-text">房号：{{ room.roomCode }}</text>
        <button class="btn-primary" open-type="share">直接转发给微信好友 / 群</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad, onShow, onUnload, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app';
import { API_BASE, PRICING } from '../../config/env';
import {
  POT_ID,
  SCORE_TIERS,
  QUICK_TAGS,
  QUICK_TAUNTS,
  TAKEOVER_EFFECTS,
  ROULETTE_PROMPTS,
  getAvatarMeta,
  pickRandomNickname
} from '../../utils/constants';
import { authState, ensureLoggedIn, isVipActive, hasFeatureUnlock } from '../../utils/auth';
import {
  apiRequest,
  postTransferWithRetry,
  loadPendingTransfers,
  flushPendingTransfers
} from '../../utils/api';
import { RoomSocket } from '../../utils/ws';
import { shouldShowBanner, getBannerUnitId, requestFeatureUnlock } from '../../utils/ads';

const roomCode = ref('');
const room = ref(null);
const wsConnected = ref(false);
const activeTab = ref('table');
const ledgerFilter = ref('all');
const pendingCount = ref(0);
const submitting = ref(false);

// Modals
const giveTarget = ref(null);
const giveAmountStr = ref('');
const giveTag = ref('');
const tierIndex = ref(0);
const showFastCalcModal = ref(false);
const fastWinnerId = ref('');
const fastBase = ref(5);
const showToolsModal = ref(false);
const showFunModal = ref(false);
const showSettingsModal = ref(false);
const showAdFreeModal = ref(false);
const showQrModal = ref(false);
const takeoverBanner = ref(null);
const countdownLeft = ref(0);

let socket = null;
let countdownTimer = null;
let takeoverTimer = null;

const myId = computed(() => authState.playerId);
const isHost = computed(() => Boolean(room.value && room.value.hostId === myId.value));
const isVip = computed(() => isVipActive());
const takeoverUnlocked = computed(() => hasFeatureUnlock('takeover', room.value));
const showBanner = computed(() => shouldShowBanner(room.value));
const bannerUnitId = getBannerUnitId();
const currentTier = computed(() => SCORE_TIERS[tierIndex.value] || SCORE_TIERS[0]);
const giveAmount = computed(() => Math.round((Number(giveAmountStr.value) || 0) * 100) / 100);
const wxacodeUrl = computed(() =>
  roomCode.value ? `${API_BASE}/api/rooms/${encodeURIComponent(roomCode.value)}/wxacode` : ''
);

const scores = computed(() => {
  const map = {};
  if (!room.value) return map;
  for (const s of room.value.seats || []) map[s.id] = 0;
  for (const tx of room.value.transfers || []) {
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (it.fromId !== POT_ID) map[it.fromId] = Math.round(((map[it.fromId] || 0) - amt) * 100) / 100;
      if (it.toId !== POT_ID) map[it.toId] = Math.round(((map[it.toId] || 0) + amt) * 100) / 100;
    }
  }
  return map;
});

const rankedSeats = computed(() => {
  if (!room.value) return [];
  const stats = {};
  for (const s of room.value.seats || []) {
    stats[s.id] = { id: s.id, name: s.name, score: scores.value[s.id] || 0, inCount: 0, outCount: 0 };
  }
  for (const tx of room.value.transfers || []) {
    for (const it of tx.items || []) {
      if (stats[it.toId]) stats[it.toId].inCount++;
      if (stats[it.fromId]) stats[it.fromId].outCount++;
    }
  }
  return Object.values(stats).sort((a, b) => b.score - a.score);
});

const filteredTransfers = computed(() => {
  const list = (room.value?.transfers || []).slice().reverse();
  if (ledgerFilter.value === 'mine') {
    return list.filter((tx) => (tx.items || []).some((it) => it.fromId === myId.value));
  }
  return list;
});

onLoad(async (query) => {
  let code = String(query?.code || '').trim();
  if (!code && query?.scene) {
    const decoded = decodeURIComponent(String(query.scene));
    const m = decoded.match(/(\d{6,8})/);
    if (m) code = m[1];
  }
  roomCode.value = code;
  if (!code) {
    uni.showToast({ title: '房间号无效', icon: 'none' });
    return;
  }

  // Keep screen awake during card game
  uni.setKeepScreenOn({ keepScreenOn: true });

  try {
    await ensureLoggedIn();
    const myName = authState.profile?.name || pickRandomNickname();
    const myAvatar = authState.profile?.avatar || 'meme_panda_rich';
    const joinRes = await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
      playerId: authState.playerId,
      playerName: myName,
      avatar: myAvatar
    });
    if (joinRes?.room) room.value = joinRes.room;
    syncPendingCount();
    startRoomSocket();
    flushPendingOutboxSilent();
  } catch (err) {
    uni.showToast({ title: err.message || '进入房间失败', icon: 'none' });
  }
});

onShow(() => {
  if (roomCode.value) {
    syncPendingCount();
    flushPendingOutboxSilent();
  }
});

onUnload(() => {
  if (socket) socket.close();
  if (countdownTimer) clearInterval(countdownTimer);
  if (takeoverTimer) clearTimeout(takeoverTimer);
  uni.setKeepScreenOn({ keepScreenOn: false });
});

onShareAppMessage(() => {
  const r = room.value;
  return {
    title: r ? `♠ 邀你来【${r.name}】一起记分（${r.seats.length}/${r.maxSeats}人）` : '♠ 牌桌记分宝 · 好友实时记分',
    path: `/pages/room/index?code=${encodeURIComponent(roomCode.value)}`
  };
});

onShareTimeline(() => {
  const r = room.value;
  return {
    title: r ? `♠ ${r.name} 实时记分牌桌` : '♠ 牌桌记分宝',
    query: `code=${encodeURIComponent(roomCode.value)}`
  };
});

function startRoomSocket() {
  if (socket) socket.close();
  socket = new RoomSocket(roomCode.value, authState.playerId, {
    onStatus: (ok) => {
      wsConnected.value = ok;
      if (ok) flushPendingOutboxSilent();
    },
    onMessage: (msg) => handleWsMessage(msg)
  });
  socket.start();
}

function handleWsMessage(msg) {
  if (!msg || !msg.type) return;
  if (msg.room) room.value = msg.room;
  if (msg.type === 'presence' && room.value && Array.isArray(msg.onlineIds)) {
    room.value = { ...room.value, onlineIds: msg.onlineIds };
  }
  if (msg.type === 'transfer_added' && msg.transfer) {
    const first = msg.transfer.items?.[0];
    if (first && msg.transfer.createdBy !== myId.value) {
      uni.showToast({
        title: `${seatName(first.fromId)} 给 ${seatName(first.toId)} ${first.amount}分`,
        icon: 'none'
      });
    }
  }
  if (msg.type === 'transfer_undone') {
    uni.showToast({ title: `${msg.actorName || '牌友'} 撤回了一笔记录`, icon: 'none' });
  }
  if (msg.type === 'table_interact' && msg.event) {
    const ev = msg.event;
    if (ev.kind === 'takeover') {
      showTakeover(ev.emoji || '🎉', ev.text || `${ev.actorName} 释放全屏霸屏！`, `由 ${ev.actorName} 发起`);
    } else {
      uni.showToast({ title: `${ev.emoji || '💬'} ${ev.actorName}: ${ev.text || ''}`, icon: 'none' });
    }
  }
  if (msg.type === 'tool_result') {
    if (msg.tool === 'draw_dealer' || msg.tool === 'rotate_dealer') {
      uni.showToast({ title: `🎯 本局庄家：${msg.winnerName}`, icon: 'none' });
    } else if (msg.tool === 'roll_dice') {
      uni.showToast({ title: `🎲 ${msg.actorName} 掷出 [${(msg.dice || []).join('+')}] = ${msg.sum} 点`, icon: 'none' });
    } else if (msg.tool === 'roulette') {
      showTakeover('🎡', `${msg.prompt} → ${msg.winnerName}！`, `由 ${msg.actorName} 发起命运转盘`);
    } else if (msg.tool === 'shuffle_seats') {
      uni.showToast({ title: '🌪️ 大风吹换座完成！', icon: 'none' });
    } else if (msg.tool === 'countdown') {
      startLocalCountdown(msg.endsAt || Date.now() + 30000);
    }
  }
}

function showTakeover(emoji, title, sub) {
  takeoverBanner.value = { emoji, title, sub };
  if (takeoverTimer) clearTimeout(takeoverTimer);
  takeoverTimer = setTimeout(() => {
    takeoverBanner.value = null;
  }, 3000);
}

function startLocalCountdown(endsAt) {
  if (countdownTimer) clearInterval(countdownTimer);
  const tick = () => {
    const sec = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    countdownLeft.value = sec;
    if (sec <= 0 && countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  };
  tick();
  countdownTimer = setInterval(tick, 500);
}

function syncPendingCount() {
  pendingCount.value = loadPendingTransfers(roomCode.value).length;
}

async function flushPendingOutboxSilent() {
  if (!roomCode.value) return;
  const res = await flushPendingTransfers(roomCode.value);
  pendingCount.value = res.remaining;
  if (res.room) room.value = res.room;
  if (res.sentCount > 0) {
    uni.showToast({ title: `已自动补发 ${res.sentCount} 笔弱网记录`, icon: 'success' });
  }
}

async function retryPendingOutbox() {
  await flushPendingOutboxSilent();
  if (pendingCount.value > 0) {
    uni.showToast({ title: '网络仍不稳定，稍后将自动重试', icon: 'none' });
  }
}

function isOnline(id) {
  return (room.value?.onlineIds || []).includes(id);
}

function seatName(id) {
  if (id === POT_ID) return '公池锅底';
  const s = (room.value?.seats || []).find((x) => x.id === id);
  return s ? s.name : '离座牌友';
}

function formatScore(sc) {
  const n = Number(sc) || 0;
  return n > 0 ? `+${n}` : String(n);
}

function scoreClass(sc) {
  if (sc === 0) return '';
  const redPos = room.value?.redPositive !== false;
  if (sc > 0) return redPos ? 'pos' : 'neg';
  return redPos ? 'neg' : 'pos';
}

function barWidth(sc) {
  const maxAbs = Math.max(10, ...rankedSeats.value.map((x) => Math.abs(x.score)));
  return Math.max(6, Math.round((Math.abs(sc) / maxAbs) * 100));
}

function formatTime(ts) {
  const d = new Date(ts || Date.now());
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

function copyRoomCode() {
  if (!room.value) return;
  uni.setClipboardData({
    data: room.value.roomCode,
    success: () => uni.showToast({ title: `房号 ${room.value.roomCode} 已复制`, icon: 'none' })
  });
}

function onSeatTap(seat) {
  if (seat.id === myId.value) {
    uni.showToast({ title: '点击其他牌友即可快速给分', icon: 'none' });
    return;
  }
  giveTarget.value = seat;
  giveAmountStr.value = '';
  giveTag.value = '';
}

function cycleTier() {
  tierIndex.value = (tierIndex.value + 1) % SCORE_TIERS.length;
}

function addGiveAmount(val) {
  const next = Math.round(((Number(giveAmountStr.value) || 0) + val) * 100) / 100;
  giveAmountStr.value = String(next);
}

function doubleGiveAmount() {
  const cur = Number(giveAmountStr.value) || 0;
  if (cur <= 0) return;
  giveAmountStr.value = String(Math.round(cur * 2 * 100) / 100);
}

function clearGiveAmount() {
  giveAmountStr.value = '';
}

async function submitSingleGive() {
  if (!giveTarget.value || submitting.value) return;
  const amt = giveAmount.value;
  if (!Number.isFinite(amt) || amt <= 0) {
    uni.showToast({ title: '请输入大于 0 的分值', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: [{ fromId: myId.value, toId: giveTarget.value.id, amount: amt }],
      tag: giveTag.value
    });
    if (res.ok && res.data?.room) {
      room.value = res.data.room;
      uni.showToast({ title: `已给 ${giveTarget.value.name} ${amt} 分`, icon: 'success' });
    } else if (res.queued) {
      syncPendingCount();
      uni.showToast({ title: '弱网已暂存队列，联网自动补发', icon: 'none' });
    }
    giveTarget.value = null;
  } catch (err) {
    uni.showToast({ title: err.message || '记分失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function openFastCalc() {
  fastWinnerId.value = myId.value || room.value?.seats?.[0]?.id || '';
  showFastCalcModal.value = true;
}

async function submitFastCalc() {
  if (!room.value || !fastWinnerId.value || submitting.value) return;
  const losers = room.value.seats.filter((s) => s.id !== fastWinnerId.value);
  if (!losers.length) {
    uni.showToast({ title: '至少需要 2 位玩家', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const items = losers.map((l) => ({ fromId: l.id, toId: fastWinnerId.value, amount: fastBase.value }));
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items,
      tag: '速算'
    });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    showFastCalcModal.value = false;
    uni.showToast({ title: res.queued ? '弱网已暂存队列' : '速算记分完成', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '速算失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function anteAllToPot() {
  if (!room.value || submitting.value) return;
  const base = currentTier.value.presets[0] || 1;
  const items = room.value.seats.map((s) => ({ fromId: s.id, toId: POT_ID, amount: base }));
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, { createdBy: myId.value, items, tag: '锅底' });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: `全员各下 ${base} 分入公池`, icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '下锅底失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function sweepPotToMe() {
  if (!room.value || submitting.value) return;
  const bal = Number(room.value.potBalance) || 0;
  if (bal <= 0) {
    uni.showToast({ title: '当前公池为空', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: [{ fromId: POT_ID, toId: myId.value, amount: bal }],
      tag: '端锅底'
    });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: `已端走公池 ${bal} 分！`, icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '领取失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

// STRICT UNDO RULE: ONLY self-created AND self-given transfers
function canUndo(tx) {
  const items = Array.isArray(tx?.items) ? tx.items : [];
  return tx.createdBy === myId.value && items.length > 0 && items.every((it) => it.fromId === myId.value);
}

function confirmUndo(tx) {
  if (!canUndo(tx)) return;
  const summary = (tx.items || []).map((it) => `给 ${seatName(it.toId)} ${it.amount}分`).join('、');
  uni.showModal({
    title: '确认撤回这笔给分？',
    content: `将撤回你给出的记录：${summary}，全桌实时同步。`,
    confirmColor: '#f43f5e',
    confirmText: '确认撤回',
    success: async (res) => {
      if (!res.confirm) return;
      try {
        const data = await apiRequest(
          `/api/rooms/${encodeURIComponent(roomCode.value)}/transfers/${encodeURIComponent(tx.id)}?actorId=${encodeURIComponent(myId.value)}`,
          'DELETE'
        );
        if (data?.room) room.value = data.room;
        uni.showToast({ title: '已撤回该笔给分', icon: 'success' });
      } catch (err) {
        uni.showToast({ title: err.message || '撤回失败', icon: 'none' });
      }
    }
  });
}

async function repeatTransfer(tx) {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: tx.items || [],
      tag: tx.tag || ''
    });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: res.queued ? '弱网已暂存复记' : '已快捷复记一笔', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '复记失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function randomRoulettePrompt() {
  return ROULETTE_PROMPTS[Math.floor(Math.random() * ROULETTE_PROMPTS.length)];
}

async function runTool(action, extra = {}) {
  showToolsModal.value = false;
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/tool`, 'POST', {
      actorId: myId.value,
      action,
      ...extra
    });
    if (res?.room) room.value = res.room;
  } catch (err) {
    uni.showToast({ title: err.message || '操作失败', icon: 'none' });
  }
}

async function sendTaunt(t) {
  showFunModal.value = false;
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      kind: 'taunt',
      emoji: t.emoji,
      text: t.label,
      voiceKey: t.key
    });
  } catch (err) {
    uni.showToast({ title: err.message || '发送失败', icon: 'none' });
  }
}

async function sendTakeover(ef) {
  if (ef.premium && !hasFeatureUnlock('takeover', room.value)) {
    const ok = await requestFeatureUnlock('takeover', ef.name, room.value);
    if (!ok) return;
  }
  showFunModal.value = false;
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      kind: 'takeover',
      takeoverType: ef.id,
      emoji: ef.emoji,
      text: `${ef.name}！`
    });
  } catch (err) {
    uni.showToast({ title: err.message || '释放失败', icon: 'none' });
  }
}

async function toggleSetting(field, val) {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/settings`, 'PATCH', {
      actorId: myId.value,
      [field]: val
    });
    if (res?.room) room.value = res.room;
  } catch (err) {
    uni.showToast({ title: err.message || '修改失败', icon: 'none' });
  }
}

async function addVirtualSeat() {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/seats`, 'POST', {
      actorId: myId.value
    });
    if (res?.room) room.value = res.room;
    uni.showToast({ title: '已添加线下代记座位', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '添加失败', icon: 'none' });
  }
}

function confirmResetEpoch() {
  uni.showModal({
    title: '开启新一轮记分？',
    content: '本轮积分将归零并归档至历史总榜，可随时在战报里查看全晚累计。',
    confirmText: '确认清零',
    success: async (res) => {
      if (!res.confirm) return;
      try {
        const data = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/settings`, 'PATCH', {
          actorId: myId.value,
          resetEpoch: true
        });
        if (data?.room) room.value = data.room;
        showSettingsModal.value = false;
        uni.showToast({ title: '已开启新一轮！', icon: 'success' });
      } catch (err) {
        uni.showToast({ title: err.message || '清零失败', icon: 'none' });
      }
    }
  });
}

async function activateRoomAdFree() {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/ad-free`, 'POST', {
      actorId: myId.value,
      mode: isVip.value ? 'vip' : authState.wechatPayEnabled ? 'order' : 'preview'
    });
    if (res?.room) room.value = res.room;
    showAdFreeModal.value = false;
    uni.showToast({ title: '全桌免广告已生效！', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '开启失败', icon: 'none' });
  }
}

function openPoster() {
  if (!roomCode.value) return;
  uni.navigateTo({ url: `/pages/poster/index?code=${encodeURIComponent(roomCode.value)}` });
}
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  padding: 20rpx 24rpx 60rpx;
  background: #0b1120;
}

.room-header {
  background: #131c31;
  border: 1rpx solid rgba(148, 163, 184, 0.16);
  border-radius: 26rpx;
  padding: 22rpx;
  margin-bottom: 20rpx;
}

.room-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.room-title-box {
  flex: 1;
  min-width: 0;
}

.room-name-line {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.ws-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #f59e0b;
  flex-shrink: 0;
}

.ws-dot.online {
  background: #10b981;
}

.room-name {
  font-size: 30rpx;
  font-weight: 800;
  color: #f8fafc;
}

.round-pill {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(59, 130, 246, 0.22);
  color: #93c5fd;
  font-weight: 700;
}

.room-code-sub {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #94a3b8;
}

.header-btns {
  display: flex;
  gap: 10rpx;
}

.icon-btn {
  padding: 10rpx 18rpx;
  border-radius: 16rpx;
  background: #1b2640;
  color: #e2e8f0;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1.4;
}

.share-btn {
  margin: 0;
  background: #2563eb;
  color: #ffffff;
}

.sponsor-strip {
  margin-top: 16rpx;
  padding: 12rpx 18rpx;
  border-radius: 16rpx;
  background: rgba(245, 158, 11, 0.12);
  border: 1rpx solid rgba(245, 158, 11, 0.3);
  color: #fde68a;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sponsor-strip.active {
  background: linear-gradient(90deg, rgba(245, 158, 11, 0.25), rgba(217, 119, 6, 0.18));
  color: #fbbf24;
  font-weight: 700;
}

.sponsor-cta {
  color: #fbbf24;
  font-weight: 800;
  flex-shrink: 0;
}

.warn-strip {
  margin-top: 12rpx;
  padding: 12rpx 18rpx;
  border-radius: 14rpx;
  background: rgba(245, 158, 11, 0.22);
  color: #fef08a;
  font-size: 22rpx;
  font-weight: 700;
}

.sync-strip {
  margin-top: 12rpx;
  padding: 10rpx 18rpx;
  border-radius: 14rpx;
  background: rgba(59, 130, 246, 0.18);
  color: #bfdbfe;
  font-size: 22rpx;
}

.tabs {
  display: flex;
  background: #131c31;
  border-radius: 20rpx;
  padding: 8rpx;
  margin-bottom: 20rpx;
}

.tab-item {
  flex: 1;
  height: 68rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  font-size: 26rpx;
  font-weight: 700;
  color: #94a3b8;
}

.tab-item.active {
  background: #2563eb;
  color: #ffffff;
}

.pot-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(180, 83, 9, 0.12));
  border: 1rpx solid rgba(245, 158, 11, 0.35);
  margin-bottom: 20rpx;
}

.pot-label {
  display: block;
  font-size: 22rpx;
  color: #fde68a;
}

.pot-val {
  font-size: 36rpx;
  font-weight: 900;
  color: #fbbf24;
}

.pot-actions {
  display: flex;
  gap: 12rpx;
}

.mini-btn {
  padding: 12rpx 20rpx;
  border-radius: 16rpx;
  background: #1b2640;
  color: #f8fafc;
  font-size: 24rpx;
  font-weight: 700;
}

.mini-btn.gold {
  background: #f59e0b;
  color: #0f172a;
}

.countdown-banner {
  margin-bottom: 18rpx;
  padding: 14rpx 20rpx;
  border-radius: 16rpx;
  background: rgba(244, 63, 94, 0.2);
  color: #fda4af;
  font-size: 26rpx;
  font-weight: 800;
  text-align: center;
}

.seat-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 18rpx;
  margin-bottom: 24rpx;
}

.seat-card {
  width: calc(50% - 9rpx);
  background: #131c31;
  border: 2rpx solid rgba(148, 163, 184, 0.16);
  border-radius: 26rpx;
  padding: 22rpx 18rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.seat-card.me {
  border-color: rgba(59, 130, 246, 0.55);
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.16), #131c31);
}

.seat-card.dealer {
  box-shadow: 0 0 0 2rpx rgba(245, 158, 11, 0.45);
}

.seat-badges {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8rpx;
  min-height: 32rpx;
}

.tag-host {
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: rgba(59, 130, 246, 0.25);
  color: #93c5fd;
  font-weight: 700;
}

.tag-dealer {
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: rgba(245, 158, 11, 0.25);
  color: #fbbf24;
  font-weight: 800;
}

.tag-virtual {
  font-size: 18rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

.online-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #475569;
}

.online-dot.on {
  background: #10b981;
}

.seat-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 8rpx 0 12rpx;
}

.seat-emoji {
  font-size: 52rpx;
}

.seat-name {
  font-size: 26rpx;
  font-weight: 700;
  color: #f8fafc;
}

.seat-score {
  font-size: 44rpx;
  font-weight: 900;
  margin-top: 8rpx;
  color: #e2e8f0;
}

.seat-score.pos, .rank-val.pos {
  color: #fb7185;
}

.seat-score.neg, .rank-val.neg {
  color: #34d399;
}

.seat-cta {
  margin-top: 10rpx;
  font-size: 20rpx;
  color: #64748b;
}

.tool-grid {
  display: flex;
  gap: 14rpx;
}

.tool-btn {
  flex: 1;
  background: #131c31;
  border: 1rpx solid rgba(148, 163, 184, 0.16);
  border-radius: 22rpx;
  padding: 20rpx 10rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.tool-ic {
  font-size: 36rpx;
}

.tool-lb {
  font-size: 22rpx;
  color: #cbd5e1;
  font-weight: 600;
}

.filter-bar {
  display: flex;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.filter-chip {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: #131c31;
  color: #94a3b8;
  font-size: 24rpx;
  font-weight: 700;
}

.filter-chip.active {
  background: #2563eb;
  color: #ffffff;
}

.empty-box {
  padding: 64rpx 24rpx;
  text-align: center;
  color: #64748b;
  font-size: 26rpx;
}

.tx-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.tx-card {
  background: #131c31;
  border: 1rpx solid rgba(148, 163, 184, 0.14);
  border-radius: 22rpx;
  padding: 20rpx;
}

.tx-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.tx-time {
  font-size: 22rpx;
  color: #64748b;
}

.tx-tag {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(59, 130, 246, 0.2);
  color: #93c5fd;
}

.tx-actions {
  margin-left: auto;
  display: flex;
  gap: 18rpx;
}

.tx-act {
  font-size: 22rpx;
  font-weight: 700;
}

.tx-act.repeat {
  color: #60a5fa;
}

.tx-act.undo {
  color: #fb7185;
}

.tx-line {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 26rpx;
  padding: 6rpx 0;
}

.tx-from {
  color: #cbd5e1;
  font-weight: 600;
}

.tx-arrow {
  color: #64748b;
}

.tx-to {
  color: #f8fafc;
  font-weight: 700;
}

.tx-amt {
  margin-left: auto;
  color: #fbbf24;
  font-weight: 800;
}

.rank-card {
  background: #131c31;
  border: 1rpx solid rgba(148, 163, 184, 0.16);
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: 800;
  color: #f8fafc;
}

.link-btn {
  font-size: 24rpx;
  color: #60a5fa;
  font-weight: 700;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 18rpx;
}

.rank-idx {
  width: 48rpx;
  font-size: 28rpx;
  font-weight: 800;
  color: #94a3b8;
}

.rank-mid {
  flex: 1;
}

.rank-name-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.rank-name {
  font-size: 26rpx;
  font-weight: 700;
  color: #f8fafc;
}

.rank-stat {
  font-size: 20rpx;
  color: #64748b;
}

.bar-track {
  height: 12rpx;
  border-radius: 999rpx;
  background: #1b2640;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #64748b;
}

.bar-fill.pos {
  background: #fb7185;
}

.bar-fill.neg {
  background: #34d399;
}

.rank-val {
  width: 110rpx;
  text-align: right;
  font-size: 30rpx;
  font-weight: 900;
}

.epoch-row {
  display: flex;
  justify-content: space-between;
  padding: 14rpx 0;
  border-top: 1rpx solid rgba(148, 163, 184, 0.12);
  font-size: 24rpx;
}

.epoch-title {
  color: #cbd5e1;
}

.epoch-top {
  color: #fbbf24;
  font-weight: 700;
}

.ad-slot {
  margin-top: 22rpx;
}

.ad-placeholder {
  padding: 20rpx 22rpx;
  border-radius: 18rpx;
  background: rgba(30, 41, 59, 0.6);
  border: 1rpx dashed rgba(148, 163, 184, 0.35);
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.ad-tag {
  font-size: 20rpx;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
}

.ad-desc {
  font-size: 22rpx;
  color: #94a3b8;
}

.takeover-overlay {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(2, 6, 23, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.takeover-box {
  width: 82%;
  padding: 44rpx 32rpx;
  border-radius: 36rpx;
  background: linear-gradient(155deg, rgba(180, 83, 9, 0.95), rgba(30, 27, 75, 0.95));
  border: 2rpx solid rgba(251, 191, 36, 0.65);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  text-align: center;
}

.takeover-emoji {
  font-size: 92rpx;
}

.takeover-title {
  font-size: 36rpx;
  font-weight: 900;
  color: #fde68a;
}

.takeover-sub {
  font-size: 24rpx;
  color: #e2e8f0;
}

.modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(2, 6, 23, 0.78);
  display: flex;
  align-items: flex-end;
  z-index: 120;
}

.modal-sheet {
  width: 100%;
  background: #131c31;
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  padding: 30rpx 28rpx 52rpx;
  border-top: 1rpx solid rgba(148, 163, 184, 0.2);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #f8fafc;
}

.modal-close {
  font-size: 36rpx;
  color: #94a3b8;
  padding: 6rpx 14rpx;
}

.give-display {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  padding: 20rpx 24rpx;
  border-radius: 22rpx;
  background: #0b1120;
  margin-bottom: 20rpx;
}

.give-amt {
  font-size: 56rpx;
  font-weight: 900;
  color: #fbbf24;
}

.give-unit {
  font-size: 26rpx;
  color: #94a3b8;
}

.tier-btn {
  margin-left: auto;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: #1b2640;
  color: #93c5fd;
  font-size: 22rpx;
  font-weight: 700;
}

.preset-row {
  display: flex;
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.preset-btn {
  flex: 1;
  height: 76rpx;
  border-radius: 18rpx;
  background: #1b2640;
  color: #f8fafc;
  font-size: 28rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preset-btn.active {
  background: #2563eb;
}

.preset-btn.mul {
  background: rgba(245, 158, 11, 0.22);
  color: #fbbf24;
}

.custom-row {
  display: flex;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.custom-input {
  flex: 1;
  height: 78rpx;
  background: #1b2640;
  border-radius: 18rpx;
  padding: 0 22rpx;
  font-size: 28rpx;
  color: #f8fafc;
}

.clear-btn {
  width: 130rpx;
  height: 78rpx;
  border-radius: 18rpx;
  background: #1e293b;
  color: #94a3b8;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.tag-chip {
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: #1b2640;
  color: #cbd5e1;
  font-size: 23rpx;
}

.tag-chip.active {
  background: #2563eb;
  color: #ffffff;
}

.sub-label {
  display: block;
  font-size: 24rpx;
  color: #94a3b8;
  margin-bottom: 14rpx;
}

.chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.pick-chip {
  padding: 12rpx 22rpx;
  border-radius: 18rpx;
  background: #1b2640;
  color: #e2e8f0;
  font-size: 24rpx;
  font-weight: 600;
}

.pick-chip.active {
  background: #2563eb;
  color: #ffffff;
}

.action-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.action-tile {
  width: calc(50% - 7rpx);
  padding: 24rpx 16rpx;
  border-radius: 20rpx;
  background: #1b2640;
  color: #f8fafc;
  font-size: 26rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.lock-mini {
  font-size: 22rpx;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid rgba(148, 163, 184, 0.14);
  font-size: 28rpx;
  color: #f8fafc;
}

.setting-actions {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.adfree-hero {
  padding: 26rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(217, 119, 6, 0.08));
  border: 1rpx solid rgba(245, 158, 11, 0.35);
  margin-bottom: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.adfree-price {
  font-size: 44rpx;
  font-weight: 900;
  color: #fbbf24;
}

.adfree-desc {
  font-size: 24rpx;
  color: #fde68a;
}

.qr-sheet {
  align-items: center;
  text-align: center;
}

.qr-img {
  width: 360rpx;
  height: 360rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 16rpx;
  margin: 12rpx auto 18rpx;
  display: block;
}

.qr-code-text {
  display: block;
  font-size: 32rpx;
  font-weight: 800;
  color: #fbbf24;
  margin-bottom: 24rpx;
}

.btn-primary {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 700;
}

.btn-gold {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #0f172a;
  font-size: 30rpx;
  font-weight: 800;
}

.btn-secondary {
  width: 100%;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 20rpx;
  background: #1b2640;
  color: #e2e8f0;
  font-size: 28rpx;
  font-weight: 700;
}

.btn-danger {
  width: 100%;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 20rpx;
  background: rgba(244, 63, 94, 0.2);
  color: #fda4af;
  font-size: 28rpx;
  font-weight: 700;
}

.vip-footnote {
  display: block;
  margin-top: 18rpx;
  font-size: 22rpx;
  color: #64748b;
  text-align: center;
}
</style>
