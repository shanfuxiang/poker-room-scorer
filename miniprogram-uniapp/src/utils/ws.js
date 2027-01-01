import { WS_BASE } from '../config/env';
import { apiRequest } from './api';

export class RoomSocket {
  constructor(roomCode, playerId, callbacks = {}) {
    this.roomCode = roomCode;
    this.playerId = playerId;
    this.callbacks = callbacks;
    this.task = null;
    this.connected = false;
    this.closedManually = false;
    this.reconnectAttempts = 0;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.pollTimer = null;
  }

  start() {
    this.closedManually = false;
    this.connect();
    this.startFallbackPoll();
  }

  connect() {
    if (this.closedManually) return;
    this.cleanupTask();

    const url = `${WS_BASE}/ws?room=${encodeURIComponent(this.roomCode)}&playerId=${encodeURIComponent(this.playerId)}`;
    const task = uni.connectSocket({
      url,
      complete: () => {}
    });
    this.task = task;

    task.onOpen(() => {
      this.connected = true;
      this.reconnectAttempts = 0;
      this.callbacks.onStatus?.(true);
      this.startPing();
    });

    task.onMessage((res) => {
      try {
        const msg = JSON.parse(String(res.data || '{}'));
        if (msg.type === 'pong') return;
        this.callbacks.onMessage?.(msg);
      } catch (_) {}
    });

    task.onClose(() => {
      this.connected = false;
      this.stopPing();
      this.callbacks.onStatus?.(false);
      if (!this.closedManually) this.scheduleReconnect();
    });

    task.onError(() => {
      this.connected = false;
      this.stopPing();
      this.callbacks.onStatus?.(false);
      if (!this.closedManually) this.scheduleReconnect();
    });
  }

  startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.task && this.connected) {
        try {
          this.task.send({ data: JSON.stringify({ type: 'ping' }) });
        } catch (_) {}
      }
    }, 20000);
  }

  stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer || this.closedManually) return;
    const delay = Math.min(10000, 1200 * Math.pow(1.6, Math.min(this.reconnectAttempts, 5)));
    this.reconnectAttempts++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  startFallbackPoll() {
    if (this.pollTimer) return;
    this.pollTimer = setInterval(async () => {
      if (this.closedManually || this.connected) return;
      try {
        const res = await apiRequest(`/api/rooms/${encodeURIComponent(this.roomCode)}`, 'GET', undefined, 7000);
        if (res?.room) {
          this.callbacks.onMessage?.({ type: 'room_state', room: res.room });
        }
      } catch (_) {}
    }, 2500);
  }

  cleanupTask() {
    this.stopPing();
    if (this.task) {
      try {
        this.task.close({});
      } catch (_) {}
      this.task = null;
    }
  }

  close() {
    this.closedManually = true;
    this.connected = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.cleanupTask();
  }
}
