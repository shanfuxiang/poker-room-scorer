// ============================================================
// CHARACTERFUL VOICE PACKS + WEB AUDIO FOLEY ENGINE
// Zero external MP3s, ultra-fast in China, works in mobile browsers
// ============================================================

const VOICE_PACK_KEY = 'poker_cn_voice_pack_v2';
const VOICE_ENABLED_KEY = 'poker_cn_voice_on_v2';

export const VOICE_PACKS = [
  {
    id: 'jianghu',
    emoji: '🀄',
    name: '牌室江湖腔',
    badge: '江湖',
    desc: '幽默接地气，金句随机换着说',
    rate: 1.08,
    pitch: 1.05,
    sample: '哟呵！牌局开始，各位大佬手下留情，可别藏炸弹啊！'
  },
  {
    id: 'roast',
    emoji: '😏',
    name: '损友互怼腔',
    badge: '互怼',
    desc: '朋友局专用，阴阳怪气爆笑吐槽',
    rate: 1.13,
    pitch: 1.14,
    sample: '哎哟喂，就这水平还敢上桌？今天稳稳当慈善大使了！'
  },
  {
    id: 'hype',
    emoji: '🎙️',
    name: '赌神解说腔',
    badge: '解说',
    desc: '气场全开，电竞级高燃播报',
    rate: 1.04,
    pitch: 0.88,
    sample: '全场目光聚焦！赌神发力，这一手直接引爆牌桌！'
  },
  {
    id: 'classic',
    emoji: '📢',
    name: '简洁报分腔',
    badge: '简洁',
    desc: '干脆利落只报分，不废话',
    rate: 1.08,
    pitch: 1.0,
    sample: '简洁报分模式已开启，清爽播报每一笔得分。'
  }
];

export const POKE_PROPS = [
  { id: 'hurry', emoji: '⏰', label: '催出牌', sfx: 'bell', hitFx: 'wobble', isHostile: true, splat: '⏰' },
  { id: 'tomato', emoji: '🍅', label: '砸番茄', sfx: 'splat', hitFx: 'shake', isHostile: true, splat: '🍅' },
  { id: 'egg', emoji: '🥚', label: '扔鸡蛋', sfx: 'splat', hitFx: 'shake', isHostile: true, splat: '🍳' },
  { id: 'bomb', emoji: '💣', label: '丢炸弹', sfx: 'bomb', hitFx: 'boom', isHostile: true, splat: '💥' },
  { id: 'flower', emoji: '🌹', label: '送鲜花', sfx: 'flower', hitFx: 'glow', isHostile: false, splat: '💐' },
  { id: 'cheers', emoji: '🍻', label: '碰一杯', sfx: 'cheers', hitFx: 'glow', isHostile: false, splat: '✨' }
];

export const TAKEOVER_EFFECTS = [
  {
    id: 'king_bomb',
    emoji: '🚀',
    name: '超级王炸霸屏',
    short: '王炸霸屏',
    desc: '全屏剧烈震动 + 冲击波核爆',
    sfx: 'quake_boom',
    accent: '#ef4444'
  },
  {
    id: 'gold_rain',
    emoji: '💰',
    name: '赌神金币雨',
    short: '金币雨',
    desc: '聚光灯旋转 + 满屏金币暴富雨',
    sfx: 'jackpot_rain',
    accent: '#f59e0b'
  },
  {
    id: 'spring_bloom',
    emoji: '🌸',
    name: '春天满屏花雨',
    short: '春天花雨',
    desc: '唯美樱花飘落 + 春天零封霸屏',
    sfx: 'spring_harp',
    accent: '#ec4899'
  },
  {
    id: 'tomato_storm',
    emoji: '🍅',
    name: '番茄糊脸风暴',
    short: '番茄风暴',
    desc: '满屏番茄鸡蛋啪叽糊在玻璃上',
    sfx: 'splat_storm',
    accent: '#f97316'
  },
  {
    id: 'lightning_hurry',
    emoji: '⚡',
    name: '闪电催牌警报',
    short: '闪电催牌',
    desc: '雷电闪屏 + 红色警戒全屏催出牌',
    sfx: 'lightning_zap',
    accent: '#eab308'
  },
  {
    id: 'grand_fireworks',
    emoji: '🎆',
    name: '豪华礼花盛典',
    short: '豪华烟花',
    desc: '暗夜星空 + 多波礼花连续绽放',
    sfx: 'fireworks',
    accent: '#8b5cf6'
  }
];

export const VOICE_TAUNTS = [
  {
    key: 'hurry',
    emoji: '⏰',
    label: '快点出牌',
    sfx: 'bell',
    lines: {
      jianghu: ['快点吧，我等到花儿都谢了！', '别憋大招了，赶紧出牌啦！'],
      roast: ['你是准备把这副牌传给下一代吗？快出！', '思考人生呢？牌都要发霉了！'],
      hype: ['倒计时警告！请选手果断出牌！'],
      classic: ['请快点出牌！']
    }
  },
  {
    key: 'bomb',
    emoji: '💣',
    label: '炸弹预警',
    sfx: 'bomb',
    lines: {
      jianghu: ['都别跑！我手里藏着王炸呢！', '小心头顶，炸弹随时空投！'],
      roast: ['劝你们见好就收，不然一会炸得你们怀疑人生！'],
      hype: ['高能预警！选手亮出炸弹信号，全场屏息！'],
      classic: ['注意，我有炸弹！']
    }
  },
  {
    key: 'mock',
    emoji: '🤣',
    label: '闭眼乱杀',
    sfx: 'fanfare',
    lines: {
      jianghu: ['哈哈哈，这手牌我闭着眼睛都能赢！', '手感烫得发紫，谁来都不好使！'],
      roast: ['就这？你们三个一起上我也丝毫不慌！', '不好意思，今天这桌的分我全包了！'],
      hype: ['恐怖如斯！完全统治了整张牌桌！'],
      classic: ['这把稳赢了！']
    }
  },
  {
    key: 'mercy',
    emoji: '🙏',
    label: '大佬轻虐',
    sfx: 'undo',
    lines: {
      jianghu: ['各位大佬手下留情，给条活路吧！', '这牌烂得我手机都想关机了…'],
      roast: ['别炸了别炸了，再炸我只能去洗碗抵债了！'],
      hype: ['陷入绝境，发出了求饶信号！'],
      classic: ['各位手下留情！']
    }
  },
  {
    key: 'cheers',
    emoji: '🍻',
    label: '全桌干杯',
    sfx: 'cheers',
    lines: {
      jianghu: ['好牌配好局，大家一起碰一个！'],
      roast: ['输赢不重要，干杯！反正今晚你请奶茶！'],
      hype: ['精彩绝伦的一局，全桌举杯致敬！'],
      classic: ['大家干杯！']
    }
  },
  {
    key: 'double',
    emoji: '🔥',
    label: '下把翻倍',
    sfx: 'coin',
    lines: {
      jianghu: ['不服再来！下一把必须直接翻倍！'],
      roast: ['小打小闹没意思，下把翻倍敢不敢接？'],
      hype: ['战火升级！下一局正式进入双倍高能模式！'],
      classic: ['下一把翻倍！']
    }
  }
];

function safeGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

let currentPackId = safeGet(VOICE_PACK_KEY) || 'jianghu';
if (!VOICE_PACKS.some((p) => p.id === currentPackId)) currentPackId = 'jianghu';
let soundEnabled = safeGet(VOICE_ENABLED_KEY) !== '0';

export function getVoicePackId() { return currentPackId; }
export function getVoicePack(id = currentPackId) {
  return VOICE_PACKS.find((p) => p.id === id) || VOICE_PACKS[0];
}
export function setVoicePackId(id) {
  if (VOICE_PACKS.some((p) => p.id === id)) {
    currentPackId = id;
    safeSet(VOICE_PACK_KEY, id);
  }
}
export function isSoundEnabled() { return soundEnabled; }
export function setSoundEnabled(val) {
  soundEnabled = Boolean(val);
  safeSet(VOICE_ENABLED_KEY, soundEnabled ? '1' : '0');
  if (!soundEnabled && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}

// ============================================================
// WEB AUDIO FOLEY SYNTHESIZER
// ============================================================
let audioCtx = null;
let noiseBuffer = null;

function getCtx() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer) return noiseBuffer;
  const len = ctx.sampleRate * 0.6;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return buf;
}

// Unlock Web Audio & Speech on first tap (crucial for iOS Safari & WeChat)
let unlocked = false;
export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  try {
    const ctx = getCtx();
    if (ctx) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.01);
    }
  } catch (_) {}
}

function tone(ctx, { type = 'sine', freq, freqEnd, start, dur, vol = 0.09 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (freqEnd && freqEnd !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + dur);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.012, dur * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.01);
}

function noiseBurst(ctx, { start, dur, filterFreq = 1000, filterType = 'bandpass', vol = 0.14 }) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, start);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(start);
  src.stop(start + dur + 0.01);
}

export function playSfx(kind) {
  if (!soundEnabled) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const t = ctx.currentTime;

    if (kind === 'tap') {
      tone(ctx, { type: 'sine', freq: 760, freqEnd: 620, start: t, dur: 0.032, vol: 0.03 });
    } else if (kind === 'undo') {
      tone(ctx, { type: 'triangle', freq: 440, freqEnd: 240, start: t, dur: 0.14, vol: 0.07 });
    } else if (kind === 'chip') {
      // Crisp poker chip double-clack onto felt
      noiseBurst(ctx, { start: t, dur: 0.035, filterFreq: 3200, vol: 0.12 });
      tone(ctx, { type: 'triangle', freq: 1850, freqEnd: 1200, start: t, dur: 0.04, vol: 0.055 });
      noiseBurst(ctx, { start: t + 0.065, dur: 0.03, filterFreq: 3600, vol: 0.1 });
      tone(ctx, { type: 'triangle', freq: 2150, freqEnd: 1450, start: t + 0.065, dur: 0.05, vol: 0.06 });
    } else if (kind === 'coin') {
      // Satisfying coin cascade arpeggio
      const notes = [988, 1318, 1568, 2093];
      notes.forEach((f, idx) => {
        tone(ctx, { type: 'triangle', freq: f, freqEnd: f * 1.02, start: t + idx * 0.055, dur: 0.16, vol: 0.08 });
      });
    } else if (kind === 'bomb') {
      // Deep punchy boom + crackle
      tone(ctx, { type: 'sine', freq: 155, freqEnd: 34, start: t, dur: 0.42, vol: 0.24 });
      tone(ctx, { type: 'sawtooth', freq: 95, freqEnd: 28, start: t, dur: 0.28, vol: 0.12 });
      noiseBurst(ctx, { start: t, dur: 0.38, filterFreq: 520, filterType: 'lowpass', vol: 0.24 });
      noiseBurst(ctx, { start: t + 0.03, dur: 0.22, filterFreq: 1800, filterType: 'bandpass', vol: 0.12 });
    } else if (kind === 'splat') {
      // Comical tomato / egg squish
      tone(ctx, { type: 'sawtooth', freq: 380, freqEnd: 78, start: t, dur: 0.16, vol: 0.11 });
      noiseBurst(ctx, { start: t + 0.02, dur: 0.14, filterFreq: 950, filterType: 'bandpass', vol: 0.18 });
      tone(ctx, { type: 'sine', freq: 190, freqEnd: 95, start: t + 0.08, dur: 0.09, vol: 0.08 });
    } else if (kind === 'bell') {
      // Urgent double desk bell ("催出牌!")
      [0, 0.15].forEach((offset) => {
        tone(ctx, { type: 'sine', freq: 1396, start: t + offset, dur: 0.22, vol: 0.1 });
        tone(ctx, { type: 'sine', freq: 2792, start: t + offset, dur: 0.14, vol: 0.05 });
      });
    } else if (kind === 'flower') {
      // Sparkling harp sweep
      [523, 659, 784, 1046, 1318].forEach((f, idx) => {
        tone(ctx, { type: 'sine', freq: f, start: t + idx * 0.045, dur: 0.24, vol: 0.065 });
      });
    } else if (kind === 'cheers') {
      // Crystal glass clink
      tone(ctx, { type: 'sine', freq: 2480, start: t, dur: 0.32, vol: 0.08 });
      tone(ctx, { type: 'sine', freq: 3720, start: t, dur: 0.24, vol: 0.05 });
      tone(ctx, { type: 'sine', freq: 2630, start: t + 0.04, dur: 0.28, vol: 0.06 });
    } else if (kind === 'dice') {
      // Multi-bounce dice rattle slowing down
      [0, 0.065, 0.135, 0.22, 0.32].forEach((offset, i) => {
        noiseBurst(ctx, { start: t + offset, dur: 0.028, filterFreq: 2100 + i * 240, vol: 0.11 - i * 0.014 });
        tone(ctx, { type: 'triangle', freq: 520 + i * 95, freqEnd: 320, start: t + offset, dur: 0.032, vol: 0.045 });
      });
    } else if (kind === 'tick') {
      tone(ctx, { type: 'triangle', freq: 920, freqEnd: 600, start: t, dur: 0.025, vol: 0.05 });
    } else if (kind === 'fanfare' || kind === 'fireworks') {
      // Triumphant brassy victory chord
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(ctx, { type: 'triangle', freq: f, start: t + idx * 0.075, dur: 0.36, vol: 0.085 });
      });
      if (kind === 'fireworks') {
        noiseBurst(ctx, { start: t + 0.15, dur: 0.35, filterFreq: 2400, filterType: 'bandpass', vol: 0.1 });
        noiseBurst(ctx, { start: t + 0.48, dur: 0.32, filterFreq: 2800, filterType: 'bandpass', vol: 0.09 });
      }
    } else if (kind === 'quake_boom') {
      // Rocket whistle -> massive sub-bass nuclear blast + rumble
      tone(ctx, { type: 'sine', freq: 920, freqEnd: 240, start: t, dur: 0.18, vol: 0.09 });
      tone(ctx, { type: 'sine', freq: 140, freqEnd: 26, start: t + 0.16, dur: 0.58, vol: 0.28 });
      tone(ctx, { type: 'sawtooth', freq: 88, freqEnd: 24, start: t + 0.16, dur: 0.45, vol: 0.14 });
      noiseBurst(ctx, { start: t + 0.15, dur: 0.55, filterFreq: 380, filterType: 'lowpass', vol: 0.26 });
      noiseBurst(ctx, { start: t + 0.22, dur: 0.36, filterFreq: 1600, filterType: 'bandpass', vol: 0.14 });
    } else if (kind === 'jackpot_rain') {
      // Slot jackpot shimmer + cascading coins
      const scale = [784, 988, 1175, 1318, 1568, 1976, 2093, 2637];
      scale.forEach((f, i) => {
        tone(ctx, { type: 'triangle', freq: f, start: t + i * 0.055, dur: 0.22, vol: 0.075 });
      });
    } else if (kind === 'spring_harp') {
      // Sweeping magical pentatonic harp flourish
      const notes = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568];
      notes.forEach((f, i) => {
        tone(ctx, { type: 'sine', freq: f, start: t + i * 0.048, dur: 0.36, vol: 0.065 });
      });
    } else if (kind === 'splat_storm') {
      // Rapid triple tomato splat impact
      [0, 0.14, 0.29].forEach((offset, i) => {
        tone(ctx, { type: 'sawtooth', freq: 390 - i * 35, freqEnd: 72, start: t + offset, dur: 0.15, vol: 0.11 });
        noiseBurst(ctx, { start: t + offset + 0.015, dur: 0.14, filterFreq: 980, filterType: 'bandpass', vol: 0.16 });
      });
    } else if (kind === 'lightning_zap') {
      // Crackling thunderbolt + urgent double siren
      noiseBurst(ctx, { start: t, dur: 0.24, filterFreq: 2600, filterType: 'highpass', vol: 0.18 });
      tone(ctx, { type: 'sawtooth', freq: 1480, freqEnd: 180, start: t, dur: 0.22, vol: 0.11 });
      [0.2, 0.38].forEach((off) => {
        tone(ctx, { type: 'square', freq: 1180, freqEnd: 1520, start: t + off, dur: 0.13, vol: 0.06 });
      });
    }
  } catch (_) {}
}

// ============================================================
// SMART CHINESE SPEECH SYNTHESIS WITH PACK PERSONALITY
// ============================================================
let cachedZhVoice = null;
function pickBestChineseVoice() {
  if (cachedZhVoice) return cachedZhVoice;
  try {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const zhVoices = voices.filter((v) => /zh|cmn|chinese/i.test(v.lang));
    // Prefer natural/enhanced zh-CN voices when present
    cachedZhVoice =
      zhVoices.find((v) => /zh[-_]cn/i.test(v.lang) && /tingting|xiaoxiao|yunxi|yunjian|meijia|natural|google/i.test(v.name)) ||
      zhVoices.find((v) => /zh[-_]cn/i.test(v.lang)) ||
      zhVoices[0] ||
      null;
  } catch (_) {}
  return cachedZhVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.onvoiceschanged = () => { cachedZhVoice = null; pickBestChineseVoice(); };
  } catch (_) {}
}

export function speakLine(text, { packId = currentPackId, rateDelta = 0, pitchDelta = 0 } = {}) {
  if (!soundEnabled || !text) return;
  try {
    if (!('speechSynthesis' in window)) return;
    const pack = getVoicePack(packId);
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    const voice = pickBestChineseVoice();
    if (voice) utter.voice = voice;
    utter.rate = Math.max(0.75, Math.min(1.45, pack.rate + rateDelta));
    utter.pitch = Math.max(0.7, Math.min(1.45, pack.pitch + pitchDelta));
    utter.volume = 0.96;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

export function previewVoicePack(packId) {
  const pack = getVoicePack(packId);
  playSfx(packId === 'hype' ? 'fanfare' : packId === 'roast' ? 'splat' : packId === 'jianghu' ? 'coin' : 'chip');
  setTimeout(() => speakLine(pack.sample, { packId }), 140);
}

// ============================================================
// CONTEXTUAL PERSONALITY ANNOUNCERS
// ============================================================
export function announceTransferFx(tx, { getSeatName, potId, easterEgg }) {
  const items = tx?.items || [];
  if (!items.length) return;
  const pack = getVoicePack();
  const tag = tx.tag || '';
  const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;

  // Choose signature foley sound
  if (tag === '炸弹') playSfx('bomb');
  else if (tag === '春天' || easterEgg) playSfx('fanfare');
  else if (total >= 15 || (items.length === 1 && items[0].fromId === potId)) playSfx('coin');
  else playSfx('chip');

  // If easter egg (3+ streak or leader comeback), speak a pack-flavored celebration!
  if (easterEgg) {
    const line =
      pack.id === 'roast'
        ? easterEgg.roastSpeech || easterEgg.speech
        : pack.id === 'hype'
        ? easterEgg.hypeSpeech || easterEgg.speech
        : easterEgg.speech;
    setTimeout(() => speakLine(line), 160);
    return;
  }

  // Pot ante / sweep
  if (items.every((x) => x.toId === potId)) {
    const lines = {
      jianghu: `全员下锅底，公池攒了 ${total} 分，谁有本事端走？`,
      roast: `又凑锅底 ${total} 分，看最后便宜了哪个老六！`,
      hype: `锅底加码 ${total} 分！大战一触即发！`,
      classic: `下锅底，公池增加 ${total} 分`
    };
    setTimeout(() => speakLine(lines[pack.id]), 120);
    return;
  }
  if (items.length === 1 && items[0].fromId === potId) {
    const w = getSeatName(items[0].toId);
    const lines = {
      jianghu: `漂亮！${w} 一把端走全部锅底 ${items[0].amount} 分！`,
      roast: `${w} 笑得嘴都歪了，白捡锅底 ${items[0].amount} 分！`,
      hype: `一锤定音！${w} 豪揽锅底 ${items[0].amount} 分！`,
      classic: `${w} 收走锅底 ${items[0].amount} 分`
    };
    setTimeout(() => speakLine(lines[pack.id]), 150);
    return;
  }

  // Single transfer
  if (items.length === 1) {
    const from = getSeatName(items[0].fromId);
    const to = getSeatName(items[0].toId);
    const amt = items[0].amount;
    if (tag === '炸弹') {
      const lines = {
        jianghu: `轰！一发炸弹，${from} 乖乖给 ${to} 奉上 ${amt} 分！`,
        roast: `${from} 被炸懵了，含泪转给 ${to} ${amt} 分！`,
        hype: `超级炸弹命中！${to} 从 ${from} 手中豪取 ${amt} 分！`,
        classic: `炸弹！${from} 给 ${to} ${amt} 分`
      };
      setTimeout(() => speakLine(lines[pack.id]), 220);
      return;
    }
    if (tag === '春天') {
      const lines = {
        jianghu: `直接春天！${to} 赢得毫无悬念，收走 ${from} ${amt} 分！`,
        roast: `${from} 一张牌没出就被春天了，痛失 ${amt} 分！`,
        hype: `完美春天零封！${to} 狂揽 ${amt} 分！`,
        classic: `春天！${from} 给 ${to} ${amt} 分`
      };
      setTimeout(() => speakLine(lines[pack.id]), 180);
      return;
    }

    if (pack.id === 'classic') {
      setTimeout(() => speakLine(`${from} 给 ${to} ${amt} 分`), 100);
    } else if (amt >= 15) {
      const pool = {
        jianghu: [
          `嚯！大出血！${from} 忍痛给 ${to} ${amt} 分！`,
          `老板大气！${from} 直接拍给 ${to} ${amt} 分！`
        ],
        roast: [
          `慈善赌王 ${from} 再次上线，资助 ${to} ${amt} 分！`,
          `${from} 表面稳如老狗，实则心在滴血，给 ${to} ${amt} 分！`
        ],
        hype: [
          `重磅斩获！${to} 单笔狂收 ${from} ${amt} 分！`
        ]
      };
      setTimeout(() => speakLine(pick(pool[pack.id])), 150);
    } else {
      const pool = {
        jianghu: [
          `${from} 给 ${to} ${amt} 分，小意思啦！`,
          `${from} 甩给 ${to} ${amt} 分！`,
          `记上啦，${from} 给 ${to} ${amt} 分！`
        ],
        roast: [
          `${from} 默默给 ${to} 孝敬了 ${amt} 分。`,
          `${from} 嘴上说不服，手里乖乖给 ${to} ${amt} 分！`
        ],
        hype: [
          `${to} 稳稳拿下 ${from} ${amt} 分！`
        ]
      };
      setTimeout(() => speakLine(pick(pool[pack.id])), 110);
    }
    return;
  }

  // Batch / 1v3 transfer
  const sameFrom = items.every((x) => x.fromId === items[0].fromId);
  const sameTo = items.every((x) => x.toId === items[0].toId);
  if (sameTo) {
    const w = getSeatName(items[0].toId);
    const pool = {
      jianghu: [
        `一打三通吃！${w} 满载而归，狂收 ${total} 分！`,
        `${w} 全场通杀，一口气收走 ${total} 分！`
      ],
      roast: [
        `好家伙，${w} 一个人把全桌洗劫了，净赚 ${total} 分！`,
        `三家联手都拦不住 ${w}，被收走 ${total} 分！`
      ],
      hype: [
        `统治级表现！${w} 横扫全场，豪取 ${total} 分！`
      ],
      classic: [`${w} 通吃收分，共 ${total} 分`]
    };
    setTimeout(() => speakLine(pick(pool[pack.id])), 160);
  } else if (sameFrom) {
    const l = getSeatName(items[0].fromId);
    const pool = {
      jianghu: [
        `${l} 豪爽发福利，给全桌撒了 ${total} 分！`,
        `${l} 批量散财，一共给出 ${total} 分！`
      ],
      roast: [
        `感谢 ${l} 老铁刷的大火箭，一赔三豪送 ${total} 分！`,
        `${l} 今天主打一个做慈善，一口气送出 ${total} 分！`
      ],
      hype: [
        `惨遭围剿！${l} 本局痛失 ${total} 分！`
      ],
      classic: [`${l} 批量给分，共 ${total} 分`]
    };
    setTimeout(() => speakLine(pick(pool[pack.id])), 160);
  } else {
    setTimeout(() => speakLine(`已记录 ${items.length} 笔给分`), 120);
  }
}

export function announceInteractFx(ev) {
  const pack = getVoicePack();

  if (ev.kind === 'takeover') {
    const fx = TAKEOVER_EFFECTS.find((x) => x.id === ev.takeoverType) || TAKEOVER_EFFECTS[0];
    playSfx(fx.sfx);
    const a = ev.actorName || '玩家';
    const targetSuffix = ev.targetName ? `直指 ${ev.targetName}` : '';
    const map = {
      king_bomb: {
        jianghu: `王炸霸屏！${a} 掀桌子啦，全场起立避让！`,
        roast: `${a} 直接丢核弹霸屏了，这把谁顶得住啊！`,
        hype: `核能警告！${a} 释放超级王炸，震撼全场！`,
        classic: `${a} 释放王炸霸屏！`
      },
      gold_rain: {
        jianghu: `赌神降临！${a} 撒起满屏金币雨，今天财运挡不住！`,
        roast: `${a} 飘了飘了，直接开启土豪金币雨霸屏！`,
        hype: `金色传说！${a} 引爆全屏金币风暴！`,
        classic: `${a} 发起金币雨霸屏`
      },
      spring_bloom: {
        jianghu: `满屏樱花盛开！${a} 春天清场，赢得优雅！`,
        roast: `${a} 放起春天花雨，伤害性不大，侮辱性极强！`,
        hype: `绝美春天！${a} 点亮全场樱花盛典！`,
        classic: `${a} 发起春天花雨霸屏`
      },
      tomato_storm: {
        jianghu: `啪叽啪叽！${a} 发动满屏番茄风暴${targetSuffix}，快躲开！`,
        roast: `全屏番茄糊脸！${a} 发起无差别蔬菜轰炸！`,
        hype: `番茄风暴降临！${a} 瞬间淹没全场屏幕！`,
        classic: `${a} 发起番茄风暴霸屏`
      },
      lightning_hurry: {
        jianghu: `全屏闪电警报！${a} 喊你快出牌，花儿都要谢成干花了！`,
        roast: `天打雷劈催牌警告！${a} 等得电池都要掉光了，快出牌！`,
        hype: `红色警报！${a} 启动雷电倒计时催牌！`,
        classic: `${a} 全屏闪电催牌！`
      },
      grand_fireworks: {
        jianghu: `${a} 承包了今晚的豪华烟花，祝全桌把把天胡！`,
        roast: `${a} 放起豪华礼花，看来今晚准备请大家喝奶茶了！`,
        hype: `盛大烟花盛典！${a} 点燃整片牌桌夜空！`,
        classic: `${a} 发起豪华烟花霸屏`
      }
    };
    const spoken = map[fx.id]?.[pack.id];
    if (spoken) setTimeout(() => speakLine(spoken), 220);
    return;
  }

  if (ev.kind === 'fireworks') {
    playSfx('fireworks');
    const lines = {
      jianghu: `${ev.actorName} 放起了全场烟花，祝各位把把好牌！`,
      roast: `${ev.actorName} 放烟花助兴，看来是赢得太开心了！`,
      hype: `盛大烟花点亮牌桌！全场欢呼！`,
      classic: `${ev.actorName} 放起了全桌烟花`
    };
    setTimeout(() => speakLine(lines[pack.id]), 150);
    return;
  }

  if (ev.kind === 'taunt') {
    const taunt = VOICE_TAUNTS.find((t) => t.key === ev.voiceKey);
    playSfx(taunt?.sfx || 'bell');
    const pool = taunt?.lines?.[pack.id] || [ev.text];
    setTimeout(() => speakLine(pick(pool)), 130);
    return;
  }

  if (ev.kind === 'poke') {
    const prop = POKE_PROPS.find((p) => p.id === ev.propType) || POKE_PROPS[0];
    playSfx(prop.sfx);
    // Avoid overlapping chatter on rapid combo 2, speak on 1 and milestones 3 / 5 / 10
    const combo = ev.combo || 1;
    if (combo === 1 || combo === 3 || combo === 5 || combo === 10) {
      const a = ev.actorName;
      const t = ev.targetName || '对手';
      if (combo >= 3) {
        setTimeout(() => speakLine(`${a} 疯狂 ${combo} 连击 ${t}！太狠啦！`), 120);
        return;
      }
      const lineMap = {
        hurry: {
          jianghu: `快点吧，花儿都谢了！${a} 催 ${t} 出牌！`,
          roast: `${t} 别装深沉了，${a} 等得都要睡着啦！`,
          hype: `倒计时警告！${a} 催促 ${t} 立刻出牌！`,
          classic: `${a} 催 ${t} 快点出牌`
        },
        tomato: {
          jianghu: `啪叽！${a} 朝 ${t} 砸了个大番茄！`,
          roast: `${t} 接稳了，${a} 送你一记满脸番茄酱！`,
          hype: `精准命中！${a} 扔出番茄暴击 ${t}！`,
          classic: `${a} 向 ${t} 扔了番茄`
        },
        egg: {
          jianghu: `哎呀！${a} 给 ${t} 扔了个臭鸡蛋！`,
          roast: `${t} 头上开花啦，${a} 刚刚砸了个鸡蛋！`,
          hype: `空中打击！${a} 投掷鸡蛋命中 ${t}！`,
          classic: `${a} 向 ${t} 扔了鸡蛋`
        },
        bomb: {
          jianghu: `轰隆！${a} 朝 ${t} 丢了一颗大炸弹！`,
          roast: `${t} 头发都炸立起来了，${a} 也太不讲武德了！`,
          hype: `高能轰炸！${a} 对 ${t} 发起炸弹打击！`,
          classic: `${a} 向 ${t} 丢了炸弹`
        },
        flower: {
          jianghu: `${a} 给 ${t} 送上一朵小红花，这手漂亮！`,
          roast: `哟，${a} 给 ${t} 献殷勤送鲜花啦！`,
          hype: `鲜花致敬！${a} 盛赞 ${t} 的神操作！`,
          classic: `${a} 送给 ${t} 一朵鲜花`
        },
        cheers: {
          jianghu: `${a} 找 ${t} 碰一杯，牌桌情谊深！`,
          roast: `${a} 敬 ${t} 一杯，先喝为敬，下把接着赢你！`,
          hype: `干杯致意！${a} 与 ${t} 举杯同庆！`,
          classic: `${a} 与 ${t} 碰杯`
        }
      };
      const chosen = lineMap[prop.id]?.[pack.id];
      if (chosen) setTimeout(() => speakLine(chosen), 140);
    }
    return;
  }

  // Regular barrage
  playSfx('tap');
}

export function announceToolFx(msg) {
  const pack = getVoicePack();
  if (msg.tool === 'roll_dice') {
    playSfx('dice');
    const isBig = msg.sum >= msg.dice.length * 5;
    const line =
      pack.id === 'roast'
        ? `${msg.actorName} 摇出了 ${msg.sum} 点，${isBig ? '这手气绝了！' : '手气有点凉啊！'}`
        : pack.id === 'hype'
        ? `骰子落定！${msg.actorName} 掷出 ${msg.sum} 点！`
        : `${msg.actorName} 摇出了 ${msg.sum} 点！`;
    setTimeout(() => speakLine(line), 260);
  } else if (msg.tool === 'draw_dealer') {
    playSfx('fanfare');
    const line =
      pack.id === 'roast'
        ? `天选之子诞生！恭喜 ${msg.winnerName} 喜提庄家，大家快盯着他！`
        : pack.id === 'hype'
        ? `庄家席位揭晓！有请 ${msg.winnerName} 登台坐庄！`
        : `恭喜 ${msg.winnerName} 抽中本局庄家！`;
    setTimeout(() => speakLine(line), 180);
  } else if (msg.tool === 'roulette') {
    playSfx('fanfare');
    const line =
      pack.id === 'roast'
        ? `命运转盘停下啦！${msg.prompt}，恭喜幸运儿 ${msg.winnerName}，愿赌服输哦！`
        : `点名结果出炉！${msg.prompt}，就是 ${msg.winnerName} 啦！`;
    setTimeout(() => speakLine(line), 200);
  }
}
