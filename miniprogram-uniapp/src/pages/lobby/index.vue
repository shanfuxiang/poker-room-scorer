<template>
  <view class="page">
    <!-- Top Brand Hero -->
    <view class="hero">
      <view class="hero-row">
        <view class="brand-badge">♠</view>
        <view class="hero-title-wrap">
          <text class="hero-title">牌桌记分宝</text>
          <text class="hero-sub">多人实时同步 · 纯净桌游积分工具</text>
        </view>
        <view class="vip-pill" :class="{ active: isVip }" @tap="openVipModal">
          <text>{{ isVip ? '👑 VIP' : '✨ 特权' }}</text>
        </view>
      </view>
      <view class="iso-strip">
        <text class="iso-dot" :class="{ ok: authState.ready }"></text>
        <text class="iso-text">
          {{ authState.mode === 'wechat' ? '微信 OpenID 独立账号 · 换机云端同步' : '测试账号隔离模式 · 已云端同步资料与房号' }}
        </text>
      </view>
    </view>

    <!-- Personal Profile Card -->
    <view class="card">
      <view class="card-head">
        <text class="card-title">我的牌桌名片</text>
        <text class="card-hint">自动云端保存</text>
      </view>
      <view class="profile-row">
        <view class="avatar-box" :style="{ background: currentAvatar.bg }" @tap="showAvatarPicker = true">
          <text class="avatar-emoji">{{ currentAvatar.emoji }}</text>
          <view class="avatar-edit">换</view>
        </view>
        <view class="name-input-wrap">
          <input
            class="name-input"
            v-model="nickname"
            maxlength="16"
            placeholder="输入你的牌桌昵称"
            placeholder-style="color: #64748b"
            @blur="handleSaveProfile"
          />
          <view class="dice-btn" @tap="rollNickname">🎲</view>
        </view>
      </view>
    </view>

    <!-- Create Room Card -->
    <view class="card">
      <view class="card-head">
        <text class="card-title">开新牌桌</text>
        <text class="card-hint">支持 2~8 人实时联机</text>
      </view>
      <view class="seat-picker">
        <view
          v-for="n in [2, 3, 4, 5, 6, 7, 8]"
          :key="n"
          class="seat-chip"
          :class="{ active: maxSeats === n }"
          @tap="maxSeats = n"
        >
          <text>{{ n }}人</text>
        </view>
      </view>
      <button class="btn-primary" :loading="creating" @tap="handleCreateRoom">
        ♠ 创建 {{ maxSeats }} 人记分房间
      </button>
    </view>

    <!-- Join Room Card -->
    <view class="card">
      <view class="card-head">
        <text class="card-title">加入牌友房间</text>
        <text class="paste-link" @tap="pasteRoomCode">📋 粘贴识别房号</text>
      </view>
      <view class="join-row">
        <input
          class="code-input"
          v-model="joinCode"
          type="number"
          maxlength="8"
          placeholder="输入 8 位房间号"
          placeholder-style="color: #64748b"
        />
        <button class="btn-join" :loading="joining" @tap="handleJoinRoom(joinCode)">加入</button>
      </view>
    </view>

    <!-- Cloud-Synced Recent Rooms -->
    <view class="card" v-if="authState.recentRooms.length > 0">
      <view class="card-head">
        <text class="card-title">最近参与的牌桌</text>
        <text class="paste-link" @tap="handleRefreshMe">↻ 刷新</text>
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
              <text v-if="item.isHost" class="badge-blue">房主</text>
            </view>
            <text class="recent-meta">
              房号 {{ item.roomCode }} · {{ item.seatCount }}/{{ item.maxSeats }}人 · 第{{ item.epoch }}轮 · {{ item.txCount }}笔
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
      <view v-if="!bannerUnitId" class="ad-placeholder" @tap="openVipModal">
        <text class="ad-tag">广告位预留</text>
        <text class="ad-desc">开通流量主后自动展示微信 Banner · VIP 永久免广告</text>
      </view>
    </view>

    <!-- Avatar Picker Modal -->
    <view v-if="showAvatarPicker" class="modal-mask" @tap="showAvatarPicker = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">选择你的牌桌头像</text>
          <text class="modal-close" @tap="showAvatarPicker = false">✕</text>
        </view>
        <view class="avatar-grid">
          <view
            v-for="av in AVATAR_LIST"
            :key="av.id"
            class="av-option"
            :class="{ selected: avatarId === av.id }"
            @tap="selectAvatar(av)"
          >
            <view class="av-circle" :style="{ background: av.bg }">
              <text class="av-emoji">{{ av.emoji }}</text>
              <text v-if="av.premium && !avatarUnlocked" class="av-lock">🔒</text>
            </view>
            <text class="av-label">{{ av.label }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- VIP / Entitlement Modal -->
    <view v-if="showVipModal" class="modal-mask" @tap="showVipModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="modal-head">
          <text class="modal-title">👑 牌桌记分宝 VIP 特权</text>
          <text class="modal-close" @tap="showVipModal = false">✕</text>
        </view>
        <view class="vip-status-box">
          <text class="vip-status-title">{{ isVip ? '您当前已是尊贵 VIP' : '纯净无广告 · 畅玩全套牌桌特效' }}</text>
          <text class="vip-status-sub">
            {{ authState.entitlements.vipLifetime ? '永久有效 · 全站免广告 + 无限赞助全桌免广告' : isVip ? '月卡生效中 · 全特权已开启' : '开通后全站去除广告、解锁全部霸屏动效与高清无水印战报' }}
          </text>
        </view>
        <view class="plan-list">
          <view class="plan-card" @tap="activateVip('month')">
            <view>
              <text class="plan-name">月卡 VIP</text>
              <text class="plan-desc">30天全站免广告 + 全部特权</text>
            </view>
            <text class="plan-price">{{ PRICING.vipMonthPrice }}</text>
          </view>
          <view class="plan-card highlight" @tap="activateVip('lifetime')">
            <view>
              <text class="plan-name">永久 VIP（推荐）</text>
              <text class="plan-desc">一次开通终身畅享 · 无限帮好友房开免广告</text>
            </view>
            <text class="plan-price">{{ PRICING.vipLifetimePrice }}</text>
          </view>
        </view>
        <text class="vip-footnote">
          {{ authState.wechatPayEnabled ? '由微信支付安全结算' : '当前为测试体验模式，点击方案可直接模拟开通体验完整权益' }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { PRICING } from '../../config/env';
import { AVATAR_LIST, getAvatarMeta, pickRandomNickname } from '../../utils/constants';
import { authState, ensureLoggedIn, refreshMe, saveMyProfile, isVipActive, hasFeatureUnlock } from '../../utils/auth';
import { apiRequest } from '../../utils/api';
import { shouldShowBanner, getBannerUnitId, requestFeatureUnlock } from '../../utils/ads';

const nickname = ref('');
const avatarId = ref('meme_panda_rich');
const maxSeats = ref(4);
const joinCode = ref('');
const creating = ref(false);
const joining = ref(false);
const showAvatarPicker = ref(false);
const showVipModal = ref(false);

const currentAvatar = computed(() => getAvatarMeta(avatarId.value));
const isVip = computed(() => isVipActive());
const avatarUnlocked = computed(() => hasFeatureUnlock('avatars'));
const showBanner = computed(() => shouldShowBanner(null));
const bannerUnitId = getBannerUnitId();

onShow(async () => {
  try {
    await ensureLoggedIn();
    await refreshMe().catch(() => {});
    if (authState.profile?.name) nickname.value = authState.profile.name;
    if (authState.profile?.avatar) avatarId.value = authState.profile.avatar;
    if (!nickname.value) {
      nickname.value = pickRandomNickname();
      saveMyProfile(nickname.value, avatarId.value).catch(() => {});
    }
  } catch (err) {
    uni.showToast({ title: err.message || '连接服务失败', icon: 'none' });
  }
});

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

async function selectAvatar(av) {
  if (av.premium && !hasFeatureUnlock('avatars')) {
    const ok = await requestFeatureUnlock('avatars', '隐藏款抽象头像');
    if (!ok) return;
  }
  avatarId.value = av.id;
  showAvatarPicker.value = false;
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
    uni.showToast({ title: '请输入有效的房间号', icon: 'none' });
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
    uni.showToast({ title: '已同步云端牌桌', icon: 'none' });
  } catch (err) {
    uni.showToast({ title: err.message || '刷新失败', icon: 'none' });
  }
}

function openVipModal() {
  showVipModal.value = true;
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
  padding: 28rpx 28rpx 64rpx;
  background: radial-gradient(circle at top right, #1e293b 0%, #0b1120 55%);
}

.hero {
  margin-bottom: 24rpx;
}

.hero-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.brand-badge {
  width: 84rpx;
  height: 84rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  color: #ffffff;
  font-weight: 800;
  box-shadow: 0 12rpx 28rpx rgba(59, 130, 246, 0.35);
}

.hero-title-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.hero-title {
  font-size: 40rpx;
  font-weight: 800;
  color: #f8fafc;
}

.hero-sub {
  font-size: 24rpx;
  color: #94a3b8;
  margin-top: 4rpx;
}

.vip-pill {
  padding: 12rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(245, 158, 11, 0.16);
  border: 2rpx solid rgba(245, 158, 11, 0.4);
  color: #fbbf24;
  font-size: 24rpx;
  font-weight: 700;
}

.vip-pill.active {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #0f172a;
}

.iso-strip {
  margin-top: 18rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 12rpx 20rpx;
  border-radius: 16rpx;
  background: rgba(30, 41, 59, 0.72);
  border: 1rpx solid rgba(148, 163, 184, 0.16);
}

.iso-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #f59e0b;
}

.iso-dot.ok {
  background: #10b981;
}

.iso-text {
  font-size: 22rpx;
  color: #cbd5e1;
}

.card {
  background: #131c31;
  border: 1rpx solid rgba(148, 163, 184, 0.16);
  border-radius: 28rpx;
  padding: 26rpx;
  margin-bottom: 24rpx;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #f8fafc;
}

.card-hint {
  font-size: 22rpx;
  color: #64748b;
}

.paste-link {
  font-size: 24rpx;
  color: #60a5fa;
  font-weight: 600;
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.avatar-box {
  position: relative;
  width: 104rpx;
  height: 104rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar-emoji {
  font-size: 56rpx;
}

.avatar-edit {
  position: absolute;
  right: -6rpx;
  bottom: -6rpx;
  width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  background: #0f172a;
  border: 2rpx solid #3b82f6;
  color: #f8fafc;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
}

.name-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
  background: #1b2640;
  border: 1rpx solid rgba(148, 163, 184, 0.2);
  border-radius: 20rpx;
  padding: 12rpx 16rpx;
}

.name-input {
  flex: 1;
  font-size: 30rpx;
  color: #f8fafc;
  height: 56rpx;
}

.dice-btn {
  width: 60rpx;
  height: 60rpx;
  border-radius: 16rpx;
  background: rgba(59, 130, 246, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.seat-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-bottom: 24rpx;
}

.seat-chip {
  flex: 1;
  min-width: 110rpx;
  height: 68rpx;
  border-radius: 18rpx;
  background: #1b2640;
  border: 2rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  color: #cbd5e1;
  font-weight: 600;
}

.seat-chip.active {
  background: rgba(59, 130, 246, 0.22);
  border-color: #3b82f6;
  color: #ffffff;
}

.btn-primary {
  width: 100%;
  height: 92rpx;
  line-height: 92rpx;
  border-radius: 24rpx;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 700;
  box-shadow: 0 12rpx 28rpx rgba(37, 99, 235, 0.35);
}

.join-row {
  display: flex;
  gap: 16rpx;
}

.code-input {
  flex: 1;
  height: 84rpx;
  background: #1b2640;
  border: 1rpx solid rgba(148, 163, 184, 0.2);
  border-radius: 20rpx;
  padding: 0 24rpx;
  font-size: 32rpx;
  color: #f8fafc;
  letter-spacing: 4rpx;
}

.btn-join {
  width: 170rpx;
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 20rpx;
  background: #10b981;
  color: #052e16;
  font-size: 30rpx;
  font-weight: 800;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.recent-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border-radius: 20rpx;
  background: #1b2640;
}

.recent-left {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.recent-name-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.recent-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #f8fafc;
}

.badge-gold {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
  font-weight: 700;
}

.badge-blue {
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
  font-weight: 700;
}

.recent-meta {
  font-size: 22rpx;
  color: #94a3b8;
}

.recent-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6rpx;
}

.recent-score {
  font-size: 32rpx;
  font-weight: 800;
  color: #e2e8f0;
}

.recent-score.pos {
  color: #fb7185;
}

.recent-score.neg {
  color: #34d399;
}

.recent-enter {
  font-size: 22rpx;
  color: #60a5fa;
}

.ad-slot {
  margin-top: 12rpx;
}

.ad-placeholder {
  padding: 20rpx 24rpx;
  border-radius: 20rpx;
  background: rgba(30, 41, 59, 0.65);
  border: 1rpx dashed rgba(148, 163, 184, 0.35);
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.ad-tag {
  font-size: 20rpx;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
  background: rgba(148, 163, 184, 0.2);
  color: #cbd5e1;
  flex-shrink: 0;
}

.ad-desc {
  font-size: 22rpx;
  color: #94a3b8;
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
  z-index: 99;
}

.modal-sheet {
  width: 100%;
  background: #131c31;
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  padding: 32rpx 28rpx 52rpx;
  border-top: 1rpx solid rgba(148, 163, 184, 0.2);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.modal-title {
  font-size: 32rpx;
  font-weight: 800;
  color: #f8fafc;
}

.modal-close {
  font-size: 36rpx;
  color: #94a3b8;
  padding: 8rpx 16rpx;
}

.avatar-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.av-option {
  width: 150rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 14rpx 8rpx;
  border-radius: 20rpx;
  border: 2rpx solid transparent;
  background: #1b2640;
}

.av-option.selected {
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.2);
}

.av-circle {
  position: relative;
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.av-emoji {
  font-size: 46rpx;
}

.av-lock {
  position: absolute;
  right: -6rpx;
  top: -6rpx;
  font-size: 24rpx;
}

.av-label {
  font-size: 22rpx;
  color: #cbd5e1;
}

.vip-status-box {
  padding: 22rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(217, 119, 6, 0.08));
  border: 1rpx solid rgba(245, 158, 11, 0.35);
  margin-bottom: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.vip-status-title {
  font-size: 30rpx;
  font-weight: 800;
  color: #fbbf24;
}

.vip-status-sub {
  font-size: 23rpx;
  color: #fde68a;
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
  background: #1b2640;
  border: 2rpx solid rgba(148, 163, 184, 0.2);
}

.plan-card.highlight {
  border-color: #f59e0b;
  background: rgba(245, 158, 11, 0.14);
}

.plan-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #f8fafc;
}

.plan-desc {
  display: block;
  font-size: 22rpx;
  color: #94a3b8;
  margin-top: 6rpx;
}

.plan-price {
  font-size: 36rpx;
  font-weight: 900;
  color: #fbbf24;
}

.vip-footnote {
  display: block;
  margin-top: 20rpx;
  font-size: 22rpx;
  color: #64748b;
  text-align: center;
}
</style>
