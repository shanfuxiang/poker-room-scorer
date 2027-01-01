import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const PAY_SKUS = {
  room_ad_free: {
    sku: 'room_ad_free',
    amountFen: 190,
    priceText: '¥1.9',
    subject: '熊猫牌桌记分-单晚全桌免广告',
    desc: '单晚全桌免广告（12小时全员免打扰 + 全桌金色霸屏荣誉）'
  },
  vip_month: {
    sku: 'vip_month',
    amountFen: 990,
    priceText: '¥9.9',
    subject: '熊猫牌桌记分-月卡VIP',
    desc: '月卡 VIP（30天全站免广告 + 全特效语音 + 无水印战报 + 无限赞助房间）'
  },
  vip_lifetime: {
    sku: 'vip_lifetime',
    amountFen: 2990,
    priceText: '¥29.9',
    subject: '熊猫牌桌记分-永久VIP',
    desc: '永久 VIP（终身畅享全站免广告与全部特权）'
  }
};

function todayYmd() {
  const d = new Date(Date.now() + 8 * 3600 * 1000); // Asia/Shanghai
  return d.toISOString().slice(0, 10);
}

function md5Hex(str) {
  return crypto.createHash('md5').update(String(str), 'utf8').digest('hex');
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

function writeJsonAtomic(filePath, obj) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), { mode: 0o600 });
    fs.renameSync(tmp, filePath);
  } catch (err) {
    console.error('[payments] writeJsonAtomic failed:', filePath, err.message);
  }
}

function normalizePayParams(wapReq) {
  if (!wapReq) return null;
  let obj = wapReq;
  if (typeof wapReq === 'string') {
    try {
      obj = JSON.parse(wapReq);
    } catch (_) {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const timeStamp = String(obj.timeStamp || obj.timestamp || '');
  const nonceStr = String(obj.nonceStr || obj.noncestr || '');
  const pkg = String(obj.package || obj.package_str || '');
  const signType = String(obj.signType || obj.sign_type || 'MD5');
  const paySign = String(obj.paySign || obj.pay_sign || '');
  if (!timeStamp || !nonceStr || !pkg || !paySign) return null;
  return { timeStamp, nonceStr, package: pkg, signType, paySign };
}

export function createPaymentEngine({ dataDir, wechatAppId, publicBaseUrl }) {
  const openidFile = path.join(dataDir, 'wx_openids.json');
  const sqbTerminalFile = path.join(dataDir, 'sqb_terminal.json');
  const sqbPublicKeyFile = path.join(dataDir, 'sqb_public.pem');
  const ordersFile = path.join(dataDir, 'orders.json');

  // Environment-driven hot configuration (A + B dual engine)
  const SQB_API_BASE = String(process.env.SQB_API_BASE || 'https://vsi-api.shouqianba.com').replace(/\/+$/, '');
  const SQB_VENDOR_SN = String(process.env.SQB_VENDOR_SN || '').trim();
  const SQB_VENDOR_KEY = String(process.env.SQB_VENDOR_KEY || '').trim();
  const SQB_APP_ID = String(process.env.SQB_APP_ID || '').trim();
  const SQB_ACTIVATE_CODE = String(process.env.SQB_ACTIVATE_CODE || '').trim();
  const SQB_DEVICE_ID = String(process.env.SQB_DEVICE_ID || 'PandaPoker_MiniApp_2026092901').trim();
  const SQB_OPERATOR = String(process.env.SQB_OPERATOR || 'MINIAPP').trim();
  let SQB_PUBLIC_KEY = String(process.env.SQB_PUBLIC_KEY || '').replace(/\\n/g, '\n').trim();
  if (!SQB_PUBLIC_KEY) {
    try {
      if (fs.existsSync(sqbPublicKeyFile)) {
        SQB_PUBLIC_KEY = fs.readFileSync(sqbPublicKeyFile, 'utf8').trim();
      }
    } catch (_) {}
  }

  const WX_AD_BANNER_UNIT_ID = String(process.env.WX_AD_BANNER_UNIT_ID || '').trim();
  const WX_AD_REWARDED_UNIT_ID = String(process.env.WX_AD_REWARDED_UNIT_ID || '').trim();
  const WX_VIRTUAL_OFFER_ID = String(process.env.WX_VIRTUAL_OFFER_ID || '').trim();
  const PAY_REVIEW_MODE = process.env.PAY_REVIEW_MODE === 'true';
  const PAY_IOS_ENABLED = process.env.PAY_IOS_ENABLED === 'true';
  const PAY_ALLOW_PREVIEW = process.env.PAY_ALLOW_PREVIEW !== 'false';

  const openids = new Map(Object.entries(readJsonSafe(openidFile, {})));
  const orders = new Map(Object.entries(readJsonSafe(ordersFile, {})));
  let sqbTerminal = readJsonSafe(sqbTerminalFile, null);

  // Seed from explicit env terminal credentials if present
  const envTermSn = String(process.env.SQB_TERMINAL_SN || '').trim();
  const envTermKey = String(process.env.SQB_TERMINAL_KEY || '').trim();
  if (envTermSn && envTermKey && (!sqbTerminal || sqbTerminal.terminal_sn !== envTermSn)) {
    sqbTerminal = {
      terminal_sn: envTermSn,
      terminal_key: envTermKey,
      device_id: SQB_DEVICE_ID,
      activatedAt: Date.now(),
      lastCheckinDate: sqbTerminal?.lastCheckinDate || ''
    };
    writeJsonAtomic(sqbTerminalFile, sqbTerminal);
  }

  let ordersSaveTimer = null;
  function scheduleSaveOrders() {
    if (ordersSaveTimer) return;
    ordersSaveTimer = setTimeout(() => {
      ordersSaveTimer = null;
      // Keep most recent 2000 orders
      const entries = [...orders.entries()].sort((a, b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0)).slice(0, 2000);
      writeJsonAtomic(ordersFile, Object.fromEntries(entries));
    }, 300);
  }

  function saveOpenid(playerId, openid) {
    if (!playerId || !openid) return;
    if (openids.get(playerId) === openid) return;
    openids.set(playerId, openid);
    writeJsonAtomic(openidFile, Object.fromEntries(openids.entries()));
  }

  function getOpenid(playerId) {
    return openids.get(playerId) || '';
  }

  function isSqbConfigured() {
    if (sqbTerminal?.terminal_sn && sqbTerminal?.terminal_key) return true;
    return Boolean(SQB_VENDOR_SN && SQB_VENDOR_KEY && SQB_APP_ID && SQB_ACTIVATE_CODE);
  }

  function getPublicMonetizationConfig() {
    const sqbEnabled = isSqbConfigured();
    const wxVirtualPayEnabled = Boolean(WX_VIRTUAL_OFFER_ID);
    return {
      reviewMode: PAY_REVIEW_MODE,
      iosPayAllowed: PAY_IOS_ENABLED,
      allowPreviewFallback: PAY_ALLOW_PREVIEW && !sqbEnabled && !PAY_REVIEW_MODE,
      sqbEnabled,
      sqbTerminalReady: Boolean(sqbTerminal?.terminal_sn && sqbTerminal?.terminal_key),
      wxVirtualPayEnabled,
      wxVirtualOfferId: WX_VIRTUAL_OFFER_ID,
      bannerUnitId: WX_AD_BANNER_UNIT_ID,
      rewardedUnitId: WX_AD_REWARDED_UNIT_ID,
      adRewardRoomHours: 3,
      paidRoomHours: 12,
      skus: PAY_SKUS
    };
  }

  async function callSqbApi(endpoint, payload, sn, key) {
    const rawBody = JSON.stringify(payload);
    const sign = md5Hex(rawBody + key);
    const url = `${SQB_API_BASE}${endpoint}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Authorization: `${sn} ${sign}`
      },
      body: rawBody,
      signal: AbortSignal.timeout(12000)
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch (_) {
      throw new Error(`收钱吧响应格式异常 (HTTP ${res.status})`);
    }
    if (!res.ok) {
      throw new Error(json?.error_message || `收钱吧接口请求失败 (HTTP ${res.status})`);
    }
    return json;
  }

  async function activateSqbTerminal({ appId, code, deviceId, vendorSn, vendorKey } = {}) {
    const vSn = vendorSn || SQB_VENDOR_SN;
    const vKey = vendorKey || SQB_VENDOR_KEY;
    const aId = appId || SQB_APP_ID;
    const aCode = code || SQB_ACTIVATE_CODE;
    const devId = deviceId || SQB_DEVICE_ID;
    if (!vSn || !vKey || !aId || !aCode) {
      throw new Error('缺少收钱吧激活参数（SQB_VENDOR_SN / SQB_VENDOR_KEY / SQB_APP_ID / SQB_ACTIVATE_CODE）');
    }
    const resp = await callSqbApi('/terminal/activate', { app_id: aId, code: aCode, device_id: devId }, vSn, vKey);
    const biz = resp?.biz_response;
    if (String(resp?.result_code) !== '200' || !biz?.terminal_sn || !biz?.terminal_key) {
      throw new Error(resp?.error_message || biz?.error_message || '收钱吧终端激活失败');
    }
    sqbTerminal = {
      terminal_sn: String(biz.terminal_sn),
      terminal_key: String(biz.terminal_key),
      device_id: devId,
      activatedAt: Date.now(),
      lastCheckinAt: Date.now(),
      lastCheckinDate: todayYmd()
    };
    writeJsonAtomic(sqbTerminalFile, sqbTerminal);
    console.log('[SQB] terminal activated:', sqbTerminal.terminal_sn);
    return sqbTerminal;
  }

  let checkinPromise = null;
  async function checkinSqbTerminal(force = false) {
    if (!sqbTerminal?.terminal_sn || !sqbTerminal?.terminal_key) {
      throw new Error('收钱吧终端尚未激活');
    }
    const today = todayYmd();
    if (!force && sqbTerminal.lastCheckinDate === today) {
      return sqbTerminal;
    }
    if (checkinPromise) return checkinPromise;
    checkinPromise = (async () => {
      try {
        const resp = await callSqbApi(
          '/terminal/checkin',
          {
            terminal_sn: sqbTerminal.terminal_sn,
            device_id: sqbTerminal.device_id || SQB_DEVICE_ID
          },
          sqbTerminal.terminal_sn,
          sqbTerminal.terminal_key
        );
        const biz = resp?.biz_response;
        if (String(resp?.result_code) === '200' && biz?.terminal_sn && biz?.terminal_key) {
          sqbTerminal = {
            ...sqbTerminal,
            terminal_sn: String(biz.terminal_sn),
            terminal_key: String(biz.terminal_key),
            lastCheckinAt: Date.now(),
            lastCheckinDate: today
          };
          writeJsonAtomic(sqbTerminalFile, sqbTerminal);
          console.log('[SQB] daily checkin ok:', sqbTerminal.terminal_sn, today);
        } else {
          console.warn('[SQB] checkin non-200:', resp?.result_code, resp?.error_message || biz?.error_message);
        }
      } catch (err) {
        console.warn('[SQB] checkin failed (will keep existing key):', err.message);
      } finally {
        checkinPromise = null;
      }
      return sqbTerminal;
    })();
    return checkinPromise;
  }

  async function ensureSqbReady() {
    if (!sqbTerminal?.terminal_sn || !sqbTerminal?.terminal_key) {
      if (SQB_VENDOR_SN && SQB_VENDOR_KEY && SQB_APP_ID && SQB_ACTIVATE_CODE) {
        await activateSqbTerminal();
      } else {
        throw new Error('收钱吧通道尚未配置终端参数，请联系管理员完成配置');
      }
    } else if (sqbTerminal.lastCheckinDate !== todayYmd()) {
      await checkinSqbTerminal(false);
    }
    return sqbTerminal;
  }

  function makeClientSn(sku) {
    const prefix = sku === 'room_ad_free' ? 'PKAF' : sku === 'vip_lifetime' ? 'PKVL' : 'PKVM';
    const ts = Date.now().toString().slice(-10);
    const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `${prefix}${ts}${rnd}`; // <= 20 chars (SQB limit: 32)
  }

  async function createOrder({ playerId, sku, roomCode = '', platform = 'android' }) {
    const item = PAY_SKUS[sku];
    if (!item) throw new Error('无效的商品规格');
    if (PAY_REVIEW_MODE) {
      throw new Error('当前版本暂未开放现金支付，可通过激励视频免费解锁');
    }
    if (platform === 'ios' && !PAY_IOS_ENABLED) {
      throw new Error('iOS 端请使用「看激励视频免费解锁」体验全部特权');
    }
    const openid = getOpenid(playerId);
    if (!openid) {
      throw new Error('未获取到微信 OpenID，请退出重进小程序后再试');
    }
    if (!wechatAppId) {
      throw new Error('服务端未配置 WECHAT_APPID');
    }

    const term = await ensureSqbReady();
    const clientSn = makeClientSn(sku);
    const notifyUrl = `${publicBaseUrl}/api/pay/sqb-notify`;

    const precreateBody = {
      terminal_sn: term.terminal_sn,
      client_sn: clientSn,
      total_amount: String(item.amountFen),
      payway: '3',
      sub_payway: '4',
      payer_uid: openid,
      subject: item.subject,
      operator: SQB_OPERATOR,
      extended: {
        sub_appid: wechatAppId
      },
      notify_url: notifyUrl
    };

    const resp = await callSqbApi('/upay/v2/precreate', precreateBody, term.terminal_sn, term.terminal_key);
    const biz = resp?.biz_response;
    const data = biz?.data;

    if (String(resp?.result_code) !== '200' || !data) {
      throw new Error(resp?.error_message || biz?.error_message || '收钱吧预下单失败');
    }
    const resCode = String(biz?.result_code || '');
    if (resCode !== 'PRECREATE_SUCCESS' && data.order_status !== 'CREATED') {
      throw new Error(biz?.error_message || `收钱吧下单异常 (${resCode || data.order_status || 'unknown'})`);
    }

    const payParams = normalizePayParams(data.wap_pay_request || data.pay_params);
    if (!payParams) {
      throw new Error('收钱吧未返回小程序微信支付调起参数，请确认收钱吧商户已绑定本小程序 AppID');
    }

    const order = {
      clientSn,
      sqbSn: String(data.sn || ''),
      channel: 'sqb',
      playerId,
      sku,
      roomCode: String(roomCode || '').trim(),
      amountFen: item.amountFen,
      subject: item.subject,
      status: 'CREATED',
      fulfilled: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      paidAt: 0,
      tradeNo: ''
    };
    orders.set(clientSn, order);
    scheduleSaveOrders();
    console.log(`[SQB] order created clientSn=${clientSn} sqbSn=${order.sqbSn} sku=${sku} fen=${item.amountFen} player=${playerId}`);
    return { order, payParams };
  }

  async function querySqbOrderStatus(clientSn) {
    const term = await ensureSqbReady();
    const resp = await callSqbApi(
      '/upay/v2/query',
      {
        terminal_sn: term.terminal_sn,
        client_sn: clientSn
      },
      term.terminal_sn,
      term.terminal_key
    );
    const biz = resp?.biz_response;
    const data = biz?.data;
    if (String(resp?.result_code) !== '200' || !data) {
      return { ok: false, paid: false, orderStatus: 'UNKNOWN', error: resp?.error_message || biz?.error_message || '查单失败' };
    }
    const orderStatus = String(data.order_status || '');
    return {
      ok: true,
      paid: orderStatus === 'PAID',
      orderStatus,
      sqbSn: String(data.sn || ''),
      tradeNo: String(data.trade_no || ''),
      totalAmount: Number(data.total_amount || 0)
    };
  }

  function verifyNotifySignature(rawBody, authHeader) {
    if (!SQB_PUBLIC_KEY) return { verified: false, skipped: true };
    const sig = String(authHeader || '').trim();
    if (!sig) return { verified: false, skipped: false };
    try {
      const verifier = crypto.createVerify('RSA-SHA256');
      verifier.update(rawBody, 'utf8');
      verifier.end();
      const pem = SQB_PUBLIC_KEY.includes('BEGIN PUBLIC KEY')
        ? SQB_PUBLIC_KEY
        : `-----BEGIN PUBLIC KEY-----\n${SQB_PUBLIC_KEY}\n-----END PUBLIC KEY-----`;
      const ok = verifier.verify(pem, sig, 'base64');
      return { verified: ok, skipped: false };
    } catch (err) {
      console.warn('[SQB] RSA verify error:', err.message);
      return { verified: false, skipped: false };
    }
  }

  function getOrder(clientSn) {
    return orders.get(String(clientSn || '').trim()) || null;
  }

  function markOrderFulfilled(clientSn, meta = {}) {
    const order = orders.get(clientSn);
    if (!order) return null;
    order.status = 'PAID';
    order.fulfilled = true;
    order.paidAt = order.paidAt || Date.now();
    order.updatedAt = Date.now();
    if (meta.sqbSn) order.sqbSn = String(meta.sqbSn);
    if (meta.tradeNo) order.tradeNo = String(meta.tradeNo);
    scheduleSaveOrders();
    return order;
  }

  function updateOrderStatus(clientSn, status) {
    const order = orders.get(clientSn);
    if (!order || order.fulfilled) return order;
    order.status = status;
    order.updatedAt = Date.now();
    scheduleSaveOrders();
    return order;
  }

  return {
    saveOpenid,
    getOpenid,
    isSqbConfigured,
    getPublicMonetizationConfig,
    activateSqbTerminal,
    checkinSqbTerminal,
    createOrder,
    querySqbOrderStatus,
    verifyNotifySignature,
    getOrder,
    markOrderFulfilled,
    updateOrderStatus
  };
}
