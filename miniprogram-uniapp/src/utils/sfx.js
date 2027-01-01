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

const TAUNT_SFX_MAP = {
  hurry: 'bell',
  bomb: 'bomb',
  mock: 'fanfare',
  mercy: 'undo',
  bluff: 'tap',
  acting: 'tap',
  sweat: 'splat',
  luck: 'flower',
  tea: 'cheers',
  respect: 'cheers',
  cheers: 'cheers',
  double: 'score'
};

const TAUNT_POOLS = {
  hurry: {
    jianghu: [
      '快点吧，我等到花儿都谢了！',
      '别憋大招了，赶紧出牌啦！',
      '再不出牌，天都要亮了大哥！',
      '手牌都要搓出火星子了，麻溜出！',
      '想那么久干啥，反正出哪张都得输！'
    ],
    roast: [
      '你是准备把这副牌传给下一代吗？快出！',
      '思考人生呢？牌都要发霉长蘑菇了！',
      '你这出牌速度，乌龟看了都得给你递名片！',
      '别演深沉了，手里总共就那两张破牌！',
      '等你出完这张牌，我外卖都凉透了！'
    ],
    drama: [
      '家人们谁懂啊，等他出张牌我都快退休了！',
      '不是哥们，你是在手搓核弹吗？快点出！',
      '汗流浃背了吧老弟，想半天还是出不来！',
      '快出快出，再拖延我就要发疯啦！',
      '我的耐心像电量一样只剩百分之一了！'
    ],
    hype: [
      '倒计时警告！请选手果断出牌！',
      '读秒开始！关键抉择刻不容缓！',
      '全场都在屏息等待这决定命运的一手！',
      '时间紧迫！冠军从来不拖泥带水！'
    ],
    classic: ['请快点出牌！', '轮到你出牌了，请抓紧！']
  },
  bomb: {
    jianghu: [
      '都别跑！我手里藏着王炸呢！',
      '小心头顶，炸弹随时空投！',
      '谁敢压我，直接送他一发大火箭！',
      '别怪兄弟没提醒，我这手火力有点猛！',
      '全员卧倒！前方高能炸弹来袭！'
    ],
    roast: [
      '劝你们见好就收，不然一会炸得你们怀疑人生！',
      '今天不把你们炸出阴影，我名字倒着写！',
      '准备好买单了吗？炸弹已经架在炮台上了！',
      '看你们出得挺开心，一会给你们放个大烟花！',
      '谁先动谁先挨炸，不信你试试！'
    ],
    drama: [
      '不好意思，手里捏着核武器，全员立正挨打！',
      '给我起飞！这发王炸下去直接清屏！',
      '尊嘟假嘟？你们竟然敢在我面前嚣张，看炸！',
      '前方核能警告，心脏不好的先捂耳朵！',
      '今天我就是牌桌爆破鬼才，轰他丫的！'
    ],
    hype: [
      '高能预警！选手亮出炸弹信号，全场屏息！',
      '毁天灭地的火力已经锁定目标！',
      '王炸蓄力完毕！准备迎接史诗级爆破！',
      '轰炸倒计时！这一手将彻底改写战局！'
    ],
    classic: ['注意，我有炸弹！', '小心炸弹预警！']
  },
  mock: {
    jianghu: [
      '哈哈哈，这手牌我闭着眼睛都能赢！',
      '手感烫得发紫，谁来都不好使！',
      '你们随便配合，赢不了算我输！',
      '这牌好得我都替你们感到绝望！',
      '别挣扎了，乖乖把分交出来吧！'
    ],
    roast: [
      '就这？你们三个一起上我也丝毫不慌！',
      '不好意思，今天这桌的分我全包了！',
      '建议你们重新学一下规则，太菜了哈哈！',
      '你们是在跟我打牌，还是在给我做慈善？',
      '赢麻了赢麻了，手都快数抽筋了！'
    ],
    drama: [
      '遥遥领先！这把纯纯降维打击好吧！',
      '家人们谁懂啊，想输一把怎么这么难啊！',
      '太轻松了吧，我甚至还能腾出只手喝口奶茶！',
      '不好意思，今天财神爷站我身后指挥！',
      '拿捏！全场积分统统给我进兜里来！'
    ],
    hype: [
      '恐怖如斯！完全统治了整张牌桌！',
      '无解的统治力！简直是教科书般的碾压！',
      '神级手气降临！全场无人能挡！',
      '绝对实力压制！胜负已经提前失去悬念！'
    ],
    classic: ['这把稳赢了！', '手感火热，势不可挡！']
  },
  mercy: {
    jianghu: [
      '各位大佬手下留情，给条活路吧！',
      '这牌烂得我手机都想关机了！',
      '轻点虐啊兄弟们，给我留口汤喝吧！',
      '今天纯属重在参与，大家开心就好！',
      '谁给我发的一手破牌，我要申请重开！'
    ],
    roast: [
      '别炸了别炸了，再炸我只能去洗碗抵债了！',
      '你们三个是不是建了小群专门针对我？',
      '行行好吧各位，我已经快输成负翁了！',
      '再赢我就不跟你们玩了，留点面子吧！',
      '请问现在退桌还来得及吗，在线等挺急的！'
    ],
    drama: [
      '救命啊家人们，我纯纯大冤种，别再炸我了！',
      '我裂开了，这牌烂得连狗看了都摇头！',
      '芭比Q了，今天出门绝对没看黄历！',
      '求放过！我只是个情绪稳定的弱小卡皮巴拉！',
      '别打了别打了，血条已经彻底清空了！'
    ],
    hype: [
      '陷入绝境，选手发出了求饶信号！',
      '危急时刻！选手请求全场手下留情！',
      '背水一战！能否迎来奇迹翻盘？',
      '连遭重创，亟需一波逆风翻盘！'
    ],
    classic: ['各位手下留情！', '这把牌太差了，轻点打！']
  },
  bluff: {
    jianghu: [
      '嘴角都压不住了还装牌烂，影帝就是你！',
      '别演了兄弟，你手里肯定憋着大牌呢！',
      '眼神已经出卖你了，肯定藏着炸弹！',
      '哼哼，越说牌烂的人，一会赢分越狠！'
    ],
    roast: [
      '奥斯卡欠你一座小金人，装得挺像那么回事啊！',
      '嘴上喊着要输了，手里牌笑得比花还灿烂！',
      '别装无辜了，全桌就你心眼最多！',
      '信你个鬼，你个糟老头子坏得很！'
    ],
    drama: [
      '不是哥们，你嘴角都翘到太阳穴了还说牌烂？',
      '好家伙，全员恶人是吧，就我一个人实诚！',
      '一眼鉴定为纯纯老六，手里必有王炸！',
      '演，继续演，我就静静看你表演！'
    ],
    hype: [
      '心理博弈升级！牌桌惊现顶级演技！',
      '虚虚实实，真相即将水落石出！',
      '小心烟雾弹！对手可能正在暗度陈仓！'
    ],
    classic: ['别装了，肯定有好牌！', '注意防一手大牌！']
  },
  sweat: {
    jianghu: [
      '哎哟喂，压力一下子拉满了，手心直冒汗！',
      '稳住稳住，这手千万不能出岔子！',
      '好险好险，差点就被一波带走了！',
      '心都提到嗓子眼了，太刺激了这把！'
    ],
    roast: [
      '汗流浃背了吧老弟，看你怎么收场！',
      '慌了慌了，手都在抖了吧哈哈！',
      '刚才不是挺嚣张的吗，怎么突然沉默了？',
      '冷汗直流了吧，现在求饶还来得及！'
    ],
    drama: [
      '汗流浃背了家人们，这把玩得我心跳一百八！',
      'CPU干烧了，这牌到底怎么出才不挨炸啊！',
      '紧张得我都快把桌子抠出三室一厅了！',
      '救命！血压上来了，谁有速效救心丸！'
    ],
    hype: [
      '局势骤然紧张！胜负只在毫厘之间！',
      '窒息般的压迫感！每一步都如履薄冰！',
      '生死一线！气氛已经紧张到了极点！'
    ],
    classic: ['好紧张啊，压力好大！', '关键一手，小心应对！']
  },
  luck: {
    jianghu: [
      '财神爷保佑，这把摸啥来啥，把把天胡！',
      '锦鲤附体啦！今天牌运直接起飞！',
      '洗洗手转转运，下面开始轮到我收割！',
      '吸一口欧气，接下来我要开始连胜了！'
    ],
    roast: [
      '赶紧拜拜财神吧，再不转运今晚裤衩都要输光！',
      '玄学开光启动！禁止你们再抢我好运气！',
      '我要把你们的欧气全部吸过来！',
      '风水轮流转，终于轮到我当欧皇啦！'
    ],
    drama: [
      '转发这只暴富锦鲤，下把直接抓满手王炸！',
      '欧皇附体！今天我的运气强得离谱！',
      '财神敲门啦，接好运接好运，把把暴富！',
      '玄学时刻到！默念三声必赢，给我起飞！'
    ],
    hype: [
      '幸运女神降临！超级欧气席卷牌桌！',
      '气运逆天！王者即将开启连胜狂潮！',
      '金色传说触发！好运加持势不可挡！'
    ],
    classic: ['祝大家好运连连！', '希望下把摸好牌！']
  },
  tea: {
    jianghu: [
      '今天谁垫底，散场自觉请全桌喝奶茶啊！',
      '赢最多的老板，是不是该表示表示请杯奶茶？',
      '打牌配奶茶，快乐翻倍，谁买单自己心里有数！',
      '先说好啊，大赢家今晚必须请宵夜！'
    ],
    roast: [
      '我看你分数挺高，今晚奶茶加双份珍珠没意见吧？',
      '输最惨的那位别偷笑，奶茶钱已经省不下来了！',
      '打牌图啥？图的就是免费蹭大赢家一杯奶茶！',
      '老板大气！提前谢谢你的冰美式和烤串啦！'
    ],
    drama: [
      '家人们，今晚奶茶自由就指望榜一大哥了！',
      '榜一大哥格局打开！全桌一人一杯不过分吧！',
      '打完这把必须炫顿夜宵，谁输谁掏腰包！',
      '我已经选好喝什么了，就等赢家发话！'
    ],
    hype: [
      '牌局福利时间！今晚的奶茶赞助商即将诞生！',
      '谁将荣膺本场最佳东道主，请拭目以待！'
    ],
    classic: ['赢家请大家喝奶茶！', '打完这局一起喝一杯！']
  },
  cheers: {
    jianghu: [
      '好牌配好局，大家一起碰一个！',
      '牌友相聚不容易，来来来干一杯！',
      '输赢都是浮云，开心才最重要，干杯！',
      '这局打得太精彩了，全桌敬一杯！'
    ],
    roast: [
      '输赢不重要，干杯！反正今晚你请奶茶！',
      '先喝为敬，喝完下把继续收割你们！',
      '别光顾着喝酒，分可别忘了给啊！',
      '来来来干杯，祝大家除了我之外把把牌烂！'
    ],
    drama: [
      '气氛组就位！全员举杯，快乐拉满！',
      '好兄弟干一杯，下把牌桌上再见真章！',
      '干杯干杯！这局情绪价值直接给到位！',
      '今晚不醉不归，牌局越打越上头！'
    ],
    hype: [
      '精彩绝伦的一局，全桌举杯致敬！',
      '巅峰对决之后，致敬每一位牌桌勇士！',
      '全场欢呼！举杯共庆这场梦幻牌局！'
    ],
    classic: ['大家干杯！', '祝大家玩得开心！']
  },
  double: {
    jianghu: [
      '不服再来！下一把必须直接翻倍！',
      '热身结束，下把加码玩点大的！',
      '有种别跑，下一把翻倍决一死战！',
      '小打小闹不过瘾，下局直接翻倍走起！'
    ],
    roast: [
      '小打小闹没意思，下把翻倍敢不敢接？',
      '怕了就直说，不敢翻倍可不算好汉！',
      '下把翻倍，输了可不许哭鼻子找妈妈！',
      '刚才算我让你，下把翻倍看我怎么收拾你！'
    ],
    drama: [
      '格局打开！下把直接超级加倍，玩的就是心跳！',
      '刺激拉满！下把翻倍，谁怂谁是小狗！',
      '加倍加倍！今天不是你起飞就是我上天！',
      '热血精神不能丢，下把分数统统翻倍！'
    ],
    hype: [
      '战火升级！下一局正式进入双倍高能模式！',
      '超级加倍开启！决胜时刻一触即发！',
      '高额倍率来袭！这一局将决定最终霸主！'
    ],
    classic: ['下一把翻倍！', '下局加倍计分！']
  }
};
TAUNT_POOLS.acting = TAUNT_POOLS.bluff;
TAUNT_POOLS.respect = TAUNT_POOLS.tea;

// Independent 18 surprise voice lines for "🎲 随机整活喊一句"
export const WILD_RANDOM_LINES = [
  { emoji: '🃏', sfx: 'fanfare', text: '听说长得帅的人这把都能抓到王炸，我先摸为敬！' },
  { emoji: '⚡', sfx: 'bell', text: '友情提醒：打牌不积极，思想有问题，快点出牌！' },
  { emoji: '🤡', sfx: 'splat', text: '小丑竟是我自己？不可能，下把绝对翻盘！' },
  { emoji: '💰', sfx: 'score', text: '财神到！财神到！今天的分全往我兜里跑！' },
  { emoji: '💣', sfx: 'bomb', text: '咳咳，清清嗓子，等会儿炸得你们怀疑人生！' },
  { emoji: '🧠', sfx: 'tap', text: '算牌大师上线，你们手里剩什么牌我早就记下来了！' },
  { emoji: '🐼', sfx: 'flower', text: '情绪稳定，不骄不躁，输了就笑，赢了就叫！' },
  { emoji: '🔥', sfx: 'score', text: '刚才都是让着你们的，现在我要拿出真正实力了！' },
  { emoji: '🧋', sfx: 'cheers', text: '打牌可以输，气势不能输，今晚谁请喝奶茶？' },
  { emoji: '🕵️', sfx: 'tap', text: '我怀疑有人在偷偷记牌，但我没有证据！' },
  { emoji: '🚀', sfx: 'bomb', text: '全体起立！迎接本桌最靓的牌神登场！' },
  { emoji: '😂', sfx: 'splat', text: '别看我分低，我这是在蓄力憋一波惊天大反转！' },
  { emoji: '🧧', sfx: 'flower', text: '接好运接好运！把把顺子连对加炸弹！' },
  { emoji: '🐢', sfx: 'bell', text: '出牌速度堪比树懒，再不出牌我都快睡着啦！' },
  { emoji: '🏆', sfx: 'fanfare', text: '今天的冠军奖杯，我已经提前擦干净等它回家了！' },
  { emoji: '🎭', sfx: 'tap', text: '你们演得太像了，差点就信了你们真的没好牌！' },
  { emoji: '🐟', sfx: 'undo', text: '咸鱼躺平模式启动，今天主打一个陪伴与重在参与！' },
  { emoji: '🎆', sfx: 'fanfare', text: '这局精彩得简直可以载入咱们朋友圈史册！' }
];

export function pickRandomWildLine() {
  return pickNoRepeat('wild_random', WILD_RANDOM_LINES);
}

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
  coin: '/static/sfx/bell.wav',
  dice: '/static/sfx/dice.wav',
  fanfare: '/static/sfx/fanfare.wav',
  undo: '/static/sfx/undo.wav',
  bell: '/static/sfx/bell.wav',
  bomb: '/static/sfx/bomb.wav',
  splat: '/static/sfx/splat.wav',
  cheers: '/static/sfx/cheers.wav',
  flower: '/static/sfx/flower.wav',
  siren: '/static/sfx/bell.wav'
};

export function playSfx(name = 'tap') {
  if (!soundEnabled.value) return;
  const src = SFX_MAP[name] || SFX_MAP.tap;
  if (!src) return;
  try {
    const ctx = uni.createInnerAudioContext();
    try { ctx.obeyMuteSwitch = false; } catch (_) {}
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
let pendingSpeakTimer = null;

export function stopSpeech() {
  isSpeaking.value = false;
  previewingPackId.value = '';
  if (pendingSpeakTimer) {
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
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
    try { ctx.obeyMuteSwitch = false; } catch (_) {}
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

function speakTextDelayed(text, delayMs = 140) {
  if (!text) return;
  if (!soundEnabled.value || !ttsEnabled.value) return;
  if (pendingSpeakTimer) clearTimeout(pendingSpeakTimer);
  pendingSpeakTimer = setTimeout(() => {
    pendingSpeakTimer = null;
    speakText(text);
  }, delayMs);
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

function parseRouletteOutcome(rawPrompt, winnerName) {
  const prompt = String(rawPrompt || '').trim() || '谁请喝奶茶';
  const w = String(winnerName || '玩家').trim() || '玩家';
  const presetMap = {
    '谁请喝奶茶': { kind: 'task', action: '请大家喝奶茶', statement: `由${w}请大家喝奶茶` },
    '谁来洗牌发牌': { kind: 'task', action: '负责洗牌发牌', statement: `由${w}负责洗牌发牌` },
    '谁表演个才艺': { kind: 'task', action: '表演个才艺', statement: `由${w}表演个才艺` },
    '下局谁先出': { kind: 'order', action: '下局先出牌', statement: `下局由${w}先出牌` },
    '谁去拿零食': { kind: 'task', action: '去拿零食', statement: `由${w}去拿零食` }
  };
  if (presetMap[prompt]) return presetMap[prompt];
  const isOrder = /先出|先手|先发|先摸|首出|先开/.test(prompt);
  if (isOrder) {
    const statement = prompt.includes('谁') ? prompt.replace(/谁/, `由${w}`) : `${prompt}，锁定${w}`;
    const action = prompt.replace(/由?谁来?/, '').trim() || '率先出牌';
    return { kind: 'order', action, statement };
  }
  const action = prompt.replace(/^由?谁(?:来|去)?/, '').replace(/谁/g, '').trim() || prompt;
  const statement = prompt.includes('谁') ? prompt.replace(/由?谁/, `由${w}`) : `由${w}${action}`;
  return { kind: 'task', action, statement };
}

function pickPack(bucket, poolObj) {
  const pack = voicePackId.value || 'jianghu';
  const arr = poolObj[pack] || poolObj.jianghu || poolObj.classic || [];
  return pickNoRepeat(bucket, arr);
}

export function announceTool(tool, msg) {
  if (tool === 'roll_dice') {
    playSfx('dice');
    const dice = Array.isArray(msg.dice) && msg.dice.length ? msg.dice.map(Number) : [Number(msg.sum) || 1];
    const count = dice.length;
    const sum = Number(msg.sum) || dice.reduce((a, b) => a + b, 0);
    const maxSum = count * 6;
    const minSum = count;
    const allSame = count >= 2 && dice.every((v) => v === dice[0]);
    const isMax = sum === maxSum;
    const isMin = sum === minSum;
    const isBig = sum >= Math.ceil(count * 4.5);
    const isSmall = sum <= Math.floor(count * 2.5);
    const a = msg.actorName || '玩家';

    const rollPhrase =
      count === 3 && allSame
        ? `摇出三个${dice[0]}豹子，合计${sum}点`
        : count === 2 && allSame
        ? `摇出一对${dice[0]}，合计${sum}点`
        : count >= 2
        ? `${count}颗骰子摇出${sum}点`
        : `摇出了${sum}点`;

    const tier = isMax ? 'max' : isMin ? 'min' : allSame ? 'same' : isBig ? 'big' : isSmall ? 'small' : 'mid';
    const pools = {
      max: {
        jianghu: [`满点天花板！${a}${rollPhrase}，这手气简直逆天了！`, `哇塞！${a}${rollPhrase}，满分欧皇实至名归！`],
        roast: [`满点${sum}点！${a}${rollPhrase}，快检查骰子是不是灌铅了！`, `离谱！${a}直接${rollPhrase}，把全年运气全花光了吧！`],
        drama: [`欧皇降世！${a}${rollPhrase}，直接拉满遥遥领先！`, `家人们快膜拜！${a}${rollPhrase}，原地起飞！`],
        hype: [`巅峰满点诞生！${a}${rollPhrase}，震撼全场！`, `不可思议的满点！${a}${rollPhrase}！`],
        classic: [`满点！${a}${rollPhrase}`]
      },
      min: {
        jianghu: [`哈哈哈保底啦！${a}${rollPhrase}，也算一种反向欧皇！`, `${a}${rollPhrase}，最小点数成功避开所有大点！`],
        roast: [`哈哈哈${a}${rollPhrase}，建议先去洗把脸再来摇！`, `绝了！${a}精准摇出最小点，${rollPhrase}，手气有点凉啊！`],
        drama: [`汗流浃背了吧老弟！${a}${rollPhrase}，反向满贯达成！`, `家人们笑不活了，${a}${rollPhrase}，主打一个精准垫底！`],
        hype: [`戏剧性拉满！${a}${rollPhrase}，开出全场最小点数！`],
        classic: [`最小点！${a}${rollPhrase}`]
      },
      same: {
        jianghu: [`好手气！${a}${rollPhrase}，整齐划一！`, `漂亮！${a}${rollPhrase}，这都能摇到一起！`],
        roast: [`哎哟不错哦！${a}${rollPhrase}，这手抖得挺有节奏！`, `有点东西！${a}${rollPhrase}，差点以为你出老千了！`],
        drama: [`家人们快看奇观！${a}${rollPhrase}，主打一个默契！`, `尊嘟假嘟？${a}${rollPhrase}，手气有点玄学在身上！`],
        hype: [`精准同步！${a}${rollPhrase}！`],
        classic: [`${a}${rollPhrase}`]
      },
      big: {
        jianghu: [`${a}${rollPhrase}！大手气，红红火火！`, `漂亮！${a}${rollPhrase}，高分领先谁敢来比？`],
        roast: [`${a}${rollPhrase}，这手气挺旺啊，快看看骰子有没有猫腻！`, `好家伙，${a}${rollPhrase}，运气全用在这上面了吧！`],
        drama: [`欧皇附体！${a}${rollPhrase}，气势直接起飞！`, `漂亮家人们！${a}${rollPhrase}，这手气顶呱呱！`],
        hype: [`高点来袭！${a}${rollPhrase}！`],
        classic: [`${a}${rollPhrase}`]
      },
      small: {
        jianghu: [`${a}${rollPhrase}，这点数有点迷你啊！`, `哈哈哈，${a}${rollPhrase}，重在参与！`],
        roast: [`${a}${rollPhrase}，手气稍微有点凉啊兄弟！`, `${a}${rollPhrase}，看来是在攒人品憋大招呢！`],
        drama: [`${a}${rollPhrase}，小巧精致主打一个佛系！`, `家人们快看，${a}${rollPhrase}，把好运留给打牌吧！`],
        hype: [`骰子落定！${a}${rollPhrase}！`],
        classic: [`${a}${rollPhrase}`]
      },
      mid: {
        jianghu: [`骰子停稳，${a}${rollPhrase}，中规中矩！`, `${a}${rollPhrase}，稳稳当当不偏不倚！`],
        roast: [`${a}${rollPhrase}，不赢不输主打一个端水大师！`, `${a}${rollPhrase}，不多不少刚刚好，看下一位怎么摇！`],
        drama: [`家人们看好了，${a}${rollPhrase}，情绪相当稳定！`, `${a}${rollPhrase}，四平八稳看谁能超过他！`],
        hype: [`命运点数揭晓！${a}${rollPhrase}！`],
        classic: [`${a}${rollPhrase}`]
      }
    };
    speakText(pickPack(`tool_dice_${tier}`, pools[tier]));
  } else if (tool === 'draw_dealer') {
    playSfx('fanfare');
    const w = msg.winnerName || '玩家';
    const isRepeat = Boolean(msg.isRepeatDealer);
    const pool = isRepeat
      ? {
          jianghu: [`哈哈还是${w}！蝉联本局庄家，连庄手气挡不住！`, `宝座纹丝不动！${w}继续连庄坐镇！`],
          roast: [`好家伙又是${w}！连庄宝座焊死在你身上了吧！`, `兜兜转转还是${w}坐庄，大家继续重点关照他！`],
          drama: [`尊嘟假嘟？又是${w}蝉联庄家，这位置非你莫属了！`, `家人们快看，${w}强势连庄，遥遥领先！`],
          hype: [`蝉联庄位！${w}强势连庄，继续掌控全场！`],
          classic: [`${w}蝉联本局庄家`]
        }
      : {
          jianghu: [`恭喜${w}抽中本局庄家，掌舵开局！`, `花落${w}家！有请新庄家发号施令！`, `新庄家诞生！${w}气势如虹，开干！`],
          roast: [`天选之子诞生！恭喜${w}喜提庄家，大家快盯着他！`, `哈哈，${w}坐庄啦，全桌火力记得集中瞄准他！`],
          drama: [`尊贵的庄家大人${w}驾到，全员起立迎接！`, `家人们快鼓掌！${w}喜提庄家宝座，遥遥领先！`],
          hype: [`庄家席位揭晓！有请${w}登台坐庄！`, `荣耀加冕！${w}正式接管本局庄位！`],
          classic: [`恭喜${w}抽中本局庄家`]
        };
    speakText(pickPack(isRepeat ? 'tool_dealer_rep' : 'tool_dealer', pool));
  } else if (tool === 'rotate_dealer') {
    playSfx('coin');
    const w = msg.winnerName || '下家';
    speakText(
      pickPack('tool_rotate', {
        jianghu: [`顺时针轮庄！本局有请${w}接棒坐庄！`, `风水轮流转，庄位来到${w}啦，请发牌！`],
        roast: [`顺时针交接完毕！${w}上岗坐庄，大家记得重点照顾！`, `轮到${w}当庄啦，请开始你的表演！`],
        drama: [`交接仪式完成！有请新庄家${w}霸气登场！`, `庄位顺移给到${w}，这把给我稳稳拿捏！`],
        hype: [`庄位顺时针轮转！${w}正式接管本局庄位！`],
        classic: [`顺时针轮庄，现在由${w}坐庄`]
      })
    );
  } else if (tool === 'roulette') {
    playSfx('fanfare');
    const w = msg.winnerName || '玩家';
    const { kind, action, statement } = parseRouletteOutcome(msg.prompt, w);
    const pool =
      kind === 'order'
        ? {
            jianghu: [`转盘停稳！${statement}，请亮出你的第一手！`, `先手签落定！${statement}，祝你旗开得胜！`],
            roast: [`点名结束！${statement}，可别盯着牌想半天哦！`, `命运指针停在了${w}！${statement}，出牌手别抖啊！`],
            drama: [`命运指针落地！${statement}，气势给我拿出来！`, `聚光灯给到${w}！${statement}，直接带飞全场！`],
            hype: [`先手权归属揭晓！${statement}，抢占先机！`],
            classic: [`转盘结果：${statement}`]
          }
        : {
            jianghu: [`点名结果出炉！${statement}，愿玩服输哦！`, `命运指针停在了${w}！快去${action}，大家快鼓掌！`],
            roast: [`命运转盘停下啦！${statement}，想赖账可不行哦！`, `哈哈哈跑不掉啦！转盘锁定${w}，赶紧${action}吧！`],
            drama: [`家人们快看天选幸运儿诞生！${statement}，不许反悔哦！`, `命运的齿轮转动了！${w}逃不掉啦，快去${action}！`],
            hype: [`命运转盘终极裁决！${statement}，全场欢呼！`],
            classic: [`转盘结果：${statement}`]
          };
    speakText(pickPack(`tool_roulette_${kind}`, pool));
  } else if (tool === 'shuffle_seats') {
    playSfx('fanfare');
    speakText(
      pickPack('tool_shuffle', {
        jianghu: ['大风吹！全桌抓阄换座完毕，快看看你的新对家！', '风水轮流转！座位已随机重排，手气统统洗牌！'],
        roast: ['大风吹起！座位重新洗牌，手气臭的赶紧趁机换个风水！', '全员搬家完毕！快瞅瞅这回是谁坐你下家卡你牌！'],
        drama: ['家人们大风吹来啦！全桌重新抓阄排位，命运重新洗牌！', '全体起立大挪移！新对家新上家，这把给我支棱起来！'],
        hype: ['牌桌阵型重组！全员随机抓阄换座完成，新对局蓄势待发！'],
        classic: ['大风吹随机换座已完成，请按新座次就位']
      })
    );
  } else if (tool === 'countdown') {
    playSfx('bell');
    const a = msg.actorName || '牌友';
    const sec = msg.seconds || 30;
    speakText(
      pickPack('tool_countdown', {
        jianghu: [`${a}发起${sec}秒出牌倒计时，快出牌啦！`],
        roast: [`${a}实在等不下去了，开启${sec}秒催牌倒计时！`],
        drama: [`全桌警报！${a}拉响${sec}秒出牌倒计时，汗流浃背了吧！`],
        hype: [`读秒启动！${sec}秒出牌倒计时开始！`],
        classic: [`开启${sec}秒出牌倒计时`]
      })
    );
  } else if (tool === 'countdown_done') {
    playSfx('siren');
    speakText(
      pickPack('tool_countdown_done', {
        jianghu: ['时间到！快出牌啦，花儿都要谢了！'],
        roast: ['时间到啦！别憋大招了，再不出牌要判负了哦！'],
        drama: ['滴滴滴时间到！快把你手里那张牌拍桌子上！'],
        hype: ['倒计时结束！请立即亮出你的决胜一手！'],
        classic: ['倒计时结束，请尽快出牌']
      })
    );
  }
}

export function announceTaunt(actorName, text, voiceKey = '', sfxKey = '') {
  // Independent wild random surprise line speaks its own funny text directly!
  if (voiceKey === 'wild') {
    playSfx(sfxKey || 'fanfare');
    if (text) speakTextDelayed(text, 130);
    return text || '';
  }
  const resolvedSfx = sfxKey || TAUNT_SFX_MAP[voiceKey] || 'bell';
  playSfx(resolvedSfx);
  const pack = voicePackId.value || 'jianghu';
  if (voiceKey && TAUNT_POOLS[voiceKey]) {
    const line = pickNoRepeat(`taunt_${voiceKey}`, TAUNT_POOLS[voiceKey][pack] || TAUNT_POOLS[voiceKey].jianghu);
    speakTextDelayed(line, 130);
    return line;
  }
  const fallback = text ? `${actorName}说：${text}` : '';
  if (fallback) speakTextDelayed(fallback, 130);
  return text || fallback;
}

export function announcePoke(actorName, targetName, propType = 'hurry', combo = 1) {
  const sfxByProp = { hurry: 'bell', tomato: 'splat', egg: 'splat', bomb: 'bomb', flower: 'flower', cheers: 'cheers' };
  playSfx(sfxByProp[propType] || 'splat');
  const a = actorName || '牌友';
  const t = targetName || '对手';
  const c = Number(combo) || 1;
  if (c >= 3 && (c === 3 || c === 5 || c === 10 || c % 5 === 0)) {
    const line = pickNoRepeat('poke_combo', [
      `${a}疯狂${c}连击${t}！太狠啦！`,
      `住手啊！${a}对${t}打出了${c}连暴击！`,
      `火力全开！${a}连续${c}发轰炸${t}，根本停不下来！`,
      `${t}已经招架不住了，${a}达成${c}连击成就！`
    ]);
    speakTextDelayed(line, 120);
    return line;
  }
  if (c > 1 && c < 3) return `${a}对${t}连续出手 ×${c}`;

  const lineMap = {
    hurry: {
      jianghu: [`快点吧，花儿都谢了！${a}催${t}出牌！`, `${t}别墨迹啦，${a}都快把桌布抠破了！`, `闹钟响啦！${a}紧急催促${t}抓紧出牌！`],
      roast: [`${t}别装深沉了，${a}等得都要睡着啦！`, `${a}问${t}是不是把牌忘在家里了，快出！`, `${t}出牌慢过树懒，${a}给你送了个大闹钟！`],
      drama: [`家人们快催催${t}，${a}等得头都要秃了！`, `${a}给${t}疯狂敲闹钟，快点出牌别演啦！`, `汗流浃背了吧${t}，${a}已经急得跳脚了！`],
      hype: [`倒计时警告！${a}催促${t}立刻出牌！`, `时间警报拉响！${a}向${t}发起极速施压！`],
      classic: [`${a}催${t}快点出牌`]
    },
    tomato: {
      jianghu: [`啪叽！${a}朝${t}砸了个大番茄！`, `精准投掷！${a}送给${t}一颗爆汁大番茄！`, `哎呀！${t}脸上多了${a}扔的番茄印！`],
      roast: [`${t}接稳了，${a}送你一记满脸番茄酱！`, `${a}觉得${t}出牌太气人，顺手砸了个烂番茄！`, `好准的准头！${a}一番茄糊了${t}一脸！`],
      drama: [`啪叽糊脸！${a}给${t}免费敷了个番茄面膜！`, `绝绝子！${a}远程一记大番茄精准击中${t}！`, `伤害不大侮辱拉满！${a}朝${t}扔出爆汁番茄！`],
      hype: [`精准命中！${a}扔出番茄暴击${t}！`, `百步穿杨！${a}番茄直击${t}面门！`],
      classic: [`${a}向${t}扔了番茄`]
    },
    egg: {
      jianghu: [`哎呀！${a}给${t}扔了个臭鸡蛋！`, `啪嗒！${a}一枚鸡蛋精准落到${t}头上！`, `小心头顶！${a}朝${t}抛出一颗臭鸡蛋！`],
      roast: [`${t}头上开花啦，${a}刚刚砸了个鸡蛋！`, `${a}怕${t}饿着，免费送了颗荷包蛋糊脸上！`, `西红柿炒蛋安排上，${a}又给${t}丢了个蛋！`],
      drama: [`好家伙！${a}一发鸡蛋正中${t}脑门，直接变成荷包蛋！`, `家人们快看，${a}给${t}现场表演高空抛蛋！`, `啪叽一下！${t}惨遭${a}臭鸡蛋袭击！`],
      hype: [`空中打击！${a}投掷鸡蛋命中${t}！`, `完美弧线！${a}鸡蛋精准打击${t}！`],
      classic: [`${a}向${t}扔了鸡蛋`]
    },
    bomb: {
      jianghu: [`轰隆！${a}朝${t}丢了一颗大炸弹！`, `卧倒！${a}往${t}座位上空投了一枚炸弹！`, `好响！${a}一发炸弹把${t}震飞了！`],
      roast: [`${t}头发都炸立起来了，${a}也太不讲武德了！`, `${a}直接给${t}安排了一颗大礼炮，炸得冒烟！`, `${t}快躲开，${a}的炸弹专挑你扔！`],
      drama: [`轰他丫的！${a}给${t}来了一发超强爆破！`, `芭比Q了${t}，${a}往你脸上丢了颗大炸弹！`, `给我起飞！${a}炸弹精准点名${t}！`],
      hype: [`高能轰炸！${a}对${t}发起炸弹打击！`, `致命爆破！${a}炸弹正面轰击${t}！`],
      classic: [`${a}向${t}丢了炸弹`]
    },
    flower: {
      jianghu: [`${a}给${t}送上一朵小红花，这手漂亮！`, `鲜花配英雄！${a}夸${t}这把打得真靓！`, `${a}献花给${t}，满满的敬意！`],
      roast: [`哟，${a}给${t}献殷勤送鲜花啦！`, `${a}给${t}送玫瑰，这是想求轻虐吗？`, `好甜哦，${a}居然给${t}送起了小红花！`],
      drama: [`浪漫死了！${a}给${t}疯狂打call送玫瑰！`, `情绪价值拉满！${a}给${t}献上一束大鲜花！`, `尊嘟贴心！${a}送花夸赞${t}是全场最靓的仔！`],
      hype: [`鲜花致敬！${a}盛赞${t}的神操作！`, `掌声与鲜花！${a}向${t}表达最高敬意！`],
      classic: [`${a}送给${t}一朵鲜花`]
    },
    cheers: {
      jianghu: [`${a}找${t}碰一杯，牌桌情谊深！`, `叮当！${a}敬${t}一杯，越打越开心！`, `感情深一口闷！${a}拉着${t}干一杯！`],
      roast: [`${a}敬${t}一杯，先喝为敬，下把接着赢你！`, `${a}找${t}碰杯，喝迷糊了正好方便收分！`, `干杯！${a}祝${t}越喝越旺，越打越送！`],
      drama: [`干杯干杯！${a}和${t}贴贴碰一杯，快乐起飞！`, `气氛到位！${a}举杯敬${t}，今晚不醉不归！`, `好兄弟碰一个！${a}和${t}牌桌情谊满分！`],
      hype: [`干杯致意！${a}与${t}举杯同庆！`, `英雄惜英雄！${a}与${t}豪情碰杯！`],
      classic: [`${a}与${t}碰杯`]
    }
  };
  const chosen = pickPack(`poke_${propType}`, lineMap[propType] || lineMap.hurry);
  speakTextDelayed(chosen, 130);
  return chosen;
}

export function announceTakeover(actorName, takeoverType = 'king_bomb', fallbackTitle = '超级霸屏') {
  const sfxMap = {
    king_bomb: 'bomb',
    gold_rain: 'fanfare',
    spring_bloom: 'flower',
    tomato_storm: 'splat',
    lightning_hurry: 'bell',
    grand_fireworks: 'fanfare'
  };
  playSfx(sfxMap[takeoverType] || 'fanfare');
  const a = actorName || '牌友';
  const map = {
    king_bomb: {
      jianghu: [`王炸霸屏！${a}掀桌子啦，全场起立避让！`, `核爆警报！${a}丢出超级王炸，震得桌子都在晃！`, `太狠了！${a}启动王炸清场模式，谁敢硬接？`],
      roast: [`${a}直接丢核弹霸屏了，这把谁顶得住啊！`, `完了完了，${a}已经彻底打红眼，直接核平牌桌！`, `${a}放王炸霸屏了，大家快抱紧自己的积分！`],
      drama: [`全员起立！${a}超级王炸霸屏，给我狠狠炸飞！`, `家人们快躲开！${a}把核武器搬上牌桌啦！`, `震碎屏幕！${a}释放毁天灭地王炸特效！`],
      hype: [`核能警告！${a}释放超级王炸，震撼全场！`, `终极大招降临！${a}核爆级王炸席卷牌桌！`],
      classic: [`${a}释放王炸霸屏！`]
    },
    gold_rain: {
      jianghu: [`牌王降临！${a}撒起满屏金币雨，今天好运挡不住！`, `金光闪闪！${a}开启全屏金币风暴！`],
      roast: [`${a}飘了飘了，直接开启土豪金币雨霸屏！`, `${a}撒起金币雨，今晚夜宵稳妥妥你买单！`],
      drama: [`金色风暴！${a}撒起满屏金币雨，接住这波泼天好运！`, `金色传说降临！${a}好运直接遥遥领先！`],
      hype: [`金色传说！${a}引爆全屏金币风暴！`, `荣耀时刻！${a}开启冠军级黄金盛宴！`],
      classic: [`${a}发起金币雨霸屏`]
    },
    spring_bloom: {
      jianghu: [`满屏樱花盛开！${a}春天清场，赢得优雅！`, `春风得意马蹄疾！${a}放起满屏花雨庆祝！`],
      roast: [`${a}放起春天花雨，伤害性不大，侮辱性极强！`, `赢了还放樱花雨，${a}真是把优雅和扎心玩明白了！`],
      drama: [`美呆了家人们！${a}春天花雨霸屏，赢麻了还这么浪漫！`, `${a}优雅清场！直接把牌桌变成偶像剧现场！`],
      hype: [`绝美春天！${a}点亮全场樱花盛典！`, `华丽零封！${a}绽放史诗级春天花海！`],
      classic: [`${a}发起春天花雨霸屏`]
    },
    tomato_storm: {
      jianghu: [`啪叽啪叽！${a}发动满屏番茄风暴，快躲开！`, `菜市场大甩卖啦！${a}狂扔一筐番茄鸡蛋！`],
      roast: [`全屏番茄糊脸！${a}发起无差别蔬菜轰炸！`, `好家伙，${a}把一整车烂番茄全砸过来了！`],
      drama: [`啪叽啪叽！${a}发动满屏番茄鸡蛋轰炸，可以炒盘西红柿炒蛋了！`, `救命啊家人们，${a}把屏幕砸成了番茄酱！`],
      hype: [`番茄风暴降临！${a}瞬间淹没全场屏幕！`],
      classic: [`${a}发起番茄风暴霸屏`]
    },
    lightning_hurry: {
      jianghu: [`全屏闪电警报！${a}喊你快出牌，花儿都要谢成干花了！`, `雷公电母来催牌啦！${a}已经等得不耐烦了！`],
      roast: [`全屏红色警报！${a}喊你别在牌桌上养老啦！`, `${a}召唤雷电催促慢吞吞的选手，赶紧出牌！`],
      drama: [`雷电法王${a}上线！再不出牌闪电就要劈下来啦！`, `十万伏特催促！${a}喊你一秒钟内立刻出牌！`],
      hype: [`红色警报！${a}启动雷电倒计时催牌！`],
      classic: [`${a}全屏闪电催牌！`]
    },
    grand_fireworks: {
      jianghu: [`${a}承包了今晚的豪华烟花，祝全桌把把天胡！`, `砰砰砰！${a}放起漫天礼花，气氛直接拉满！`],
      roast: [`${a}放起豪华礼花，看来今晚准备请大家喝奶茶了！`, `好家伙，${a}赢个牌搞得像过年放烟花一样隆重！`],
      drama: [`过年啦过年啦！${a}放起满屏豪华大烟花，排面直接拉满！`, `璀璨夜空！${a}豪放礼花，祝大家全部暴富！`],
      hype: [`盛大烟花盛典！${a}点燃整片牌桌夜空！`],
      classic: [`${a}发起豪华烟花霸屏`]
    }
  };
  const chosen = map[takeoverType] ? pickPack(`takeover_${takeoverType}`, map[takeoverType]) : `${a}发动${fallbackTitle}，全场高能！`;
  speakTextDelayed(chosen, 150);
  return chosen;
}
