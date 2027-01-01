import { authState } from './auth';
import { apiRequest } from './api';

let cachedPlatform = '';

export function getClientPlatform() {
  if (cachedPlatform) return cachedPlatform;
  try {
    const info = typeof uni.getDeviceInfo === 'function' ? uni.getDeviceInfo() : uni.getSystemInfoSync();
    cachedPlatform = String(info?.platform || 'android').toLowerCase();
  } catch (_) {
    cachedPlatform = 'android';
  }
  return cachedPlatform;
}

export function isIosDevice() {
  return getClientPlatform() === 'ios';
}

/**
 * 双通道合规分流：
 * - 提审期（reviewMode=true）或 iOS 未开虚拟支付（iosPayAllowed=false）：自动隐藏现金支付，只走方案 A（激励视频免费解锁）
 * - 安卓/鸿蒙且已配置收钱吧（sqbEnabled）或测试模拟（allowPreviewFallback）：展示方案 B（现金支付）+ 方案 A（看广告）双选项
 */
export function canShowCashPay() {
  const mon = authState.monetization || {};
  if (mon.reviewMode) return false;
  if (isIosDevice() && !mon.iosPayAllowed) return false;
  return Boolean(mon.sqbEnabled || mon.allowPreviewFallback);
}

export function isShouqianbaLive() {
  return Boolean(authState.monetization?.sqbEnabled);
}

function invokeWxPayment(payParams) {
  return new Promise((resolve, reject) => {
    uni.requestPayment({
      provider: 'wxpay',
      timeStamp: String(payParams.timeStamp),
      nonceStr: String(payParams.nonceStr),
      package: String(payParams.package),
      signType: String(payParams.signType || 'MD5'),
      paySign: String(payParams.paySign),
      success: () => resolve({ ok: true }),
      fail: (err) => {
        const msg = String(err?.errMsg || '');
        if (msg.includes('cancel')) {
          resolve({ ok: false, cancelled: true });
        } else {
          reject(new Error(msg || '拉起微信支付失败'));
        }
      }
    });
  });
}

async function pollOrderUntilPaid(clientSn, maxAttempts = 5) {
  for (let i = 0; i < maxAttempts; i++) {
    const q = await apiRequest('/api/pay/query-order', 'POST', {
      playerId: authState.playerId,
      clientSn
    });
    if (q?.paid) {
      if (q.entitlements) authState.entitlements = q.entitlements;
      return q;
    }
    if (i < maxAttempts - 1) {
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
  return { ok: true, paid: false };
}

/**
 * 方案 B 统一现金支付入口（收钱吧 v2 小程序预下单 -> wx.requestPayment -> 主动查单履约）
 * 若收钱吧参数尚未配置且开启 allowPreviewFallback，则走清晰的体验模拟模式。
 */
export async function startUnifiedPay({ sku, roomCode = '' }) {
  const mon = authState.monetization || {};
  const platform = getClientPlatform();

  if (mon.reviewMode) {
    throw new Error('当前版本请通过观看激励视频免费解锁');
  }
  if (platform === 'ios' && !mon.iosPayAllowed) {
    throw new Error('iOS 端请点击「看激励视频免费解锁」哦');
  }

  // 真实收钱吧支付通道
  if (mon.sqbEnabled) {
    uni.showLoading({ title: '创建支付订单...', mask: true });
    let created = null;
    try {
      created = await apiRequest('/api/pay/create-order', 'POST', {
        playerId: authState.playerId,
        sku,
        roomCode,
        platform
      });
    } finally {
      uni.hideLoading();
    }

    if (!created?.payParams || !created?.clientSn) {
      throw new Error('支付参数获取失败，请稍后重试');
    }

    const payRes = await invokeWxPayment(created.payParams);
    if (payRes.cancelled) {
      uni.showToast({ title: '已取消支付', icon: 'none' });
      return { ok: false, cancelled: true };
    }

    uni.showLoading({ title: '确认支付结果...', mask: true });
    try {
      const confirmed = await pollOrderUntilPaid(created.clientSn, 5);
      if (confirmed?.paid) {
        return {
          ok: true,
          mode: 'sqb',
          paid: true,
          entitlements: confirmed.entitlements || authState.entitlements,
          room: confirmed.room || null
        };
      }
      uni.showToast({ title: '支付已提交，稍后自动到账', icon: 'none' });
      return { ok: true, mode: 'sqb', paid: false, pending: true };
    } finally {
      uni.hideLoading();
    }
  }

  // 尚未绑定收钱吧终端凭证时的体验模拟模式
  if (mon.allowPreviewFallback) {
    if (sku === 'room_ad_free') {
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode)}/ad-free`, 'POST', {
        actorId: authState.playerId,
        mode: 'preview'
      });
      return { ok: true, mode: 'preview', paid: true, room: res?.room || null };
    }
    const plan = sku === 'vip_lifetime' ? 'lifetime' : 'month';
    const res = await apiRequest('/api/entitlements/vip-activate', 'POST', {
      playerId: authState.playerId,
      plan,
      mode: 'preview'
    });
    if (res?.entitlements) authState.entitlements = res.entitlements;
    return { ok: true, mode: 'preview', paid: true, entitlements: res?.entitlements || authState.entitlements };
  }

  throw new Error('支付通道正在配置中，请先使用激励视频免费解锁');
}
