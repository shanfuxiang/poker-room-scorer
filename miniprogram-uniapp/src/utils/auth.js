import { reactive } from 'vue';
import { API_BASE } from '../config/env';

const TOKEN_KEY = 'poker_mp_token_v1';
const DEVICE_KEY = 'poker_mp_device_v1';
const PROFILE_KEY = 'poker_mp_profile_v1';

export const authState = reactive({
  ready: false,
  mode: 'dev',
  wechatConfigured: false,
  wechatPayEnabled: false,
  monetization: {
    reviewMode: false,
    iosPayAllowed: false,
    allowPreviewFallback: true,
    sqbEnabled: false,
    sqbTerminalReady: false,
    wxVirtualPayEnabled: false,
    wxVirtualOfferId: '',
    bannerUnitId: '',
    rewardedUnitId: '',
    adRewardRoomHours: 3,
    paidRoomHours: 12
  },
  token: uni.getStorageSync(TOKEN_KEY) || '',
  playerId: '',
  profile: uni.getStorageSync(PROFILE_KEY) || {
    id: '',
    name: '',
    avatar: 'meme_panda_rich'
  },
  recentRooms: [],
  entitlements: {
    vipLifetime: false,
    vipUntil: 0,
    isVip: false,
    rewardUnlocks: {}
  }
});

function getOrCreateDeviceId() {
  let id = uni.getStorageSync(DEVICE_KEY);
  if (!id) {
    id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
    uni.setStorageSync(DEVICE_KEY, id);
  }
  return id;
}

function getWxLoginCode() {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN || MP-TOUTIAO || MP-ALIPAY
    uni.login({
      success: (res) => resolve(res?.code || ''),
      fail: () => resolve('')
    });
    // #endif
    // #ifndef MP-WEIXIN || MP-TOUTIAO || MP-ALIPAY
    resolve('');
    // #endif
  });
}

function rawRequest(url, method = 'GET', data = undefined) {
  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' };
    if (authState.token) header.Authorization = `Bearer ${authState.token}`;
    uni.request({
      url: `${API_BASE}${url}`,
      method,
      data,
      header,
      timeout: 10000,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data || {});
        } else {
          reject(new Error(res.data?.error || `请求失败 (${res.statusCode})`));
        }
      },
      fail: (err) => reject(new Error(err?.errMsg || '网络连接超时'))
    });
  });
}

let loginPromise = null;

export async function ensureLoggedIn(force = false) {
  if (authState.ready && authState.playerId && !force) return authState;
  if (loginPromise && !force) return loginPromise;

  loginPromise = (async () => {
    try {
      const code = await getWxLoginCode();
      const deviceId = getOrCreateDeviceId();
      const cached = authState.profile || {};
      const data = await rawRequest('/api/auth/wx-login', 'POST', {
        code,
        deviceId,
        name: cached.name || '',
        avatar: cached.avatar || 'meme_panda_rich'
      });

      authState.token = data.token || '';
      authState.playerId = data.playerId || '';
      authState.mode = data.mode || 'dev';
      authState.wechatConfigured = Boolean(data.wechatConfigured);
      authState.wechatPayEnabled = Boolean(data.wechatPayEnabled);
      if (data.monetization) {
        authState.monetization = { ...authState.monetization, ...data.monetization };
      }
      if (data.profile) {
        authState.profile = { ...data.profile };
        uni.setStorageSync(PROFILE_KEY, authState.profile);
      }
      authState.recentRooms = Array.isArray(data.recentRooms) ? data.recentRooms : [];
      if (data.entitlements) authState.entitlements = data.entitlements;
      if (authState.token) uni.setStorageSync(TOKEN_KEY, authState.token);
      authState.ready = true;
      return authState;
    } finally {
      loginPromise = null;
    }
  })();

  return loginPromise;
}

export async function refreshMe() {
  if (!authState.playerId) return ensureLoggedIn();
  const data = await rawRequest(`/api/me?playerId=${encodeURIComponent(authState.playerId)}`, 'GET');
  if (data.profile) {
    authState.profile = { ...data.profile };
    uni.setStorageSync(PROFILE_KEY, authState.profile);
  }
  if (Array.isArray(data.recentRooms)) authState.recentRooms = data.recentRooms;
  if (data.entitlements) authState.entitlements = data.entitlements;
  authState.wechatConfigured = Boolean(data.wechatConfigured);
  authState.wechatPayEnabled = Boolean(data.wechatPayEnabled);
  if (data.monetization) {
    authState.monetization = { ...authState.monetization, ...data.monetization };
  }
  return data;
}

export async function saveMyProfile(name, avatar) {
  await ensureLoggedIn();
  const nextName = String(name ?? authState.profile?.name ?? '').trim().slice(0, 16);
  const nextAvatar = String(avatar ?? authState.profile?.avatar ?? 'meme_panda_rich').trim().slice(0, 80);
  const data = await rawRequest(`/api/profiles/${encodeURIComponent(authState.playerId)}`, 'PUT', {
    name: nextName,
    avatar: nextAvatar
  });
  if (data.profile) {
    authState.profile = { ...data.profile };
    uni.setStorageSync(PROFILE_KEY, authState.profile);
  }
  return authState.profile;
}

export function isVipActive() {
  const ent = authState.entitlements || {};
  return Boolean(ent.isVip || ent.vipLifetime || (Number(ent.vipUntil) || 0) > Date.now());
}

export function isRoomAdFree(room) {
  if (!room) return false;
  return Boolean(room.adFreeActive || (Number(room.adFreeUntil) || 0) > Date.now());
}

export function hasFeatureUnlock(feature, room = null) {
  if (isVipActive() || isRoomAdFree(room)) return true;
  const unlocks = authState.entitlements?.rewardUnlocks || {};
  const now = Date.now();
  return (Number(unlocks[feature]) || 0) > now || (Number(unlocks.all) || 0) > now;
}
