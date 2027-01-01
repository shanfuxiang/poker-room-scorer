<template>
  <view class="page" :class="'theme-' + currentTheme">
    <scroll-view scroll-y class="lobby-scroll" :scroll-top="lobbyScrollTop" :scroll-with-animation="false">
    <!-- SEAMLESS HERO HEADER FLOWING INTO STATUS BAR (1:1 FROM H5 SCREENSHOT) -->
    <view class="hero-header" :style="{ paddingTop: heroPadTop + 'px' }">
      <view class="hero-cards">
        <view class="deco-card c1"><text>♠A</text></view>
        <view class="deco-card c2"><text>♥K</text></view>
      </view>
      <view class="hero-content">
        <view class="hero-pills-row">
          <view class="glass-pill">
            <text class="pill-dot" :class="{ ok: authState.ready }"></text>
            <text>{{ authState.mode === 'wechat' ? '微信账号已同步 · 扫码实时联机' : '云端账号同步 · 扫码实时联机' }}</text>
          </view>
          <view class="vip-pill" :class="{ active: isVip }" @tap="showVipModal = true">
            <text>{{ isVip ? '👑 VIP' : '✨ 特权' }}</text>
          </view>
        </view>
        <view class="hero-brand-row">
          <image class="brand-mascot" src="/static/brand_panda.jpg" mode="aspectFill" />
          <text class="hero-title">熊猫牌桌记分</text>
        </view>
        <text class="hero-sub">多人数围坐牌桌 · 爆款表情包头像 · 趣味互动音效</text>
      </view>
    </view>

    <!-- MAIN CONTENT WITH FLOATING OVERLAP CARD -->
    <view class="main-wrap">
      <template v-if="lobbyTab === 'home'">
        <view class="kpi-bridge">
          <!-- Profile Row -->
          <view class="profile-row">
            <button
              class="avatar-btn"
              open-type="chooseAvatar"
              @chooseavatar="onChooseWxAvatar"
              @tap="onTapAlbumFallback"
            >
              <image class="avatar-img" :src="avatarSrc" mode="aspectFill" />
              <view class="avatar-cap"><text>相册</text></view>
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

          <!-- EXACT 1:1 AVATAR GALLERY CONTROL ROW -->
          <view class="gallery-bar">
            <view class="cat-seg">
              <view
                v-for="cat in AVATAR_CATEGORIES"
                :key="cat.id"
                class="cat-tab"
                :class="{ active: avCategory === cat.id }"
                @tap="switchCategory(cat.id)"
              >
                <text>{{ cat.label }}</text>
              </view>
            </view>
            <view class="gallery-acts">
              <view class="act-pill" @tap="rollAvatar"><text>🎲 随机</text></view>
              <view class="act-pill accent" @tap="pickFromAlbum"><text>📷 相册</text></view>
            </view>
          </view>

          <!-- EXACT 1:1 5-COLUMN × 3-ROW SCROLLABLE AVATAR GRID -->
          <scroll-view scroll-y class="av-grid-scroll" show-scrollbar="false">
            <view class="av-grid">
              <view
                v-for="av in visibleAvatars"
                :key="av.id"
                class="av-card"
                :class="{ selected: avatarId === av.id }"
                @tap="selectAvatar(av)"
              >
                <view class="av-img-wrap">
                  <image class="av-img" :src="`/static/memes/${av.file}`" mode="aspectFill" />
                </view>
                <text class="av-label">{{ av.label }}</text>
              </view>
            </view>
          </scroll-view>

          <!-- SINGLE-ROW HORIZONTAL SWIPEABLE SEAT COUNT PRESETS (2~12) -->
          <view class="seat-section">
            <view class="seat-label-row">
              <text class="field-label mb0">开桌人数（左右滑动可选 2~12 人）</text>
              <text class="brand-val">{{ maxSeats }} 人桌</text>
            </view>
            <scroll-view scroll-x class="seat-scroll" :show-scrollbar="false">
              <view class="seat-row">
                <view
                  v-for="sp in SEAT_PRESETS"
                  :key="sp.count"
                  class="seat-preset"
                  :class="{ active: maxSeats === sp.count }"
                  @tap="pickSeats(sp.count)"
                >
                  <text class="sp-main">{{ sp.label }}</text>
                  <text class="sp-sub">{{ sp.sub }}</text>
                </view>
              </view>
            </scroll-view>
          </view>

          <button class="btn-brand" :loading="creating" @tap="handleCreateRoom">
            ⊞ 开 {{ maxSeats }} 人桌（生成房间码）
          </button>
        </view>

        <!-- Join Room Card -->
        <view class="card-surface">
          <view class="card-head">
            <text class="card-title">输入房号或粘贴邀请链接加入</text>
            <text class="brand-link" @tap="pasteRoomCode">自动识别房号</text>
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

        <!-- 3 Curated Poker Lounge Themes -->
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

        <!-- Traffic Master Banner Slot (auto-hidden for VIP) -->
        <view v-if="showBanner" class="ad-slot">
          <!-- #ifdef MP-WEIXIN -->
          <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
          <!-- #endif -->
          <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showVipModal = true">
            <text class="ad-tag">特权</text>
            <text class="ad-desc">开通 VIP 永久去广告 · 畅享全套霸屏与无水印战报</text>
          </view>
        </view>
      </template>

      <!-- DEDICATED RECENT ROOMS TAB VIEW -->
      <template v-else>
        <view class="kpi-bridge recent-bridge">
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
              placeholder="输入 8 位房号或粘贴邀请文案..."
              placeholder-style="color: #94a3b8"
            />
            <button class="btn-soft-brand" :loading="joining" @tap="handleJoinRoom(joinCode)">进房</button>
          </view>
        </view>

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
            <button class="btn-brand recent-empty-btn" @tap="switchLobbyTab('home')">去开一桌</button>
          </view>
        </view>
      </template>
    </view>
    </scroll-view>

    <!-- NATIVE APP-STYLE SOLID BOTTOM TABBAR (FLUSH TO BOTTOM, ZERO PEEKING CONTENT) -->
    <view class="app-tabbar">
      <view class="tabbar-item" :class="{ active: lobbyTab === 'home' }" @tap="switchLobbyTab('home')">
        <view class="tabbar-pill">
          <text class="tabbar-ic">🏠</text>
          <text class="tabbar-lb">开桌大厅</text>
        </view>
      </view>
      <view class="tabbar-item" :class="{ active: lobbyTab === 'recent' }" @tap="switchLobbyTab('recent')">
        <view class="tabbar-pill">
          <text class="tabbar-ic">🕒</text>
          <text class="tabbar-lb">最近房间</text>
          <text v-if="authState.recentRooms.length > 0" class="tabbar-badge">{{ authState.recentRooms.length }}</text>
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
            {{ authState.entitlements.vipLifetime ? '永久有效 · 全站免广告 + 无限赞助全桌免广告' : isVip ? '月卡生效中 · 全特权已解锁' : '全站去除广告 + 解锁全部全屏霸屏特效 + 无水印高清战报' }}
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
import { onLoad, onShow } from '@dcloudio/uni-app';
import { PRICING } from '../../config/env';
import {
  AVATAR_CATEGORIES,
  AVATAR_LIST,
  SEAT_PRESETS,
  resolveAvatarSrc,
  pickRandomAvatar,
  pickRandomNickname
} from '../../utils/constants';
import { THEMES, currentTheme, setTheme } from '../../utils/theme';
import { authState, ensureLoggedIn, refreshMe, saveMyProfile, isVipActive } from '../../utils/auth';
import { apiRequest, uploadLocalAvatarFile, chooseAndUploadAvatar } from '../../utils/api';
import { shouldShowBanner, getBannerUnitId } from '../../utils/ads';
import { playSfx } from '../../utils/sfx';

const heroPadTop = ref(54);
const nickname = ref('');
const avatarId = ref('orig_card_cat');
const avCategory = ref('abstract');
const maxSeats = ref(4);
const joinCode = ref('');
const creating = ref(false);
const joining = ref(false);
const showVipModal = ref(false);
const lobbyTab = ref('home');
const lobbyScrollTop = ref(0);

const avatarSrc = computed(() => resolveAvatarSrc(avatarId.value));
const visibleAvatars = computed(() => AVATAR_LIST.filter((a) => a.category === avCategory.value));
const isVip = computed(() => isVipActive());
const showBanner = computed(() => shouldShowBanner(null));
const bannerUnitId = getBannerUnitId();

function switchLobbyTab(tab) {
  if (lobbyTab.value === tab) return;
  playSfx('tap');
  lobbyTab.value = tab;
  lobbyScrollTop.value = lobbyScrollTop.value === 0 ? 0.01 : 0;
  setTimeout(() => {
    lobbyScrollTop.value = 0;
  }, 16);
  if (tab === 'recent') {
    refreshMe().catch(() => {});
  }
}

onLoad(() => {
  try {
    const sys = uni.getSystemInfoSync();
    const sb = Number(sys?.statusBarHeight) || 24;
    heroPadTop.value = sb + 10;
  } catch (_) {}
});

onShow(async () => {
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

function switchCategory(catId) {
  playSfx('tap');
  avCategory.value = catId;
}

function pickSeats(cnt) {
  playSfx('tap');
  maxSeats.value = cnt;
}

function onSelectTheme(id) {
  playSfx('tap');
  setTheme(id);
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
  playSfx('dice');
  nickname.value = pickRandomNickname(nickname.value);
  handleSaveProfile();
}

function rollAvatar() {
  playSfx('dice');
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
    playSfx('score');
    uni.showToast({ title: '头像已保存', icon: 'success' });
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
      playSfx('score');
      uni.showToast({ title: '相册头像已保存', icon: 'success' });
    }
  } catch (err) {
    uni.showToast({ title: err.message || '上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

function selectAvatar(av) {
  playSfx('tap');
  avatarId.value = av.id;
  handleSaveProfile();
}

async function handleCreateRoom() {
  if (creating.value) return;
  creating.value = true;
  try {
    await ensureLoggedIn();
    const name = nickname.value.trim().slice(0, 16) || pickRandomNickname();
    nickname.value = name;
    await saveMyProfile(name, avatarId.value).catch(() => {});
    const res = await apiRequest('/api/rooms', 'POST', {
      playerId: authState.playerId,
      playerName: name,
      avatar: avatarId.value,
      maxSeats: maxSeats.value
    });
    const code = res?.room?.roomCode;
    if (!code) throw new Error('创建房间失败');
    playSfx('score');
    uni.navigateTo({ url: `/pages/room/index?code=${encodeURIComponent(code)}` });
  } catch (err) {
    uni.showToast({ title: err.message || '开桌失败', icon: 'none' });
  } finally {
    creating.value = false;
  }
}

async function handleJoinRoom(codeInput) {
  const m = String(codeInput || '').match(/(\d{6,10})/);
  const code = m ? m[1] : String(codeInput || '').replace(/\D/g, '').slice(0, 8);
  if (code.length < 6) {
    uni.showToast({ title: '请输入有效的 8 位房间号', icon: 'none' });
    return;
  }
  if (joining.value) return;
  joining.value = true;
  try {
    await ensureLoggedIn();
    const name = nickname.value.trim().slice(0, 16) || pickRandomNickname();
    nickname.value = name;
    await saveMyProfile(name, avatarId.value).catch(() => {});
    await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
      playerId: authState.playerId,
      playerName: name,
      avatar: avatarId.value
    });
    playSfx('score');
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
    playSfx('fanfare');
    uni.showToast({ title: plan === 'lifetime' ? '永久 VIP 已生效！' : '月卡 VIP 已生效！', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '开通失败', icon: 'none' });
  }
}
</script>

<style scoped lang="scss">
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--ink);
  overflow: hidden;
}

.lobby-scroll {
  flex: 1;
  min-height: 0;
  width: 100%;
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

.deco-card.c1 {
  transform: rotate(-12deg);
}

.deco-card.c2 {
  transform: rotate(8deg) translateY(8rpx);
  margin-left: -18rpx;
}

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

.pill-dot.ok {
  background: #4ade80;
}

.vip-pill {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(254, 243, 199, 0.22);
  border: 1rpx solid rgba(253, 224, 71, 0.5);
  color: #fef08a;
  font-size: 21rpx;
  font-weight: 800;
}

.vip-pill.active {
  background: linear-gradient(135deg, #fde68a, #f59e0b);
  color: #451a03;
}

.hero-brand-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 6rpx;
}

.brand-mascot {
  width: 60rpx;
  height: 60rpx;
  border-radius: 16rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.55);
  flex-shrink: 0;
}

.hero-title {
  font-size: 46rpx;
  font-weight: 900;
  letter-spacing: -0.5rpx;
}

.hero-sub {
  font-size: 23rpx;
  opacity: 0.85;
}

.main-wrap {
  padding: 0 28rpx 36rpx;
  margin-top: -36rpx;
  position: relative;
  z-index: 3;
}

.kpi-bridge {
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  border-radius: 32rpx;
  padding: 28rpx 24rpx 26rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 18rpx 42rpx -18rpx rgba(15, 23, 42, 0.14);
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 24rpx;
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
  font-size: 19rpx;
  font-weight: 700;
  line-height: 32rpx;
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

.field-label.mb0 {
  margin-bottom: 0;
}

.name-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.name-input {
  flex: 1;
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 28rpx;
  font-weight: 800;
}

.dice-btn {
  width: 76rpx;
  height: 76rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34rpx;
  flex-shrink: 0;
}

/* EXACT 1:1 AVATAR GALLERY CONTROL ROW */
.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  margin-bottom: 18rpx;
}

.cat-seg {
  display: flex;
  align-items: center;
  padding: 6rpx;
  border-radius: 999rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  gap: 4rpx;
}

.cat-tab {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  font-weight: 700;
  color: var(--ink-muted);
}

.cat-tab.active {
  background: var(--surface);
  color: var(--brand);
  box-shadow: 0 4rpx 10rpx -4rpx rgba(15, 23, 42, 0.16);
}

.gallery-acts {
  display: flex;
  gap: 10rpx;
  flex-shrink: 0;
}

.act-pill {
  padding: 10rpx 16rpx;
  border-radius: 18rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 22rpx;
  font-weight: 700;
}

.act-pill.accent {
  background: var(--brand-soft);
  border-color: rgba(50, 53, 184, 0.22);
  color: var(--brand);
}

/* EXACT 1:1 5-COLUMN × 3-ROW SCROLLABLE AVATAR GRID */
.av-grid-scroll {
  height: 452rpx;
  margin-bottom: 24rpx;
}

.av-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  padding: 2rpx 2rpx 12rpx;
}

.av-card {
  width: calc((100% - 48rpx) / 5);
  padding: 8rpx 6rpx 10rpx;
  border-radius: 22rpx;
  background: var(--surface);
  border: 2rpx solid var(--border-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.av-card.selected {
  border-width: 3rpx;
  border-color: var(--brand);
  background: var(--brand-soft);
  box-shadow: 0 6rpx 16rpx -6rpx rgba(50, 53, 184, 0.35);
}

.av-img-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 18rpx;
  overflow: hidden;
  background: var(--surface-subtle);
}

.av-img {
  width: 100%;
  height: 100%;
  display: block;
}

.av-label {
  font-size: 19rpx;
  color: var(--ink-muted);
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.av-card.selected .av-label {
  color: var(--brand);
  font-weight: 800;
}

.seat-section {
  margin-bottom: 24rpx;
}

.seat-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14rpx;
}

.brand-val {
  font-size: 24rpx;
  font-weight: 800;
  color: var(--brand);
}

.seat-scroll {
  width: 100%;
  white-space: nowrap;
}

.seat-row {
  display: inline-flex;
  gap: 12rpx;
  padding: 2rpx 2rpx 4rpx;
}

.seat-preset {
  width: 112rpx;
  flex-shrink: 0;
  padding: 16rpx 6rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 3rpx solid var(--border-soft);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}

.seat-preset.active {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.sp-main {
  font-size: 26rpx;
  font-weight: 800;
  color: var(--ink);
}

.seat-preset.active .sp-main,
.seat-preset.active .sp-sub {
  color: var(--brand);
}

.sp-sub {
  font-size: 20rpx;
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
}

.theme-grid {
  display: flex;
  gap: 12rpx;
}

.theme-chip {
  flex: 1;
  height: 76rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 2rpx solid var(--border-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  font-size: 24rpx;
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

.recent-bridge {
  padding: 24rpx;
}

.recent-empty {
  padding: 56rpx 24rpx 36rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10rpx;
}

.recent-empty-ic {
  font-size: 72rpx;
  margin-bottom: 4rpx;
}

.recent-empty-t {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ink);
}

.recent-empty-s {
  font-size: 22rpx;
  color: var(--ink-muted);
  margin-bottom: 16rpx;
}

.recent-empty-btn {
  width: 280rpx;
  height: 80rpx;
  line-height: 80rpx;
  font-size: 26rpx;
}

.app-tabbar {
  flex-shrink: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 12rpx 24rpx calc(14rpx + env(safe-area-inset-bottom));
  background: var(--surface);
  border-top: 1rpx solid var(--border-soft);
  box-shadow: 0 -10rpx 28rpx -14rpx rgba(15, 23, 42, 0.22);
  position: relative;
  z-index: 60;
}

.tabbar-item {
  flex: 1;
  min-width: 0;
}

.tabbar-pill {
  height: 84rpx;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  color: var(--ink-muted);
  background: transparent;
  transition: transform 0.12s ease, background 0.15s ease;
}

.tabbar-item:active .tabbar-pill {
  transform: scale(0.97);
}

.tabbar-item.active .tabbar-pill {
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  box-shadow: 0 8rpx 20rpx -8rpx rgba(50, 53, 184, 0.45);
}

.tabbar-ic {
  font-size: 30rpx;
  line-height: 1;
}

.tabbar-lb {
  font-size: 26rpx;
  font-weight: 800;
}

.tabbar-badge {
  min-width: 34rpx;
  height: 34rpx;
  line-height: 34rpx;
  padding: 0 10rpx;
  border-radius: 999rpx;
  text-align: center;
  font-size: 20rpx;
  font-weight: 900;
  background: var(--brand-soft);
  color: var(--brand);
}

.tabbar-item.active .tabbar-badge {
  background: rgba(255, 255, 255, 0.24);
  color: var(--brand-ink);
}
</style>
