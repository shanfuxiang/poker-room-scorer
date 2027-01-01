import { API_BASE } from '../config/env';
import { authState, ensureLoggedIn } from './auth';

const PENDING_KEY = 'poker_mp_pending_tx_v1';

export async function apiRequest(path, method = 'GET', data = undefined, timeout = 10000) {
  if (!authState.ready && !path.startsWith('/api/auth/')) {
    await ensureLoggedIn().catch(() => {});
  }
  return new Promise((resolve, reject) => {
    const header = { 'Content-Type': 'application/json' };
    if (authState.token) header.Authorization = `Bearer ${authState.token}`;
    uni.request({
      url: `${API_BASE}${path}`,
      method,
      data,
      header,
      timeout,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data || {});
        } else {
          const err = new Error(res.data?.error || `服务返回错误 (${res.statusCode})`);
          err.statusCode = res.statusCode;
          reject(err);
        }
      },
      fail: (err) => {
        const e = new Error(err?.errMsg || '网络开小差了，请稍后重试');
        e.isNetworkError = true;
        reject(e);
      }
    });
  });
}

export function makeClientTxId() {
  return 'ctx_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

export function loadPendingTransfers(roomCode = '') {
  try {
    const raw = uni.getStorageSync(PENDING_KEY);
    const list = Array.isArray(raw) ? raw : [];
    return roomCode ? list.filter((x) => x.roomCode === roomCode) : list;
  } catch (_) {
    return [];
  }
}

function savePendingTransfers(list) {
  try {
    uni.setStorageSync(PENDING_KEY, (list || []).slice(-30));
  } catch (_) {}
}

export function enqueuePendingTransfer(roomCode, payload) {
  const all = loadPendingTransfers();
  if (!all.some((x) => x.payload?.clientTxId === payload.clientTxId)) {
    all.push({ roomCode, payload, queuedAt: Date.now() });
    savePendingTransfers(all);
  }
  return all.filter((x) => x.roomCode === roomCode);
}

export function removePendingTransfer(clientTxId) {
  const next = loadPendingTransfers().filter((x) => x.payload?.clientTxId !== clientTxId);
  savePendingTransfers(next);
  return next;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function postTransferWithRetry(roomCode, payload, maxAttempts = 3) {
  const body = {
    ...payload,
    clientTxId: payload.clientTxId || makeClientTxId()
  };
  let lastErr = null;
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode)}/transfers`, 'POST', body, 9000);
      removePendingTransfer(body.clientTxId);
      return { ok: true, data: res, queued: false };
    } catch (err) {
      lastErr = err;
      // 4xx business error -> do not retry or queue
      if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
        throw err;
      }
      if (i < maxAttempts - 1) {
        await sleep(600 * (i + 1));
      }
    }
  }
  enqueuePendingTransfer(roomCode, body);
  return { ok: false, queued: true, error: lastErr?.message || '弱网已暂存本地队列' };
}

export async function flushPendingTransfers(roomCode) {
  const pending = loadPendingTransfers(roomCode);
  let sentCount = 0;
  let lastRoom = null;
  for (const item of pending) {
    try {
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode)}/transfers`, 'POST', item.payload, 9000);
      removePendingTransfer(item.payload.clientTxId);
      sentCount++;
      if (res.room) lastRoom = res.room;
    } catch (err) {
      if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
        removePendingTransfer(item.payload.clientTxId);
      } else {
        break;
      }
    }
  }
  return { sentCount, remaining: loadPendingTransfers(roomCode).length, room: lastRoom };
}

export function uploadLocalAvatarFile(tempFilePath) {
  return new Promise((resolve, reject) => {
    try {
      const fs = uni.getFileSystemManager();
      fs.readFile({
        filePath: tempFilePath,
        encoding: 'base64',
        success: async (res) => {
          try {
            const extMatch = String(tempFilePath || '').match(/\.(png|webp|jpeg|jpg)$/i);
            const mime = extMatch && extMatch[1].toLowerCase() === 'png' ? 'png' : 'jpeg';
            const dataUrl = `data:image/${mime};base64,${res.data}`;
            const uploaded = await apiRequest('/api/avatars', 'POST', { dataUrl }, 15000);
            if (!uploaded?.url) return reject(new Error('头像上传失败'));
            resolve(uploaded.url);
          } catch (err) {
            reject(err);
          }
        },
        fail: () => reject(new Error('读取图片失败'))
      });
    } catch (err) {
      reject(new Error('当前环境暂不支持读取本地图片'));
    }
  });
}

export function chooseAndUploadAvatar() {
  return new Promise((resolve, reject) => {
    uni.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: async (res) => {
        const filePath = res.tempFilePaths?.[0];
        if (!filePath) return reject(new Error('未选择图片'));
        try {
          const url = await uploadLocalAvatarFile(filePath);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      },
      fail: (err) => {
        if (err?.errMsg && err.errMsg.includes('cancel')) {
          resolve(null);
        } else {
          reject(new Error('选择图片失败'));
        }
      }
    });
  });
}

