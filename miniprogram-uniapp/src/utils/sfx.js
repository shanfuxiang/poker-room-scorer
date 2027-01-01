import { ref } from 'vue';
import { API_BASE } from '../config/env';

const SOUND_KEY = 'poker_mp_sound_v1';
const TTS_KEY = 'poker_mp_tts_v1';
const PACK_KEY = 'poker_mp_voice_pack_v1';

export const VOICE_PACKS = [
  {
    id: 'jianghu',
    emoji: '😎',
    name: '江湖老炮腔',
    badge: '招牌',
    desc: '有梗接地气，老牌友最爱',
    spd: 5,
    sample: '各位牌友准备就位，今天这把谁都别想跑！'
  },
  {
    id: 'roast',
    emoji: '😈',
    name: '毒舌损友腔',
    badge: '爆笑',
    desc: '阴阳怪气专治老友，笑声翻倍',
    spd: 5,
    sample: '就这牌技还敢叫地主？建议先喝口水压压惊！'
  },
  {
    id: 'drama',
    emoji: '🔥',
    name: '显眼包热梗腔',
    badge: '整活',
    desc: '全网热梗拉满，气氛组必备',
    spd: 6,
    sample: '家人们谁懂啊，今天这手气简直遥遥领先！'
  },
  {
    id: 'hype',
    emoji: '🎙️',
    name: '牌王解说腔',
    badge: '解说',
    desc: '电竞级高燃播报，气场全开',
    spd: 6,
    sample: '全场目光聚焦！牌王发力，这一手直接引爆牌桌！'
  },
  {
    id: 'classic',
    emoji: '📢',
    name: '简洁报分腔',
    badge: '简洁',
    desc: '干脆利落只报分，不废话',
    spd: 6,
    sample: '简洁报分模式已开启，清爽播报每一笔得分。'
  }
];

export const soundEnabled = ref(uni.getStorageSync(SOUND_KEY) !== false);
export const ttsEnabled = ref(uni.getStorageSync(TTS_KEY) !== false);
const savedPack = uni.getStorageSync(PACK_KEY);
export const voicePackId = ref(VOICE_PACKS.some((p) => p.id === savedPack) ? savedPack : 'jianghu');

try {
  uni.setInnerAudioOption?.({ obeyMuteSwitch: false, mixWithOther: true });
} catch (_) {}

export function setSoundEnabled(val) {
  soundEnabled.value = Boolean(val);
  uni.setStorageSync(SOUND_KEY, soundEnabled.value);
  if (!soundEnabled.value) stopSpeech();
  else playSfx('tap');
}

export function setTtsEnabled(val) {
  ttsEnabled.value = Boolean(val);
  uni.setStorageSync(TTS_KEY, ttsEnabled.value);
  if (!ttsEnabled.value) stopSpeech();
}

export function setVoicePack(id) {
  const pack = VOICE_PACKS.find((p) => p.id === id);
  if (!pack) return;
  voicePackId.value = pack.id;
  uni.setStorageSync(PACK_KEY, pack.id);
  soundEnabled.value = true;
  ttsEnabled.value = true;
  uni.setStorageSync(SOUND_KEY, true);
  uni.setStorageSync(TTS_KEY, true);
  speakText(pack.sample, pack.spd);
}

const SFX_MAP = {
  tap: '/static/sfx/tap.wav',
  score: '/static/sfx/score.wav',
  dice: '/static/sfx/dice.wav',
  fanfare: '/static/sfx/fanfare.wav',
  undo: '/static/sfx/undo.wav'
};

export function playSfx(name = 'tap') {
  if (!soundEnabled.value) return;
  const src = SFX_MAP[name];
  if (!src) return;
  try {
    const ctx = uni.createInnerAudioContext();
    ctx.src = src;
    ctx.volume = 0.72;
    ctx.onEnded(() => {
      try { ctx.destroy(); } catch (_) {}
    });
    ctx.onError(() => {
      try { ctx.destroy(); } catch (_) {}
    });
    ctx.play();
  } catch (_) {}
}

let activeVoiceCtx = null;

export function stopSpeech() {
  if (activeVoiceCtx) {
    try {
      activeVoiceCtx.stop();
      activeVoiceCtx.destroy();
    } catch (_) {}
    activeVoiceCtx = null;
  }
}

export function speakText(text, spdOverride = null) {
  if (!soundEnabled.value || !ttsEnabled.value) return;
  const clean = String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim()
    .slice(0, 96);
  if (!clean) return;
  const pack = VOICE_PACKS.find((p) => p.id === voicePackId.value) || VOICE_PACKS[0];
  const spd = spdOverride || pack.spd || 5;
  stopSpeech();
  try {
    const ctx = uni.createInnerAudioContext();
    activeVoiceCtx = ctx;
    ctx.src = `${API_BASE}/api/tts?text=${encodeURIComponent(clean)}&spd=${spd}`;
    ctx.volume = 1;
    ctx.onEnded(() => {
      if (activeVoiceCtx === ctx) activeVoiceCtx = null;
      try { ctx.destroy(); } catch (_) {}
    });
    ctx.onError(() => {
      if (activeVoiceCtx === ctx) activeVoiceCtx = null;
      try { ctx.destroy(); } catch (_) {}
    });
    ctx.play();
  } catch (_) {}
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)] || arr[0];
}

export function announceTransfer(fromName, toName, amount, tag = '') {
  playSfx('score');
  if (!soundEnabled.value || !ttsEnabled.value) return;
  const pack = voicePackId.value;
  const tagTxt = tag ? `，${tag}` : '';
  if (pack === 'classic') {
    speakText(`${fromName}给${toName}${amount}分${tagTxt}`);
    return;
  }
  const big = Number(amount) >= 15;
  const map = {
    jianghu: big
      ? [
          `嚯！大出血！${fromName}爽快给${toName}${amount}分${tagTxt}！`,
          `老板大气！${fromName}直接拍给${toName}${amount}分${tagTxt}！`
        ]
      : [
          `${fromName}给${toName}${amount}分${tagTxt}，痛快！`,
          `${toName}稳稳收下${fromName}${amount}分${tagTxt}！`
        ],
    roast: big
      ? [
          `慈善牌王${fromName}再次上线，资助${toName}${amount}分${tagTxt}！`,
          `心疼${fromName}一秒，含泪转给${toName}${amount}分！`
        ]
      : [
          `${fromName}给${toName}送上${amount}分零花分${tagTxt}！`,
          `感谢${fromName}倾情赞助，${toName}笑纳${amount}分！`
        ],
    drama: [
      `家人们快看！${toName}直接拿下${fromName}${amount}分${tagTxt}！`,
      `遥遥领先！${fromName}给${toName}刷出${amount}分${tagTxt}！`
    ],
    hype: [
      `精准得分！${toName}从${fromName}手中斩获${amount}分${tagTxt}！`,
      `精彩一局！${fromName}向${toName}交出${amount}分${tagTxt}！`
    ]
  };
  speakText(pick(map[pack] || map.jianghu));
}

export function announceUndo(actorName) {
  playSfx('undo');
  if (!soundEnabled.value || !ttsEnabled.value) return;
  const map = {
    jianghu: `${actorName}刚才手滑记错了，已撤回上一笔！`,
    roast: `哎哟，${actorName}紧急反悔撤回了一笔，大家盯紧点！`,
    drama: `家人们注意，${actorName}撤回了一笔给分记录！`,
    hype: `裁判回放确认，${actorName}已撤销上一笔分值！`,
    classic: `${actorName}撤回了一笔记录`
  };
  speakText(map[voicePackId.value] || map.jianghu);
}

export function announceTool(tool, msg) {
  if (tool === 'roll_dice') {
    playSfx('dice');
    speakText(`${msg.actorName}掷出${msg.sum}点！`);
  } else if (tool === 'draw_dealer' || tool === 'rotate_dealer') {
    playSfx('fanfare');
    speakText(`本局庄家花落${msg.winnerName}！`);
  } else if (tool === 'roulette') {
    playSfx('fanfare');
    speakText(`命运转盘停在${msg.winnerName}，${msg.prompt}，愿玩服输哦！`);
  } else if (tool === 'shuffle_seats') {
    playSfx('dice');
    speakText(`大风吹换座位啦，大家按新座次就位！`);
  } else if (tool === 'countdown') {
    playSfx('tap');
    speakText(`思考倒计时${msg.seconds || 30}秒开始，请抓紧出牌！`);
  }
}

export function announceTaunt(actorName, text) {
  playSfx('tap');
  speakText(`${actorName}说：${text}`);
}

export function announceTakeover(actorName, title) {
  playSfx('fanfare');
  speakText(`${actorName}发动${title}，全场高能！`);
}
