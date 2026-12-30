// ============================================================
// CHARACTERFUL VOICE PACKS + MEGA RANDOM SPEECH POOL + WEB AUDIO FOLEY
// Zero external MP3s, ultra-fast in China, works in mobile browsers
// ============================================================

const VOICE_PACK_KEY = 'poker_cn_voice_pack_v2';
const VOICE_ENABLED_KEY = 'poker_cn_voice_on_v2';
const VOICE_TTS_KEY = 'poker_cn_tts_enabled_v1';

export const VOICE_PACKS = [
  {
    id: 'jianghu',
    emoji: '🀄',
    name: '牌室江湖腔',
    badge: '江湖',
    desc: '幽默接地气，海量牌桌金句不重样',
    rate: 1.08,
    pitch: 1.05,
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
    badge: '互怼',
    desc: '朋友局专用，阴阳怪气爆笑吐槽',
    rate: 1.13,
    pitch: 1.14,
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
    badge: '热梗',
    desc: '全网爆梗发疯文学，情绪价值直接拉满',
    rate: 1.11,
    pitch: 1.12,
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
    name: '赌神解说腔',
    badge: '解说',
    desc: '气场全开，电竞级高燃播报',
    rate: 1.04,
    pitch: 0.88,
    samples: [
      '全场目光聚焦！赌神发力，这一手直接引爆牌桌！',
      '冠军级操作！现场观众全部起立鼓掌！',
      '惊天逆转就在一瞬之间，谁才是今晚的终极王者！',
      '高能时刻开启！全员系好安全带，准备迎接暴击！'
    ]
  },
  {
    id: 'classic',
    emoji: '📢',
    name: '简洁报分腔',
    badge: '简洁',
    desc: '干脆利落只报分，不废话',
    rate: 1.08,
    pitch: 1.0,
    samples: [
      '简洁报分模式已开启，清爽播报每一笔得分。',
      '记分语音就绪，祝各位牌局愉快。'
    ]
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
    }
  },
  {
    key: 'bomb',
    emoji: '💣',
    label: '炸弹预警',
    sfx: 'bomb',
    lines: {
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
    }
  },
  {
    key: 'mock',
    emoji: '🤣',
    label: '闭眼乱杀',
    sfx: 'fanfare',
    lines: {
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
    }
  },
  {
    key: 'mercy',
    emoji: '🙏',
    label: '大佬轻虐',
    sfx: 'undo',
    lines: {
      jianghu: [
        '各位大佬手下留情，给条活路吧！',
        '这牌烂得我手机都想关机了…',
        '轻点虐啊兄弟们，给我留点底裤！',
        '今天纯属重在参与，大家开心就好！',
        '谁给我发的一手破牌，我要申请重开！'
      ],
      roast: [
        '别炸了别炸了，再炸我只能去洗碗抵债了！',
        '你们针对我一个人干嘛？我是来做公益的吗！',
        '行行好吧各位，我已经快输成负翁了！',
        '再赢我就不跟你们玩了，哼！',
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
        '陷入绝境，发出了求饶信号！',
        '危急时刻！选手请求全场手下留情！',
        '背水一战！能否迎来奇迹翻盘？',
        '连遭重创，亟需一波逆风翻盘！'
      ],
      classic: ['各位手下留情！', '这把牌太差了，轻点打！']
    }
  },
  {
    key: 'bluff',
    emoji: '🕵️',
    label: '别演了！',
    sfx: 'tap',
    lines: {
      jianghu: [
        '嘴角都压不住了还装牌烂，影帝就是你！',
        '别演了兄弟，你手里肯定憋着大牌呢！',
        '眼神已经出卖你了，肯定藏着炸弹！',
        '哼哼，越说牌烂的人，一会赢钱越狠！'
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
    }
  },
  {
    key: 'sweat',
    emoji: '💦',
    label: '汗流浃背',
    sfx: 'splat',
    lines: {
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
    }
  },
  {
    key: 'luck',
    emoji: '🧧',
    label: '锦鲤附体',
    sfx: 'flower',
    lines: {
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
    }
  },
  {
    key: 'tea',
    emoji: '🧋',
    label: '请喝奶茶',
    sfx: 'cheers',
    lines: {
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
    }
  },
  {
    key: 'cheers',
    emoji: '🍻',
    label: '全桌干杯',
    sfx: 'cheers',
    lines: {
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
    }
  },
  {
    key: 'double',
    emoji: '🔥',
    label: '下把翻倍',
    sfx: 'coin',
    lines: {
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
        '梭哈精神不能丢，下把分数统统翻倍！'
      ],
      hype: [
        '战火升级！下一局正式进入双倍高能模式！',
        '超级加倍开启！决胜时刻一触即发！',
        '高额倍率来袭！这一局将决定最终霸主！'
      ],
      classic: ['下一把翻倍！', '下局加倍计分！']
    }
  }
];

// Independent surprise random voice lines for "🎲 随机整活喊一句"
export const WILD_RANDOM_LINES = [
  { emoji: '🃏', sfx: 'fanfare', text: '听说长得帅的人这把都能抓到王炸，我先摸为敬！' },
  { emoji: '⚡', sfx: 'bell', text: '友情提醒：打牌不积极，思想有问题，快点出牌！' },
  { emoji: '🤡', sfx: 'splat', text: '小丑竟是我自己？不可能，下把绝对翻盘！' },
  { emoji: '💰', sfx: 'coin', text: '财神到！财神到！今天的分全往我兜里跑！' },
  { emoji: '💣', sfx: 'bomb', text: '咳咳，清清嗓子，等会儿炸得你们怀疑人生！' },
  { emoji: '🧠', sfx: 'tap', text: '算牌大师上线，你们手里剩什么牌我早就记下来了！' },
  { emoji: '🐼', sfx: 'flower', text: '情绪稳定，不骄不躁，输了就笑，赢了就叫！' },
  { emoji: '🔥', sfx: 'coin', text: '刚才都是让着你们的，现在我要拿出真正实力了！' },
  { emoji: '🧋', sfx: 'cheers', text: '打牌可以输，气势不能输，今晚谁请喝奶茶？' },
  { emoji: '🕵️', sfx: 'tap', text: '我怀疑有人在偷偷记牌，但我没有证据！' },
  { emoji: '🚀', sfx: 'quake_boom', text: '全体起立！迎接本桌最靓的牌神登场！' },
  { emoji: '😂', sfx: 'splat', text: '别看我分低，我这是在蓄力憋一波惊天大反转！' },
  { emoji: '🧧', sfx: 'flower', text: '接好运接好运！把把顺子连对加炸弹！' },
  { emoji: '🐢', sfx: 'bell', text: '出牌速度堪比树懒，再不出牌我都快睡着啦！' },
  { emoji: '🏆', sfx: 'fanfare', text: '今天的冠军奖杯，我已经提前擦干净等它回家了！' },
  { emoji: '🎭', sfx: 'tap', text: '你们演得太像了，差点就信了你们真的没好牌！' },
  { emoji: '🐟', sfx: 'undo', text: '咸鱼躺平模式启动，今天主打一个陪伴与重在参与！' },
  { emoji: '🎆', sfx: 'fireworks', text: '这局精彩得简直可以载入咱们朋友圈史册！' }
];

function safeGet(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

// Anti-repeat smart picker: never speaks the exact same line twice in a row per bucket
const lastPickedMap = new Map();
function pickFresh(bucket, arr) {
  if (!Array.isArray(arr) || !arr.length) return '';
  if (arr.length === 1) return arr[0];
  const lastIdx = lastPickedMap.get(bucket);
  let idx = Math.floor(Math.random() * arr.length);
  if (idx === lastIdx) {
    idx = (idx + 1 + Math.floor(Math.random() * (arr.length - 1))) % arr.length;
  }
  lastPickedMap.set(bucket, idx);
  return arr[idx];
}

export function pickRandomWildLine() {
  return pickFresh('wild_random', WILD_RANDOM_LINES);
}

let currentPackId = safeGet(VOICE_PACK_KEY) || 'jianghu';
if (!VOICE_PACKS.some((p) => p.id === currentPackId)) currentPackId = 'jianghu';
// Always default OFF on fresh page entry: iOS/WeChat WebView blocks async speechSynthesis
// until the user explicitly taps to enable audio in this session.
let soundEnabled = false;
let ttsEnabled = safeGet(VOICE_TTS_KEY) !== '0';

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
  if (soundEnabled) {
    unlockAudio(ttsEnabled);
  } else if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
}
export function isTtsEnabled() { return ttsEnabled; }
export function setTtsEnabled(val) {
  ttsEnabled = Boolean(val);
  safeSet(VOICE_TTS_KEY, ttsEnabled ? '1' : '0');
  if (!ttsEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  } else if (ttsEnabled && soundEnabled) {
    unlockAudio(true);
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

// Unlock Web Audio & Speech on user tap (crucial for iOS Safari & WeChat WKWebView)
let unlocked = false;
let speechUnlocked = false;
export function unlockAudio(withSpeech = false) {
  try {
    const ctx = getCtx();
    if (ctx && (!unlocked || ctx.state === 'suspended')) {
      unlocked = true;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.01);
    }
  } catch (_) {}

  if (withSpeech && !speechUnlocked && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    speechUnlocked = true;
    try {
      window.speechSynthesis.getVoices?.();
      window.speechSynthesis.resume?.();
    } catch (_) {}
  }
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
      noiseBurst(ctx, { start: t, dur: 0.035, filterFreq: 3200, vol: 0.12 });
      tone(ctx, { type: 'triangle', freq: 1850, freqEnd: 1200, start: t, dur: 0.04, vol: 0.055 });
      noiseBurst(ctx, { start: t + 0.065, dur: 0.03, filterFreq: 3600, vol: 0.1 });
      tone(ctx, { type: 'triangle', freq: 2150, freqEnd: 1450, start: t + 0.065, dur: 0.05, vol: 0.06 });
    } else if (kind === 'coin') {
      const notes = [988, 1318, 1568, 2093];
      notes.forEach((f, idx) => {
        tone(ctx, { type: 'triangle', freq: f, freqEnd: f * 1.02, start: t + idx * 0.055, dur: 0.16, vol: 0.08 });
      });
    } else if (kind === 'bomb') {
      tone(ctx, { type: 'sine', freq: 155, freqEnd: 34, start: t, dur: 0.42, vol: 0.24 });
      tone(ctx, { type: 'sawtooth', freq: 95, freqEnd: 28, start: t, dur: 0.28, vol: 0.12 });
      noiseBurst(ctx, { start: t, dur: 0.38, filterFreq: 520, filterType: 'lowpass', vol: 0.24 });
      noiseBurst(ctx, { start: t + 0.03, dur: 0.22, filterFreq: 1800, filterType: 'bandpass', vol: 0.12 });
    } else if (kind === 'splat') {
      tone(ctx, { type: 'sawtooth', freq: 380, freqEnd: 78, start: t, dur: 0.16, vol: 0.11 });
      noiseBurst(ctx, { start: t + 0.02, dur: 0.14, filterFreq: 950, filterType: 'bandpass', vol: 0.18 });
      tone(ctx, { type: 'sine', freq: 190, freqEnd: 95, start: t + 0.08, dur: 0.09, vol: 0.08 });
    } else if (kind === 'bell') {
      [0, 0.15].forEach((offset) => {
        tone(ctx, { type: 'sine', freq: 1396, start: t + offset, dur: 0.22, vol: 0.1 });
        tone(ctx, { type: 'sine', freq: 2792, start: t + offset, dur: 0.14, vol: 0.05 });
      });
    } else if (kind === 'flower') {
      [523, 659, 784, 1046, 1318].forEach((f, idx) => {
        tone(ctx, { type: 'sine', freq: f, start: t + idx * 0.045, dur: 0.24, vol: 0.065 });
      });
    } else if (kind === 'cheers') {
      tone(ctx, { type: 'sine', freq: 2480, start: t, dur: 0.32, vol: 0.08 });
      tone(ctx, { type: 'sine', freq: 3720, start: t, dur: 0.24, vol: 0.05 });
      tone(ctx, { type: 'sine', freq: 2630, start: t + 0.04, dur: 0.28, vol: 0.06 });
    } else if (kind === 'dice') {
      [0, 0.065, 0.135, 0.22, 0.32].forEach((offset, i) => {
        noiseBurst(ctx, { start: t + offset, dur: 0.028, filterFreq: 2100 + i * 240, vol: 0.11 - i * 0.014 });
        tone(ctx, { type: 'triangle', freq: 520 + i * 95, freqEnd: 320, start: t + offset, dur: 0.032, vol: 0.045 });
      });
    } else if (kind === 'tick') {
      tone(ctx, { type: 'triangle', freq: 920, freqEnd: 600, start: t, dur: 0.025, vol: 0.05 });
    } else if (kind === 'fanfare' || kind === 'fireworks') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        tone(ctx, { type: 'triangle', freq: f, start: t + idx * 0.075, dur: 0.36, vol: 0.085 });
      });
      if (kind === 'fireworks') {
        noiseBurst(ctx, { start: t + 0.15, dur: 0.35, filterFreq: 2400, filterType: 'bandpass', vol: 0.1 });
        noiseBurst(ctx, { start: t + 0.48, dur: 0.32, filterFreq: 2800, filterType: 'bandpass', vol: 0.09 });
      }
    } else if (kind === 'quake_boom') {
      tone(ctx, { type: 'sine', freq: 920, freqEnd: 240, start: t, dur: 0.18, vol: 0.09 });
      tone(ctx, { type: 'sine', freq: 140, freqEnd: 26, start: t + 0.16, dur: 0.58, vol: 0.28 });
      tone(ctx, { type: 'sawtooth', freq: 88, freqEnd: 24, start: t + 0.16, dur: 0.45, vol: 0.14 });
      noiseBurst(ctx, { start: t + 0.15, dur: 0.55, filterFreq: 380, filterType: 'lowpass', vol: 0.26 });
      noiseBurst(ctx, { start: t + 0.22, dur: 0.36, filterFreq: 1600, filterType: 'bandpass', vol: 0.14 });
    } else if (kind === 'jackpot_rain') {
      const scale = [784, 988, 1175, 1318, 1568, 1976, 2093, 2637];
      scale.forEach((f, i) => {
        tone(ctx, { type: 'triangle', freq: f, start: t + i * 0.055, dur: 0.22, vol: 0.075 });
      });
    } else if (kind === 'spring_harp') {
      const notes = [523, 587, 659, 784, 880, 1046, 1175, 1318, 1568];
      notes.forEach((f, i) => {
        tone(ctx, { type: 'sine', freq: f, start: t + i * 0.048, dur: 0.36, vol: 0.065 });
      });
    } else if (kind === 'splat_storm') {
      [0, 0.14, 0.29].forEach((offset, i) => {
        tone(ctx, { type: 'sawtooth', freq: 390 - i * 35, freqEnd: 72, start: t + offset, dur: 0.15, vol: 0.11 });
        noiseBurst(ctx, { start: t + offset + 0.015, dur: 0.14, filterFreq: 980, filterType: 'bandpass', vol: 0.16 });
      });
    } else if (kind === 'lightning_zap') {
      noiseBurst(ctx, { start: t, dur: 0.24, filterFreq: 2600, filterType: 'highpass', vol: 0.18 });
      tone(ctx, { type: 'sawtooth', freq: 1480, freqEnd: 180, start: t, dur: 0.22, vol: 0.11 });
      [0.2, 0.38].forEach((off) => {
        tone(ctx, { type: 'square', freq: 1180, freqEnd: 1520, start: t + off, dur: 0.13, vol: 0.06 });
      });
    }
  } catch (_) {}
}

// ============================================================
// SMART CHINESE SPEECH SYNTHESIS WITH LIVELY MICRO-VARIATION
// ============================================================
let cachedZhVoice = null;
function pickBestChineseVoice() {
  if (cachedZhVoice) return cachedZhVoice;
  try {
    const voices = window.speechSynthesis?.getVoices?.() || [];
    const zhVoices = voices.filter((v) => /zh|cmn|chinese/i.test(v.lang));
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

export function speakLine(text, { packId = currentPackId, rateDelta = 0, pitchDelta = 0, forceTts = false } = {}) {
  if (!soundEnabled || (!ttsEnabled && !forceTts) || !text) return;
  try {
    if (!('speechSynthesis' in window)) return;
    const pack = getVoicePack(packId);
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    const voice = pickBestChineseVoice();
    if (voice) utter.voice = voice;
    // Slight natural inflection variance for non-classic packs so it sounds livelier
    const jitterRate = pack.id === 'classic' ? 0 : (Math.random() - 0.5) * 0.06;
    const jitterPitch = pack.id === 'classic' ? 0 : (Math.random() - 0.5) * 0.09;
    utter.rate = Math.max(0.75, Math.min(1.45, pack.rate + rateDelta + jitterRate));
    utter.pitch = Math.max(0.7, Math.min(1.45, pack.pitch + pitchDelta + jitterPitch));
    utter.volume = 0.96;
    window.speechSynthesis.speak(utter);
  } catch (_) {}
}

export function previewVoicePack(packId) {
  const pack = getVoicePack(packId);
  const sfxMap = { hype: 'fanfare', roast: 'splat', drama: 'quake_boom', jianghu: 'coin', classic: 'chip' };
  playSfx(sfxMap[pack.id] || 'coin');
  const line = pickFresh(`preview_${pack.id}`, pack.samples || [pack.desc]);
  speakLine(line, { packId: pack.id });
}

// Helper to pick from a pack-keyed dictionary of arrays (falls back to jianghu)
function pickPackLine(bucket, map, packId) {
  const arr = map[packId] || map.jianghu || [];
  return pickFresh(`${bucket}_${packId}`, Array.isArray(arr) ? arr : [arr]);
}

// ============================================================
// CONTEXTUAL PERSONALITY ANNOUNCERS (MEGA RANDOM POOLS)
// ============================================================
export function announceTransferFx(tx, { getSeatName, potId, easterEgg }) {
  const items = tx?.items || [];
  if (!items.length) return;
  const pack = getVoicePack();
  const tag = tx.tag || '';
  const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;

  if (tag === '炸弹' || tag === '2v2炸弹') playSfx('bomb');
  else if (tag === '春天' || tag === '2v2双下' || easterEgg) playSfx('fanfare');
  else if (total >= 15 || (items.length === 1 && items[0].fromId === potId)) playSfx('coin');
  else playSfx('chip');

  // Easter egg (3+ streak or leader comeback) — always announce the actual score first, then celebrate!
  if (easterEgg) {
    let prefix = '';
    if (items.length === 1 && items[0].fromId !== potId && items[0].toId !== potId) {
      prefix = `${getSeatName(items[0].fromId)} 给 ${getSeatName(items[0].toId)} ${items[0].amount} 分，`;
    } else if (items.length === 1 && items[0].fromId === potId) {
      prefix = `${getSeatName(items[0].toId)} 收走锅底 ${items[0].amount} 分，`;
    } else if (items.length > 1 && items.every((x) => x.toId === items[0].toId)) {
      prefix = `${getSeatName(items[0].toId)} 通吃 ${total} 分，`;
    } else if (items.length === 2 && items[0].toId !== items[1].toId && items[0].fromId !== items[1].fromId) {
      prefix = `${getSeatName(items[0].toId)} 和 ${getSeatName(items[1].toId)} 搭档获胜，`;
    }
    const bonus =
      pack.id === 'roast'
        ? easterEgg.roastSpeech || easterEgg.speech
        : pack.id === 'hype'
        ? easterEgg.hypeSpeech || easterEgg.speech
        : pack.id === 'drama'
        ? easterEgg.dramaSpeech || easterEgg.speech
        : easterEgg.speech;
    setTimeout(() => speakLine(prefix + bonus), 160);
    return;
  }

  // Pot ante
  if (items.every((x) => x.toId === potId)) {
    if (items.length === 1) {
      const from = getSeatName(items[0].fromId);
      const line = pickPackLine('pot_ante_single', {
        jianghu: [
          `${from} 往锅底加注 ${total} 分，气势很足啊！`,
          `公池进账！${from} 投了 ${total} 分进锅底！`
        ],
        roast: [
          `${from} 往公池扔了 ${total} 分，看最后便宜谁！`,
          `${from} 主动给锅底加料 ${total} 分，老板大气！`
        ],
        drama: [
          `${from} 直接往公池加码 ${total} 分，大战一触即发！`,
          `家人们快看，${from} 给锅底添了 ${total} 分！`
        ],
        hype: [`${from} 向公池注入 ${total} 分！`],
        classic: [`${from} 往锅底投入 ${total} 分`]
      }, pack.id);
      setTimeout(() => speakLine(line), 120);
      return;
    }
    const perHead = items.every((x) => Number(x.amount) === Number(items[0].amount)) ? Number(items[0].amount) : null;
    const perTxt = perHead ? `每人 ${perHead} 分，` : '';
    const line = pickPackLine('pot_ante', {
      jianghu: [
        `全员下锅底！${perTxt}公池加码 ${total} 分，谁有本事端走？`,
        `锅底加料 ${total} 分，大奖池越滚越大啦！`,
        `全桌${perTxt}往锅里投了 ${total} 分，等会儿看谁能吃上这口肉！`,
        `公池又添 ${total} 分，各位大佬各凭本事来抢！`
      ],
      roast: [
        `全员又凑锅底 ${total} 分，看最后便宜了哪个老六！`,
        `${perTxt}公池进账 ${total} 分，感觉最后还是进榜一大哥口袋！`,
        `大伙凑了 ${total} 分锅底，有人已经开始两眼放光了！`,
        `锅底多了 ${total} 分，谁手软谁就白打工！`
      ],
      drama: [
        `家人们，${perTxt}公池直接加码 ${total} 分，这波含金量拉满了！`,
        `锅底暴涨 ${total} 分！谁端走谁就是今晚的天选之子！`,
        `全员上供 ${total} 分进公池，大战一触即发！`,
        `公池狂攒 ${total} 分，口水都要流出来了家人们！`
      ],
      hype: [
        `全员下底！锅底加码 ${total} 分，大战一触即发！`,
        `奖金池飙升 ${total} 分！决战号角已经吹响！`,
        `公池蓄能 ${total} 分！谁能一锤定音夺走大奖？`
      ],
      classic: [`全员下锅底，${perTxt}公池增加 ${total} 分`]
    }, pack.id);
    setTimeout(() => speakLine(line), 120);
    return;
  }

  // Pot sweep
  if (items.length === 1 && items[0].fromId === potId) {
    const w = getSeatName(items[0].toId);
    const amt = items[0].amount;
    const line = pickPackLine('pot_sweep', {
      jianghu: [
        `漂亮！${w} 一把端走全部锅底 ${amt} 分！`,
        `恭喜 ${w} 喜提满锅大奖 ${amt} 分，笑开花啦！`,
        `${w} 稳准狠出手，公池 ${amt} 分全收囊中！`,
        `真解气！${w} 直接连锅端走 ${amt} 分！`
      ],
      roast: [
        `${w} 笑得嘴都歪了，白捡锅底 ${amt} 分！`,
        `辛苦全桌凑了半天，全给 ${w} 做了嫁衣，收走 ${amt} 分！`,
        `${w} 端走 ${amt} 分锅底，今晚奶茶必须你请客！`,
        `好家伙，${w} 闷声发大财，一口吞掉 ${amt} 分！`
      ],
      drama: [
        `卧槽无情！${w} 直接端锅起飞，豪揽 ${amt} 分！`,
        `家人们快看，${w} 吃得盆满钵满，${amt} 分全进兜里！`,
        `${w} 遥遥领先！连锅带底 ${amt} 分全部拿捏！`,
        `天选欧皇 ${w} 上线，公池 ${amt} 分瞬间清零！`
      ],
      hype: [
        `一锤定音！${w} 豪揽锅底 ${amt} 分！`,
        `满贯收割！${w} 将全部 ${amt} 分奖池收入囊中！`,
        `封神时刻！${w} 强势清空锅底，狂收 ${amt} 分！`
      ],
      classic: [`${w} 收走锅底 ${amt} 分`]
    }, pack.id);
    setTimeout(() => speakLine(line), 150);
    return;
  }

  // Split pot (multiple winners sharing the public pot)
  if (items.length > 1 && items.every((x) => x.fromId === potId)) {
    const names = items.map((x) => getSeatName(x.toId)).join(' 和 ');
    const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;
    const line = pickPackLine('pot_split', {
      jianghu: [
        `见者有份！${names} 平分锅底，共分走 ${total} 分！`,
        `和气生财！${names} 联手平分了 ${total} 分公池锅底！`
      ],
      roast: [
        `好家伙居然打平了！${names} 一起瓜分锅底 ${total} 分，谁也没吃亏！`,
        `这波雨露均沾，${names} 把 ${total} 分锅底分得明明白白！`
      ],
      drama: [
        `家人们平局啦！${names} 默契平分锅底共 ${total} 分，主打一个和谐！`,
        `一人一半感情不散！${names} 共同拿下公池 ${total} 分！`
      ],
      hype: [
        `平分秋色！${names} 共同瓜分 ${total} 分锅底奖池！`,
        `势均力敌！${names} 平分公池 ${total} 分！`
      ],
      classic: [`${names} 平分锅底，共 ${total} 分`]
    }, pack.id);
    setTimeout(() => speakLine(line), 150);
    return;
  }

  // Single transfer
  if (items.length === 1) {
    const from = getSeatName(items[0].fromId);
    const to = getSeatName(items[0].toId);
    const amt = items[0].amount;

    if (tag === '炸弹') {
      const line = pickPackLine('tx_bomb', {
        jianghu: [
          `轰！一发炸弹，${from} 乖乖给 ${to} 奉上 ${amt} 分！`,
          `响亮！${to} 一炸定乾坤，收走 ${from} ${amt} 分！`,
          `躲都躲不开！${from} 硬吃一颗炸弹，交出 ${amt} 分给 ${to}！`,
          `炮火连天！${from} 被炸得晕头转向，转给 ${to} ${amt} 分！`,
          `漂亮的一炸！${to} 顺手从 ${from} 口袋掏走 ${amt} 分！`
        ],
        roast: [
          `${from} 被炸懵了，含泪转给 ${to} ${amt} 分！`,
          `${from} 头发都炸成爆炸头了，赶紧给 ${to} 上供 ${amt} 分！`,
          `${to} 也太不讲武德了，一发炸弹从 ${from} 手里抢走 ${amt} 分！`,
          `${from} 嘴上说着没事，心里已经在滴血了，给 ${to} ${amt} 分！`,
          `心疼 ${from} 三秒钟，然后恭喜 ${to} 喜提炸弹赏金 ${amt} 分！`
        ],
        drama: [
          `轰隆隆！核弹级爆破！${from} 汗流浃背给 ${to} 转了 ${amt} 分！`,
          `家人们谁懂啊，${to} 一颗炸弹直接把 ${from} 炸飞，豪取 ${amt} 分！`,
          `芭比Q了！${from} 惨遭精准爆破，痛失 ${amt} 分给 ${to}！`,
          `${to} 直接放烟花！${from} 含泪刷出 ${amt} 分火箭！`,
          `给我起飞！${to} 炸弹暴击，狠狠拿捏 ${from} ${amt} 分！`
        ],
        hype: [
          `超级炸弹命中！${to} 从 ${from} 手中豪取 ${amt} 分！`,
          `毁天灭地的轰炸！${to} 暴击 ${from}，斩获 ${amt} 分！`,
          `精准打击！${to} 炸弹得分，入账 ${amt} 分！`,
          `战局瞬间炸裂！${from} 痛失 ${amt} 分归于 ${to}！`
        ],
        classic: [`炸弹！${from} 给 ${to} ${amt} 分`]
      }, pack.id);
      setTimeout(() => speakLine(line), 220);
      return;
    }

    if (tag === '春天') {
      const line = pickPackLine('tx_spring', {
        jianghu: [
          `直接春天！${to} 赢得毫无悬念，收走 ${from} ${amt} 分！`,
          `满园春色关不住！${to} 一口气零封 ${from}，狂拿 ${amt} 分！`,
          `漂亮春天！${from} 手里牌还没热乎呢，先交 ${amt} 分给 ${to}！`,
          `太丝滑了！${to} 完美春天，从 ${from} 手里卷走 ${amt} 分！`
        ],
        roast: [
          `${from} 一张牌没出就被春天了，痛失 ${amt} 分！`,
          `伤害性不大，侮辱性极强！${to} 春天零封 ${from}，收走 ${amt} 分！`,
          `${from} 全程纯属观战嘉宾，顺便给 ${to} 奉上 ${amt} 分门票！`,
          `建议 ${from} 换个座位去去晦气，竟然被 ${to} 春天拿走 ${amt} 分！`
        ],
        drama: [
          `绝美春天！${from} 全程主打一个重在参与，含泪转给 ${to} ${amt} 分！`,
          `家人们快鼓掌！${to} 直接把 ${from} 剃了个光头，爆收 ${amt} 分！`,
          `一牌未出直接下班！${from} 痛失 ${amt} 分，${to} 赢麻了！`,
          `纯纯降维打击！${to} 春天清场，狠狠收走 ${from} ${amt} 分！`
        ],
        hype: [
          `完美春天零封！${to} 狂揽 ${amt} 分！`,
          `史诗级零封诞生！${to} 丝血不掉横扫 ${from}，豪夺 ${amt} 分！`,
          `无懈可击的春天！${to} 单局暴赚 ${amt} 分！`
        ],
        classic: [`春天！${from} 给 ${to} ${amt} 分`]
      }, pack.id);
      setTimeout(() => speakLine(line), 180);
      return;
    }

    if (pack.id === 'classic') {
      setTimeout(() => speakLine(`${from} 给 ${to} ${amt} 分`), 100);
      return;
    }

    // Mega big transfer (>= 50)
    if (amt >= 50) {
      const line = pickPackLine('tx_mega', {
        jianghu: [
          `我的天呐！惊天巨款！${from} 一口气给 ${to} 拍了 ${amt} 分！`,
          `全桌起立致敬！${from} 豪掷 ${amt} 分，${to} 直接原地起飞！`,
          `太狠了这把！${to} 一单吃掉 ${from} ${amt} 分，半年不用打牌了！`,
          `大出血警报！${from} 痛失 ${amt} 分，${to} 笑得合不拢嘴！`
        ],
        roast: [
          `救命！${from} 这是准备直接把家底送给 ${to} 吗？整整 ${amt} 分！`,
          `年度慈善金奖颁给 ${from}！单笔狂送 ${to} ${amt} 分！`,
          `${from} 你还活着吗？这一把给 ${to} 转了 ${amt} 分，我都替你肉疼！`,
          `${to} 今晚不请全桌吃顿大餐说不过去了，刚收了 ${from} ${amt} 分！`
        ],
        drama: [
          `卧槽卧槽！${amt} 分超级巨款！${to} 直接遥遥领先，${from} 彻底破防！`,
          `家人们见证历史！${from} 一波给 ${to} 刷了 ${amt} 分嘉年华！`,
          `汗流浃背到极点了！${from} 单笔爆掉 ${amt} 分，${to} 赢到飞起！`,
          `尊嘟假嘟？${to} 一把怒收 ${from} ${amt} 分，财神爷附体了！`
        ],
        hype: [
          `天价爆分！${to} 狂收 ${from} ${amt} 分，震撼全场！`,
          `史诗级斩获！单笔 ${amt} 分落入 ${to} 囊中！`,
          `一战封神！${to} 从 ${from} 手中豪夺 ${amt} 分巨款！`
        ]
      }, pack.id);
      setTimeout(() => speakLine(line, { pitchDelta: 0.04 }), 150);
      return;
    }

    // Big transfer (15 ~ 49)
    if (amt >= 15) {
      const line = pickPackLine('tx_big', {
        jianghu: [
          `嚯！大出血！${from} 忍痛给 ${to} ${amt} 分！`,
          `老板大气！${from} 直接拍给 ${to} ${amt} 分！`,
          `这口肥肉真香！${to} 稳稳收下 ${from} ${amt} 分！`,
          `手起刀落！${from} 爽快转给 ${to} ${amt} 分！`,
          `好家伙，${to} 一波肥，收走 ${from} ${amt} 分！`,
          `痛快！${from} 愿赌服输，豪给 ${to} ${amt} 分！`
        ],
        roast: [
          `慈善赌王 ${from} 再次上线，资助 ${to} ${amt} 分！`,
          `${from} 表面稳如老狗，实则心在滴血，给 ${to} ${amt} 分！`,
          `${from} 含泪给 ${to} 转了 ${amt} 分，建议赶紧喝口水压压惊！`,
          `感谢 ${from} 大哥的 ${amt} 分倾情赞助，${to} 笑纳了！`,
          `${from} 这波操作太贴心了，生怕 ${to} 赢不够，直接送 ${amt} 分！`,
          `心疼 ${from} 一秒，这 ${amt} 分给得是真大方！`
        ],
        drama: [
          `给力给力！${to} 狠狠拿捏 ${from}，入账 ${amt} 分！`,
          `家人们快看，${from} 汗流浃背转给 ${to} ${amt} 分！`,
          `纯纯大气老板！${from} 给 ${to} 刷出 ${amt} 分大礼！`,
          `这波直接起飞！${to} 喜提 ${from} 送来的 ${amt} 分！`,
          `${from} 破防边缘！咬牙给 ${to} 奉上 ${amt} 分！`,
          `不是哥们，${to} 手气也太顶了，又收 ${from} ${amt} 分！`
        ],
        hype: [
          `重磅斩获！${to} 单笔狂收 ${from} ${amt} 分！`,
          `强力得分！${to} 强势压制 ${from}，拿下 ${amt} 分！`,
          `高光表现！${to} 精准收割 ${from} ${amt} 分！`,
          `势不可挡！${to} 再添 ${amt} 分巨额战果！`
        ]
      }, pack.id);
      setTimeout(() => speakLine(line), 150);
      return;
    }

    // Tiny transfer (<= 2)
    if (amt <= 2) {
      const line = pickPackLine('tx_tiny', {
        jianghu: [
          `蚊子腿也是肉！${from} 给 ${to} ${amt} 分！`,
          `小试牛刀，${from} 轻飘飘给 ${to} ${amt} 分！`,
          `积少成多嘛，${from} 记给 ${to} ${amt} 分！`,
          `热热身！${from} 给 ${to} 奉上 ${amt} 分！`,
          `毛毛雨啦，${from} 转给 ${to} ${amt} 分！`
        ],
        roast: [
          `${from} 抠抠搜搜给 ${to} 掏了 ${amt} 分，蚊子肉都不放过！`,
          `就给 ${amt} 分打发叫花子呢？${from} 也是挺省的！`,
          `${from} 给 ${to} ${amt} 分，礼轻情意重啊哈哈！`,
          `塞牙缝都不够，${from} 象征性给了 ${to} ${amt} 分！`
        ],
        drama: [
          `虽然只有 ${amt} 分，但仪式感必须拉满，${from} 转给 ${to}！`,
          `蚊子腿也是蛋白质！${to} 笑纳 ${from} 的 ${amt} 分！`,
          `细水长流家人们！${from} 轻轻转给 ${to} ${amt} 分！`,
          `主打一个情绪稳定，${from} 给 ${to} ${amt} 分不痛不痒！`
        ],
        hype: [
          `稳步推进！${to} 拿下 ${from} ${amt} 分！`,
          `精准小胜！${to} 收获 ${amt} 分！`,
          `先拔头筹！${to} 从 ${from} 手中拿下 ${amt} 分！`
        ]
      }, pack.id);
      setTimeout(() => speakLine(line), 110);
      return;
    }

    // Normal transfer (3 ~ 14)
    const line = pickPackLine('tx_normal', {
      jianghu: [
        `${from} 给 ${to} ${amt} 分，小意思啦！`,
        `${from} 甩给 ${to} ${amt} 分！`,
        `记上啦，${from} 给 ${to} ${amt} 分！`,
        `漂亮！${to} 顺手赢了 ${from} ${amt} 分！`,
        `干脆利落，${from} 转给 ${to} ${amt} 分！`,
        `好手气！${to} 从 ${from} 那里稳收 ${amt} 分！`,
        `来来来，${from} 痛快给 ${to} 补上 ${amt} 分！`
      ],
      roast: [
        `${from} 默默给 ${to} 孝敬了 ${amt} 分。`,
        `${from} 嘴上说不服，手里乖乖给 ${to} ${amt} 分！`,
        `又来送温暖啦，${from} 贴心给 ${to} 转了 ${amt} 分！`,
        `${to} 乐呵呵接过 ${from} 递来的 ${amt} 分！`,
        `${from} 这波给 ${to} 送了 ${amt} 分，下把记得找补回来！`,
        `滴，${from} 向 ${to} 充值 ${amt} 分成功！`
      ],
      drama: [
        `拿捏！${to} 轻松拿走 ${from} ${amt} 分！`,
        `叮咚！${to} 账户到账 ${from} 转来的 ${amt} 分！`,
        `稳稳的幸福！${to} 笑纳 ${from} ${amt} 分！`,
        `${from} 略微流汗，乖乖上交 ${to} ${amt} 分！`,
        `这把 ${to} 赢麻了，顺走 ${from} ${amt} 分！`,
        `家人们记好了，${from} 给 ${to} 奉上 ${amt} 分！`
      ],
      hype: [
        `${to} 稳稳拿下 ${from} ${amt} 分！`,
        `漂亮得分！${to} 击穿 ${from} 防线，斩获 ${amt} 分！`,
        `节奏极佳！${to} 再收 ${from} ${amt} 分！`,
        `精准控场！${to} 从 ${from} 手中带走 ${amt} 分！`
      ]
    }, pack.id);
    setTimeout(() => speakLine(line), 110);
    return;
  }

  // Batch / 1v3 transfer
  const sameFrom = items.every((x) => x.fromId === items[0].fromId);
  const sameTo = items.every((x) => x.toId === items[0].toId);
  if (sameTo) {
    const w = getSeatName(items[0].toId);
    const line = pickPackLine('tx_sweep_win', {
      jianghu: [
        `一打三通吃！${w} 满载而归，狂收 ${total} 分！`,
        `${w} 全场通杀，一口气收走 ${total} 分！`,
        `太霸气了！${w} 四面开花，净赚 ${total} 分！`,
        `全桌起立！${w} 一把横扫所有对手，豪取 ${total} 分！`,
        `这手牌神了！${w} 独自收割全桌 ${total} 分！`
      ],
      roast: [
        `好家伙，${w} 一个人把全桌洗劫了，净赚 ${total} 分！`,
        `几家联手都拦不住 ${w}，被收走 ${total} 分，你们反思一下！`,
        `${w} 开启了收租模式，挨家挨户收走 ${total} 分！`,
        `全场打工给 ${w} 发工资，一口气进账 ${total} 分！`,
        `${w} 通吃 ${total} 分，笑得手机都要拿不稳了！`
      ],
      drama: [
        `遥遥领先！${w} 直接全场通吃，爆赚 ${total} 分！`,
        `家人们谁懂啊，${w} 一个人打穿全桌，豪揽 ${total} 分！`,
        `纯纯牌桌大魔王！${w} 一把吸干全桌 ${total} 分！`,
        `给我狠狠拿捏！${w} 强势通杀，怒收 ${total} 分！`,
        `今晚MVP提前锁定！${w} 单局狂揽 ${total} 分！`
      ],
      hype: [
        `统治级表现！${w} 横扫全场，豪取 ${total} 分！`,
        `一敌全场完美收割！${w} 单局斩获 ${total} 分！`,
        `王者降临！${w} 全场通吃，拿下 ${total} 分！`,
        `绝对压制！${w} 势如破竹狂收 ${total} 分！`
      ],
      classic: [`${w} 通吃收分，共 ${total} 分`]
    }, pack.id);
    setTimeout(() => speakLine(line), 160);
  } else if (sameFrom) {
    const l = getSeatName(items[0].fromId);
    const line = pickPackLine('tx_sweep_lose', {
      jianghu: [
        `${l} 豪爽发福利，给全桌撒了 ${total} 分！`,
        `${l} 批量散财，一共给出 ${total} 分！`,
        `${l} 仗义疏财，给每位牌友发了红包，总共 ${total} 分！`,
        `风水轮流转！${l} 本局忍痛送出 ${total} 分！`,
        `${l} 豪横一赔三，全桌喜提 ${total} 分福利！`
      ],
      roast: [
        `感谢 ${l} 老铁刷的大火箭，一赔多豪送 ${total} 分！`,
        `${l} 今天主打一个做慈善，一口气送出 ${total} 分！`,
        `全桌齐声高喊谢谢 ${l} 老板！喜提 ${total} 分大礼包！`,
        `${l} 真是人间菩萨，挨个给大家发钱，总共 ${total} 分！`,
        `${l} 这波一穿三失败，反倒痛失 ${total} 分，太惨啦哈哈！`
      ],
      drama: [
        `芭比Q了家人们！${l} 惨遭全桌围殴，痛失 ${total} 分！`,
        `大冤种本种上线！${l} 一口气给大伙发了 ${total} 分！`,
        `谢谢 ${l} 榜一大哥的 ${total} 分空投福利，全桌起飞！`,
        `${l} 已经汗流浃背了，批量转出整整 ${total} 分！`,
        `家人们快谢谢 ${l}，今晚的快乐都是他送的 ${total} 分！`
      ],
      hype: [
        `惨遭围剿！${l} 本局痛失 ${total} 分！`,
        `多面受敌！${l} 遗憾失守，送出 ${total} 分！`,
        `全员反击成功！${l} 单局净失 ${total} 分！`
      ],
      classic: [`${l} 批量给分，共 ${total} 分`]
    }, pack.id);
    setTimeout(() => speakLine(line), 160);
  } else if (items.length === 2 && !sameFrom && !sameTo) {
    const w1 = getSeatName(items[0].toId);
    const w2 = getSeatName(items[1].toId);
    const each = items[0].amount === items[1].amount ? items[0].amount : null;
    const eachTxt = each ? `各赢 ${each} 分` : `共收 ${total} 分`;
    const isDoubleDown = tag === '2v2双下';
    const isBomb2v2 = tag === '2v2炸弹';
    const prefix = isDoubleDown ? '漂亮双下！' : isBomb2v2 ? '炸弹助威！' : '';
    const line = pickPackLine('tx_2v2', {
      jianghu: [
        `${prefix}${w1} 和 ${w2} 默契搭档，联手拿下本局，${eachTxt}！`,
        `${prefix}最佳拍档！${w1}、${w2} 配合天衣无缝，${eachTxt}！`
      ],
      roast: [
        `${prefix}${w1} 和 ${w2} 俩人把对面按在地上摩擦，每人笑纳 ${each || total} 分！`,
        `${prefix}这波搭档太默契了，${w1}、${w2} 联手${eachTxt}，对面该反思一下啦！`
      ],
      drama: [
        `${prefix}家人们快看神仙搭档！${w1} 和 ${w2} 联手起飞，${eachTxt}！`,
        `${prefix}双剑合璧！${w1}、${w2} 直接拿捏全场，${eachTxt}！`
      ],
      hype: [
        `${prefix}完美团队胜利！${w1} 与 ${w2} 强势携手，${eachTxt}！`,
        `${prefix}二打二巅峰对决落幕！${w1}、${w2} 组合胜出，${eachTxt}！`
      ],
      classic: [`${w1} 与 ${w2} 搭档获胜，${eachTxt}`]
    }, pack.id);
    setTimeout(() => speakLine(line), 160);
  } else {
    setTimeout(() => speakLine(`已记录 ${items.length} 笔给分，共 ${total} 分`), 120);
  }
}

export function announceUndoFx(tx, { actorName, getSeatName, potId }) {
  playSfx('undo');
  const pack = getVoicePack();
  const actor = actorName || '玩家';
  const items = tx?.items || [];
  let detail = '一笔给分';
  if (items.length === 1 && items[0].fromId !== potId && items[0].toId !== potId) {
    const from = getSeatName(items[0].fromId);
    const to = getSeatName(items[0].toId);
    detail = `${from} 给 ${to} 的 ${items[0].amount} 分`;
  } else if (items.length > 0 && items.every((x) => x.toId === potId)) {
    const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;
    detail = `下锅底的 ${total} 分`;
  } else if (items.length > 0 && items.every((x) => x.fromId === potId)) {
    const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;
    detail = `公池锅底的 ${total} 分`;
  } else if (items.length > 1) {
    const total = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;
    detail = `共 ${total} 分的记分`;
  }

  const line = pickPackLine('tx_undo', {
    jianghu: [
      `哎呀手滑啦！${actor} 撤回了 ${detail}，积分已退回！`,
      `不算不算！${actor} 撤回 ${detail}，大家核对一下！`,
      `时光倒流！${actor} 刚撤回了 ${detail}！`
    ],
    roast: [
      `抓到现行！${actor} 撤回了 ${detail}，大家快盯着点！`,
      `哟呵，${actor} 反悔啦！刚撤回 ${detail}！`,
      `裁判快看！${actor} 申请回放，撤回了 ${detail}！`
    ],
    drama: [
      `家人们快看！${actor} 光速撤回了 ${detail}，积分原地回滚！`,
      `尊嘟假嘟？${actor} 刚撤回了 ${detail}，大家核对一下哦！`,
      `时空回溯发动！${actor} 撤回了 ${detail}！`
    ],
    hype: [
      `裁判回放介入！${actor} 撤回了 ${detail}，比分已回滚！`,
      `记录修正！${actor} 撤回 ${detail}，请各位确认最新积分！`
    ],
    classic: [`${actor} 撤回了 ${detail}`]
  }, pack.id);
  setTimeout(() => speakLine(line), 130);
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
        jianghu: [
          `王炸霸屏！${a} 掀桌子啦，全场起立避让！`,
          `核爆警报！${a} 丢出超级王炸，震得桌子都在晃！`,
          `太狠了！${a} 启动王炸清场模式，谁敢硬接？`
        ],
        roast: [
          `${a} 直接丢核弹霸屏了，这把谁顶得住啊！`,
          `完了完了，${a} 已经彻底打红眼，直接核平牌桌！`,
          `${a} 放王炸霸屏了，大家快抱紧自己的积分！`
        ],
        drama: [
          `全员起立！${a} 超级王炸霸屏，给我狠狠炸飞！`,
          `家人们快躲开！${a} 把核武器搬上牌桌啦！`,
          `震碎屏幕！${a} 释放毁天灭地王炸特效！`
        ],
        hype: [
          `核能警告！${a} 释放超级王炸，震撼全场！`,
          `终极大招降临！${a} 核爆级王炸席卷牌桌！`
        ],
        classic: [`${a} 释放王炸霸屏！`]
      },
      gold_rain: {
        jianghu: [
          `赌神降临！${a} 撒起满屏金币雨，今天财运挡不住！`,
          `暴富啦暴富啦！${a} 开启全屏金币风暴！`,
          `金光闪闪！${a} 把财神爷请到牌桌上来啦！`
        ],
        roast: [
          `${a} 飘了飘了，直接开启土豪金币雨霸屏！`,
          `看把 ${a} 嘚瑟的，赢了点分就开始撒金币雨了！`,
          `${a} 撒起金币雨，今晚夜宵稳妥妥你买单！`
        ],
        drama: [
          `暴富暴富！${a} 撒起满屏金币雨，接住这波泼天富贵！`,
          `家人们快张开麻袋！${a} 正在全屏撒金子！`,
          `金色传说降临！${a} 财运直接遥遥领先！`
        ],
        hype: [
          `金色传说！${a} 引爆全屏金币风暴！`,
          `荣耀时刻！${a} 开启赌神级黄金盛宴！`
        ],
        classic: [`${a} 发起金币雨霸屏`]
      },
      spring_bloom: {
        jianghu: [
          `满屏樱花盛开！${a} 春天清场，赢得优雅！`,
          `好浪漫的春天！${a} 点亮漫天花雨！`,
          `春风得意马蹄疾！${a} 放起满屏花雨庆祝！`
        ],
        roast: [
          `${a} 放起春天花雨，伤害性不大，侮辱性极强！`,
          `赢了还放樱花雨，${a} 真是把优雅和扎心玩明白了！`,
          `${a} 春天花雨霸屏，输家看了眼泪直打转！`
        ],
        drama: [
          `美呆了家人们！${a} 春天花雨霸屏，赢麻了还这么浪漫！`,
          `漫天樱花只为 ${a} 绽放，仪式感拉满！`,
          `${a} 优雅清场！直接把牌桌变成偶像剧现场！`
        ],
        hype: [
          `绝美春天！${a} 点亮全场樱花盛典！`,
          `华丽零封！${a} 绽放史诗级春天花海！`
        ],
        classic: [`${a} 发起春天花雨霸屏`]
      },
      tomato_storm: {
        jianghu: [
          `啪叽啪叽！${a} 发动满屏番茄风暴${targetSuffix}，快躲开！`,
          `菜市场大甩卖啦！${a} 狂扔一筐番茄鸡蛋！`,
          `满屏都是番茄酱！${a} 这波攻势太猛了！`
        ],
        roast: [
          `全屏番茄糊脸！${a} 发起无差别蔬菜轰炸！`,
          `${a} 气急败坏发动番茄风暴，屏幕都要擦不干净啦！`,
          `好家伙，${a} 把一整车烂番茄全砸过来了！`
        ],
        drama: [
          `啪叽啪叽！${a} 发动满屏番茄鸡蛋轰炸，可以炒盘西红柿炒蛋了！`,
          `救命啊家人们，${a} 把屏幕砸成了番茄酱！`,
          `无差别蔬果空投！${a} 番茄风暴直接糊脸！`
        ],
        hype: [
          `番茄风暴降临！${a} 瞬间淹没全场屏幕！`,
          `密集火力覆盖！${a} 番茄鸡蛋雨狂轰滥炸！`
        ],
        classic: [`${a} 发起番茄风暴霸屏`]
      },
      lightning_hurry: {
        jianghu: [
          `全屏闪电警报！${a} 喊你快出牌，花儿都要谢成干花了！`,
          `雷公电母来催牌啦！${a} 已经等得不耐烦了！`,
          `滴滴滴！${a} 拉响全屏闪电催牌警报！`
        ],
        roast: [
          `天打雷劈催牌警告！${a} 等得电池都要掉光了，快出牌！`,
          `${a} 召唤雷电来劈慢吞吞的选手了，赶紧出！`,
          `全屏红色警报！${a} 喊你别在牌桌上养老啦！`
        ],
        drama: [
          `雷电法王 ${a} 上线！再不出牌闪电就要劈下来啦！`,
          `家人们快救命！${a} 拉响十级催牌警报！`,
          `十万伏特催促！${a} 喊你一秒钟内立刻出牌！`
        ],
        hype: [
          `红色警报！${a} 启动雷电倒计时催牌！`,
          `高压电击警告！${a} 催促全场加快进攻节奏！`
        ],
        classic: [`${a} 全屏闪电催牌！`]
      },
      grand_fireworks: {
        jianghu: [
          `${a} 承包了今晚的豪华烟花，祝全桌把把天胡！`,
          `砰砰砰！${a} 放起漫天礼花，气氛直接拉满！`,
          `太热闹了！${a} 点燃豪华烟花盛典！`
        ],
        roast: [
          `${a} 放起豪华礼花，看来今晚准备请大家喝奶茶了！`,
          `好家伙，${a} 赢个牌搞得像过年放烟花一样隆重！`,
          `${a} 斥巨资放起豪华烟花，这排面没谁了！`
        ],
        drama: [
          `过年啦过年啦！${a} 放起满屏豪华大烟花，排面直接拉满！`,
          `家人们快抬头看烟花！${a} 今晚彻底玩嗨了！`,
          `璀璨夜空！${a} 豪放礼花，祝大家全部暴富！`
        ],
        hype: [
          `盛大烟花盛典！${a} 点燃整片牌桌夜空！`,
          `荣耀加冕！${a} 绽放全场最璀璨的胜利礼花！`
        ],
        classic: [`${a} 发起豪华烟花霸屏`]
      }
    };
    const spoken = pickPackLine(`takeover_${fx.id}`, map[fx.id] || {}, pack.id);
    if (spoken) setTimeout(() => speakLine(spoken), 220);
    return;
  }

  if (ev.kind === 'fireworks') {
    playSfx('fireworks');
    const spoken = pickPackLine('fireworks', {
      jianghu: [
        `${ev.actorName} 放起了全场烟花，祝各位把把好牌！`,
        `好彩头！${ev.actorName} 点亮全桌烟花助兴！`
      ],
      roast: [
        `${ev.actorName} 放烟花助兴，看来是赢得太开心了！`,
        `${ev.actorName} 开始提前开香槟放烟花啦！`
      ],
      drama: [
        `过年啦！${ev.actorName} 放起全桌烟花，接好运！`,
        `氛围感拉满！${ev.actorName} 送给全桌一场浪漫烟花！`
      ],
      hype: [`盛大烟花点亮牌桌！全场欢呼！`],
      classic: [`${ev.actorName} 放起了全桌烟花`]
    }, pack.id);
    setTimeout(() => speakLine(spoken), 150);
    return;
  }

  if (ev.kind === 'taunt') {
    // Wild random line (ev.voiceKey === 'wild') speaks ev.text directly!
    if (ev.voiceKey === 'wild') {
      playSfx(ev.sfx || 'fanfare');
      if (ev.text) setTimeout(() => speakLine(ev.text), 130);
      return;
    }
    const taunt = VOICE_TAUNTS.find((t) => t.key === ev.voiceKey);
    playSfx(taunt?.sfx || 'bell');
    const spoken = taunt?.lines
      ? pickPackLine(`taunt_${taunt.key}`, taunt.lines, pack.id)
      : ev.text;
    if (spoken) setTimeout(() => speakLine(spoken), 130);
    return;
  }

  if (ev.kind === 'poke') {
    const prop = POKE_PROPS.find((p) => p.id === ev.propType) || POKE_PROPS[0];
    playSfx(prop.sfx);
    const combo = ev.combo || 1;
    if (combo === 1 || combo === 3 || combo === 5 || combo === 10) {
      const a = ev.actorName;
      const t = ev.targetName || '对手';
      if (combo >= 3) {
        const comboLines = [
          `${a} 疯狂 ${combo} 连击 ${t}！太狠啦！`,
          `住手啊！${a} 对 ${t} 打出了 ${combo} 连暴击！`,
          `火力全开！${a} 连续 ${combo} 发轰炸 ${t}，根本停不下来！`,
          `${t} 已经招架不住了，${a} 达成 ${combo} 连击成就！`
        ];
        setTimeout(() => speakLine(pickFresh('poke_combo', comboLines), { pitchDelta: 0.06 }), 120);
        return;
      }
      const lineMap = {
        hurry: {
          jianghu: [
            `快点吧，花儿都谢了！${a} 催 ${t} 出牌！`,
            `${t} 别墨迹啦，${a} 都快把桌布抠破了！`,
            `闹钟响啦！${a} 紧急催促 ${t} 抓紧出牌！`
          ],
          roast: [
            `${t} 别装深沉了，${a} 等得都要睡着啦！`,
            `${a} 问 ${t} 是不是把牌忘在家里了，快出！`,
            `${t} 出牌慢过树懒，${a} 给你送了个大闹钟！`
          ],
          drama: [
            `家人们快催催 ${t}，${a} 等得头都要秃了！`,
            `${a} 给 ${t} 疯狂敲闹钟，快点出牌别演啦！`,
            `汗流浃背了吧 ${t}，${a} 已经急得跳脚了！`
          ],
          hype: [
            `倒计时警告！${a} 催促 ${t} 立刻出牌！`,
            `时间警报拉响！${a} 向 ${t} 发起极速施压！`
          ],
          classic: [`${a} 催 ${t} 快点出牌`]
        },
        tomato: {
          jianghu: [
            `啪叽！${a} 朝 ${t} 砸了个大番茄！`,
            `精准投掷！${a} 送给 ${t} 一颗爆汁大番茄！`,
            `哎呀！${t} 脸上多了 ${a} 扔的番茄印！`
          ],
          roast: [
            `${t} 接稳了，${a} 送你一记满脸番茄酱！`,
            `${a} 觉得 ${t} 出牌太气人，顺手砸了个烂番茄！`,
            `好准的准头！${a} 一番茄糊了 ${t} 一脸！`
          ],
          drama: [
            `啪叽糊脸！${a} 给 ${t} 免费敷了个番茄面膜！`,
            `绝绝子！${a} 远程一记大番茄精准击中 ${t}！`,
            `伤害不大侮辱拉满！${a} 朝 ${t} 扔出爆汁番茄！`
          ],
          hype: [
            `精准命中！${a} 扔出番茄暴击 ${t}！`,
            `百步穿杨！${a} 番茄直击 ${t} 面门！`
          ],
          classic: [`${a} 向 ${t} 扔了番茄`]
        },
        egg: {
          jianghu: [
            `哎呀！${a} 给 ${t} 扔了个臭鸡蛋！`,
            `啪嗒！${a} 一枚鸡蛋精准落到 ${t} 头上！`,
            `小心头顶！${a} 朝 ${t} 抛出一颗臭鸡蛋！`
          ],
          roast: [
            `${t} 头上开花啦，${a} 刚刚砸了个鸡蛋！`,
            `${a} 怕 ${t} 饿着，免费送了颗荷包蛋糊脸上！`,
            `西红柿炒蛋安排上，${a} 又给 ${t} 丢了个蛋！`
          ],
          drama: [
            `卧槽！${a} 一发鸡蛋正中 ${t} 脑门，直接变成荷包蛋！`,
            `家人们快看，${a} 给 ${t} 现场表演高空抛蛋！`,
            `啪叽一下！${t} 惨遭 ${a} 臭鸡蛋袭击！`
          ],
          hype: [
            `空中打击！${a} 投掷鸡蛋命中 ${t}！`,
            `完美弧线！${a} 鸡蛋精准打击 ${t}！`
          ],
          classic: [`${a} 向 ${t} 扔了鸡蛋`]
        },
        bomb: {
          jianghu: [
            `轰隆！${a} 朝 ${t} 丢了一颗大炸弹！`,
            `卧倒！${a} 往 ${t} 座位上空投了一枚炸弹！`,
            `好响！${a} 一发炸弹把 ${t} 震飞了！`
          ],
          roast: [
            `${t} 头发都炸立起来了，${a} 也太不讲武德了！`,
            `${a} 直接给 ${t} 安排了一颗大礼炮，炸得冒烟！`,
            `${t} 快躲开，${a} 的炸弹专挑你扔！`
          ],
          drama: [
            `轰他丫的！${a} 给 ${t} 来了一发超强爆破！`,
            `芭比Q了 ${t}，${a} 往你脸上丢了颗大炸弹！`,
            `给我起飞！${a} 炸弹精准点名 ${t}！`
          ],
          hype: [
            `高能轰炸！${a} 对 ${t} 发起炸弹打击！`,
            `致命爆破！${a} 炸弹正面轰击 ${t}！`
          ],
          classic: [`${a} 向 ${t} 丢了炸弹`]
        },
        flower: {
          jianghu: [
            `${a} 给 ${t} 送上一朵小红花，这手漂亮！`,
            `鲜花配英雄！${a} 夸 ${t} 这把打得真靓！`,
            `${a} 献花给 ${t}，满满的敬意！`
          ],
          roast: [
            `哟，${a} 给 ${t} 献殷勤送鲜花啦！`,
            `${a} 给 ${t} 送玫瑰，这是想求轻虐吗？`,
            `好甜哦，${a} 居然给 ${t} 送起了小红花！`
          ],
          drama: [
            `浪漫死了！${a} 给 ${t} 疯狂打call送玫瑰！`,
            `情绪价值拉满！${a} 给 ${t} 献上一束大鲜花！`,
            `尊嘟贴心！${a} 送花夸赞 ${t} 是全场最靓的仔！`
          ],
          hype: [
            `鲜花致敬！${a} 盛赞 ${t} 的神操作！`,
            `掌声与鲜花！${a} 向 ${t} 表达最高敬意！`
          ],
          classic: [`${a} 送给 ${t} 一朵鲜花`]
        },
        cheers: {
          jianghu: [
            `${a} 找 ${t} 碰一杯，牌桌情谊深！`,
            `叮当！${a} 敬 ${t} 一杯，越打越开心！`,
            `感情深一口闷！${a} 拉着 ${t} 干一杯！`
          ],
          roast: [
            `${a} 敬 ${t} 一杯，先喝为敬，下把接着赢你！`,
            `${a} 找 ${t} 碰杯，喝迷糊了正好方便收分！`,
            `干杯！${a} 祝 ${t} 越喝越旺，越打越送！`
          ],
          drama: [
            `干杯干杯！${a} 和 ${t} 贴贴碰一杯，快乐起飞！`,
            `气氛到位！${a} 举杯敬 ${t}，今晚不醉不归！`,
            `好兄弟碰一个！${a} 和 ${t} 牌桌情谊满分！`
          ],
          hype: [
            `干杯致意！${a} 与 ${t} 举杯同庆！`,
            `英雄惜英雄！${a} 与 ${t} 豪情碰杯！`
          ],
          classic: [`${a} 与 ${t} 碰杯`]
        }
      };
      const chosen = pickPackLine(`poke_${prop.id}`, lineMap[prop.id] || {}, pack.id);
      if (chosen) setTimeout(() => speakLine(chosen), 140);
    }
    return;
  }

  playSfx('tap');
}

export function parseRouletteOutcome(rawPrompt, winnerName) {
  const prompt = String(rawPrompt || '').trim() || '谁请喝奶茶';
  const w = String(winnerName || '玩家').trim() || '玩家';

  const presetMap = {
    '谁请喝奶茶': { kind: 'task', action: '请大家喝奶茶', statement: `由 ${w} 请大家喝奶茶` },
    '谁来洗牌发牌': { kind: 'task', action: '负责洗牌发牌', statement: `由 ${w} 负责洗牌发牌` },
    '谁发群红包': { kind: 'task', action: '发群红包', statement: `由 ${w} 发群红包` },
    '谁表演个才艺': { kind: 'task', action: '表演个才艺', statement: `由 ${w} 表演个才艺` },
    '下局谁先出': { kind: 'order', action: '下局先出牌', statement: `下局由 ${w} 先出牌` }
  };
  if (presetMap[prompt]) return presetMap[prompt];

  const isOrder = /先出|先手|先发|先摸|首出|先开/.test(prompt);
  if (isOrder) {
    const statement = prompt.includes('谁') ? prompt.replace(/谁/, `由 ${w} `) : `${prompt}，锁定 ${w}`;
    const action = prompt.replace(/由?谁来?/, '').trim() || '率先出牌';
    return { kind: 'order', action, statement };
  }

  const action = prompt.replace(/^由?谁(?:来|去)?/, '').replace(/谁/g, '').trim() || prompt;
  const statement = prompt.includes('谁') ? prompt.replace(/由?谁/, `由 ${w} `) : `由 ${w} ${action}`;
  return { kind: 'task', action, statement };
}

export function announceToolFx(msg) {
  const pack = getVoicePack();
  if (msg.tool === 'roll_dice') {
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
        ? `摇出三个 ${dice[0]} 豹子，合计 ${sum} 点`
        : count === 2 && allSame
        ? `摇出一对 ${dice[0]}，合计 ${sum} 点`
        : count >= 2
        ? `${count} 颗骰子摇出 ${sum} 点`
        : `摇出了 ${sum} 点`;

    let tier = 'mid';
    if (isMax) tier = 'max';
    else if (isMin) tier = 'min';
    else if (allSame) tier = 'same';
    else if (isBig) tier = 'big';
    else if (isSmall) tier = 'small';

    const pools = {
      max: {
        jianghu: [
          `满点天花板！${a} ${rollPhrase}，这手气简直逆天了！`,
          `哇塞！${a} ${rollPhrase}，满分欧皇实至名归！`
        ],
        roast: [
          `满点 ${sum} 点！${a} ${rollPhrase}，快检查骰子是不是灌铅了！`,
          `离谱！${a} 直接${rollPhrase}，把全年的运气全花光了吧！`
        ],
        drama: [
          `欧皇降世！${a} ${rollPhrase}，直接拉满遥遥领先！`,
          `家人们快膜拜！${a} ${rollPhrase}，这手气直接原地起飞！`
        ],
        hype: [
          `巅峰满点诞生！${a} ${rollPhrase}，震撼全场！`,
          `不可思议的满点！${a} ${rollPhrase}！`
        ],
        classic: [`满点！${a} ${rollPhrase}`]
      },
      min: {
        jianghu: [
          `哈哈哈保底啦！${a} ${rollPhrase}，也算一种反向欧皇！`,
          `${a} ${rollPhrase}，最小点数成功避开所有大点！`
        ],
        roast: [
          `哈哈哈哈 ${a} ${rollPhrase}，建议先去洗把脸再来摇！`,
          `绝了！${a} 精准摇出最小点，${rollPhrase}，手气有点凉啊！`
        ],
        drama: [
          `汗流浃背了吧老弟！${a} ${rollPhrase}，反向满贯达成！`,
          `家人们笑不活了，${a} ${rollPhrase}，主打一个精准垫底！`
        ],
        hype: [
          `戏剧性拉满！${a} ${rollPhrase}，开出全场最小点数！`,
          `反转降临！${a} ${rollPhrase}！`
        ],
        classic: [`最小点！${a} ${rollPhrase}`]
      },
      same: {
        jianghu: [
          `好手气！${a} ${rollPhrase}，整齐划一！`,
          `漂亮！${a} ${rollPhrase}，这都能摇到一起！`
        ],
        roast: [
          `哎哟不错哦！${a} ${rollPhrase}，这手抖得挺有节奏！`,
          `有点东西！${a} ${rollPhrase}，差点就以为你出老千了！`
        ],
        drama: [
          `家人们快看奇观！${a} ${rollPhrase}，主打一个默契！`,
          `尊嘟假嘟？${a} ${rollPhrase}，手气有点玄学在身上！`
        ],
        hype: [
          `精准同步！${a} ${rollPhrase}！`,
          `罕见牌面！${a} ${rollPhrase}！`
        ],
        classic: [`${a} ${rollPhrase}`]
      },
      big: {
        jianghu: [
          `${a} ${rollPhrase}！大手气，红红火火！`,
          `漂亮！${a} ${rollPhrase}，高分领先谁敢来比？`
        ],
        roast: [
          `${a} ${rollPhrase}，这手气挺旺啊，快看看骰子有没有猫腻！`,
          `好家伙，${a} ${rollPhrase}，运气全用在这上面了吧！`
        ],
        drama: [
          `欧皇附体！${a} ${rollPhrase}，气势直接起飞！`,
          `漂亮家人们！${a} ${rollPhrase}，这手气顶呱呱！`
        ],
        hype: [
          `高点来袭！${a} ${rollPhrase}！`,
          `强势出击！${a} ${rollPhrase}！`
        ],
        classic: [`${a} ${rollPhrase}`]
      },
      small: {
        jianghu: [
          `${a} ${rollPhrase}，这点数有点迷你啊！`,
          `哈哈哈，${a} ${rollPhrase}，重在参与！`
        ],
        roast: [
          `${a} ${rollPhrase}，手气稍微有点凉啊兄弟！`,
          `${a} ${rollPhrase}，看来是在攒人品憋大招呢！`
        ],
        drama: [
          `${a} ${rollPhrase}，小巧精致主打一个佛系！`,
          `家人们快看，${a} ${rollPhrase}，把好运留给打牌吧！`
        ],
        hype: [
          `骰子落定！${a} ${rollPhrase}！`,
          `点数揭晓！${a} ${rollPhrase}！`
        ],
        classic: [`${a} ${rollPhrase}`]
      },
      mid: {
        jianghu: [
          `骰子停稳，${a} ${rollPhrase}，中规中矩！`,
          `${a} ${rollPhrase}，稳稳当当不偏不倚！`
        ],
        roast: [
          `${a} ${rollPhrase}，不赢不输主打一个端水大师！`,
          `${a} ${rollPhrase}，不多不少刚刚好，看下一位怎么摇！`
        ],
        drama: [
          `家人们看好了，${a} ${rollPhrase}，情绪相当稳定！`,
          `${a} ${rollPhrase}，四平八稳看谁能超过他！`
        ],
        hype: [
          `骰子落定！${a} ${rollPhrase}！`,
          `命运点数揭晓！${a} ${rollPhrase}！`
        ],
        classic: [`${a} ${rollPhrase}`]
      }
    };

    const line = pickPackLine(`tool_dice_${tier}`, pools[tier], pack.id);
    setTimeout(() => speakLine(line), 260);
  } else if (msg.tool === 'draw_dealer') {
    playSfx('fanfare');
    const w = msg.winnerName || '玩家';
    const assignDealer = msg.assignDealer !== false;
    const isRepeat = Boolean(msg.isRepeatDealer);

    const dealerPool = !assignDealer
      ? {
          jianghu: [`随机点名结果出炉，选中了 ${w}！`],
          roast: [`天选之子诞生，随机点名锁定 ${w}！`],
          drama: [`聚光灯给到 ${w}，随机点名就是你啦！`],
          hype: [`点名揭晓，获选者正是 ${w}！`],
          classic: [`随机点名选中 ${w}`]
        }
      : isRepeat
      ? {
          jianghu: [
            `哈哈还是 ${w}！蝉联本局庄家，连庄手气挡不住！`,
            `宝座纹丝不动！${w} 继续连庄坐镇！`
          ],
          roast: [
            `好家伙又是 ${w}！连庄宝座焊死在你身上了吧！`,
            `兜兜转转还是 ${w} 坐庄，大家继续重点关照他！`
          ],
          drama: [
            `尊嘟假嘟？又是 ${w} 蝉联庄家，这位置非你莫属了！`,
            `家人们快看，${w} 强势连庄，遥遥领先！`
          ],
          hype: [
            `蝉联庄位！${w} 强势连庄，继续掌控全场！`,
            `卫冕成功！${w} 再度接管庄家席位！`
          ],
          classic: [`${w} 蝉联本局庄家`]
        }
      : {
          jianghu: [
            `恭喜 ${w} 抽中本局庄家，掌舵开局！`,
            `花落 ${w} 家！有请新庄家发号施令！`,
            `新庄家诞生！${w} 气势如虹，开干！`
          ],
          roast: [
            `天选之子诞生！恭喜 ${w} 喜提庄家，大家快盯着他！`,
            `哈哈，${w} 坐庄啦，全桌火力记得集中瞄准他！`,
            `有请本局重点关照对象 ${w} 登台坐庄！`
          ],
          drama: [
            `尊贵的庄家大人 ${w} 驾到，全员起立迎接！`,
            `家人们快鼓掌！${w} 喜提庄家宝座，遥遥领先！`
          ],
          hype: [
            `庄家席位揭晓！有请 ${w} 登台坐庄！`,
            `荣耀加冕！${w} 正式接管本局庄位！`
          ],
          classic: [`恭喜 ${w} 抽中本局庄家`]
        };

    const line = pickPackLine(isRepeat ? 'tool_dealer_repeat' : 'tool_dealer', dealerPool, pack.id);
    setTimeout(() => speakLine(line), 180);
  } else if (msg.tool === 'roulette') {
    playSfx('fanfare');
    const w = msg.winnerName || '玩家';
    const { kind, action, statement } = parseRouletteOutcome(msg.prompt, w);

    const roulettePool =
      kind === 'order'
        ? {
            jianghu: [
              `转盘停稳！${statement}，请亮出你的第一手！`,
              `先手签落定！${statement}，祝你旗开得胜！`,
              `结果揭晓！${statement}，掌控开局节奏！`
            ],
            roast: [
              `点名结束！${statement}，可别盯着牌想半天哦！`,
              `命运指针停在了 ${w}！${statement}，出牌手别抖啊！`,
              `快准备！${statement}，全场都看着你的第一手呢！`
            ],
            drama: [
              `命运指针落地！${statement}，气势给我拿出来！`,
              `聚光灯给到 ${w}！${statement}，直接带飞全场！`,
              `开局先锋锁定 ${w}！${statement}，给我起飞！`
            ],
            hype: [
              `先手权归属揭晓！${statement}，抢占先机！`,
              `命运转盘定音！${statement}，吹响进攻号角！`
            ],
            classic: [`转盘结果：${statement}`]
          }
        : {
            jianghu: [
              `点名结果出炉！${statement}，愿赌服输哦！`,
              `命运指针停在了 ${w}！快去${action}，大家快鼓掌！`,
              `恭喜天选幸运儿 ${w}，这回轮到你${action}啦！`
            ],
            roast: [
              `命运转盘停下啦！${statement}，想赖账可不行哦！`,
              `哈哈哈跑不掉啦！转盘锁定 ${w}，赶紧${action}吧！`,
              `全桌鼓掌欢送 ${w} 执行光荣使命：${action}！`
            ],
            drama: [
              `家人们快看天选幸运儿诞生！${statement}，不许反悔哦！`,
              `命运的齿轮转动了！${w} 逃不掉啦，快去${action}！`,
              `天选显眼包就是 ${w}！今晚就安排你${action}！`
            ],
            hype: [
              `命运转盘终极裁决！${statement}，全场欢呼！`,
              `聚光灯锁定 ${w}！有请 ${w} ${action}！`
            ],
            classic: [`转盘结果：${statement}`]
          };

    const line = pickPackLine(`tool_roulette_${kind}`, roulettePool, pack.id);
    setTimeout(() => speakLine(line), 200);
  } else if (msg.tool === 'rotate_dealer') {
    playSfx('coin');
    const w = msg.winnerName || '下家';
    const line = pickPackLine('tool_rotate_dealer', {
      jianghu: [
        `顺时针轮庄！本局有请 ${w} 接棒坐庄！`,
        `风水轮流转，庄位来到 ${w} 啦，请发牌！`
      ],
      roast: [
        `顺时针交接完毕！${w} 上岗坐庄，大家记得重点照顾！`,
        `轮到 ${w} 当庄啦，请开始你的表演！`
      ],
      drama: [
        `交接仪式完成！有请新庄家 ${w} 霸气登场！`,
        `庄位顺移给到 ${w}，这把给我稳稳拿捏！`
      ],
      hype: [
        `庄位顺时针轮转！${w} 正式接管本局庄位！`,
        `新一轮开启！有请 ${w} 坐镇庄位！`
      ],
      classic: [`顺时针轮庄，现在由 ${w} 坐庄`]
    }, pack.id);
    setTimeout(() => speakLine(line), 160);
  } else if (msg.tool === 'countdown') {
    playSfx('bell');
    const a = msg.actorName || '牌友';
    const sec = msg.seconds || 30;
    const line = pickPackLine('tool_countdown', {
      jianghu: [`${a} 发起 ${sec} 秒出牌倒计时，快出牌啦！`],
      roast: [`${a} 实在等不下去了，开启 ${sec} 秒催牌倒计时！`],
      drama: [`全桌警报！${a} 拉响 ${sec} 秒出牌倒计时，汗流浃背了吧！`],
      hype: [`读秒启动！${sec} 秒出牌倒计时开始！`],
      classic: [`开启 ${sec} 秒出牌倒计时`]
    }, pack.id);
    setTimeout(() => speakLine(line), 160);
  } else if (msg.tool === 'countdown_done') {
    playSfx('siren');
    const line = pickPackLine('tool_countdown_done', {
      jianghu: [`时间到！快出牌啦，花儿都要谢了！`],
      roast: [`时间到啦！别憋大招了，再不出牌要判负了哦！`],
      drama: [`滴滴滴时间到！快把你手里那张牌拍桌子上！`],
      hype: [`倒计时结束！请立即亮出你的决胜一手！`],
      classic: [`倒计时结束，请尽快出牌`]
    }, pack.id);
    setTimeout(() => speakLine(line), 120);
  } else if (msg.tool === 'shuffle_seats') {
    playSfx('fanfare');
    const line = pickPackLine('tool_shuffle_seats', {
      jianghu: [
        '大风吹！全桌抓阄换座完毕，快看看你的新对家！',
        '风水轮流转！座位已随机重排，手气统统洗牌！'
      ],
      roast: [
        '大风吹起！座位重新洗牌，手气臭的赶紧趁机换个风水！',
        '全员搬家完毕！快瞅瞅这回是谁坐你下家卡你牌！'
      ],
      drama: [
        '家人们大风吹来啦！全桌重新抓阄排位，命运重新洗牌！',
        '全体起立大挪移！新对家新上家，这把给我支棱起来！'
      ],
      hype: [
        '牌桌阵型重组！全员随机抓阄换座完成，新对局蓄势待发！',
        '排位洗牌完毕！全新座次已就绪！'
      ],
      classic: ['大风吹随机换座已完成，请按新座次就位']
    }, pack.id);
    setTimeout(() => speakLine(line), 180);
  }
}
