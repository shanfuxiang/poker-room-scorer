<template>
  <view class="page" :class="'theme-' + currentTheme">
    <view class="mode-bar">
      <view class="mode-btn" :class="{ active: mode === 'round' }" @tap="mode = 'round'">
        <text>本轮战报</text>
      </view>
      <view class="mode-btn" :class="{ active: mode === 'total' }" @tap="mode = 'total'">
        <text>全晚总榜</text>
      </view>
    </view>

    <!-- Live Theme-Aware Scorecard Poster -->
    <view class="poster-card" v-if="room">
      <view class="poster-head">
        <text class="poster-badge">♠ {{ mode === 'round' ? `第 ${room.epoch} 轮战报` : '全晚累计总榜' }}</text>
        <text class="poster-room">{{ room.name }}</text>
        <text class="poster-meta">房号 {{ room.roomCode }} · 共 {{ totalHands }} 手记录</text>
      </view>

      <view class="rank-list">
        <view v-for="(row, idx) in standings" :key="row.id" class="rank-row">
          <text class="rank-no">{{ idx === 0 ? '👑' : idx + 1 }}</text>
          <image v-if="row.avatar" class="rank-av" :src="resolveAvatarSrc(row.avatar)" mode="aspectFill" />
          <text class="rank-name">{{ row.name }}</text>
          <text class="rank-score" :class="scoreClass(row.score)">
            {{ row.score > 0 ? '+' + row.score : row.score }}
          </text>
        </view>
      </view>

      <view class="poster-foot">
        <text v-if="hdUnlocked" class="foot-vip">✨ VIP 高清无水印纪念版</text>
        <text v-else class="foot-mark">由「多人打牌记分」小程序生成 · 纯净记分工具</text>
      </view>
    </view>

    <canvas canvas-id="scorePosterCanvas" class="hidden-canvas" />

    <view class="actions">
      <button class="btn-brand" :loading="saving" @tap="savePosterToAlbum">
        {{ hdUnlocked ? '📥 保存高清无水印海报' : '📥 保存战报海报到相册' }}
      </button>
      <button v-if="!hdUnlocked" class="btn-gold" @tap="unlockHdPoster">
        🎬 看激励视频去水印（6小时有效）
      </button>
      <button class="btn-soft" @tap="copyTextReport">
        📋 复制微信群文字战报
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { POT_ID, resolveAvatarSrc } from '../../utils/constants';
import { currentTheme, applyNavTheme } from '../../utils/theme';
import { apiRequest } from '../../utils/api';
import { hasFeatureUnlock } from '../../utils/auth';
import { requestFeatureUnlock } from '../../utils/ads';

const roomCode = ref('');
const room = ref(null);
const mode = ref('round');
const saving = ref(false);

const hdUnlocked = computed(() => hasFeatureUnlock('hd_poster', room.value));

onLoad(async (query) => {
  applyNavTheme();
  roomCode.value = String(query?.code || '').trim();
  if (query?.mode === 'total') mode.value = 'total';
  if (!roomCode.value) return;
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}`, 'GET');
    room.value = res?.room || null;
  } catch (err) {
    uni.showToast({ title: err.message || '加载战报失败', icon: 'none' });
  }
});

const standings = computed(() => {
  if (!room.value) return [];
  const map = {};
  for (const s of room.value.seats || []) {
    map[s.id] = { id: s.id, name: s.name, avatar: s.avatar, score: 0 };
  }
  for (const tx of room.value.transfers || []) {
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (it.fromId !== POT_ID && map[it.fromId]) map[it.fromId].score = Math.round((map[it.fromId].score - amt) * 100) / 100;
      if (it.toId !== POT_ID && map[it.toId]) map[it.toId].score = Math.round((map[it.toId].score + amt) * 100) / 100;
    }
  }
  if (mode.value === 'total') {
    for (const ep of room.value.epochHistory || []) {
      for (const st of ep.standings || []) {
        if (!map[st.id]) map[st.id] = { id: st.id, name: st.name, avatar: st.avatar || '', score: 0 };
        map[st.id].score = Math.round((map[st.id].score + (Number(st.score) || 0)) * 100) / 100;
      }
    }
  }
  return Object.values(map).sort((a, b) => b.score - a.score);
});

const totalHands = computed(() => {
  if (!room.value) return 0;
  const cur = (room.value.transfers || []).length;
  if (mode.value === 'round') return cur;
  const prev = (room.value.epochHistory || []).reduce((s, e) => s + (e.txCount || 0), 0);
  return cur + prev;
});

function scoreClass(sc) {
  if (sc === 0) return '';
  const redPos = room.value?.redPositive !== false;
  if (sc > 0) return redPos ? 'pos' : 'neg';
  return redPos ? 'neg' : 'pos';
}

async function unlockHdPoster() {
  await requestFeatureUnlock('hd_poster', '高清无水印战报', room.value);
}

function copyTextReport() {
  if (!room.value) return;
  const title = mode.value === 'round' ? `♠ ${room.value.name} · 第${room.value.epoch}轮战报` : `♠ ${room.value.name} · 全晚总榜`;
  const lines = standings.value.map((r, i) => `${i === 0 ? '👑' : `${i + 1}.`} ${r.name}：${r.score > 0 ? '+' + r.score : r.score} 分`);
  const text = `${title}\n房号：${room.value.roomCode}（共 ${totalHands.value} 手）\n${lines.join('\n')}`;
  uni.setClipboardData({
    data: text,
    success: () => uni.showToast({ title: '战报文字已复制', icon: 'success' })
  });
}

function savePosterToAlbum() {
  if (!room.value || saving.value) return;
  saving.value = true;
  const ctx = uni.createCanvasContext('scorePosterCanvas');
  const w = 320;
  const h = 440;

  ctx.setFillStyle('#1f2278');
  ctx.fillRect(0, 0, w, h);

  ctx.setFillStyle('#ffffff');
  ctx.fillRect(16, 16, w - 32, h - 32);

  ctx.setFillStyle('#3235b8');
  ctx.setFontSize(14);
  ctx.fillText(mode.value === 'round' ? `♠ 第 ${room.value.epoch} 轮牌局战报` : '♠ 全晚累计总榜', 32, 52);

  ctx.setFillStyle('#121826');
  ctx.setFontSize(20);
  ctx.fillText(room.value.name || '牌桌战报', 32, 82);

  ctx.setFillStyle('#647087');
  ctx.setFontSize(12);
  ctx.fillText(`房号 ${room.value.roomCode} · 共 ${totalHands.value} 手记录`, 32, 104);

  let y = 142;
  standings.value.slice(0, 8).forEach((row, idx) => {
    ctx.setFillStyle('#f4f6fc');
    ctx.fillRect(28, y - 22, w - 56, 30);
    ctx.setFillStyle(idx === 0 ? '#c97308' : '#121826');
    ctx.setFontSize(14);
    ctx.fillText(`${idx === 0 ? 'No.1' : '#' + (idx + 1)}  ${row.name}`, 40, y - 2);
    const scText = row.score > 0 ? `+${row.score}` : String(row.score);
    ctx.setFillStyle(row.score > 0 ? '#e03b35' : row.score < 0 ? '#0e9c7f' : '#647087');
    ctx.setTextAlign('right');
    ctx.fillText(scText, w - 40, y - 2);
    ctx.setTextAlign('left');
    y += 36;
  });

  if (!hdUnlocked.value) {
    ctx.setFillStyle('#94a3b8');
    ctx.setFontSize(11);
    ctx.fillText('由「多人打牌记分」小程序生成', 32, h - 28);
  }

  ctx.draw(false, () => {
    setTimeout(() => {
      uni.canvasToTempFilePath({
        canvasId: 'scorePosterCanvas',
        success: (res) => {
          uni.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => uni.showToast({ title: '已保存到手机相册', icon: 'success' }),
            fail: () => uni.showToast({ title: '请允许相册权限后重试', icon: 'none' })
          });
        },
        fail: () => uni.showToast({ title: '导出图片失败', icon: 'none' }),
        complete: () => {
          saving.value = false;
        }
      });
    }, 120);
  });
}
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  padding: 28rpx;
  background: var(--bg);
  color: var(--ink);
}

.mode-bar {
  display: flex;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  border-radius: 24rpx;
  padding: 8rpx;
  margin-bottom: 24rpx;
}

.mode-btn {
  flex: 1;
  height: 68rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;
  font-size: 27rpx;
  color: var(--ink-muted);
  font-weight: 800;
}

.mode-btn.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 4rpx 12rpx -4rpx rgba(15, 23, 42, 0.14);
}

.poster-card {
  background: linear-gradient(155deg, var(--brand) 0%, var(--brand-2) 100%);
  border-radius: 34rpx;
  padding: 32rpx;
  margin-bottom: 28rpx;
  color: #ffffff;
  box-shadow: 0 18rpx 38rpx -14rpx rgba(31, 34, 120, 0.45);
}

.poster-head {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  margin-bottom: 26rpx;
}

.poster-badge {
  font-size: 23rpx;
  color: #fde68a;
  font-weight: 800;
}

.poster-room {
  font-size: 38rpx;
  font-weight: 900;
}

.poster-meta {
  font-size: 23rpx;
  opacity: 0.85;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.rank-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 16rpx 20rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.94);
  color: #121826;
}

.rank-no {
  width: 48rpx;
  font-size: 28rpx;
  font-weight: 900;
  color: #647087;
  text-align: center;
}

.rank-av {
  width: 56rpx;
  height: 56rpx;
  border-radius: 16rpx;
}

.rank-name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 800;
}

.rank-score {
  font-size: 34rpx;
  font-weight: 900;
}

.rank-score.pos {
  color: #e03b35;
}

.rank-score.neg {
  color: #0e9c7f;
}

.poster-foot {
  margin-top: 24rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.22);
  text-align: center;
}

.foot-vip {
  font-size: 24rpx;
  color: #fde68a;
  font-weight: 800;
}

.foot-mark {
  font-size: 22rpx;
  opacity: 0.78;
}

.hidden-canvas {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 320px;
  height: 440px;
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.btn-brand {
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 22rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 29rpx;
  font-weight: 800;
}

.btn-gold {
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #ffffff;
  font-size: 28rpx;
  font-weight: 800;
}

.btn-soft {
  height: 84rpx;
  line-height: 84rpx;
  border-radius: 22rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 28rpx;
  font-weight: 800;
}
</style>
