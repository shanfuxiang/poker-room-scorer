<template>
  <view class="page" :class="'theme-' + currentTheme">
    <!-- SEAMLESS HERO HEADER -->
    <view class="hero-header" :style="{ paddingTop: heroPadTop + 'px' }">
      <view class="hero-cards">
        <view class="deco-card c1"><text>♠A</text></view>
        <view class="deco-card c2"><text>♥K</text></view>
      </view>
      <view class="hero-content">
        <view class="hero-pills-row">
          <view class="glass-pill">
            <text class="pill-dot" :class="{ ok: authState.ready }"></text>
            <text>云端牌局记录 · 一键回到牌桌</text>
          </view>
        </view>
        <view class="hero-brand-row">
          <text class="hero-title">最近房间</text>
          <text v-if="authState.recentRooms.length > 0" class="hero-count">{{ authState.recentRooms.length }} 场</text>
        </view>
        <text class="hero-sub">支持输 8 位房号或粘贴微信邀请文案极速进房</text>
      </view>
    </view>

    <!-- MAIN CONTENT -->
    <view class="main-wrap">
      <!-- Quick Join Card -->
      <view class="kpi-bridge">
        <view class="card-head">
          <text class="card-title">🔍 快速输入房号进房</text>
          <text class="brand-link" @tap="pasteRoomCode">粘贴识别</text>
        </view>
        <view class="join-row">
          <input
            class="code-input"
            v-model="joinCode"
            type="text"
            maxlength="40"
            placeholder="输入 8 位房号或粘贴微信邀请文案..."
            placeholder-style="color: #94a3b8"
          />
          <button class="btn-soft-brand" :loading="joining" @tap="handleJoinRoom(joinCode)">进房</button>
        </view>
      </view>

      <!-- Recent Rooms List -->
      <view class="card-surface">
        <view class="card-head">
          <text class="card-title">🕒 最近去过的房间（{{ authState.recentRooms.length }}）</text>
          <text class="brand-link" @tap="handleRefreshMe">↻ 刷新云端</text>
        </view>

        <view v-if="authState.recentRooms.length > 0" class="recent-list">
          <view
            v-for="item in authState.recentRooms"
            :key="item.roomCode"
            class="recent-item"
            @tap="handleJoinRoom(item.roomCode)"
          >
            <view class="recent-left">
              <view class="recent-name-row">
                <text class="recent-name">{{ item.name }}</text>
                <text v-if="item.adFreeActive" class="badge-gold">免广告</text>
                <text v-if="item.isHost" class="badge-host-sm">房主</text>
              </view>
              <text class="recent-meta">
                房号 {{ item.roomCode }} · {{ item.seatCount }}/{{ item.maxSeats }}人 · 第{{ item.epoch }}轮
              </text>
            </view>
            <view class="recent-right">
              <text class="recent-score" :class="item.myScore > 0 ? 'pos' : item.myScore < 0 ? 'neg' : ''">
                {{ item.myScore > 0 ? '+' + item.myScore : item.myScore }}
              </text>
              <text class="recent-enter">进入 ›</text>
            </view>
          </view>
        </view>

        <view v-else class="recent-empty">
          <text class="recent-empty-ic">🃏</text>
          <text class="recent-empty-t">还没有去过的牌桌记录</text>
          <text class="recent-empty-s">开一桌或扫码加入好友房间后会自动保存在这里</text>
          <button class="btn-brand recent-empty-btn" @tap="goLobbyTab">去开一桌</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad, onShow, onPullDownRefresh } from '@dcloudio/uni-app';
import { currentTheme, applyNavTheme } from '../../utils/theme';
import { authState, ensureLoggedIn, refreshMe } from '../../utils/auth';
import { playSfx } from '../../utils/sfx';

const heroPadTop = ref(48);
const joinCode = ref('');
const joining = ref(false);

function syncRecentTabBadge() {
  const n = (authState.recentRooms || []).length;
  try {
    if (n > 0) {
      uni.setTabBarBadge({ index: 1, text: n > 99 ? '99+' : String(n) });
    } else {
      uni.removeTabBarBadge({ index: 1 });
    }
  } catch (_) {}
}

onLoad(() => {
  try {
    const sys = uni.getSystemInfoSync();
    const sb = Number(sys?.statusBarHeight) || 24;
    heroPadTop.value = sb + 10;
  } catch (_) {}
  applyNavTheme();
  ensureLoggedIn()
    .then(() => syncRecentTabBadge())
    .catch(() => {});
});

onShow(() => {
  applyNavTheme();
  refreshMe()
    .then(() => syncRecentTabBadge())
    .catch(() => {});
});

onPullDownRefresh(async () => {
  try {
    await refreshMe();
    syncRecentTabBadge();
  } catch (_) {}
  uni.stopPullDownRefresh();
});

function extractRoomCode(input) {
  const raw = String(input || '').trim();
  const match = raw.match(/\b(\d{8})\b/) || raw.match(/(\d{6,8})/);
  return match ? match[1] : raw.replace(/\D/g, '').slice(0, 8);
}

function pasteRoomCode() {
  playSfx('tap');
  uni.getClipboardData({
    success: (res) => {
      const code = extractRoomCode(res.data || '');
      if (code && code.length >= 6) {
        joinCode.value = code;
        uni.showToast({ title: `已识别房号 ${code}`, icon: 'none' });
      } else {
        uni.showToast({ title: '剪贴板中未找到房号', icon: 'none' });
      }
    }
  });
}

async function handleRefreshMe() {
  playSfx('tap');
  await refreshMe();
  syncRecentTabBadge();
  uni.showToast({ title: '已同步最新牌局', icon: 'none' });
}

function goLobbyTab() {
  playSfx('tap');
  uni.switchTab({ url: '/pages/lobby/index' });
}

async function handleJoinRoom(rawCode) {
  const code = extractRoomCode(rawCode);
  if (!code || code.length < 6) {
    uni.showToast({ title: '请输入正确的 8 位房号', icon: 'none' });
    return;
  }
  if (joining.value) return;
  joining.value = true;
  playSfx('tap');
  try {
    await ensureLoggedIn();
    uni.navigateTo({ url: `/pages/room/index?code=${encodeURIComponent(code)}` });
  } catch (err) {
    uni.showToast({ title: err.message || '进房失败', icon: 'none' });
  } finally {
    joining.value = false;
  }
}
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  padding-bottom: 36rpx;
}

.hero-header {
  position: relative;
  overflow: hidden;
  padding: 96rpx 36rpx 74rpx;
  border-bottom-left-radius: 52rpx;
  border-bottom-right-radius: 52rpx;
  background: linear-gradient(152deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
}

.theme-dark .hero-header {
  background: linear-gradient(155deg, #1d2434 0%, #101520 100%);
  color: #f8fafc;
}

.hero-cards {
  position: absolute;
  right: 34rpx;
  bottom: 46rpx;
  display: flex;
  opacity: 0.14;
  pointer-events: none;
}

.deco-card {
  width: 82rpx;
  height: 108rpx;
  border-radius: 18rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.72);
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 800;
}

.deco-card.c1 { transform: rotate(-12deg); }
.deco-card.c2 { transform: rotate(8deg) translateY(8rpx); margin-left: -18rpx; }

.hero-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.hero-pills-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding-right: 190rpx;
}

.glass-pill {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.26);
  font-size: 21rpx;
  font-weight: 600;
}

.pill-dot {
  width: 11rpx;
  height: 11rpx;
  border-radius: 50%;
  background: #fbbf24;
}

.pill-dot.ok { background: #4ade80; }

.hero-brand-row {
  display: flex;
  align-items: baseline;
  gap: 14rpx;
  margin-top: 6rpx;
}

.hero-title {
  font-size: 46rpx;
  font-weight: 900;
  letter-spacing: -0.5rpx;
}

.hero-count {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  font-size: 22rpx;
  font-weight: 800;
}

.hero-sub {
  font-size: 23rpx;
  opacity: 0.85;
}

.main-wrap {
  padding: 0 28rpx;
  margin-top: -36rpx;
  position: relative;
  z-index: 3;
}

.kpi-bridge {
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  border-radius: 32rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 18rpx 42rpx -18rpx rgba(15, 23, 42, 0.14);
}

.card-surface {
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  border-radius: 28rpx;
  padding: 26rpx 24rpx;
  margin-bottom: 22rpx;
  box-shadow: 0 6rpx 18rpx -8rpx rgba(15, 23, 42, 0.08);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ink);
}

.brand-link {
  font-size: 23rpx;
  font-weight: 700;
  color: var(--brand);
}

.join-row {
  display: flex;
  gap: 14rpx;
}

.code-input {
  flex: 1;
  height: 82rpx;
  padding: 0 24rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 26rpx;
  font-weight: 700;
}

.btn-soft-brand {
  width: 148rpx;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 22rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 28rpx;
  font-weight: 800;
  margin: 0;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 22rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
}

.recent-left {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
  min-width: 0;
  flex: 1;
}

.recent-name-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.recent-name {
  font-size: 27rpx;
  font-weight: 800;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge-gold {
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: var(--amber-soft);
  color: var(--amber);
  font-weight: 800;
  flex-shrink: 0;
}

.badge-host-sm {
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 800;
  flex-shrink: 0;
}

.recent-meta {
  font-size: 22rpx;
  color: var(--ink-muted);
}

.recent-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
  flex-shrink: 0;
  margin-left: 14rpx;
}

.recent-score {
  font-size: 30rpx;
  font-weight: 900;
  color: var(--ink);
}

.recent-score.pos { color: var(--pos-red); }
.recent-score.neg { color: var(--neg-green); }

.recent-enter {
  font-size: 22rpx;
  color: var(--brand);
  font-weight: 700;
}

.recent-empty {
  padding: 56rpx 24rpx 36rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10rpx;
}

.recent-empty-ic { font-size: 72rpx; margin-bottom: 4rpx; }
.recent-empty-t { font-size: 28rpx; font-weight: 800; color: var(--ink); }
.recent-empty-s { font-size: 22rpx; color: var(--ink-muted); margin-bottom: 16rpx; }

.btn-brand {
  width: 280rpx;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 27rpx;
  font-weight: 800;
}
</style>
