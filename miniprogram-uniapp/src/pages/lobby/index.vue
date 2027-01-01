<template>
  <view class="page" :class="'theme-' + currentTheme">
    <!-- LUXURY HERO HEADER (1:1 FROM ORIGINAL H5) -->
    <view class="hero-header">
      <view class="hero-cards">
        <view class="deco-card c1"><text>♠A</text></view>
        <view class="deco-card c2"><text>♥K</text></view>
      </view>
      <view class="hero-top">
        <view class="hero-left">
          <view class="glass-pill">
            <text class="pill-dot" :class="{ ok: authState.ready }"></text>
            <text>{{ authState.mode === 'wechat' ? '微信独立账号 · 扫码实时联机' : '云端账号隔离 · 扫码实时联机' }}</text>
          </view>
          <view class="hero-brand-row">
            <image class="brand-mascot" src="/static/brand_panda.jpg" mode="aspectFill" />
            <text class="hero-title">熊猫牌桌记分</text>
          </view>
          <text class="hero-sub">多人数围坐牌桌 · 40款抽象表情包 · 弱网防丢分</text>
        </view>
        <view class="hero-right">
          <view class="icon-circle" @tap="onCycleTheme">🎨</view>
          <view class="vip-chip" :class="{ active: isVip }" @tap="showVipModal = true">
            <text>{{ isVip ? '👑 VIP' : '✨ 特权' }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- MAIN CONTENT WITH FLOATING OVERLAP KPI BRIDGE -->
    <view class="main-wrap">
      <view class="kpi-bridge">
        <!-- Profile Row (WeChat Native Avatar + Nickname + Random Dice) -->
        <view class="profile-row">
          <button
            class="avatar-btn"
            open-type="chooseAvatar"
            @chooseavatar="onChooseWxAvatar"
            @tap="onTapAlbumFallback"
          >
            <image class="avatar-img" :src="avatarSrc" mode="aspectFill" />
            <view class="avatar-cap"><text>相册/微信</text></view>
          </button>
          <view class="name-col">
            <text class="field-label">我的牌桌昵称（下次打开自动记住）</text>
            <view class="name-row">
              <input
                class="name-input"
                type="nickname"
                v-model="nickname"
                maxlength="16"
                placeholder="输入昵称（如：祥、林66）"
                placeholder-style="color: #94a3b8"
                @blur="handleSaveProfile"
                @change="onNicknameChange"
              />
              <view class="dice-btn" @tap="rollNickname">🎲</view>
            </view>
          </view>
        </view>

        <!-- Inline Original 40-Meme Visual Avatar Gallery -->
        <view class="gallery-wrap">
          <view class="gallery-bar">
            <view class="cat-tabs">
              <view
                v-for="cat in AVATAR_CATEGORIES"
                :key="cat.id"
                class="cat-tab"
                :class="{ active: avCategory === cat.id }"
                @tap="avCategory = cat.id"
              >
                <text>{{ cat.label }}</text>
              </view>
            </view>
            <view class="gallery-acts">
              <view class="mini-chip" @tap="rollAvatar">🎲 随机</view>
              <view class="mini-chip accent" @tap="pickFromAlbum">📷 相册</view>
            </view>
          </view>

          <scroll-view scroll-x class="av-scroll" show-scrollbar="false">
            <view class="av-row">
              <view
                v-for="av in visibleAvatars"
                :key="av.id"
                class="av-item"
                :class="{ selected: avatarId === av.id }"
                @tap="selectAvatar(av)"
              >
                <view class="av-thumb-box">
                  <image class="av-thumb" :src="`/static/memes/${av.file}`" mode="aspectFill" />
                  <text v-if="av.premium && !avatarUnlocked" class="av-lock">🔒</text>
                </view>
                <text class="av-name">{{ av.label }}</text>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- Seat Presets (1:1 from original H5) -->
        <view class="seat-section">
          <view class="seat-label-row">
            <text class="field-label">开桌人数（按人数自动围坐排位）</text>
            <text class="brand-val">{{ maxSeats }} 人桌</text>
          </view>
          <view class="seat-grid">
            <view
              v-for="sp in SEAT_PRESETS"
              :key="sp.count"
              class="seat-preset"
              :class="{ active: maxSeats === sp.count }"
              @tap="maxSeats = sp.count"
            >
              <text class="sp-main">{{ sp.label }}</text>
              <text class="sp-sub">{{ sp.sub }}</text>
            </view>
          </view>
        </view>

        <button class="btn-brand" :loading="creating" @tap="handleCreateRoom">
          ♠ 开 {{ maxSeats }} 人桌（实时联机）
        </button>
      </view>

      <!-- Join Room Card -->
      <view class="card-surface">
        <view class="card-head">
          <text class="card-title">输入房号或粘贴邀请文案加入</text>
          <text class="brand-link" @tap="pasteRoomCode">📋 自动识别</text>
        </view>
        <view class="join-row">
          <input
            class="code-input"
            v-model="joinCode"
            type="number"
            maxlength="8"
            placeholder="输入 8 位房号…"
            placeholder-style="color: #94a3b8"
          />
          <button class="btn-soft-brand" :loading="joining" @tap="handleJoinRoom(joinCode)">进房</button>
        </view>
      </view>

      <!-- 3 Curated Poker Lounge Themes (1:1 from original H5) -->
      <view class="card-surface">
        <view class="card-head">
          <text class="card-title">🎨 牌桌皮肤</text>
          <text class="muted-hint">三套棋牌室主题一键切换</text>
        </view>
        <view class="theme-grid">
          <view
            v-for="t in THEMES"
            :key="t.id"
            class="theme-chip"
            :class="{ active: currentTheme === t.id }"
            @tap="onSelectTheme(t.id)"
          >
            <view class="swatch" :style="{ background: t.swatch }"></view>
            <text>{{ t.name }}</text>
          </view>
        </view>
      </view>

      <!-- Cloud-Synced Recent Rooms -->
      <view class="card-surface" v-if="authState.recentRooms.length > 0">
        <view class="card-head">
          <text class="card-title">最近去过的房间</text>
          <text class="brand-link" @tap="handleRefreshMe">↻ 刷新云端</text>
        </view>
        <view class="recent-list">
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
      </view>

      <!-- Traffic Master Banner Slot (auto-hidden for VIP) -->
      <view v-if="showBanner" class="ad-slot">
        <!-- #ifdef MP-WEIXIN -->
        <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
        <!-- #endif -->
        <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showVipModal = true">
          <text class="ad-tag">推广位</text>
          <text class="ad-desc">开通 VIP 永久去广告 · 畅玩全套表情包与战报特权</text>
        </view>
      </view>
    </view>

    <!-- VIP Modal -->
    <view v-if="showVipModal" class="modal-mask" @tap="showVipModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">👑 熊猫牌桌记分 VIP 特权</text>
          <text class="modal-close" @tap="showVipModal = false">✕</text>
        </view>
        <view class="vip-banner">
          <text class="vip-banner-t">{{ isVip ? '您当前已是尊贵 VIP' : '纯净无广告 · 畅享全套高级特权' }}</text>
          <text class="vip-banner-s">
            {{ authState.entitlements.vipLifetime ? '永久有效 · 全站免广告 + 无限赞助全桌免广告' : isVip ? '月卡生效中 · 全特权已解锁' : '全站去除广告 + 解锁隐藏抽象头像 + 全部霸屏特效 + 无水印高清战报' }}
          </text>
        </view>
        <view class="plan-list">
          <view class="plan-card" @tap="activateVip('month')">
            <view>
              <text class="plan-name">月卡 VIP</text>
              <text class="plan-desc">30天全站免广告 + 全套特权</text>
            </view>
            <text class="plan-price">{{ PRICING.vipMonthPrice }}</text>
          </view>
          <view class="plan-card highlight" @tap="activateVip('lifetime')">
            <view>
              <text class="plan-name">永久 VIP（推荐）</text>
              <text class="plan-desc">终身畅享 · 无限免费赞助好友房全桌免广告</text>
            </view>
            <text class="plan-price">{{ PRICING.vipLifetimePrice }}</text>
          </view>
        </view>
        <text class="footnote">
          {{ authState.wechatPayEnabled ? '由微信支付安全结算' : '测试体验期间，点击方案即可直接模拟开通体验完整特权' }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { PRICING } from '../../config/env';
import {
  AVATAR_CATEGORIES,
  AVATAR_LIST,
  SEAT_PRESETS,
  resolveAvatarSrc,
  pickRandomAvatar,
  pickRandomNickname
} from '../../utils/constants';
import { THEMES, currentTheme, setTheme, cycleTheme, applyNavTheme } from '../../utils/theme';
import { authState, ensureLoggedIn, refreshMe, saveMyProfile, isVipActive, hasFeatureUnlock } from '../../utils/auth';
import { apiRequest, uploadLocalAvatarFile, chooseAndUploadAvatar } from '../../utils/api';
import { shouldShowBanner, getBannerUnitId, requestFeatureUnlock } from '../../utils/ads';

const nickname = ref('');
const avatarId = ref('orig_card_cat');
const avCategory = ref('abstract');
const maxSeats = ref(4);
const joinCode = ref('');
const creating = ref(false);
const joining = ref(false);
const showVipModal = ref(false);

const avatarSrc = computed(() => resolveAvatarSrc(avatarId.value));
const visibleAvatars = computed(() => AVATAR_LIST.filter((a) => a.category === avCategory.value));
const isVip = computed(() => isVipActive());
const avatarUnlocked = computed(() => hasFeatureUnlock('avatars'));
const showBanner = computed(() => shouldShowBanner(null));
const bannerUnitId = getBannerUnitId();

onShow(async () => {
  applyNavTheme();
  try {
    await ensureLoggedIn();
    await refreshMe().catch(() => {});
    if (authState.profile?.name) nickname.value = authState.profile.name;
    if (authState.profile?.avatar) {
      avatarId.value = authState.profile.avatar;
      const found = AVATAR_LIST.find((a) => a.id === avatarId.value);
      if (found) avCategory.value = found.category;
    }
    if (!nickname.value) {
      nickname.value = pickRandomNickname();
      saveMyProfile(nickname.value, avatarId.value).catch(() => {});
    }
  } catch (err) {
    uni.showToast({ title: err.message || '连接服务失败', icon: 'none' });
  }
});

function onSelectTheme(id) {
  setTheme(id);
}

function onCycleTheme() {
  const next = cycleTheme();
  uni.showToast({ title: `已切换「${next.name}」`, icon: 'none' });
}

function onNicknameChange(e) {
  const val = String(e?.detail?.value || '').trim();
  if (val) {
    nickname.value = val.slice(0, 16);
    handleSaveProfile();
  }
}

async function handleSaveProfile() {
  const clean = nickname.value.trim().slice(0, 16);
  if (!clean) return;
  nickname.value = clean;
  try {
    await saveMyProfile(clean, avatarId.value);
  } catch (_) {}
}

function rollNickname() {
  nickname.value = pickRandomNickname(nickname.value);
  handleSaveProfile();
}

function rollAvatar() {
  const next = pickRandomAvatar(avatarId.value);
  avatarId.value = next;
  const found = AVATAR_LIST.find((a) => a.id === next);
  if (found) avCategory.value = found.category;
  handleSaveProfile();
}

async function onChooseWxAvatar(e) {
  const tempPath = e?.detail?.avatarUrl;
  if (!tempPath) return;
  uni.showLoading({ title: '上传头像中…' });
  try {
    const url = await uploadLocalAvatarFile(tempPath);
    avatarId.value = url;
    await saveMyProfile(nickname.value.trim() || '牌友', url);
    uni.showToast({ title: '微信头像已保存', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '头像上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

function onTapAlbumFallback() {
  // #ifndef MP-WEIXIN
  pickFromAlbum();
  // #endif
}

async function pickFromAlbum() {
  try {
    uni.showLoading({ title: '上传头像中…' });
    const url = await chooseAndUploadAvatar();
    if (url) {
      avatarId.value = url;
      await saveMyProfile(nickname.value.trim() || '牌友', url);
      uni.showToast({ title: '相册头像已保存', icon: 'success' });
    }
  } catch (err) {
    uni.showToast({ title: err.message || '上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

async function selectAvatar(av) {
  if (av.premium && !hasFeatureUnlock('avatars')) {
    const ok = await requestFeatureUnlock('avatars', `隐藏头像「${av.label}」`);
    if (!ok) return;
  }
  avatarId.value = av.id;
  handleSaveProfile();
}

async function handleCreateRoom() {
  if (creating.value) return;
  creating.value = true;
  try {
    await ensureLoggedIn();
    const name = nickname.value.trim() || pickRandomNickname();
    nickname.value = name;
    const res = await apiRequest('/api/rooms', 'POST', {
      playerId: authState.playerId,
      playerName: name,
      avatar: avatarId.value,
      maxSeats: maxSeats.value
    });
    const code = res?.room?.roomCode;
    if (!code) throw new Error('创建房间失败');
    uni.navigateTo({ url: `/pages/room/index?code=${encodeURIComponent(code)}` });
  } catch (err) {
    uni.showToast({ title: err.message || '开桌失败', icon: 'none' });
  } finally {
    creating.value = false;
  }
}

async function handleJoinRoom(codeInput) {
  const code = String(codeInput || '').replace(/\D/g, '').slice(0, 8);
  if (code.length < 6) {
    uni.showToast({ title: '请输入有效的 8 位房间号', icon: 'none' });
    return;
  }
  if (joining.value) return;
  joining.value = true;
  try {
    await ensureLoggedIn();
    const name = nickname.value.trim() || pickRandomNickname();
    nickname.value = name;
    await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
      playerId: authState.playerId,
      playerName: name,
      avatar: avatarId.value
    });
    uni.navigateTo({ url: `/pages/room/index?code=${encodeURIComponent(code)}` });
  } catch (err) {
    uni.showToast({ title: err.message || '加入房间失败', icon: 'none' });
  } finally {
    joining.value = false;
  }
}

function pasteRoomCode() {
  uni.getClipboardData({
    success: (res) => {
      const m = String(res?.data || '').match(/\d{8}/);
      if (m) {
        joinCode.value = m[0];
        uni.showToast({ title: `已识别房号 ${m[0]}`, icon: 'none' });
      } else {
        uni.showToast({ title: '剪贴板里没找到 8 位房号', icon: 'none' });
      }
    },
    fail: () => uni.showToast({ title: '读取剪贴板失败', icon: 'none' })
  });
}

async function handleRefreshMe() {
  try {
    await refreshMe();
    uni.showToast({ title: '已同步云端房间', icon: 'none' });
  } catch (err) {
    uni.showToast({ title: err.message || '刷新失败', icon: 'none' });
  }
}

async function activateVip(plan) {
  try {
    const res = await apiRequest('/api/entitlements/vip-activate', 'POST', {
      playerId: authState.playerId,
      plan,
      mode: authState.wechatPayEnabled ? 'order' : 'preview'
    });
    if (res?.entitlements) authState.entitlements = res.entitlements;
    showVipModal.value = false;
    uni.showToast({ title: plan === 'lifetime' ? '永久 VIP 已生效！' : '月卡 VIP 已生效！', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '开通失败', icon: 'none' });
  }
}
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  padding-bottom: 52rpx;
}

.hero-header {
  position: relative;
  overflow: hidden;
  padding: 28rpx 32rpx 72rpx;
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
  right: 26rpx;
  top: 24rpx;
  display: flex;
  opacity: 0.16;
  pointer-events: none;
}

.deco-card {
  width: 78rpx;
  height: 104rpx;
  border-radius: 18rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 800;
}

.deco-card.c1 {
  transform: rotate(-12deg);
}

.deco-card.c2 {
  transform: rotate(8deg) translateY(8rpx);
  margin-left: -18rpx;
}

.hero-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.hero-left {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.glass-pill {
  align-self: flex-start;
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  font-size: 22rpx;
  font-weight: 600;
}

.pill-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #fbbf24;
}

.pill-dot.ok {
  background: #4ade80;
}

.hero-brand-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 6rpx;
}

.brand-mascot {
  width: 64rpx;
  height: 64rpx;
  border-radius: 18rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.55);
  box-shadow: 0 8rpx 18rpx rgba(15, 23, 42, 0.25);
  flex-shrink: 0;
}

.hero-title {
  font-size: 44rpx;
  font-weight: 900;
  letter-spacing: -0.5rpx;
}

.hero-sub {
  font-size: 23rpx;
  opacity: 0.85;
}

.hero-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
}

.icon-circle {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.vip-chip {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: rgba(254, 243, 199, 0.22);
  border: 1rpx solid rgba(253, 224, 71, 0.55);
  color: #fef08a;
  font-size: 22rpx;
  font-weight: 800;
}

.vip-chip.active {
  background: linear-gradient(135deg, #fde68a, #f59e0b);
  color: #451a03;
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
  padding: 28rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 18rpx 42rpx -18rpx rgba(15, 23, 42, 0.16);
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 22rpx;
  margin-bottom: 22rpx;
}

.avatar-btn {
  position: relative;
  width: 112rpx;
  height: 112rpx;
  padding: 0;
  margin: 0;
  border-radius: 28rpx;
  border: 4rpx solid var(--brand);
  overflow: hidden;
  flex-shrink: 0;
  background: var(--surface-subtle);
}

.avatar-img {
  width: 100%;
  height: 100%;
  display: block;
}

.avatar-cap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.65);
  color: #ffffff;
  font-size: 18rpx;
  font-weight: 700;
  line-height: 30rpx;
  text-align: center;
}

.name-col {
  flex: 1;
  min-width: 0;
}

.field-label {
  display: block;
  font-size: 22rpx;
  color: var(--ink-muted);
  font-weight: 600;
  margin-bottom: 10rpx;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.name-input {
  flex: 1;
  height: 76rpx;
  padding: 0 22rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 28rpx;
  font-weight: 700;
}

.dice-btn {
  width: 76rpx;
  height: 76rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  flex-shrink: 0;
}

.gallery-wrap {
  padding: 18rpx;
  border-radius: 24rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  margin-bottom: 24rpx;
}

.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
  gap: 10rpx;
}

.cat-tabs {
  display: flex;
  gap: 10rpx;
}

.cat-tab {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink-muted);
  font-size: 23rpx;
  font-weight: 700;
}

.cat-tab.active {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--brand-ink);
}

.gallery-acts {
  display: flex;
  gap: 10rpx;
}

.mini-chip {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 22rpx;
  font-weight: 700;
}

.mini-chip.accent {
  background: var(--brand-soft);
  color: var(--brand);
}

.av-scroll {
  width: 100%;
  white-space: nowrap;
}

.av-row {
  display: inline-flex;
  gap: 14rpx;
  padding-bottom: 4rpx;
}

.av-item {
  width: 112rpx;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  padding: 8rpx;
  border-radius: 20rpx;
  border: 3rpx solid transparent;
  background: var(--surface);
}

.av-item.selected {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.av-thumb-box {
  position: relative;
  width: 88rpx;
  height: 88rpx;
  border-radius: 18rpx;
  overflow: hidden;
}

.av-thumb {
  width: 100%;
  height: 100%;
  display: block;
}

.av-lock {
  position: absolute;
  right: 2rpx;
  top: 2rpx;
  font-size: 22rpx;
  background: rgba(15, 23, 42, 0.7);
  border-radius: 8rpx;
  padding: 0 4rpx;
}

.av-name {
  font-size: 19rpx;
  color: var(--ink-muted);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.seat-section {
  margin-bottom: 24rpx;
}

.seat-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.brand-val {
  font-size: 24rpx;
  font-weight: 800;
  color: var(--brand);
}

.seat-grid {
  display: flex;
  gap: 12rpx;
}

.seat-preset {
  flex: 1;
  padding: 16rpx 6rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 3rpx solid var(--border-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.seat-preset.active {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.sp-main {
  font-size: 25rpx;
  font-weight: 800;
  color: var(--ink);
}

.seat-preset.active .sp-main,
.seat-preset.active .sp-sub {
  color: var(--brand);
}

.sp-sub {
  font-size: 19rpx;
  color: var(--ink-muted);
}

.btn-brand {
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 30rpx;
  font-weight: 800;
  box-shadow: 0 12rpx 26rpx -8rpx rgba(50, 53, 184, 0.45);
}

.card-surface {
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  border-radius: 28rpx;
  padding: 26rpx;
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

.muted-hint {
  font-size: 22rpx;
  color: var(--ink-muted);
}

.join-row {
  display: flex;
  gap: 14rpx;
}

.code-input {
  flex: 1;
  height: 82rpx;
  padding: 0 24rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 30rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
}

.btn-soft-brand {
  width: 152rpx;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 20rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 28rpx;
  font-weight: 800;
}

.theme-grid {
  display: flex;
  gap: 12rpx;
}

.theme-chip {
  flex: 1;
  height: 74rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 2rpx solid var(--border-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 23rpx;
  font-weight: 700;
  color: var(--ink-muted);
}

.theme-chip.active {
  border-color: var(--brand);
  background: var(--brand-soft);
  color: var(--brand);
}

.swatch {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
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
}

.badge-gold {
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: var(--amber-soft);
  color: var(--amber);
  font-weight: 800;
}

.badge-host-sm {
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 800;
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
}

.recent-score {
  font-size: 30rpx;
  font-weight: 900;
  color: var(--ink);
}

.recent-score.pos {
  color: var(--pos-red);
}

.recent-score.neg {
  color: var(--neg-green);
}

.recent-enter {
  font-size: 22rpx;
  color: var(--brand);
  font-weight: 700;
}

.ad-slot {
  margin-top: 8rpx;
}

.ad-placeholder {
  padding: 18rpx 22rpx;
  border-radius: 22rpx;
  background: var(--surface);
  border: 1rpx dashed var(--border-soft);
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.ad-tag {
  font-size: 19rpx;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
  background: var(--surface-subtle);
  color: var(--ink-muted);
  flex-shrink: 0;
}

.ad-desc {
  font-size: 22rpx;
  color: var(--ink-muted);
}

.modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(10, 15, 30, 0.62);
  display: flex;
  align-items: flex-end;
  z-index: 99;
}

.modal-sheet {
  width: 100%;
  background: var(--surface);
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  padding: 18rpx 28rpx 52rpx;
}

.sheet-handle {
  width: 72rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: var(--border-soft);
  margin: 0 auto 20rpx;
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
  color: var(--ink);
}

.modal-close {
  font-size: 34rpx;
  color: var(--ink-muted);
  padding: 6rpx 14rpx;
}

.vip-banner {
  padding: 22rpx;
  border-radius: 22rpx;
  background: var(--amber-soft);
  border: 1rpx solid var(--gold-ring);
  margin-bottom: 20rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.vip-banner-t {
  font-size: 29rpx;
  font-weight: 900;
  color: var(--amber);
}

.vip-banner-s {
  font-size: 23rpx;
  color: var(--ink-muted);
}

.plan-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.plan-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 2rpx solid var(--border-soft);
}

.plan-card.highlight {
  border-color: var(--amber);
  background: var(--amber-soft);
}

.plan-name {
  display: block;
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ink);
}

.plan-desc {
  display: block;
  font-size: 22rpx;
  color: var(--ink-muted);
  margin-top: 6rpx;
}

.plan-price {
  font-size: 36rpx;
  font-weight: 900;
  color: var(--amber);
}

.footnote {
  display: block;
  margin-top: 18rpx;
  font-size: 22rpx;
  color: var(--ink-muted);
  text-align: center;
}
</style>
