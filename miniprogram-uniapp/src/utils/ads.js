import { AD_CONFIG } from '../config/env';
import { authState, hasFeatureUnlock, isRoomAdFree, isVipActive } from './auth';
import { apiRequest } from './api';

export function shouldShowBanner(room = null) {
  if (isVipActive()) return false;
  if (isRoomAdFree(room)) return false;
  return true;
}

export function getBannerUnitId() {
  return AD_CONFIG.bannerUnitId || '';
}

/**
 * 流量主激励视频解锁统一入口：
 * - 若已是 VIP、本场全桌免广告、或 6 小时内已解锁，直接放行；
 * - 若已配置微信流量主 rewardedUnitId，则拉起原生激励视频并在完整观看后通知后端解锁 6 小时；
 * - 若尚处于测试号阶段（未填 rewardedUnitId），弹出清晰的模拟解锁确认框方便完整体验闭环。
 */
export async function requestFeatureUnlock(feature, label = '高级特权', room = null) {
  if (hasFeatureUnlock(feature, room)) return true;

  const grantOnServer = async () => {
    const res = await apiRequest('/api/entitlements/reward-unlock', 'POST', {
      playerId: authState.playerId,
      feature
    });
    if (res?.entitlements) {
      authState.entitlements = res.entitlements;
    }
    uni.showToast({ title: `已解锁「${label}」6 小时`, icon: 'success' });
    return true;
  };

  // #ifdef MP-WEIXIN
  if (AD_CONFIG.rewardedUnitId && typeof uni.createRewardedVideoAd === 'function') {
    return new Promise((resolve) => {
      try {
        const videoAd = uni.createRewardedVideoAd({ adUnitId: AD_CONFIG.rewardedUnitId });
        const onClose = async (res) => {
          videoAd.offClose(onClose);
          if (res && res.isEnded) {
            try {
              await grantOnServer();
              resolve(true);
            } catch (_) {
              resolve(false);
            }
          } else {
            uni.showToast({ title: '需看完视频才能解锁哦', icon: 'none' });
            resolve(false);
          }
        };
        const onError = () => {
          videoAd.offError(onError);
          uni.showToast({ title: '暂无合适广告，稍后再试', icon: 'none' });
          resolve(false);
        };
        videoAd.onClose(onClose);
        videoAd.onError(onError);
        videoAd.show().catch(() => {
          videoAd.load().then(() => videoAd.show()).catch(() => resolve(false));
        });
      } catch (_) {
        resolve(false);
      }
    });
  }
  // #endif

  // 测试/开发阶段（未填写流量主 adUnitId 时）：提供模拟激励视频体验闭环
  return new Promise((resolve) => {
    uni.showModal({
      title: `解锁「${label}」`,
      content: '观看一段激励视频即可免费解锁本项特权 6 小时（当前为测试环境，点击确认即可模拟看完并体验完整解锁流程）。',
      confirmText: '模拟解锁',
      cancelText: '暂不',
      success: async (res) => {
        if (!res.confirm) return resolve(false);
        try {
          await grantOnServer();
          resolve(true);
        } catch (err) {
          uni.showToast({ title: err.message || '解锁失败', icon: 'none' });
          resolve(false);
        }
      }
    });
  });
}
