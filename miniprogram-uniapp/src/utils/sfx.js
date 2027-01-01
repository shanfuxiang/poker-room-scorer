import { ref } from 'vue';
import { API_BASE } from '../config/env';

const SOUND_KEY = 'poker_mp_sound_v1';
const TTS_KEY = 'poker_mp_tts_v1';
const PACK_KEY = 'poker_mp_voice_pack_v1';
const TIMBRE_KEY = 'poker_mp_voice_timbre_v3';

export const VOICE_TIMBRES = [
  { id: 'apple', label: '✨ 经典婷婷原声' },
  { id: 'auto', label: '🎭 随风格男声' },
  { id: 'yunxi', label: '👨 阳光男·云希' },
  { id: 'yunjian', label: '🔥 热血男·云健' },
  { id: 'yunyang', label: '🎙️ 磁性男·云扬' },
  { id: 'xiaobei', label: '🤪 东北女·晓北' },
  { id: 'shaanxi', label: '🌶️ 陕西话·晓妮' },
  { id: 'xiaoxiao', label: '👩 甜美女·晓晓' }
];

export const VOICE_PACKS = [
  {
    id: 'jianghu',
    emoji: '🀄',
    name: '牌室江湖腔',
    badge: '招牌江湖',
    desc: '幽默接地气，海量牌桌金句不重样',
    spd: 5,
    samples: [
      '哟呵！牌局开始，各位大佬手下留情，可别藏炸弹啊！',
      '牌品如人品，今天谁也别跑，输了自觉买水！',
      '手气来了挡都挡不住，各位老板准备接招吧！',
      '嘿嘿，牌桌无父子，该炸就得往死里炸！'
    ]
  },
  {
    id: 'roast',
    emoji: '😏',
    name: '损友互怼腔',
    badge: '爆笑互怼',
    desc: '朋友局专用，阴阳怪气爆笑吐槽',
    spd: 5,
    samples: [
      '哎哟喂，就这水平还敢上桌？今天稳稳当慈善大使了！',
      '别装深沉了，你那点牌技全桌早就看穿啦！',
      '输赢不重要，主要是看你破防我特别开心！',
      '友情提示：今晚请喝奶茶的名额已经给你预留好了！'
    ]
  },
  {
    id: 'drama',
    emoji: '🎭',
    name: '热梗戏精腔',
    badge: '全网热梗',
    desc: '全网爆梗发疯文学，情绪价值直接拉满',
    spd: 6,
    samples: [
      '家人们谁懂啊！今天这手气简直遥遥领先，汗流浃背了吧老弟！',
      '尊嘟假嘟？这把直接给我狠狠拿下，纯纯牌桌显眼包！',
      '不是哥们，你真以为我不敢炸啊？给我起飞！',
      '情绪稳定卡皮巴拉上线，淡定收割全桌积分！'
    ]
  },
  {
    id: 'hype',
    emoji: '🎙️',
    name: '牌王解说腔',
    badge: '电竞高燃',
    desc: '气场全开，电竞级高燃播报',
    spd: 6,
    samples: [
      '全场目光聚焦！牌王发力，这一手直接引爆牌桌！',
      '冠军级操作！现场观众全部起立鼓掌！',
      '惊天逆转就在一瞬之间，谁才是今晚的终极王者！',
      '高能时刻开启！全员系好安全带，准备迎接暴击！'
    ]
  },
  {
    id: 'classic',
    emoji: '📢',
    name: '简洁报分腔',
    badge: '干脆利落',
    desc: '干脆利落只报分，不废话',
    spd: 6,
    samples: [
      '简洁报分模式已开启，清爽播报每一笔得分。',
      '记分语音就绪，祝各位牌局愉快。'
    ]
  }
];

const TAUNT_POOLS = {
  hurry: {
    jianghu: [
      '快点吧，我等到花儿都谢了！',
      '别憋大招了，赶紧出牌啦！',
      '再不出牌，天都要亮了大哥！',
      '手牌都要搓出火星子了，麻溜出！'
    ],
    roast: [
      '你是准备把这副牌传给下一代吗？快出！',
      '思考人生呢？牌都要发霉长蘑菇了！',
      '你这出牌速度，乌龟看了都得给你递名片！',
      '等你出完这张牌，我外卖都凉透了！'
    ],
    drama: [
      '家人们谁懂啊，等他出张牌我都快退休了！',
      '不是哥们，你是在手搓核弹吗？快点出！',
      '汗流浃背了吧老弟，想半天还是出不来！',
      '我的耐心像电量一样只剩百分之一了！'
    ],
    hype: [
      '倒计时警告！请选手果断出牌！',
      '读秒开始！关键抉择刻不容缓！',
      '时间紧迫！冠军从来不拖泥带水！'
    ],
    classic: ['请快点出牌！', '轮到你出牌了，请抓紧！']
  },
  bomb: {
    jianghu: [
      '都别跑！我手里藏着王炸呢！',
      '小心头顶，炸弹随时空投！',
      '全员卧倒！前方高能炸弹来袭！'
    ],
    roast: [
      '劝你们见好就收，不然一会炸得你们怀疑人生！',
      '准备好买单了吗？炸弹已经架在炮台上了！',
      '谁先动谁先挨炸，不信你试试！'
    ],
    drama: [
      '不好意思，手里捏着核武器，全员立正挨打！',
      '给我起飞！这发王炸下去直接清屏！',
      '前方核能警告，心脏不好的先捂耳朵！'
    ],
    hype: [
      '高能预警！选手亮出炸弹信号，全场屏息！',
      '王炸蓄力完毕！准备迎接史诗级爆破！'
    ],
    classic: ['注意，我有炸弹！', '小心炸弹预警！']
  },
  mock: {
    jianghu: [
      '哈哈哈，这手牌我闭着眼睛都能赢！',
      '手感烫得发紫，谁来都不好使！',
      '别挣扎了，乖乖把分交出来吧！'
    ],
    roast: [
      '就这？你们三个一起上我也丝毫不慌！',
      '不好意思，今天这桌的分我全包了！',
      '赢麻了赢麻了，手都快数抽筋了！'
    ],
    drama: [
      '遥遥领先！这把纯纯降维打击好吧！',
      '家人们谁懂啊，想输一把怎么这么难啊！',
      '拿捏！全场积分统统给我进兜里来！'
    ],
    hype: [
      '绝对统治！选手展现无解气场！',
      '巅峰状态开启，胜负似乎已无悬念！'
    ],
    classic: ['这手稳赢了！', '手感火热，准备收分！']
  },
  teammate: {
    jianghu: [
      '神仙队友给力，这把稳了！',
      '好配合！这波默契值直接拉满！'
    ],
    roast: [
      '队友终于开窍了，我都快感动哭了！',
      '只要你不拖后腿，咱俩就是全场最靓的仔！'
    ],
    drama: [
      '神仙队友上线！这波操作简直泰酷辣！',
      '家人们快看什么叫顶级配合，遥遥领先！'
    ],
    hype: [
      '绝妙联动！搭档之间打出教科书级配合！',
      '双人默契满分，直接接管牌桌节奏！'
    ],
    classic: ['好配合，队友给力！']
  },
  mercy: {
    jianghu: [
      '各位大佬手下留情，给我留口汤喝啊！',
      '别追着我一个人锤啊，换个人行不行！'
    ],
    roast: [
      '你们三个是不是建了小群专门针对我？',
      '留点面子吧，再输今晚只能喝白开水了！'
    ],
    drama: [
      '家人们救救我，我已经汗流浃背了！',
      '求放过求放过，卡皮巴拉都要破防了！'
    ],
    hype: [
      '选手陷入重围，请求暂缓攻势！',
      '防线告急，期待绝地反击！'
    ],
    classic: ['手下留情，放我一马！']
  },
  comeback: {
    jianghu: [
      '三十年河东三十年河西，准备看我反杀！',
      '风水轮流转，这把全给我吐出来！'
    ],
    roast: [
      '刚才笑我的人先别急，现在轮到我收租了！',
      '热身结束了，接下来开始认真收割！'
    ],
    drama: [
      '反转来了家人们！钮祜禄牌王正式归位！',
      '莫欺少年穷！这把直接给我翻盘起飞！'
    ],
    hype: [
      '绝地反击号角吹响！逆转好戏正式上演！',
      '王者觉醒，势必改写记分榜格局！'
    ],
    classic: ['准备翻盘，强势反击！']
  },
  acting: {
    jianghu: [
      '别装深沉了，你手里绝对揣着好牌！',
      '奥斯卡欠你一座小金人，赶紧亮底牌吧！'
    ],
    roast: [
      '演技太浮夸了哥们，嘴角都快压不住啦！',
      '别演了别演了，全桌就等你甩大牌呢！'
    ],
    drama: [
      '家人们快看这个戏精，眉头一皱肯定有炸弹！',
      '不是哥们，你这演技纯纯影帝级别好吧！'
    ],
    hype: [
      '心理博弈拉满！对手疑似手握王牌！',
      '暗流涌动！精彩好戏即将揭晓！'
    ],
    classic: ['别演了，牌肯定很好！']
  },
  luck: {
    jianghu: [
      '三十年河东三十年河西，这把必须翻盘！',
      '风水轮流转，准备看我一把反杀！'
    ],
    roast: [
      '刚才笑我的人别急，现在轮到我收租了！',
      '热身结束了，这把直接翻盘打你们脸！'
    ],
    drama: [
      '反转来了家人们！这把直接给我翻盘起飞！',
      '锦鲤附体！钮祜禄牌王正式归位！'
    ],
    hype: [
      '绝地反击号角吹响！逆转好戏正式上演！',
      '王者觉醒！势必改写记分榜格局！'
    ],
    classic: ['这把必须翻盘，强势反击！']
  },
  respect: {
    jianghu: [
      '老板大气！今天全场消费由您买单啦！',
      '豪爽痛快！各位快谢谢老板发福利！'
    ],
    roast: [
      '谢谢榜一大哥做慈善，老板大气！',
      '老板这格局，今晚奶茶必须加满小料！'
    ],
    drama: [
      '哇塞老板大气！尊贵的榜一大哥请受我一拜！',
      '家人们快把老板大气打在公屏上！'
    ],
    hype: [
      '豪气冲天！全场起立向老板致敬！',
      '格局拉满！精彩表现赢得满堂彩！'
    ],
    classic: ['老板大气，感谢支持！']
  },
  tea: {
    jianghu: [
      '先喝口奶茶压压惊，下把继续干！',
      '稳住心态喝口水，好牌都在后头呢！'
    ],
    roast: [
      '别上头别上头，赶紧喝口奶茶冷静一下！',
      '输两把而已，喝口冰奶茶降降火吧！'
    ],
    drama: [
      '情绪稳定卡皮巴拉上线，先炫口奶茶压压惊！',
      '家人们先别慌，喝口奶茶马上转运！'
    ],
    hype: [
      '深呼吸调整节奏，喝口奶茶重整旗鼓！',
      '稳住阵脚，下一回合必将王者归来！'
    ],
    classic: ['喝口奶茶压压惊，下把加油！']
  }
};

export const soundEnabled = ref(uni.getStorageSync(SOUND_KEY) !== false);
export const ttsEnabled = ref(uni.getStorageSync(TTS_KEY) !== false);
const savedPack = uni.getStorageSync(PACK_KEY);
export const voicePackId = ref(VOICE_PACKS.some((p) => p.id === savedPack) ? savedPack : 'jianghu');
const savedTimbre = uni.getStorageSync(TIMBRE_KEY);
export const voiceTimbreId = ref(VOICE_TIMBRES.some((t) => t.id === savedTimbre) ? savedTimbre : 'apple');

const sampleCursor = {};
const lastPickByBucket = {};

function pickNoRepeat(bucket, arr) {
  if (!arr || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  let idx = Math.floor(Math.random() * arr.length);
  if (lastPickByBucket[bucket] === idx) {
    idx = (idx + 1) % arr.length;
  }
  lastPickByBucket[bucket] = idx;
  return arr[idx];
}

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

export function setVoicePack(id, playSample = true) {
  const pack = VOICE_PACKS.find((p) => p.id === id);
  if (!pack) return;
  voicePackId.value = pack.id;
  uni.setStorageSync(PACK_KEY, pack.id);
  soundEnabled.value = true;
  ttsEnabled.value = true;
  uni.setStorageSync(SOUND_KEY, true);
  uni.setStorageSync(TTS_KEY, true);
  if (playSample) previewVoicePack(pack.id);
}

export function setVoiceTimbre(id) {
  const t = VOICE_TIMBRES.find((x) => x.id === id);
  if (!t) return;
  voiceTimbreId.value = t.id;
  uni.setStorageSync(TIMBRE_KEY, t.id);
  soundEnabled.value = true;
  ttsEnabled.value = true;
  uni.setStorageSync(SOUND_KEY, true);
  uni.setStorageSync(TTS_KEY, true);
  previewVoicePack(voicePackId.value);
}

export const isSpeaking = ref(false);
export const previewingPackId = ref('');

export function getTauntPreview(key, packId = null) {
  const pid = packId || voicePackId.value || 'jianghu';
  const group = TAUNT_POOLS[key];
  if (!group) return '';
  const list = group[pid] || group.jianghu || [];
  return list[0] || '';
}

export function previewVoicePack(id) {
  const pack = VOICE_PACKS.find((p) => p.id === id) || VOICE_PACKS[0];
  const sfxMap = { hype: 'fanfare', roast: 'dice', drama: 'fanfare', jianghu: 'score', classic: 'tap' };
  playSfx(sfxMap[pack.id] || 'tap');
  const cursor = sampleCursor[pack.id] || 0;
  const line = pack.samples[cursor % pack.samples.length];
  sampleCursor[pack.id] = (cursor + 1) % pack.samples.length;
  speakText(line, pack.spd, pack.id, true, pack.id);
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
  isSpeaking.value = false;
  previewingPackId.value = '';
  if (activeVoiceCtx) {
    try {
      activeVoiceCtx.stop();
      activeVoiceCtx.destroy();
    } catch (_) {}
    activeVoiceCtx = null;
  }
}

export function speakText(text, spdOverride = null, packOverride = null, forcePlay = false, previewTag = '') {
  if (!forcePlay && (!soundEnabled.value || !ttsEnabled.value)) return;
  const clean = String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim()
    .slice(0, 96);
  if (!clean) return;
  const pack = VOICE_PACKS.find((p) => p.id === (packOverride || voicePackId.value)) || VOICE_PACKS[0];
  const spd = spdOverride || pack.spd || 5;
  const timbre = voiceTimbreId.value && voiceTimbreId.value !== 'auto' ? `&voice=${encodeURIComponent(voiceTimbreId.value)}` : '';
  stopSpeech();
  try {
    const ctx = uni.createInnerAudioContext();
    activeVoiceCtx = ctx;
    isSpeaking.value = true;
    previewingPackId.value = previewTag || '';
    ctx.src = `${API_BASE}/api/tts?text=${encodeURIComponent(clean)}&pack=${encodeURIComponent(pack.id)}${timbre}&spd=${spd}&v=3`;
    ctx.volume = 1;
    ctx.onEnded(() => {
      if (activeVoiceCtx === ctx) {
        activeVoiceCtx = null;
        isSpeaking.value = false;
        previewingPackId.value = '';
      }
      setTimeout(() => {
        try { ctx.destroy(); } catch (_) {}
      }, 260);
    });
    ctx.onError(() => {
      if (activeVoiceCtx === ctx) {
        activeVoiceCtx = null;
        isSpeaking.value = false;
        previewingPackId.value = '';
      }
      try { ctx.destroy(); } catch (_) {}
    });
    ctx.play();
  } catch (_) {
    isSpeaking.value = false;
    previewingPackId.value = '';
  }
}

export function announceTransfer(fromName, toName, amount, tag = '', meta = null) {
  playSfx('score');
  if (!soundEnabled.value || !ttsEnabled.value) return;
  const pack = voicePackId.value;
  const amt = Number(amount) || 0;

  if (meta?.kind === 'pot_sweep') {
    const pool = {
      jianghu: [
        `漂亮！${toName}一把端走全部锅底${amt}分！`,
        `恭喜${toName}喜提满锅大奖${amt}分，笑开花啦！`,
        `${toName}稳准狠出手，公池${amt}分全收囊中！`
      ],
      roast: [
        `${toName}笑得嘴都歪了，白捡锅底${amt}分！`,
        `辛苦全桌凑了半天，全给${toName}做了嫁衣，收走${amt}分！`,
        `${toName}端走${amt}分锅底，今晚奶茶必须你请客！`
      ],
      drama: [
        `哇塞太强了！${toName}直接端锅起飞，豪揽${amt}分！`,
        `家人们快看，${toName}吃得盆满钵满，${amt}分全进兜里！`,
        `天选欧皇${toName}上线，公池${amt}分瞬间清零！`
      ],
      hype: [
        `一锤定音！${toName}豪揽锅底${amt}分！`,
        `封神时刻！${toName}强势清空锅底，狂收${amt}分！`
      ],
      classic: [`${toName}收走锅底${amt}分`]
    };
    speakText(pickNoRepeat('pot_sweep', pool[pack] || pool.jianghu));
    return;
  }

  if (meta?.kind === 'pot_split') {
    const pool = {
      jianghu: [`见者有份！${toName}平分锅底，共分走${amt}分！`],
      roast: [`好家伙居然打平了！${toName}一起瓜分锅底${amt}分，谁也没吃亏！`],
      drama: [`家人们平局啦！${toName}默契平分锅底共${amt}分，主打一个和谐！`],
      hype: [`平分秋色！${toName}共同瓜分${amt}分锅底！`],
      classic: [`${toName}平分锅底，共${amt}分`]
    };
    speakText(pickNoRepeat('pot_split', pool[pack] || pool.jianghu));
    return;
  }

  if (meta?.kind === 'sweep_win') {
    const pool = {
      jianghu: [
        `一打三通吃！${toName}满载而归，狂收${amt}分！`,
        `${toName}全场通杀，一口气收走${amt}分！`,
        `全桌起立！${toName}一把横扫所有对手，豪取${amt}分！`
      ],
      roast: [
        `好家伙，${toName}一个人把全桌收割了，净赚${amt}分！`,
        `${toName}开启了收租模式，挨家挨户收走${amt}分！`,
        `全场打工给${toName}送积分，一口气进账${amt}分！`
      ],
      drama: [
        `遥遥领先！${toName}直接全场通吃，爆赚${amt}分！`,
        `家人们谁懂啊，${toName}一个人打穿全桌，豪揽${amt}分！`,
        `今晚MVP提前锁定！${toName}单局狂揽${amt}分！`
      ],
      hype: [
        `统治级表现！${toName}横扫全场，豪取${amt}分！`,
        `王者降临！${toName}全场通吃，拿下${amt}分！`
      ],
      classic: [`${toName}通吃收分，共${amt}分`]
    };
    speakText(pickNoRepeat('sweep_win', pool[pack] || pool.jianghu));
    return;
  }

  if (meta?.kind === 'sweep_lose') {
    const pool = {
      jianghu: [
        `${fromName}豪爽发福利，给全桌撒了${amt}分！`,
        `风水轮流转！${fromName}本局忍痛送出${amt}分！`
      ],
      roast: [
        `${fromName}今天主打一个做慈善，一口气送出${amt}分！`,
        `全桌齐声高喊谢谢${fromName}老板！喜提${amt}分大礼包！`
      ],
      drama: [
        `芭比Q了家人们！${fromName}惨遭全桌围攻，痛失${amt}分！`,
        `谢谢${fromName}榜一大哥的${amt}分空投福利，全桌起飞！`
      ],
      hype: [
        `惨遭围剿！${fromName}本局痛失${amt}分！`,
        `全员反击成功！${fromName}单局净失${amt}分！`
      ],
      classic: [`${fromName}批量给分，共${amt}分`]
    };
    speakText(pickNoRepeat('sweep_lose', pool[pack] || pool.jianghu));
    return;
  }

  if (meta?.kind === '2v2') {
    const pool = {
      jianghu: [`最佳拍档！${toName}配合天衣无缝，联手拿下${amt}分！`],
      roast: [`这波搭档太默契了，${toName}联手收走${amt}分，对面该反思啦！`],
      drama: [`神仙搭档上线！${toName}默契双排，直接拿捏${amt}分！`],
      hype: [`完美搭档出击！${toName}联手斩获${amt}分！`],
      classic: [`二打二搭档，${toName}共收${amt}分`]
    };
    speakText(pickNoRepeat('tx_2v2', pool[pack] || pool.jianghu));
    return;
  }

  if (tag === '炸弹') {
    const pool = {
      jianghu: [
        `轰！一发炸弹，${fromName}乖乖给${toName}奉上${amt}分！`,
        `响亮！${toName}一炸定乾坤，收走${fromName}${amt}分！`,
        `漂亮的一炸！${toName}顺手从${fromName}口袋掏走${amt}分！`
      ],
      roast: [
        `${fromName}被炸懵了，含泪转给${toName}${amt}分！`,
        `${fromName}头发都炸成爆炸头了，赶紧给${toName}上供${amt}分！`,
        `心疼${fromName}三秒钟，然后恭喜${toName}喜提炸弹赏分${amt}分！`
      ],
      drama: [
        `轰隆隆！核弹级爆破！${fromName}汗流浃背给${toName}转了${amt}分！`,
        `家人们谁懂啊，${toName}一颗炸弹直接把${fromName}炸飞，豪取${amt}分！`,
        `给我起飞！${toName}炸弹暴击，狠狠拿捏${fromName}${amt}分！`
      ],
      hype: [
        `超级炸弹命中！${toName}从${fromName}手中豪取${amt}分！`,
        `战局瞬间炸裂！${fromName}痛失${amt}分归于${toName}！`
      ],
      classic: [`炸弹！${fromName}给${toName}${amt}分`]
    };
    speakText(pickNoRepeat('tx_bomb', pool[pack] || pool.jianghu));
    return;
  }

  if (tag === '春天') {
    const pool = {
      jianghu: [
        `直接春天！${toName}赢得毫无悬念，收走${fromName}${amt}分！`,
        `太丝滑了！${toName}完美春天，从${fromName}手里卷走${amt}分！`
      ],
      roast: [
        `${fromName}一张牌没出就被春天了，痛失${amt}分！`,
        `${fromName}全程纯属观战嘉宾，顺便给${toName}奉上${amt}分门票！`
      ],
      drama: [
        `绝美春天！${fromName}全程主打一个重在参与，含泪转给${toName}${amt}分！`,
        `纯纯降维打击！${toName}春天清场，狠狠收走${fromName}${amt}分！`
      ],
      hype: [
        `完美春天零封！${toName}狂揽${amt}分！`,
        `史诗级零封诞生！${toName}横扫${fromName}，豪夺${amt}分！`
      ],
      classic: [`春天！${fromName}给${toName}${amt}分`]
    };
    speakText(pickNoRepeat('tx_spring', pool[pack] || pool.jianghu));
    return;
  }

  if (pack === 'classic') {
    speakText(`${fromName}给${toName}${amt}分${tag ? `，${tag}` : ''}`);
    return;
  }

  if (amt >= 50) {
    const pool = {
      jianghu: [
        `我的天呐！惊天大单！${fromName}一口气给${toName}拍了${amt}分！`,
        `全桌起立致敬！${fromName}豪掷${amt}分，${toName}直接原地起飞！`
      ],
      roast: [
        `年度慈善金奖颁给${fromName}！单笔狂送${toName}${amt}分！`,
        `${toName}今晚不请全桌吃顿大餐说不过去了，刚收了${fromName}${amt}分！`
      ],
      drama: [
        `家人们见证历史！${fromName}一波给${toName}刷了${amt}分嘉年华！`,
        `尊嘟假嘟？${toName}一把怒收${fromName}${amt}分，幸运神附体了！`
      ],
      hype: [
        `天价爆分！${toName}狂收${fromName}${amt}分，震撼全场！`,
        `一战封神！${toName}从${fromName}手中豪夺${amt}分！`
      ]
    };
    speakText(pickNoRepeat('tx_mega', pool[pack] || pool.jianghu));
    return;
  }

  if (amt >= 15) {
    const pool = {
      jianghu: [
        `嚯！大出血！${fromName}忍痛给${toName}${amt}分！`,
        `老板大气！${fromName}直接拍给${toName}${amt}分！`,
        `好家伙，${toName}一波肥，收走${fromName}${amt}分！`,
        `痛快！${fromName}愿玩服输，豪给${toName}${amt}分！`
      ],
      roast: [
        `慈善牌王${fromName}再次上线，资助${toName}${amt}分！`,
        `${fromName}含泪给${toName}转了${amt}分，建议赶紧喝口水压压惊！`,
        `感谢${fromName}大哥的${amt}分倾情赞助，${toName}笑纳了！`,
        `心疼${fromName}一秒，这${amt}分给得是真大方！`
      ],
      drama: [
        `给力给力！${toName}狠狠拿捏${fromName}，入账${amt}分！`,
        `家人们快看，${fromName}汗流浃背转给${toName}${amt}分！`,
        `这波直接起飞！${toName}喜提${fromName}送来的${amt}分！`,
        `不是哥们，${toName}手气也太顶了，又收${fromName}${amt}分！`
      ],
      hype: [
        `重磅斩获！${toName}单笔狂收${fromName}${amt}分！`,
        `高光表现！${toName}精准收割${fromName}${amt}分！`,
        `势不可挡！${toName}再添${amt}分巨额战果！`
      ]
    };
    speakText(pickNoRepeat('tx_big', pool[pack] || pool.jianghu));
    return;
  }

  if (amt <= 2) {
    const pool = {
      jianghu: [
        `蚊子腿也是肉！${fromName}给${toName}${amt}分！`,
        `小试牛刀，${fromName}轻飘飘给${toName}${amt}分！`,
        `毛毛雨啦，${fromName}转给${toName}${amt}分！`
      ],
      roast: [
        `${fromName}抠抠搜搜给${toName}掏了${amt}分，蚊子肉都不放过！`,
        `${fromName}给${toName}${amt}分，礼轻情意重啊哈哈！`
      ],
      drama: [
        `蚊子腿也是蛋白质！${toName}笑纳${fromName}的${amt}分！`,
        `主打一个情绪稳定，${fromName}给${toName}${amt}分不痛不痒！`
      ],
      hype: [
        `稳步推进！${toName}拿下${fromName}${amt}分！`,
        `先拔头筹！${toName}从${fromName}手中拿下${amt}分！`
      ]
    };
    speakText(pickNoRepeat('tx_tiny', pool[pack] || pool.jianghu));
    return;
  }

  const normalPool = {
    jianghu: [
      `${fromName}给${toName}${amt}分，小意思啦！`,
      `漂亮！${toName}顺手赢了${fromName}${amt}分！`,
      `干脆利落，${fromName}转给${toName}${amt}分！`,
      `好手气！${toName}从${fromName}那里稳收${amt}分！`
    ],
    roast: [
      `${fromName}默默给${toName}孝敬了${amt}分！`,
      `${fromName}嘴上说不服，手里乖乖给${toName}${amt}分！`,
      `又来送温暖啦，${fromName}贴心给${toName}转了${amt}分！`,
      `滴，${fromName}向${toName}充了${amt}分积分成功！`
    ],
    drama: [
      `拿捏！${toName}轻松拿走${fromName}${amt}分！`,
      `稳稳的幸福！${toName}笑纳${fromName}${amt}分！`,
      `${fromName}略微流汗，乖乖上交${toName}${amt}分！`,
      `家人们记好了，${fromName}给${toName}奉上${amt}分！`
    ],
    hype: [
      `${toName}稳稳拿下${fromName}${amt}分！`,
      `漂亮得分！${toName}击穿${fromName}防线，斩获${amt}分！`,
      `精准控场！${toName}从${fromName}手中带走${amt}分！`
    ]
  };
  speakText(pickNoRepeat('tx_normal', normalPool[pack] || normalPool.jianghu));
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

export function announceTaunt(actorName, text, voiceKey = '') {
  playSfx('tap');
  const pack = voicePackId.value;
  if (voiceKey && TAUNT_POOLS[voiceKey]) {
    const line = pickNoRepeat(`taunt_${voiceKey}`, TAUNT_POOLS[voiceKey][pack] || TAUNT_POOLS[voiceKey].jianghu);
    speakText(line);
    return;
  }
  speakText(`${actorName}说：${text}`);
}

export function announceTakeover(actorName, title) {
  playSfx('fanfare');
  speakText(`${actorName}发动${title}，全场高能！`);
}
