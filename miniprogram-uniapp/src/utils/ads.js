import { AD_CONFIG } from '../config/env';
import { authState, hasFeatureUnlock, isRoomAdFree, isVipActive } from './auth';
import { apiRequest } from './api';

export function shouldShowBanner(room = null) {
  if (isVipActive()) return false;
  if (isRoomAdFree(room)) return false;
  if (authState.monetization?.reviewMode && !getBannerUnitId()) return false;
  return true;
}

export function getBannerUnitId() {
  return authState.monetization?.bannerUnitId || AD_CONFIG.bannerUnitId || '';
}

export function getRewardedUnitId() {
  return authState.monetization?.rewardedUnitId || AD_CONFIG.rewardedUnitId || '';
}

export function hasLiveRewardedAd() {
  return Boolean(getRewardedUnitId());
}

/**
 * 统一拉起激励视频广告（支持服务端热配流量主 rewardedUnitId；未配置时走新上线限免福利直接免费解锁）
 */
export function watchRewardedVideo({ title = '免费解锁特权', desc = '点击确认即可免费畅享本项高级特权' } = {}) {
  const unitId = getRewardedUnitId();

  // #ifdef MP-WEIXIN
  if (unitId && typeof uni.createRewardedVideoAd === 'function') {
    return new Promise((resolve) => {
      try {
        const videoAd = uni.createRewardedVideoAd({ adUnitId: unitId });
        const cleanup = () => {
          try {
            videoAd.offClose(onClose);
            videoAd.offError(onError);
          } catch (_) {}
        };
        const onClose = (res) => {
          cleanup();
          if (res && res.isEnded) {
            resolve(true);
          } else {
            uni.showToast({ title: '需看完视频才能解锁哦', icon: 'none' });
            resolve(false);
          }
        };
        const onError = () => {
          cleanup();
          uni.showToast({ title: '暂无合适广告，稍后再试', icon: 'none' });
          resolve(false);
        };
        videoAd.onClose(onClose);
        videoAd.onError(onError);
        videoAd.show().catch(() => {
          videoAd
            .load()
            .then(() => videoAd.show())
            .catch(() => {
              cleanup();
              resolve(false);
            });
        });
      } catch (_) {
        resolve(false);
      }
    });
  }
  // #endif

  // 流量主尚未开启前：提供正式的“新上线限免福利”一键免费解锁体验
  return new Promise((resolve) => {
    uni.showModal({
      title,
      content: `${desc}（新上线限免福利，点击即可免费畅享，无任何费用）。`,
      confirmText: '免费解锁',
      cancelText: '暂不',
      success: (res) => resolve(Boolean(res.confirm))
    });
  });
}

/**
 * 流量主激励视频 / 限免福利解锁统一入口（6小时）
 */
export async function requestFeatureUnlock(feature, label = '高级特权', room = null) {
  if (hasFeatureUnlock(feature, room)) return true;

  const hasAd = hasLiveRewardedAd();
  const watched = await watchRewardedVideo({
    title: hasAd ? `解锁「${label}」` : `🎁 限免解锁「${label}」`,
    desc: hasAd
      ? `观看一段激励视频即可免费解锁「${label}」6 小时`
      : `立即免费开启「${label}」6 小时体验`
  });
  if (!watched) return false;

  try {
    const res = await apiRequest('/api/entitlements/reward-unlock', 'POST', {
      playerId: authState.playerId,
      feature
    });
    if (res?.entitlements) {
      authState.entitlements = res.entitlements;
    }
    uni.showToast({ title: `已解锁「${label}」6 小时`, icon: 'success' });
    return true;
  } catch (err) {
    uni.showToast({ title: err.message || '解锁失败', icon: 'none' });
    return false;
  }
}

/**
 * 方案 A：激励视频 / 限免福利，免费为全桌开启纯净模式（默认 3 小时）
 */
export async function requestRoomAdFreeByVideo(roomCode) {
  const hours = Number(authState.monetization?.adRewardRoomHours) || 3;
  const hasAd = hasLiveRewardedAd();
  const watched = await watchRewardedVideo({
    title: hasAd ? '🎬 免费赞助全桌免广告' : '🎁 免费开启全桌纯净模式',
    desc: hasAd
      ? `观看一段激励视频，即可免费为本桌全员开启 ${hours} 小时免广告 + 触发全桌霸屏荣誉横幅`
      : `立即为本桌全员免费开启 ${hours} 小时纯净免打扰 + 触发全桌金色荣誉横幅`
  });
  if (!watched) return { ok: false, cancelled: true };

  const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode)}/ad-free`, 'POST', {
    actorId: authState.playerId,
    mode: 'ad_reward'
  });
  return { ok: true, mode: 'ad_reward', hours, room: res?.room || null };
}
