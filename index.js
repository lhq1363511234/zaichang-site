'use strict';
/* 在场 PRESENCE — personal website. Zero-dependency Node server.
   Three themes (zhijian / yehang / shanwai), each with its OWN content set. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.SERVER_PORT || process.env.PORT || 3000;
const DIR = __dirname;
const DATA_DIR = process.env.DATA_DIR || DIR;
const MSG_FILE = path.join(DATA_DIR, 'messages.json');
const COUNT_FILE = path.join(DATA_DIR, 'counts.json');
const LIKE_FILE = path.join(DATA_DIR, 'likes.json');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');

function readJSON(f, dflt) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return dflt; } }
function writeJSON(f, v) { try { fs.writeFileSync(f, JSON.stringify(v, null, 1)); } catch (e) {} }
function loadStore() { const s = readJSON(CONTENT_FILE, {}); s.overrides = s.overrides || {}; s.added = s.added || {}; s.deleted = s.deleted || []; return s; }
function saveStore(s) { writeJSON(CONTENT_FILE, s); }
function effArticles(tk) {
  const st = loadStore();
  const del = new Set(st.deleted);
  const base = THEMES[tk].articles.filter(a => !del.has(tk + ':' + a.id)).map(a => st.overrides[tk + ':' + a.id] || a);
  return base.concat(st.added[tk] || []);
}
function pubArticles(tk) { return effArticles(tk).filter(a => a.status !== 'draft'); }
function imgUrl(x) { return x && x.indexOf('http') === 0 ? x : IMG(x); }
function sha256(s) { return crypto.createHash('sha256').update(String(s)).digest('hex'); }
function readForm(req, cb) { let body = ''; req.on('data', c => { body += c; if (body.length > 200000) req.destroy(); }); req.on('end', () => cb(new URLSearchParams(body))); }

/* ---------------- content: one independent set per theme ---------------- */
const THEMES = {
  zhijian: {
    label: '纸间', name: '在场', en: 'PRESENCE', slogan: '在场，即是生活。',
    intro: '卢华庆，网名 vinci。杭州人，运维工程师出身，如今在汕头一边做茶，一边写字、做产品。这里不追热点，只放经得起回看的东西。',
    about: [
      '我是卢华庆，网名 vinci。2021 到 2023 年在杭州做云计算运维，跟 Linux、Kubernetes、服务器和告警过日子。那几年教会我一件事：系统会遗忘，人不能。',
      '现在我住在广东汕头，做两件事：一是茶，手里有一批潮州凤凰单丛，跑凤凰山、认茶农、算成本；二是自己的长期项目 InSpace 和 Mora，想把「在场」和「对抗遗忘」做成真正的产品。',
      '我反对算法信息流把人推着走。这个网站没有推荐、没有热榜，文章按时间老老实实排着，你愿意读到哪篇是哪篇。',
      '往后想做的事：把茶慢慢做成品牌，把 InSpace 做成一个人人都能安放记忆的空间。目标写在这里，算数。'
    ],
    articles: [
      { id: 'blg-duoguan', img: 'photo-1519681393784-d120267933ba', cap: '人心往一处使', title: 'BLG夺冠，英雄联盟的故事还剩多少？', date: '2026-11-15', cat: '随笔', tags: ['电竞', '团队', '在场'],
        body: ['我永远会为人类团队协作的精神而十分感动。我永远会为人心往一处使的力量而落泪。', '上单选手阿Bin，在众人眼里和评价中，他一直都很优秀，也十分热爱电竞。我们看到了他这么多年在电竞生涯的前几年，在对局中猛得不像话，好像还缺少一丝曾经的世界冠军上单圣枪哥（EDG）的团队精神。而他今天终于获得了这份精神和运气。恭喜他，终得世界第一上单！', '第二个让我感动的画面是ON玩牛头的那一局。当然，萨勒芬妮那一局也是太帅了。那控制链满满当当，一环又一环。Knight奥术风暴的范围，堪比防御塔的圆圈范围，在S赛上我是第一次见到。没有五个人的协作，就没有维克托奥术风暴那巨大的圆圈范围伤害。', { img: 'photo-1433086966358-54859d0ed716', cap: '没有五个人的协作，就没有那一环扣一环' }, { h: '五个人的协作' }, '无论ON拿青钢影打出0/8，还是Viper被线杀，总会有好的一面去承接这份失利。或许萨勒芬妮大招拯救世界，或许是ADC玩法师岩雀的关键岩突，或许是被压了两千经济差的霞，在团战里把输出全部打满，咱们上中野仍然势如破竹。卡牌大师的黄牌像是让时间静止，让我们看见电竞精神与团队精神，让我们看见并诉说着即将过去的LPL赛区战队与英雄联盟（LOL）的故事，以及种种羁绊。一切都是那么刚刚好。', '谁知道呢？2024年的Xun和ON，咱们的中国队长和辅助，貌似都曾被骂过，但今年，他们做到了。如果我们承受了种种质疑，需要如何去证明自己？那么，Chovy又如何？韩国LCK一号种子的中单，心中的遗憾又该如何释怀？', { h: '孤单的人们' }, '如今社会的个体化，让很多人感到孤单。有的人会选择养一只小猫，有的人会选择电子竞技游戏。大多数人的社交范围，都在互联网这张巨大的网上。而那种我说不出来的、多人共同拥有的“心之力”精神，在现实生活中似乎少了很多。', { img: 'photo-1472214103451-9374bd1c798e', cap: '去感受自然，重新感受人与人之间的温暖' }, '那种感觉，就好像是演唱会上万人齐唱一首歌，萤火虫齐聚成一团光，小蚂蚁齐心协力过河。你们懂不懂？人们的意识好像是连接在一起了。我觉得，这种意识连接的魅力是无限的，它能创造奇迹。无论结果，人们都愿意向前，愿意同频。这种力量会让人幸福、开心、感动，也会让我落泪。', { h: '在场：把人重新连起来' }, '所以，我希望人们能够多多走进现实世界，去感受自然，重新感受人与人之间的温暖。我在用Codex coding一个这样的数字精神家园——opctoai.com。我在上面呼吁大家去创建一个有温度的临时空间：比如现实中的列车、一家餐馆；再比如，可以保存过去的加沙数字空间和人文历史。', '让我们去翻越这片由AI与代码盛行所造就的情感荒漠！', { q: '最后，星星之火，可以燎原！' } ] },
      { id: 'qingchun-dubai', img: 'photo-1469474968028-56623f02e42e', cap: '青春一舞一妖', title: '青春独白', date: '2024-03-28', cat: '随笔', tags: ['青春', '回忆'],
        body: ['从道路的一旁开始，那时我学会了独自“先看左，后看右”的过马路，嗯马路上是有规矩的，“你”不许撞我，我可是走在斑马线上的！', '再过几年，自行车也让我玩的遍体鳞伤，我想膝盖换掉漆应该是“它”稳赚不赔。', '直到今天我恍然大悟，我的青春一点点在逝去，高中毕业季在放声歌唱我想那就是青春，再比如大学和室友一起开黑也很nice。', { img: 'photo-1470071459604-3b5ec3a7fe05', cap: '睡成了一首歌，唱起我难忘的回忆' }, { h: '青年旅社的歌' }, '在青年旅社一首首歌让我想起过去，这就是我曾经很喜欢的歌啊---《当》《傲寒》《南山南》《小情歌》慢慢的也成为了我们心中传唱的老歌。', '青春在我脑力里浮现了许多画面，是没写作业、是传纸条、是每天清晨、是初恋、是一起早八迟到。', '高中觉着我“正青春”，大学的“青春”像小白鼠被送进了实验室，毕业后才获得真正的自由。哦青春它毕业了，接着它沉睡了。', { h: '睡成了一首歌' }, '睡成了一首歌，唱起我难忘的回忆。睡成了一句话，好久不见，我的老同学。睡成了积灰的抽屉，在烧烤摊讲起曾经的笑话。我从马路边醒来，它看着斑马线问我：“你还记得妈妈牵着你的手过诺大的马路吧”。', '是的，旧歌半缺半逃，青春一舞一妖。'] },
      { id: 'mei-yu-maodun', img: 'photo-1447752875215-b2761acb3c5d', cap: '不管怎样，人生如戏', title: '美与矛盾的思考', date: '2024-03-28', cat: '思考', tags: ['艺术', '社会'],
        body: ['货币交换导致的利益至上。人为什么有需求？起源于饥饿，终于艺术。资本运作模式为什么会产生？他依然控制着奴隶制度之后的财产。封建时代的落幕，揭开新时代。', '社会是如何形成的？矛盾产生规则，矛盾产生社会。如今的社会矛盾是“美的替代”，好像是解决美的时代。', '艺术的时代是否会落幕？爱也有艺术，来自意识，来自简单的生活。爱与艺术是共存的？她是值得被回忆的，会产生共鸣，因为共鸣就是画面被连续击穿，那么重复击穿是轻而易举的。它会落幕，再揭开无知时代。', { q: '或许人没有必要需求之后，下一个文明便会诞生。不管怎样，人生如戏。' } ] }
    ],
    life: [
      { date: '2026-10', place: '汕头 · 凤凰山', text: '上山收茶，住在茶农家，凌晨看做青。用心做文旅，做好茶，用长时间慢慢来。' },
      { date: '2023-02', place: '南京 · 先锋书店', text: '第四次感受先锋书店。' },
      { date: '2023-02', place: '家中厨房', text: '辣椒炒鸡蛋越来越熟练好吃了。' },
      { date: '2023-01', place: '去衡阳的夜火车', text: '凌晨的车厢，写下：迷茫是真的，无力也是真的，但路还是要往前走。' }
    ],
    works: [
      { name: 'InSpace', desc: '空间互联网平台。用 Rust 写的，站上已经有两千多个公开空间，想让人在数字世界里「到场」，而不是被信息流推着走。', meta: 'Rust · Leptos · PostgreSQL', link: 'https://opctoai.com' },
      { name: 'Mora', desc: '持续存在的概率认知系统。一个外置的生命层：统一经验流、本地状态记忆、模型后端可替换。', meta: 'Python', link: '' },
      { name: 'china-interactive-map', desc: '空间旅行攻略平台的早期原型，SpaceOS 构想第一次落地的样子。', meta: 'Next.js · Prisma', link: '' }
    ],
    collections: [
      { kind: '书', name: '《乡土中国》', note: '看懂中国人怎么相处的一把钥匙，常翻。' },
      { kind: '茶', name: '凤凰单丛 · 鸭屎香', note: '名字土，香气一点不土。自己在卖，也自己在喝。' },
      { kind: '工具', name: '纸质笔记本', note: '电子日记再方便，手写的那一本也停不下来。' }
    ]
  },
  yehang: {
    label: '夜航', name: '在场', en: 'PRESENCE', slogan: '夜里航行的人，自己点灯。',
    intro: 'vinci。运维出身，现居汕头。白天跑茶山和渠道，夜里写代码、写字。这里是夜航日志：不喧哗，只记录真实坐标。',
    about: [
      '卢华庆，vinci。杭州运维工程师出身（2021–2023），Linux、K8s、Docker、Prometheus 是老本行。',
      '现在在汕头：一条线做凤凰单丛，从源头拿货；一条线做产品，InSpace 和 Mora 都还在长。另有一条线在试错——替海外小商家做 AI 落地，先挣钱，再谈理想。',
      '我的判断标准很硬：到账的才算数，做完的才算做。漂亮话不顶饭吃。',
      '目标不变：一年一百万，三条线并行，每月按实际到账调权重。'
    ],
    articles: [
      { id: 'pianjian', img: 'photo-1493246507139-91e8fad9978e', cap: '偏见也正是我活下去的力量', title: '偏见', date: '2025-05-02', cat: '思考', tags: ['阅读', '生命'],
        body: ['社会环境带给我们些许“偏见”，但这些偏见也正是我活下去的力量。', '就像读某位作者的书，感受到了沉浸到了他的世界，也就是成为了他。“成为”了多位作家，也成为了“千人千面”的人。', '虽然有些力量是有失偏颇，但我还是觉得“生命只有一次”，所谓的“偏见”在生命历程中也只不过昙花一现。'] },
      { id: 'xiang-wenti', img: 'photo-1502082553048-f009c37129b9', cap: '落差的多了，也就强大了', title: '像问题，像答案', date: '2024-01-23', cat: '思考', tags: ['选择', '热爱'],
        body: ['俺们是不是需要在旷野和轨道之间折中，能说出这句话的人，肯定是坚定的选择做了他相信的事。', '人生有好多个决定，犹豫中选择。有人坚定，有人质疑。有人告诉我该怎么做。总犹豫不决，也有悟醒的时刻。', '当我们在犹豫时，如何寻找方向，做个恰当的选择。我们有很多理由，去热爱所有。方向和选择可以忘去，心灵会指引自己行动。', '但厌恶就是厌恶，厌恶如何成为热爱，不可能。做最不喜欢的事就像和人相处，直接说情绪话，听到感受。自己听见，别人听见。多试试，不同的角度，声音。那自己讨厌的事能不能说说感受，再找一万个理由去热爱。', '心理素质需要去感受落差，落差的多了，也就强大了。'] },
      { id: 'renmaili', img: 'photo-1469474968028-56623f02e42e', cap: '为他人创造价值是引路灯', title: '人脉力三点', date: '2023-02-18', cat: '日志', tags: ['人脉', '真诚'],
        body: ['这个视频里可以发现纯真。从根本上讲，培养人脉力的核心观念就是以下三点：', '1. 保有一颗孩童般的好奇心，对世界、对他人真正地感兴趣，渴望通过人和人的交往看到更加广阔的世界，通过对人的深入了解而认识他们的本真。', '2. 真诚、温暖是敲门砖。把你的真诚用言语、用行动，传达给对方，让对方感受到你的光和温度，被你吸引。', '3. 为他人创造价值是引路灯。做事绝不要从利己和功利的角度出发，而是首先想到如何为对方创造价值。'] }
    ],
    life: [
      { date: '2026-12', place: '汕头', text: '白天跑渠道，晚上直播和复盘。日子排得很满，账记得很细。' },
      { date: '2026-10', place: '凤凰山', text: '收茶。山里的信号不好，人反而安静。' }
    ],
    works: [
      { name: 'InSpace', desc: '空间互联网。两千多个公开空间在线，Rust 全栈，自己站点的事自己扛。', meta: 'Rust · axum · Leptos', link: 'https://opctoai.com' },
      { name: 'Mora', desc: '概率认知系统。四十个模块、三十三个测试文件，慢工，没停过。', meta: 'Python', link: '' },
      { name: 'localbiz-ai', desc: '给本地商家做 AI 建站和获客的原型，FDE 打法的试验田。', meta: 'Rust · Leptos · WASM', link: '' }
    ],
    collections: [
      { kind: '工具', name: 'Tailscale + SSH', note: '远程盯自己电脑上的 Codex 干活，全靠它。' },
      { kind: '书', name: '《乡土中国》', note: '做本地生意之前，先看懂人。' },
      { kind: '茶', name: '凤凰单丛 · 蜜兰香', note: '中档主力，300 到 1000 一斤这个带，自己喝也拿得出手。' }
    ]
  },
  shanwai: {
    label: '山外', name: '在场', en: 'PRESENCE', slogan: '山外有山，日子慢慢过。',
    intro: '山里来的人，写山里的事。我在汕头住着，心里装着凤凰山。这个小站记茶、记路、记人，不赶时间。',
    about: [
      '我叫卢华庆，大家叫我 vinci。杭州是故乡，汕头是现在住的地方，凤凰山是我常去的山。',
      '年轻时做过几年运维，在机房和告警里熬过夜；也漂过一段日子，在武汉找过工作，在海底捞洗过碗。那些都过去了，写下来，是为了不忘。',
      '如今的日子很简单：上山看茶，下山卖茶，夜里写点东西。茶这件事我做了很多年，从算一杯茶的成本开始，到现在自己跑产地——用长时间，慢慢来做。',
      '这个站就像山里的一个小院：文章是晾着的茶，生活记录是墙上的照片。你路过，坐一会儿也好。'
    ],
    articles: [
      { id: 'suipian-shidai', img: 'photo-1493246507139-91e8fad9978e', cap: '见种种色，知古琴心', title: '碎片时代', date: '2025-06-20', cat: '手记', tags: ['古琴', '众生'],
        body: ['碎片时代，虚妄偏行。', '见种种色，知古琴心。', '是众众生，是种种色。'] },
      { id: 'duanwu', img: 'photo-1472214103451-9374bd1c798e', cap: '烛灭更越浅', title: '端午', date: '2025-06-02', cat: '手记', tags: ['端午', '诗'],
        body: ['风', '摇知瓦碎前', '戏屏知觉容', '烛灭更越浅', '醉得情难堪'] },
      { id: 'changan', img: 'photo-1506905925346-21bda4d32df4', cap: '用飘灯来思念，希望', title: '长安', date: '2025-05-14', cat: '手记', tags: ['长安', '诗'],
        body: ['我的心声，是被赋予的，是歌词，是风水，用飘灯来思念，希望。', '我的心声，来的突然，一瓣云彩，一瓣心安。'] },
      { id: 'yuanxing-sanzhang', img: 'photo-1469474968028-56623f02e42e', cap: '边界是铅笔画的', title: '远行三章', date: '2025-04-13', cat: '手记', tags: ['远行', '诗'],
        body: ['逃', '把身份证烧成灰', '买一张站票去战国', '在邯郸学步的人潮里', '故意走丢', '见', '雪山教我吃盐', '沙漠教我流血', '所有地图突然开始忏悔——', '“边界是铅笔画的”', '归', '背包里长出新的脊椎骨', '旧鞋底藏着', '所有迷路的正确方式'] },
      { id: 'qiu-yun-shuo', img: 'photo-1433086966358-54859d0ed716', cap: '书，你说：已过三秋', title: '球，云说', date: '2024-05-09', cat: '手记', tags: ['自由', '诗'],
        body: ['球，云说：你爱自由', '线，我想：画过宇宙', '灯，铁道：海水悠悠', '书，你说：已过三秋'] },
      { id: 'chuangzuo', img: 'photo-1447752875215-b2761acb3c5d', cap: '它没有具体地址，没有名字', title: '创作', date: '2024-03-28', cat: '手记', tags: ['雨', '诗'],
        body: ['我听见雨在创作', '风在诉说', '连光也证明', '山跨越海誓', '街角的某个位置', '雨在流逝', '叶散落下来也被待逝', '一石，一时', '水流向它的城市', '擦拭地的伤痕', '作着秋天的诗', '连风也证明', '它没有具体地址', '没有名字'] },
      { id: 'bu-shi-zhenshi', img: 'photo-1470071459604-3b5ec3a7fe05', cap: '不过语言是你的，也是我的', title: '这不是我的真实', date: '2022-05-11', cat: '手记', tags: ['城市', '诗'],
        body: ['从清晨到夜晚的事实', '小区路口的铁栅栏今天不见了', '洒水车继在红灯下清洗路面', '我等的131公交没有贴近我的脸', '路过一片花海我片刻相望', '望着的是那座圆柱体还有旧工业', '崭新的马路旁红绿灯没再亮', '比我大四十岁的人在拍夕阳', '路过桥上的行人忽然的看向水面', '哦那是五月初的月亮', '湖面的上的真实在抵抗我的内心', '湖面下的转弯是我想要的即兴', '我的真实没有言喻', '不过语言是你的，也是我的。'] },
      { id: 'yueliang-xiaxue', img: 'photo-1519681393784-d120267933ba', cap: '希望月亮上的雪不会融化', title: '月亮会下雪', date: '2021-01-09', cat: '手记', tags: ['月亮', '诗'],
        body: ['有时候是月牙形状的下，有时候是一点点下。十五号那天雪很大，没有风。我知道她被挟持着，我只能幻想。夜晚的星星在讲话，明天的太阳不晒，很快就能看到月亮，希望月亮上的雪不会融化。', '我有一个办法，买一个胖娃娃再讲个笑话，求太阳放了她。太阳讲了句：“我不是小丑，不会变戏法。月亮会明白遗憾就像她身上的雪，就是人类所说的‘阴晴圆缺’。”可是“如果失去再得到，雪是不是洁白无瑕”，月亮该不该出家。', '说说生活吧。牛（人）和土，水和舌，食也，皆言财不务，奢如鱼跃龙门。', '最近风大，月亮的雪会不会跳舞，鱼会不会被冻住。时间快点长大，春天最好不会过期，会有人来改变一切，包括我们的生活。美好不多，但终于孤独战胜了意外。我们都能成为彩虹，也像月牙弯弯，独自晚安。'] }
    ],
    life: [
      { date: '2026-10', place: '汕头 · 陈厝合', text: '逛菜市场，看摊主们摆当日菜价。想着以后把这样的市场也搬进我的空间里。' },
      { date: '2024-07', place: '南京', text: '历史从来不相思，且一直在重演故事。我们本就不自由，但一直在证明人生。' },
      { date: '2022-12', place: '武汉', text: '找工作没着落的冬天。难过是真的，后来也熬过来了。' }
    ],
    works: [
      { name: 'InSpace', desc: '我想给每个地方、每段记忆安一个家。菜市场、茶山、老街，都能在里面有个空间。', meta: '心血之作', link: 'https://opctoai.com' },
      { name: 'Mora', desc: '一个会记住事情的系统，像给自己养了一个不会忘事的伙伴。', meta: '长期项目', link: '' },
      { name: '电子日记', desc: '把手写的笔记本一页页变成电子版，认不出的字标出来，不猜。', meta: '进行中', link: '' }
    ],
    collections: [
      { kind: '茶器', name: '景德镇的盖碗', note: '下一站要去的地方，先记在这里。' },
      { kind: '书', name: '费孝通《乡土中国》', note: '走到哪里都带着看。' },
      { kind: '地方', name: '凤凰山 · 乌岽', note: '好茶在高处，人要走上去。' }
    ]
  }
};
const THEME_KEYS = Object.keys(THEMES);

/* ---------------- rendering ---------------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

const CSS = {
  zhijian: `
    :root{--bg:#FAF8F3;--ink:#1C1A17;--mut:#6E675C;--acc:#A6493B;--line:#E3DCD0;--card:#FFFDF8}
    body{font-family:"Noto Sans SC","PingFang SC",sans-serif}
    h1,h2,h3,.serif{font-family:"Noto Serif SC","Songti SC","SimSun",serif}
    .brand{font-family:"Noto Serif SC",serif;letter-spacing:.35em}
    .seal{display:inline-block;background:var(--acc);color:#FAF8F3;width:26px;height:26px;line-height:26px;text-align:center;font-size:15px;border-radius:3px;letter-spacing:0}
    .hero{border-bottom:1px solid var(--line);padding:64px 0 48px}
    .hero h1{font-size:44px;font-weight:600;line-height:1.3}
    .art-row{display:flex;gap:28px;padding:22px 0;border-bottom:1px solid var(--line)}
    .art-date{writing-mode:vertical-rl;color:var(--mut);font-size:13px;letter-spacing:.2em;padding-top:4px}
    .card{background:var(--card);border:1px solid var(--line);padding:22px}`,
  yehang: `
    :root{--bg:#131313;--ink:#D8D8D2;--mut:#8B8B84;--acc:#C29A4A;--line:#2B2B28;--card:#1B1B19}
    body{font-family:"Inter","Noto Sans SC","PingFang SC",sans-serif}
    h1,h2,h3{font-family:"Inter","Noto Sans SC",sans-serif;font-weight:800;letter-spacing:.01em}
    .brand{font-weight:800;letter-spacing:.18em}
    .seal{display:inline-block;border:1px solid var(--acc);color:var(--acc);width:26px;height:26px;line-height:24px;text-align:center;font-size:14px}
    .hero{padding:72px 0 40px;border-bottom:1px solid var(--line)}
    .hero .mega{font-size:15vw;max-font-size:120px;font-size:clamp(64px,14vw,128px);font-weight:800;line-height:.95;color:var(--ink)}
    .hero .mega span{color:var(--acc)}
    .art-row{display:flex;gap:20px;padding:18px 0;border-bottom:1px solid var(--line);align-items:baseline}
    .art-date{color:var(--acc);font-size:13px;font-variant-numeric:tabular-nums;min-width:88px}
    .card{background:var(--card);border:1px solid var(--line);padding:22px}`,
  shanwai: `
    :root{--bg:#ECEEE8;--ink:#2E332A;--mut:#75806E;--acc:#6B7F5E;--line:#D4D9CB;--card:#F4F6F0}
    body{font-family:"Noto Sans SC","PingFang SC",sans-serif}
    h1,h2,h3,.serif{font-family:"Noto Serif SC","Songti SC","SimSun",serif}
    .brand{font-family:"Noto Serif SC",serif;letter-spacing:.3em}
    .seal{display:inline-block;background:var(--acc);color:#ECEEE8;width:26px;height:26px;line-height:26px;text-align:center;font-size:15px}
    .hero{display:flex;gap:36px;padding:56px 0 44px;border-bottom:1px solid var(--line)}
    .vert{writing-mode:vertical-rl;font-family:"Noto Serif SC",serif;font-size:34px;letter-spacing:.4em;color:var(--ink);border-right:1px solid var(--line);padding-right:22px}
    .art-row{display:flex;gap:24px;padding:20px 0;border-bottom:1px solid var(--line)}
    .art-date{color:var(--mut);font-size:13px;letter-spacing:.15em;min-width:76px;padding-top:3px}
    .card{background:var(--card);border:1px solid var(--line);padding:22px}`
};
const CSS_BASE = `
  *{box-sizing:border-box} body{margin:0;background:var(--bg);color:var(--ink);font-size:16px;line-height:1.75}
  a{color:inherit;text-decoration:none} a:hover{color:var(--acc)}
  .wrap{max-width:880px;margin:0 auto;padding:0 20px}
  header.site{border-bottom:1px solid var(--line)} .site-in{display:flex;align-items:center;gap:14px;padding:16px 0;flex-wrap:wrap}
  .brand{font-size:20px} nav.main{display:flex;gap:18px;margin-left:auto;flex-wrap:wrap;font-size:15px}
  nav.main a.on{color:var(--acc)}
  .themes{display:flex;gap:6px;margin-left:8px} .themes a{border:1px solid var(--line);padding:2px 10px;font-size:13px;color:var(--mut)}
  .themes a.on{border-color:var(--acc);color:var(--acc)}
  .slogan{color:var(--mut);font-size:15px;margin-top:10px} .intro{max-width:620px;margin-top:16px}
  h2.sec{font-size:22px;margin:44px 0 6px} .more{font-size:14px;color:var(--mut)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-top:14px}
  .tag{display:inline-block;border:1px solid var(--line);color:var(--mut);font-size:12px;padding:0 8px;margin-right:6px}
  .meta{color:var(--mut);font-size:13px} .acc{color:var(--acc)}
  .tl{border-left:1px solid var(--line);margin:18px 0 0 6px;padding-left:22px} .tl div{margin-bottom:20px}
  article.post h1{font-size:32px;line-height:1.4} article.post p{margin:18px 0}
  input,textarea{width:100%;background:var(--card);border:1px solid var(--line);color:var(--ink);padding:10px;font:inherit;margin:6px 0 14px}
  button{background:var(--acc);color:#fff;border:0;padding:10px 26px;font:inherit;cursor:pointer}
  footer{border-top:1px solid var(--line);margin-top:64px;padding:26px 0 40px;color:var(--mut);font-size:14px}
  form.search{display:flex;gap:8px;margin:22px 0} form.search input{margin:0}
  @media(max-width:640px){.hero h1{font-size:32px}.vert{display:none}}`;

/* ---------------- premium visual effects layer ----------------
   Cinematic hero / 3D tilt cards / scroll storytelling.
   Vanilla CSS+JS only (no libraries): fast, zero-dependency, reduced-motion safe. */
const IMG = id => `https://images.unsplash.com/${id}?q=75&w=1600&auto=format&fit=crop`;
const HERO_IMG = { zhijian: IMG('photo-1470071459604-3b5ec3a7fe05'), yehang: IMG('photo-1519681393784-d120267933ba'), shanwai: IMG('photo-1441974231531-c6227db76b6e') };
const GAL_IMG = {
  zhijian: [IMG('photo-1469474968028-56623f02e42e'), IMG('photo-1447752875215-b2761acb3c5d')],
  yehang: [IMG('photo-1493246507139-91e8fad9978e'), IMG('photo-1506905925346-21bda4d32df4')],
  shanwai: [IMG('photo-1502082553048-f009c37129b9'), IMG('photo-1433086966358-54859d0ed716')]
};
const ABOUT_IMG = { zhijian: IMG('photo-1472214103451-9374bd1c798e'), yehang: IMG('photo-1506905925346-21bda4d32df4'), shanwai: IMG('photo-1441974231531-c6227db76b6e') };

const FX_CSS = `
  html{scroll-behavior:smooth} body{overflow-x:hidden}
  ::selection{background:var(--acc);color:#fff}
  :focus-visible{outline:2px solid var(--acc);outline-offset:2px}
  main{animation:pageIn .55s ease backwards}
  @keyframes pageIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  header.site{animation:fadeDown .8s .05s ease backwards}
  @keyframes fadeDown{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
  /* --- cinematic hero --- */
  .cine{position:relative;min-height:92vh;width:100vw;margin-left:calc(50% - 50vw);display:flex;align-items:flex-end;overflow:hidden;isolation:isolate}
  .cine-bgwrap{position:absolute;inset:-12% 0;z-index:-3;will-change:transform}
  .cine-bg{position:absolute;inset:0;background-size:cover;background-position:center;animation:kb 26s ease-in-out infinite alternate}
  @keyframes kb{from{transform:scale(1.04) translate(0,0)}to{transform:scale(1.17) translate(-1.5%,1.5%)}}
  .cine-shade{position:absolute;inset:0;z-index:-2;background:linear-gradient(180deg,rgba(250,248,243,.24) 0%,rgba(250,248,243,.05) 40%,rgba(250,248,243,.88) 100%)}
  [data-theme="yehang"] .cine-shade{background:linear-gradient(180deg,rgba(10,10,10,.42) 0%,rgba(10,10,10,.12) 40%,rgba(19,19,19,.94) 100%)}
  [data-theme="shanwai"] .cine-shade{background:linear-gradient(180deg,rgba(236,238,232,.26) 0%,rgba(236,238,232,.06) 40%,rgba(236,238,232,.9) 100%)}
  .cine-vig{position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(0,0,0,.22) 100%)}
  .cine-grain{position:absolute;inset:-60px;z-index:0;pointer-events:none;opacity:.055;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");animation:gr 1.1s steps(4) infinite}
  @keyframes gr{0%{transform:translate(0,0)}25%{transform:translate(-18px,10px)}50%{transform:translate(12px,-14px)}75%{transform:translate(-8px,-6px)}100%{transform:translate(0,0)}}
  .cine-in{position:relative;z-index:1;width:100%;max-width:880px;margin:0 auto;padding:0 20px 9vh}
  .cine-kick{font-size:13px;letter-spacing:.42em;color:var(--acc);animation:fadeUp .9s .25s ease both}
  .cine-mega{font-size:clamp(72px,17vw,168px);font-weight:800;line-height:.92;letter-spacing:.01em;margin:10px 0 4px;animation:fadeUp 1s .35s ease both}
  .cine-mega span{color:var(--acc)}
  .cine-title{font-size:clamp(40px,7.6vw,74px);line-height:1.18;margin:14px 0 0;font-weight:600}
  .cine-title .ln{display:block;overflow:hidden;padding-bottom:.08em;margin-bottom:-.08em}
  .cine-title .ln>span{display:block;transform:translateY(112%);animation:rise 1s cubic-bezier(.19,.7,.22,1) forwards}
  .cine-title .ln:nth-child(2)>span{animation-delay:.14s}
  .cine-title .ln:nth-child(3)>span{animation-delay:.28s}
  @keyframes rise{to{transform:translateY(0)}}
  .cine-sub{max-width:600px;margin-top:20px;font-size:17px;animation:fadeUp 1s .65s ease both}
  .cine-meta{margin-top:26px;font-size:13px;letter-spacing:.24em;color:var(--mut);display:flex;gap:26px;flex-wrap:wrap;animation:fadeUp 1s .85s ease both}
  .cine-scroll{animation:bob 2.4s ease-in-out infinite}
  @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
  .cine-vert{position:absolute;right:4vw;top:12vh;z-index:1;writing-mode:vertical-rl;font-family:"Noto Serif SC",serif;font-size:30px;letter-spacing:.5em;opacity:.75;animation:fadeUp 1.2s .5s ease both}
  /* --- scroll storytelling --- */
  .rv{opacity:0;transform:translateY(28px);transition:opacity .85s ease,transform .85s cubic-bezier(.19,.7,.22,1);transition-delay:var(--d,0s)}
  .rv.in{opacity:1;transform:none}
  .rv-mask{clip-path:inset(-5% 0 105% 0);transform:translateY(14px);transition:clip-path .9s cubic-bezier(.19,.7,.22,1),transform .9s cubic-bezier(.19,.7,.22,1);transition-delay:var(--d,0s)}
  .rv-mask.in{clip-path:inset(-5% 0 -8% 0);transform:none}
  .plx{overflow:hidden;position:relative;background:var(--line)}
  .plx img{display:block;width:100%;height:100%;object-fit:cover;transform:scale(1.16) translateY(var(--py,0px));will-change:transform}
  .zoomimg img{transform:scale(1.22);transition:transform 1.6s cubic-bezier(.19,.7,.22,1)}
  .zoomimg.in img{transform:scale(1.03)}
  /* --- life gallery --- */
  .g-row{display:grid;grid-template-columns:1.08fr 1fr;gap:30px;align-items:center;margin:38px 0}
  .g-row .plx{aspect-ratio:4/3;border-radius:3px}
  .g-row.flip .g-ph{order:2}
  .g-tx .meta{letter-spacing:.14em}
  .g-tx p{font-size:17px;margin:8px 0 0}
  /* --- 3D cards --- */
  .grid{perspective:1000px}
  .tilt{position:relative;transform-style:preserve-3d;transition:transform .35s ease,box-shadow .35s ease;will-change:transform}
  .tilt::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(520px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.16),transparent 42%)}
  .tilt:hover{box-shadow:0 22px 44px rgba(20,18,12,.20)}
  .tilt:hover::after{opacity:1}
  [data-theme="yehang"] .tilt:hover{box-shadow:0 22px 44px rgba(0,0,0,.55)}
  @media(pointer:fine){.tilt>*{transform:translateZ(24px)}}
  .mag{display:inline-block;transition:transform .25s ease}
  .about-ph{margin:30px 0;aspect-ratio:16/8;border-radius:3px}
  @media(max-width:700px){
    .wrap{padding:0 16px}
    .site-in{gap:10px;padding:12px 0}
    .brand{font-size:19px}
    nav.main{order:3;flex-basis:100%;margin-left:0;gap:8px 12px;font-size:14.5px;padding-top:2px;justify-content:space-between}
    .themes{order:2;flex-basis:100%;margin-left:0;display:flex;justify-content:flex-end;gap:6px}
    .themes a{padding:2px 8px;font-size:14px}
    .mode-btn{order:1;margin-left:auto}
    .meta{font-size:11px;letter-spacing:.16em}
    .cine{min-height:86vh}
    .cine-in{padding:0 16px 11vh}
    .cine-kick{font-size:11px;letter-spacing:.34em}
    .cine-title{font-size:clamp(36px,11vw,54px)}
    .cine-sub{font-size:16px}
    .cine-meta{gap:8px 20px;font-size:12px;letter-spacing:.18em}
    .g-row{grid-template-columns:1fr;gap:14px;margin:30px 0}
    .g-row.flip .g-ph{order:0}
    .g-tx p{font-size:16px}
    .about-ph{aspect-ratio:4/3}
    h2.sec{margin:36px 0 4px}
    .grid{grid-template-columns:1fr}
    article.post h1{font-size:27px}
  }
  @media(max-width:640px){.cine-vert{display:none}}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001s !important;animation-iteration-count:1 !important;transition-duration:.001s !important}.rv,.rv-mask{opacity:1;transform:none;clip-path:none}.cine-title .ln>span{transform:none}.plx img,.zoomimg img{transform:none}}
  /* --- v2: glass nav / cursor / lightbox / micro-interactions --- */
  body::before{content:"";position:fixed;top:0;left:0;right:0;height:2px;z-index:60;background:var(--acc);transform-origin:0 50%;animation:loadbar 1.1s cubic-bezier(.19,.7,.22,1) .05s backwards}
  @keyframes loadbar{0%{transform:scaleX(0);opacity:1}70%{transform:scaleX(.82);opacity:1}100%{transform:scaleX(1);opacity:0}}
  header.site{position:sticky;top:0;z-index:50;background:color-mix(in srgb,var(--bg) 80%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);border-bottom:1px solid transparent;transition:border-color .35s,box-shadow .35s}
  header.site.scrolled{border-bottom-color:var(--line);box-shadow:0 10px 34px rgba(20,18,12,.08)}
  [data-theme="yehang"] header.site.scrolled{box-shadow:0 10px 34px rgba(0,0,0,.45)}
  nav.main a{position:relative}
  nav.main a::after{content:"";position:absolute;left:0;bottom:-4px;height:1px;width:100%;background:var(--acc);transform:scaleX(0);transform-origin:100% 50%;transition:transform .35s cubic-bezier(.19,.7,.22,1)}
  nav.main a:hover::after,nav.main a.on::after{transform:scaleX(1);transform-origin:0 50%}
  .art-row a strong{background-image:linear-gradient(currentColor,currentColor);background-size:0% 1px;background-repeat:no-repeat;background-position:0 96%;transition:background-size .45s cubic-bezier(.19,.7,.22,1)}
  .art-row:hover a strong{background-size:100% 1px}
  .art-row{transition:transform .35s ease}
  .art-row:hover{transform:translateX(4px)}
  button{transition:filter .2s ease,transform .15s ease}
  button:hover{filter:brightness(1.08)}
  button:active{transform:scale(.97)}
  input:focus,textarea:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 20%,transparent)}
  .tag{transition:color .25s,border-color .25s}
  .tag:hover{color:var(--acc);border-color:var(--acc)}
  footer{animation:pageIn .8s .15s ease backwards}
  .cine-bg{filter:blur(14px) brightness(.86);animation:kb 26s ease-in-out infinite alternate,cinebg 1.9s ease .05s forwards}
  @keyframes cinebg{to{filter:blur(0) brightness(1)}}
  [data-theme="zhijian"] .cine-title .ln:last-child>span{background:linear-gradient(92deg,var(--ink) 20%,var(--acc) 90%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
  [data-theme="shanwai"] .cine-title .ln:last-child>span{background:linear-gradient(92deg,var(--ink) 25%,var(--acc) 95%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
  [data-theme="yehang"] .cine-title .ln:last-child>span{background:linear-gradient(92deg,var(--ink) 15%,var(--acc) 95%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
  .cine-sub.split{animation:none}
  .cine-sub .ch{opacity:0;display:inline-block;animation:fadeUp .55s ease forwards}
  .glow{position:fixed;width:560px;height:560px;border-radius:50%;pointer-events:none;z-index:0;background:radial-gradient(circle,color-mix(in srgb,var(--acc) 13%,transparent) 0%,transparent 62%);transform:translate(-50%,-50%);opacity:0;transition:opacity 1.2s ease}
  main,footer{position:relative;z-index:1}
  html.has-cursor body,html.has-cursor a,html.has-cursor button,html.has-cursor .themes a{cursor:none}
  html.has-cursor input,html.has-cursor textarea{cursor:text}
  .cur-dot,.cur-ring{position:fixed;top:0;left:0;pointer-events:none;z-index:99;border-radius:50%;transform:translate(-50%,-50%)}
  .cur-dot{width:6px;height:6px;background:var(--acc)}
  .cur-ring{width:34px;height:34px;border:1px solid color-mix(in srgb,var(--acc) 65%,transparent);transition:width .25s,height .25s,border-color .25s,background .25s}
  .cur-ring.big{width:56px;height:56px;background:color-mix(in srgb,var(--acc) 10%,transparent)}
  @media(pointer:coarse){.cur-dot,.cur-ring,.glow{display:none}}
  .g-ph{cursor:zoom-in}
  .g-ph::after{content:"点击放大";position:absolute;right:10px;bottom:10px;z-index:2;font-size:12px;letter-spacing:.14em;color:#fff;background:rgba(0,0,0,.42);padding:3px 10px;border-radius:2px;opacity:0;transition:opacity .3s}
  .g-ph:hover::after{opacity:1}
  .lb{position:fixed;inset:0;z-index:80;background:rgba(10,10,10,.92);display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity .35s ease}
  .lb.open{opacity:1;pointer-events:auto}
  .lb img{max-width:92vw;max-height:86vh;object-fit:contain;transform:scale(.965);transition:transform .4s cubic-bezier(.19,.7,.22,1);box-shadow:0 30px 80px rgba(0,0,0,.5)}
  .lb.open img{transform:scale(1)}
  .lb-cap{position:absolute;left:0;right:0;bottom:4.5vh;text-align:center;color:#D8D8D2;font-size:14px;letter-spacing:.2em}
  .lb-btn{position:absolute;top:50%;transform:translateY(-50%);background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.25);color:#fff;width:46px;height:46px;border-radius:50%;font-size:19px;line-height:1}
  .lb-btn:hover{background:rgba(255,255,255,.18)}
  .lb-prev{left:18px}.lb-next{right:18px}
  .lb-close{top:18px;right:18px;transform:none}
  .totop{position:fixed;right:20px;bottom:22px;z-index:55;width:44px;height:44px;border-radius:50%;background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:0 10px 26px rgba(20,18,12,.16);font-size:17px;opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .35s,transform .35s}
  .totop.show{opacity:1;transform:none;pointer-events:auto}
  main{transition:opacity .19s ease,transform .19s ease}
  body.leaving main{opacity:0;transform:translateY(8px)}
  @media(max-width:700px){.g-ph::after{display:none}.lb-btn{width:40px;height:40px}}
  /* --- v3: reading polish / journal filter / 404 / footer --- */
  .skip{position:absolute;left:-9999px;top:0;background:var(--acc);color:#fff;padding:8px 16px;z-index:70}
  .skip:focus{left:8px;top:8px}
  .fnav{margin-bottom:10px;font-size:13.5px}
  .fnav a{color:var(--mut)} .fnav a:hover{color:var(--acc)}
  .readprog{position:fixed;top:0;left:0;height:2px;background:var(--acc);z-index:65;width:0}
  [data-theme="zhijian"] article.post p:first-of-type::first-letter,[data-theme="shanwai"] article.post p:first-of-type::first-letter{font-family:"Noto Serif SC",serif;font-size:3.1em;float:left;line-height:.92;padding:4px 10px 0 0;color:var(--acc)}
  .postnav{display:flex;justify-content:space-between;gap:18px;margin-top:44px;border-top:1px solid var(--line);padding-top:18px;font-size:14.5px}
  .postnav a{max-width:46%}
  .postnav .pn-k{display:block;color:var(--mut);font-size:12px;letter-spacing:.18em;margin-bottom:3px}
  .postnav .r{text-align:right;margin-left:auto}
  .chips{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}
  .chip{border:1px solid var(--line);background:transparent;color:var(--mut);padding:4px 14px;font-size:13.5px;border-radius:99px;cursor:pointer}
  .chip:hover{color:var(--acc);border-color:var(--acc);filter:none}
  .chip.on{background:var(--acc);border-color:var(--acc);color:#fff}
  .nf-code{font-size:clamp(90px,22vw,170px);font-weight:800;line-height:1;color:transparent;-webkit-text-stroke:1.5px var(--acc);letter-spacing:.04em;margin-top:7vh}
  .work-idx{font-family:"Noto Serif SC",serif;font-size:30px;color:var(--acc);opacity:.5;line-height:1}
  /* --- v4: article imagery --- */
  .post-img{margin:28px 0}
  .post-img img{width:100%;display:block;border-radius:4px}
  .post-img figcaption{color:var(--mut);font-size:13px;margin-top:9px;text-align:center;letter-spacing:.08em}
  .art-thumb{width:78px;height:58px;object-fit:cover;border-radius:3px;flex:none;align-self:center}
  @media(max-width:640px){.art-thumb{width:54px;height:44px}.post-img{margin:20px 0}}
  /* --- v5: TOC + quote/code --- */
  html{scroll-behavior:smooth}
  @media (prefers-reduced-motion: reduce){html{scroll-behavior:auto}}
  .toc{border:1px solid var(--line);border-radius:6px;padding:16px 20px 12px;margin:26px 0 4px;background:var(--card)}
  .toc-t{font-size:12px;letter-spacing:.3em;color:var(--acc);margin-bottom:6px}
  .toc a{display:flex;gap:12px;padding:7px 0;color:var(--ink);font-size:15px;border-bottom:1px dashed var(--line)}
  .toc a:last-child{border-bottom:none}
  .toc a span{color:var(--acc);font-family:"Noto Serif SC",serif}
  .toc a.on{color:var(--acc)}
  .post-h{font-family:"Noto Serif SC",serif;font-size:21px;margin:36px 0 4px;scroll-margin-top:96px}
  .post-q{margin:28px 0;padding:4px 0 4px 20px;border-left:3px solid var(--acc);font-family:"Noto Serif SC",serif;font-size:19px;line-height:1.9}
  .post-code{background:#1c1c1e;color:#e8e8e8;border-radius:6px;padding:16px 18px;overflow-x:auto;font-size:13.5px;line-height:1.7;margin:22px 0;font-family:ui-monospace,Menlo,Consolas,monospace}
  /* --- v6: likes, share, dark/light mode --- */
  .mode-btn{background:none;border:1px solid var(--line);color:var(--ink);border-radius:50%;width:32px;height:32px;min-width:32px;padding:0;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;font-size:15px;cursor:pointer;line-height:1;margin-left:10px;flex:none}
  .post-actions{display:flex;gap:14px;align-items:center;margin-top:36px;padding-top:22px;border-top:1px solid var(--line)}
  .like-btn{background:none;border:1px solid var(--line);color:var(--mut);border-radius:999px;padding:7px 18px;font-size:14.5px;cursor:pointer;transition:all .25s ease}
  .like-btn:hover{border-color:var(--acc);color:var(--acc)}
  .like-btn.liked{background:var(--acc);border-color:var(--acc);color:#fff}
  .share-wrap{position:relative;display:inline-block}
  .share-btn{background:none;border:1px solid var(--line);color:var(--mut);border-radius:999px;padding:7px 18px;font-size:14.5px;cursor:pointer}
  .share-btn:hover{border-color:var(--acc);color:var(--acc)}
  .share-pop{position:absolute;left:0;top:calc(100% + 8px);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:6px;display:flex;gap:2px;box-shadow:0 10px 30px rgba(0,0,0,.14);z-index:40;white-space:nowrap}
  .share-pop a,.share-pop button{background:none;border:none;color:var(--ink);font-size:14px;padding:6px 10px;cursor:pointer;border-radius:5px;font-family:inherit}
  .share-pop a:hover,.share-pop button:hover{background:var(--line)}
  html[data-mode="dark"] body[data-theme="zhijian"]{--bg:#17140F;--ink:#ECE6D9;--mut:#A39A87;--acc:#C86A58;--line:#38322A;--card:#211D16}
  html[data-mode="dark"] body[data-theme="shanwai"]{--bg:#141713;--ink:#E4E9DC;--mut:#99A48C;--acc:#93AC7F;--line:#2E352B;--card:#1D221B}
  html[data-mode="light"] body[data-theme="yehang"]{--bg:#F4F1EA;--ink:#211D16;--mut:#6E675C;--acc:#9A742A;--line:#E2DAC9;--card:#FBF8F1}
  /* --- v7: related + reading history --- */
  .hist{border:1px dashed var(--line);border-radius:6px;padding:12px 16px;margin:18px 0 6px}
  .hist-t{font-size:12px;letter-spacing:.24em;color:var(--acc);margin-bottom:6px;display:flex;justify-content:space-between;align-items:center}
  .hist-clear{background:none;border:none;color:var(--mut);font-size:12px;cursor:pointer;letter-spacing:.1em;font-family:inherit}
  .hist a{display:inline-block;margin:2px 16px 2px 0;font-size:14.5px}
  .hist a:hover{color:var(--acc)}
  /* --- v8: space redesign port: header rows, hamburger panel, per-theme display fonts, home stats --- */
  html{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
  body[data-theme="zhijian"] h1,body[data-theme="zhijian"] h2,body[data-theme="zhijian"] h3,body[data-theme="zhijian"] .brand{font-family:"ZCOOL XiaoWei","Noto Serif SC","Songti SC",serif;font-weight:400;letter-spacing:.04em}
  body[data-theme="shanwai"] h1,body[data-theme="shanwai"] h2,body[data-theme="shanwai"] h3,body[data-theme="shanwai"] .brand,body[data-theme="shanwai"] .cine-vert{font-family:"Ma Shan Zheng","Noto Serif SC","Songti SC",serif;font-weight:400;letter-spacing:.05em}
  body[data-theme="yehang"] h1,body[data-theme="yehang"] h2,body[data-theme="yehang"] h3,body[data-theme="yehang"] .brand{font-family:"ZCOOL QingKe HuangYou","Noto Sans SC",sans-serif;font-weight:400;letter-spacing:.03em}
  .meta,.cine-kick{font-family:"EB Garamond","Noto Serif SC",serif}
  .site-in{flex-wrap:nowrap;align-items:center}
  .hsp{flex:1}
  header.site .meta{letter-spacing:.22em}
  .slink{font-size:18px;color:var(--mut);margin-left:10px;flex:none;line-height:1}
  .slink:hover{color:var(--acc)}
  .menu-btn{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:34px;height:34px;min-width:34px;padding:0;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;background:none;cursor:pointer;margin-left:10px;flex:none}
  .menu-btn i{display:block;width:16px;height:2px;background:var(--ink);border-radius:2px}
  .mainrow{display:flex;gap:28px;padding:9px 0 11px;border-top:1px solid var(--line)}
  .mainrow a{color:var(--mut);font-size:14.5px;padding-bottom:3px}
  .mainrow a:hover{color:var(--ink)}
  .mainrow a.on{color:var(--ink);box-shadow:inset 0 -2px 0 var(--acc)}
  .mpanel{border-top:1px solid var(--line)}
  .mp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:16px 0 6px}
  .mp-cell{border:1px solid var(--line);border-radius:10px;padding:15px 8px;text-align:center;color:var(--ink);font-size:15px;position:relative}
  .mp-cell:hover{border-color:var(--acc)}
  .mp-cell.on{border-color:var(--acc);color:var(--acc)}
  .mp-cell em{position:absolute;top:6px;right:8px;font-size:10px;font-style:normal;color:var(--acc)}
  .mp-foot{display:flex;gap:14px;align-items:center;padding:8px 0 16px;color:var(--mut);font-size:12.5px}
  .mp-foot a{color:var(--mut)}
  .stat-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:26px 0 4px}
  .stat-cell{border:1px solid var(--line);border-radius:12px;padding:16px 10px;text-align:center;color:var(--ink)}
  .stat-cell b{display:block;font-size:24px;font-weight:700}
  .stat-cell span{color:var(--mut);font-size:13px}
  .feat{display:grid;grid-template-columns:1.15fr 1fr;gap:22px;align-items:center;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin:10px 0 18px;color:var(--ink)}
  .feat img{width:100%;height:100%;min-height:230px;object-fit:cover;display:block}
  .feat .feat-tx{padding:20px 22px 20px 0}
  .feat h3{font-size:25px;line-height:1.35;margin:6px 0 8px}
  .feat p{color:var(--mut);margin:0;line-height:1.75}
  @media (max-width:700px){
    header.site .meta{display:none}
    .mainrow{justify-content:space-between;gap:6px}
    .mainrow a{font-size:14px}
    .themes{flex-basis:auto;margin-left:0}
    .mode-btn{margin-left:8px;order:0}
    .menu-btn{margin-left:8px}
    .slink{margin-left:6px}
    .site-in{gap:8px}
    .mp-grid{gap:8px}
    .mp-cell{padding:12px 4px;font-size:14px}
    .feat{grid-template-columns:1fr}
    .feat img{min-height:180px}
    .feat .feat-tx{padding:4px 16px 18px}
    .stat-cell b{font-size:20px}
  }
  /* --- v9: every jump lives in the nav panel; universal responsive header --- */
  .brand{white-space:nowrap}
  .seal{flex:none}
  .mp-themes{display:flex;align-items:center;gap:8px;padding:12px 0 2px;flex-wrap:wrap}
  .mp-lab{color:var(--mut);font-size:12.5px;letter-spacing:.14em;margin-right:2px}
  .mp-themes a{border:1px solid var(--line);border-radius:999px;padding:6px 16px;color:var(--ink);font-size:14px}
  .mp-themes a.on{border-color:var(--acc);color:var(--acc)}
  @media (max-width:380px){
    .mainrow{gap:2px}
    .mainrow a{font-size:13px}
    .stat-strip{grid-template-columns:repeat(2,1fr)}
    .mp-grid{grid-template-columns:repeat(3,1fr)}
  }
  /* --- v10: right slide-in drawer; header nav row and home stat strip removed --- */
  .mpanel{position:fixed;top:0;right:0;height:100dvh;width:min(232px,60vw);background:var(--bg);z-index:200;transform:translateX(105%);visibility:hidden;transition:transform .6s ease,visibility 0s linear .62s;box-shadow:-18px 0 44px rgba(0,0,0,.20);border-left:1px solid var(--line);border-top:none;overflow-y:auto;padding:18px 18px 26px;box-sizing:border-box}
  .mpanel.open{transform:none;visibility:visible;transition:transform .6s ease}
  .mpanel .mp-grid{grid-template-columns:repeat(2,1fr);padding:6px 0 4px}
  .mp-back{position:fixed;inset:0;background:rgba(12,12,10,.42);z-index:190;opacity:0;pointer-events:none;transition:opacity .6s ease}
  .mp-back.open{opacity:1;pointer-events:auto}
  .mp-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
  .mp-head span{font-size:13px;letter-spacing:.28em;color:var(--mut)}
  .mp-close{width:32px;height:32px;min-width:32px;padding:0;box-sizing:border-box;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);cursor:pointer;font-size:14px;line-height:1}
  .mpanel .mp-foot{flex-direction:column;align-items:flex-start;gap:6px}
  @media (prefers-reduced-motion: reduce){.mpanel,.mp-back{transition:none}}
  /* --- v11: drawer single column; working search form --- */
  .mpanel .mp-grid{grid-template-columns:1fr}
  .mpanel .mp-cell{text-align:left;padding:13px 14px}
  .sform{display:flex;gap:8px;margin:14px 0 18px}
  .sform input{flex:1;min-width:0;padding:11px 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font-size:15px;font-family:inherit}
  .sform button{padding:11px 20px;border:1px solid var(--acc);border-radius:10px;background:var(--acc);color:#fff;font-size:15px;cursor:pointer;font-family:inherit}
  /* --- v12: drawer at 20vw; ancient-window image shapes, varied layout --- */
  .mpanel{width:min(232px,20vw);padding:16px 10px 22px}
  .mpanel .mp-cell{padding:11px 6px;font-size:13.5px;text-align:center}
  .mpanel .mp-cell em{display:none}
  .mpanel .mp-cell.on{box-shadow:inset 3px 0 0 var(--acc)}
  .mpanel .mp-themes{flex-direction:column;align-items:stretch}
  .mpanel .mp-themes a{text-align:center}
  .post-img.shp-cover img{border-radius:120px 120px 10px 10px;aspect-ratio:16/10;object-fit:cover}
  .post-img.shp-arch{width:min(440px,100%);margin-left:auto;margin-right:auto}
  .post-img.shp-arch img{border-radius:220px 220px 8px 8px;aspect-ratio:4/5;object-fit:cover}
  .post-img.shp-moon{width:min(320px,82%);margin-left:auto;margin-right:auto}
  .post-img.shp-moon img{border-radius:50%;aspect-ratio:1;object-fit:cover;box-shadow:0 0 0 1px var(--line),0 0 0 9px var(--card),0 0 0 10px var(--line)}
  .post-img.shp-wide img{aspect-ratio:16/10;object-fit:cover;border-radius:10px}
  .post-img.shp-octa{width:min(360px,86%);margin-left:auto;margin-right:auto}
  .post-img.shp-octa img{clip-path:polygon(29% 0,71% 0,100% 29%,100% 71%,71% 100%,29% 100%,0 71%,0 29%);aspect-ratio:1;object-fit:cover}
  .post-img.shp-diamond{width:min(320px,80%);margin-left:auto;margin-right:auto}
  .post-img.shp-diamond img{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);aspect-ratio:1;object-fit:cover}
  .art-thumb{border-radius:50%;width:56px;height:56px}
  .g-ph img{width:100%;object-fit:cover;display:block}
  .gshp-0 img{border-radius:50%;aspect-ratio:1}
  .gshp-1 img{border-radius:200px 200px 8px 8px;aspect-ratio:4/5}
  .gshp-2 img{clip-path:polygon(29% 0,71% 0,100% 29%,100% 71%,71% 100%,29% 100%,0 71%,0 29%);aspect-ratio:1}
  .gshp-3 img{border-radius:10px;aspect-ratio:4/3}`;

const FX_JS = `
(function(){
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .05, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv,.rv-mask,.zoomimg').forEach(function(el){ io.observe(el); });
  setTimeout(function(){ document.querySelectorAll('.rv:not(.in),.rv-mask:not(.in),.zoomimg:not(.in)').forEach(function(el){ el.classList.add('in'); }); }, 2200);
  if (!rm) {
    var px = Array.prototype.slice.call(document.querySelectorAll('[data-plx]'));
    var bgw = document.querySelector('.cine-bgwrap');
    var tick = false;
    function upd(){ tick = false; var vh = window.innerHeight;
      px.forEach(function(el){ var r = el.getBoundingClientRect(); if (r.bottom < -80 || r.top > vh + 80) return;
        var c = (r.top + r.height/2 - vh/2) / vh; el.style.setProperty('--py', (c * -34 * parseFloat(el.getAttribute('data-plx') || '1')).toFixed(1) + 'px'); });
      if (bgw && window.scrollY < vh * 1.25) bgw.style.transform = 'translateY(' + (window.scrollY * .26).toFixed(1) + 'px)';
    }
    window.addEventListener('scroll', function(){ if(!tick){ tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    if (fine) {
      document.querySelectorAll('.tilt').forEach(function(card){
        card.addEventListener('pointermove', function(ev){ var r = card.getBoundingClientRect();
          var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          card.style.transform = 'rotateY(' + ((x - .5) * 7).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 7).toFixed(2) + 'deg)';
          card.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); card.style.setProperty('--my', (y * 100).toFixed(1) + '%'); });
        card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
      });
      document.querySelectorAll('.mag').forEach(function(el){
        el.addEventListener('pointermove', function(ev){ var r = el.getBoundingClientRect();
          el.style.transform = 'translate(' + ((ev.clientX - r.left - r.width/2) * .14).toFixed(1) + 'px,' + ((ev.clientY - r.top - r.height/2) * .22).toFixed(1) + 'px)'; });
        el.addEventListener('pointerleave', function(){ el.style.transform = ''; });
      });
    }
  }
  /* --- v2 features --- */
  var hdr = document.querySelector('header.site');
  var totop = document.createElement('button');
  totop.className = 'totop'; totop.type = 'button'; totop.setAttribute('aria-label', '回到顶部'); totop.textContent = '↑';
  document.body.appendChild(totop);
  totop.addEventListener('click', function(){ window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' }); });
  function onScrollState(){ var y = window.scrollY; if (hdr) hdr.classList.toggle('scrolled', y > 24); totop.classList.toggle('show', y > 620); }
  window.addEventListener('scroll', onScrollState, { passive: true }); onScrollState();

  var sub = document.querySelector('.cine-sub');
  if (sub && !rm) {
    var txt = sub.textContent; sub.textContent = ''; sub.classList.add('split');
    txt.split('').forEach(function(c, i){ var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.animationDelay = (0.55 + i * 0.016).toFixed(2) + 's'; sub.appendChild(s); });
  }

  if (!rm) {
    document.addEventListener('click', function(ev){
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var a = ev.target.closest ? ev.target.closest('a[href^="/"]') : null;
      if (!a || a.target) return;
      ev.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(function(){ window.location.href = a.href; }, 190);
    });
  }
  window.addEventListener('pageshow', function(){ document.body.classList.remove('leaving'); });
  var modeBtn = document.getElementById('modeBtn');
  if (modeBtn) modeBtn.addEventListener('click', function(){
    var cur = document.documentElement.dataset.mode || (document.body.dataset.theme === 'yehang' ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.mode = next;
    document.cookie = 'mode=' + next + '; Path=/; Max-Age=31536000; SameSite=Lax';
  });
  var menuBtn = document.getElementById('menuBtn');
  var menuPanel = document.getElementById('menuPanel');
  var menuBack = document.getElementById('menuBack');
  var menuClose = document.getElementById('menuClose');
  if (menuBtn && menuPanel) {
    var setMenu = function(open){
      menuPanel.classList.toggle('open', open);
      if (menuBack) menuBack.classList.toggle('open', open);
      menuPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
    };
    menuBtn.addEventListener('click', function(){ setMenu(!menuPanel.classList.contains('open')); });
    if (menuBack) menuBack.addEventListener('click', function(){ setMenu(false); });
    if (menuClose) menuClose.addEventListener('click', function(){ setMenu(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && menuPanel.classList.contains('open')) setMenu(false); });
  }
  var likeBtn = document.querySelector('.like-btn');
  if (likeBtn) {
    var lid = likeBtn.getAttribute('data-like');
    if (document.cookie.split(';').some(function(c){ return c.indexOf('liked_') > -1 && c.indexOf(lid) > -1; })) likeBtn.classList.add('liked');
    likeBtn.addEventListener('click', function(){
      if (likeBtn.classList.contains('liked')) return;
      fetch('/like/' + lid, { method: 'POST' }).then(function(r){ return r.json(); }).then(function(d){ likeBtn.querySelector('.like-n').textContent = d.likes; likeBtn.classList.add('liked'); }).catch(function(){});
    });
  }
  var shareBtn = document.querySelector('.share-btn');
  if (shareBtn) {
    var pop = document.querySelector('.share-pop');
    shareBtn.addEventListener('click', function(){
      var url = window.location.href, title = document.title;
      if (navigator.share) { navigator.share({ title: title, url: url }).catch(function(){}); return; }
      pop.querySelector('.sh-weibo').href = 'https://service.weibo.com/share/share.php?url=' + encodeURIComponent(url) + '&title=' + encodeURIComponent(title);
      pop.querySelector('.sh-x').href = 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(title);
      pop.hidden = !pop.hidden;
    });
    var cpBtn = document.querySelector('.sh-copy');
    cpBtn.addEventListener('click', function(){
      function done(){ cpBtn.textContent = '已复制'; setTimeout(function(){ cpBtn.textContent = '复制链接'; pop.hidden = true; }, 1200); }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(window.location.href).then(done).catch(done); }
      else { var ta = document.createElement('textarea'); ta.value = window.location.href; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch(e){} ta.remove(); done(); }
    });
  }

  try {
    var hist = JSON.parse(localStorage.getItem('zc-read') || '[]');
    var postH1 = document.querySelector('.post h1');
    if (likeBtn && postH1) {
      var ent = { id: lid, t: postH1.textContent, th: document.body.dataset.theme };
      hist = hist.filter(function(e){ return !(e.id === ent.id && e.th === ent.th); });
      hist.unshift(ent); hist = hist.slice(0, 8);
      localStorage.setItem('zc-read', JSON.stringify(hist));
    }
    var firstRow = document.querySelector('.art-row');
    if (firstRow && !likeBtn) {
      var mine = hist.filter(function(e){ return e.th === document.body.dataset.theme; }).slice(0, 5);
      if (mine.length) {
        var hbox = document.createElement('div'); hbox.className = 'hist';
        hbox.innerHTML = '<div class="hist-t"><span>最 近 读 过</span><button type="button" class="hist-clear">清除</button></div>' + mine.map(function(e){ return '<a href="/article/' + e.id + '">' + e.t + '</a>'; }).join('');
        firstRow.parentNode.insertBefore(hbox, firstRow);
        hbox.querySelector('.hist-clear').addEventListener('click', function(){ try { localStorage.removeItem('zc-read'); } catch(e){} hbox.remove(); });
      }
    }
  } catch(e) {}
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { tocLinks.forEach(function(l){ l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id); }); } }); }, { rootMargin: '-25% 0px -65% 0px' });
    document.querySelectorAll('.post-h').forEach(function(h){ spy.observe(h); });
  }
  var lbImgs = Array.prototype.slice.call(document.querySelectorAll('.g-ph img,.about-ph img,.post-img img'));
  if (lbImgs.length) {
    var lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = '<img alt=""><div class="lb-cap"></div><button type="button" class="lb-btn lb-prev" aria-label="上一张">‹</button><button type="button" class="lb-btn lb-next" aria-label="下一张">›</button><button type="button" class="lb-btn lb-close" aria-label="关闭">✕</button>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap'), cur = 0;
    function show(i){ cur = (i + lbImgs.length) % lbImgs.length; lbImg.src = lbImgs[cur].src; lbCap.textContent = lbImgs[cur].alt || ''; }
    function openLb(i){ show(i); lb.classList.add('open'); }
    function closeLb(){ lb.classList.remove('open'); }
    lbImgs.forEach(function(im, i){ var holder = im.closest('.g-ph,.about-ph'); if (holder) holder.addEventListener('click', function(){ openLb(i); }); });
    lb.querySelector('.lb-prev').addEventListener('click', function(e){ e.stopPropagation(); show(cur - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function(e){ e.stopPropagation(); show(cur + 1); });
    lb.querySelector('.lb-close').addEventListener('click', closeLb);
    lb.addEventListener('click', function(e){ if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function(e){ if (!lb.classList.contains('open')) return; if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  if (fine && !rm) {
    document.documentElement.classList.add('has-cursor');
    var dot = document.createElement('div'); dot.className = 'cur-dot';
    var ring = document.createElement('div'); ring.className = 'cur-ring';
    var glow = document.createElement('div'); glow.className = 'glow';
    document.body.appendChild(glow); document.body.appendChild(dot); document.body.appendChild(ring);
    var mx = -100, my = -100, rx = -100, ry = -100;
    document.addEventListener('pointermove', function(e){ mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; glow.style.opacity = '1'; }, { passive: true });
    (function loop(){ rx += (mx - rx) * .16; ry += (my - ry) * .16;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      glow.style.left = rx + 'px'; glow.style.top = ry + 'px';
      requestAnimationFrame(loop); })();
    document.querySelectorAll('a,button,.tilt,input,textarea,.g-ph').forEach(function(el){
      el.addEventListener('pointerenter', function(){ ring.classList.add('big'); });
      el.addEventListener('pointerleave', function(){ ring.classList.remove('big'); });
    });
  }
  /* --- v3 features --- */
  if (document.querySelector('article.post')) {
    var rp = document.createElement('div'); rp.className = 'readprog'; document.body.appendChild(rp);
    var updRp = function(){ var h = document.documentElement; var max = h.scrollHeight - h.clientHeight; rp.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0).toFixed(2) + '%'; };
    window.addEventListener('scroll', updRp, { passive: true }); updRp();
  }
  var chipsBox = document.querySelector('.chips');
  if (chipsBox) {
    chipsBox.addEventListener('click', function(e){
      var b = e.target.closest ? e.target.closest('.chip') : null; if (!b) return;
      chipsBox.querySelectorAll('.chip').forEach(function(c){ c.classList.toggle('on', c === b); });
      var f = b.getAttribute('data-f');
      document.querySelectorAll('.art-row[data-cat]').forEach(function(r){ r.style.display = (f === '全部' || r.getAttribute('data-cat') === f) ? '' : 'none'; });
    });
  }
})();`;

function layout(tk, title, active, body, fx) {
  const t = THEMES[tk];
  const nav = [['/', '首页'], ['/about', '关于'], ['/life', '生活'], ['/journal', '文章'], ['/works', '作品'], ['/collections', '收藏'], ['/contact', '联系']]
    .map(([h, n]) => `<a href="${h}" class="mag ${active === h ? 'on' : ''}">${n}</a>`).join('');
  const tswitch = THEME_KEYS.map(k => `<a href="/set-theme?t=${k}" class="mag ${k === tk ? 'on' : ''}">${THEMES[k].label}</a>`).join('');
  const navCells = [['/search', '站内搜索'], ['/', '回到首页'], ['/about', '关于我'], ['/life', '生活记录'], ['/journal', '文章随笔'], ['/works', '作品展示'], ['/collections', '兴趣收藏'], ['/contact', '联系我']]
    .map(([h, n]) => `<a href="${h}" class="mp-cell ${active === h ? 'on' : ''}">${n}${active === h ? '<em>当前页</em>' : ''}</a>`).join('');
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · 在场 PRESENCE</title><meta name="description" content="在场 PRESENCE — 卢华庆 vinci 的个人网站：记录生活，分享思考。">
<meta property="og:type" content="website"><meta property="og:site_name" content="在场 PRESENCE"><meta property="og:title" content="${esc(title)} · 在场 PRESENCE"><meta property="og:description" content="${esc(t.slogan)} 卢华庆 vinci 的个人网站。"><meta property="og:image" content="${HERO_IMG[tk]}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='8' fill='%23A6493B'/%3E%3Ctext x='32' y='44' font-size='34' text-anchor='middle' fill='%23FAF8F3' font-family='serif'%3E在%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500&family=Ma+Shan+Zheng&family=ZCOOL+QingKe+HuangYou&family=ZCOOL+XiaoWei&display=swap" rel="stylesheet">
${fx === 'full' ? `<link rel="preload" as="image" href="${HERO_IMG[tk]}">` : ''}
<style>${CSS_BASE}${CSS[tk]}${FX_CSS}</style><noscript><style>.rv,.rv-mask{opacity:1 !important;transform:none !important;clip-path:none !important}.cine-title .ln>span{transform:none !important}.zoomimg img{transform:none !important}</style></noscript><script>try{var mm=document.cookie.match(/(?:^|; )mode=(dark|light)/);if(mm)document.documentElement.dataset.mode=mm[1];}catch(e){}</script></head><body data-theme="${tk}" class="fx-${fx || 'mid'}">
<a class="skip" href="#main">跳到正文</a>
<header class="site"><div class="wrap site-in"><span class="seal">在</span><a class="brand" href="/">在场</a><span class="meta">PRESENCE</span><span class="hsp"></span><button type="button" class="mode-btn" id="modeBtn" aria-label="切换深色或浅色模式" title="深色 / 浅色">◐</button><button type="button" class="menu-btn" id="menuBtn" aria-label="打开导航菜单" aria-expanded="false" aria-controls="menuPanel"><i></i><i></i><i></i></button></div></header>
<div class="mp-back" id="menuBack"></div>
<aside class="mpanel" id="menuPanel" aria-hidden="true"><div class="mp-head"><span>导航</span><button type="button" class="mp-close" id="menuClose" aria-label="关闭导航菜单">✕</button></div><div class="mp-grid">${navCells}</div><div class="mp-themes"><span class="mp-lab">主题切换</span>${tswitch}</div><div class="mp-foot"><a href="/admin">管理后台</a><span>评论 / 会员 / 付费等功能尚未实现</span></div></aside>
<main class="wrap" id="main">${body}</main>
<footer><div class="wrap"><nav class="fnav">${[['/', '首页'], ['/about', '关于'], ['/life', '生活'], ['/journal', '文章'], ['/works', '作品'], ['/collections', '收藏'], ['/contact', '联系']].map(([h, n]) => `<a href="${h}">${n}</a>`).join('<span> · </span>')}</nav>在场 PRESENCE · ${esc(t.slogan)}<br><span>© 2026 卢华庆 vinci · 评论 / 会员 / 付费等功能尚未实现，如实标注。 · <a href="/admin">管理后台</a></span></div></footer>
<script>${FX_JS}</script>
</body></html>`;
}

function heroHTML(tk) {
  const t = THEMES[tk];
  const lines = tk === 'yehang' ? ['夜里航行的人，', '自己点灯。'] : tk === 'shanwai' ? ['山外有山，', '日子慢慢过。'] : ['在场，', '即是生活。'];
  const title = lines.map(s => `<span class="ln"><span>${s}</span></span>`).join('');
  const mega = tk === 'yehang' ? `<div class="cine-mega">VIN<span>CI</span></div>` : '';
  const vert = tk === 'shanwai' ? `<div class="cine-vert">山有信</div>` : '';
  return `<section class="cine"><div class="cine-bgwrap"><div class="cine-bg" style="background-image:url('${HERO_IMG[tk]}')"></div></div><div class="cine-shade"></div><div class="cine-vig"></div><div class="cine-grain"></div>${vert}
  <div class="cine-in"><div class="cine-kick">PRESENCE · ${esc(t.label)}</div>${mega}<h1 class="cine-title">${title}</h1>
  <p class="cine-sub">${esc(t.intro)}</p>
  <div class="cine-meta"><span>卢华庆 VINCI</span><span>杭州 · 汕头</span><span class="cine-scroll">向下滚动 ↓</span></div></div></section>`;
}
function articleRows(tk, list) {
  const t = THEMES[tk];
  return list.map((a, i) => `<div class="art-row rv" data-cat="${esc(a.cat)}" style="--d:${(i * 0.07).toFixed(2)}s"><div class="art-date">${esc(a.date)}</div>${a.img ? `<img class="art-thumb" src="${imgUrl(a.img)}" alt="" loading="lazy">` : ''}<div><a href="/article/${a.id}"><strong>${esc(a.title)}</strong></a><div class="meta">${esc(a.cat)} · ${a.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div></div></div>`).join('');
}
function workCards(t, rv) {
  return `<div class="grid">${t.works.map((w, i) => `<div class="card tilt${rv ? ' rv' : ''}"${rv ? ` style="--d:${(i * 0.09).toFixed(2)}s"` : ''}><div class="work-idx">${String(i + 1).padStart(2, '0')}</div><h3>${esc(w.name)}</h3><p>${esc(w.desc)}</p><div class="meta">${esc(w.meta)}</div>${w.link ? `<p><a class="acc" href="${esc(w.link)}" target="_blank" rel="noopener">访问 →</a></p>` : ''}</div>`).join('')}</div>`;
}
function lifeTL(t) {
  return `<div class="tl">${t.life.map(l => `<div><div class="meta">${esc(l.date)} · ${esc(l.place)}</div><p style="margin:4px 0">${esc(l.text)}</p></div>`).join('')}</div>`;
}
function lifeGallery(tk) {
  const t = THEMES[tk];
  const imgs = GAL_IMG[tk];
  return t.life.map((l, i) => `<div class="g-row rv${i % 2 ? ' flip' : ''}"><div class="g-ph plx zoomimg gshp-${i % 4}" data-plx="0.7"><img src="${imgs[i % imgs.length]}" alt="${esc(l.place)}" loading="lazy"></div><div class="g-tx"><div class="meta">${esc(l.date)} · ${esc(l.place)}</div><p>${esc(l.text)}</p></div></div>`).join('');
}

function pageHome(tk) {
  const t = THEMES[tk];
  const arts = pubArticles(tk);
  const f = arts[0];
  const ftext = f ? (f.body.find(x => typeof x === 'string') || '') : '';
  const feat = f ? `<a class="feat rv" href="/article/${f.id}">${f.img ? `<img src="${imgUrl(f.img)}" alt="">` : ''}<span class="feat-tx"><span class="meta">${esc(f.date)} · ${esc(f.cat)}</span><h3>${esc(f.title)}</h3><p>${esc(ftext.slice(0, 110))}…</p></span></a>` : '';
  return layout(tk, '首页', '/', `${heroHTML(tk)}
    <h2 class="sec rv-mask">精选文章</h2>${feat}${articleRows(tk, arts.slice(1))}<p class="more rv"><a href="/journal">全部文章 →</a></p>
    <h2 class="sec rv-mask">精选作品</h2>${workCards(t, true)}
    <h2 class="sec rv-mask">生活记录</h2>${lifeGallery(tk)}<p class="more rv"><a href="/life">全部记录 →</a></p>
    <h2 class="sec rv-mask">近来收藏</h2><div class="grid">${t.collections.slice(0, 3).map((c, i) => `<div class="card tilt rv" style="--d:${(i * 0.09).toFixed(2)}s"><div class="meta">${esc(c.kind)}</div><h3>${esc(c.name)}</h3><p>${esc(c.note)}</p></div>`).join('')}</div><p class="more rv"><a href="/collections">全部收藏 →</a></p>`, 'full');
}
function pageAbout(tk) {
  const t = THEMES[tk];
  const ps = t.about.map((p, i) => `<p class="rv" style="--d:${(i * 0.06).toFixed(2)}s">${esc(p)}</p>`).join('');
  const ph = `<div class="plx zoomimg about-ph rv" data-plx="0.6"><img src="${ABOUT_IMG[tk]}" alt="${esc(({ zhijian: '雾起青山', yehang: '高山之巅', shanwai: '林间光' })[tk])}" loading="lazy"></div>`;
  return layout(tk, '关于我', '/about', `<h2 class="sec rv-mask">关于我</h2>${ps}${ph}<p class="meta">联系：见「联系」页。</p>`);
}
function pageLife(tk) {
  const t = THEMES[tk];
  return layout(tk, '生活记录', '/life', `<h2 class="sec rv-mask">生活记录</h2>${lifeGallery(tk)}`);
}
function pageJournal(tk) {
  const t = THEMES[tk];
  const cats = ['全部'].concat(Array.from(new Set(pubArticles(tk).map(a => a.cat))));
  const chips = `<div class="chips">${cats.map((c, i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-f="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  return layout(tk, '文章', '/journal', `<h2 class="sec rv-mask">文章与随笔</h2><form class="search" action="/search" method="get"><input name="q" placeholder="搜索本主题的文章、记录、收藏…"><button type="submit">搜索</button></form>${chips}${articleRows(tk, pubArticles(tk))}`);
}
function pageArticle(tk, a, views, likes) {
  const list = pubArticles(tk);
  const idx = list.findIndex(x => x.id === a.id);
  const newer = idx > 0 ? list[idx - 1] : null;
  const older = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
  const pn = (newer || older) ? `<nav class="postnav">${newer ? `<a href="/article/${newer.id}"><span class="pn-k">← 较新一篇</span>${esc(newer.title)}</a>` : '<span></span>'}${older ? `<a class="r" href="/article/${older.id}"><span class="pn-k">较旧一篇 →</span>${esc(older.title)}</a>` : ''}</nav>` : '';
  const SHAPES = ['arch', 'moon', 'wide', 'octa', 'diamond'];
  let imgIdx = 0;
  const fig = (f, cls) => `<figure class="post-img zoomimg ${cls || ''}"><img src="${imgUrl(f.img)}" alt="" loading="lazy">${f.cap ? `<figcaption>${esc(f.cap)}</figcaption>` : ''}</figure>`;
  const cover = a.img ? fig({ img: a.img, cap: a.cap }, 'shp-cover') : '';
  const heads = [];
  const bodyHtml = a.body.map(p => {
    if (typeof p === 'string') return `<p>${esc(p)}</p>`;
    if (p.h) { heads.push(p.h); return `<h3 class="post-h" id="sec-${heads.length}">${esc(p.h)}</h3>`; }
    if (p.q) return `<blockquote class="post-q">${esc(p.q)}</blockquote>`;
    if (p.code) return `<pre class="post-code"><code>${esc(p.code)}</code></pre>`;
    return fig(p, 'shp-' + SHAPES[imgIdx++ % SHAPES.length]);
  }).join('');
  const toc = heads.length >= 2 ? `<nav class="toc"><div class="toc-t">本 文 目 录</div>${heads.map((h, i) => `<a href="#sec-${i + 1}"><span>${i + 1}</span>${esc(h)}</a>`).join('')}</nav>` : '';
  const scored = list.filter(x => x.id !== a.id).map(x => ({ x, s: (x.cat === a.cat ? 2 : 0) + x.tags.filter(tg => a.tags.indexOf(tg) > -1).length })).sort((p, q) => q.s - p.s);
  let rel3 = scored.filter(o => o.s > 0).slice(0, 3).map(o => o.x);
  if (rel3.length < 3) rel3 = rel3.concat(scored.filter(o => o.s <= 0).slice(0, 3 - rel3.length).map(o => o.x));
  const rel = rel3.length ? `<h2 class="sec">相关推荐</h2>${articleRows(tk, rel3)}` : '';
  return layout(tk, a.title, '/journal', `<article class="post"><div class="meta" style="margin-top:36px">${esc(a.date)} · ${esc(a.cat)} · 阅读 ${views} · ${a.tags.map(x => `<span class="tag">${esc(x)}</span>`).join('')}</div><h1>${esc(a.title)}</h1>${cover}${toc}${bodyHtml}<div class="post-actions"><button type="button" class="like-btn" data-like="${a.id}" aria-label="给这篇文章点赞">♥ <span class="like-n">${likes || 0}</span></button><span class="share-wrap"><button type="button" class="share-btn">分享</button><span class="share-pop" hidden><a class="sh-weibo" target="_blank" rel="noopener">微博</a><a class="sh-x" target="_blank" rel="noopener">X</a><button type="button" class="sh-copy">复制链接</button></span></span></div></article>${pn}${rel}<p class="more" style="margin-top:30px"><a href="/journal">← 回文章列表</a></p>`, 'calm');
}
function pageWorks(tk) { const t = THEMES[tk]; return layout(tk, '作品', '/works', `<h2 class="sec rv-mask">作品展示</h2>${workCards(t, true)}`); }
function pageCollections(tk) {
  const t = THEMES[tk];
  return layout(tk, '兴趣收藏', '/collections', `<h2 class="sec rv-mask">兴趣收藏</h2><div class="grid">${t.collections.map((c, i) => `<div class="card tilt rv" style="--d:${(i * 0.09).toFixed(2)}s"><div class="meta">${esc(c.kind)}</div><h3>${esc(c.name)}</h3><p>${esc(c.note)}</p></div>`).join('')}</div>`);
}
function pageContact(tk, ok) {
  return layout(tk, '联系我', '/contact', `<h2 class="sec">联系我</h2>
    <p>邮箱：vinci-muse@muse.ai（社交入口暂略，不公开私人联系方式。）</p>
    ${ok ? '<p class="acc">留言已收到，谢谢。</p>' : ''}
    <form method="post" action="/contact"><label>你的称呼<input name="name" required></label><label>联系方式（邮箱即可）<input name="contact"></label><label>留言<textarea name="message" rows="5" required></textarea></label><button type="submit">发送留言</button></form>`);
}
function pageSearch(tk, q) {
  const t = THEMES[tk]; const s = (q || '').trim(); const hit = x => x && x.indexOf(s) >= 0;
  const form = `<form class="sform" action="/search" method="get"><input type="search" name="q" value="${esc(s)}" placeholder="搜文章、作品、生活、收藏…" aria-label="搜索关键词"><button type="submit">搜索</button></form>`;
  let out = `<h2 class="sec">${s ? `搜索「${esc(s)}」` : '搜索'}</h2>${form}`;
  if (!s) return layout(tk, '搜索', '/search', out + '<p class="meta">输入关键词，搜本主题的文章、作品、生活记录与收藏。三个主题内容各自独立，在哪个主题下就搜哪个主题。</p>');
  const arts = pubArticles(tk).filter(a => hit(a.title) || a.body.some(p => typeof p === 'string' ? hit(p) : hit(p.cap) || hit(p.h) || hit(p.q)) || a.tags.some(hit));
  const lifes = t.life.filter(l => hit(l.text) || hit(l.place));
  const cols = t.collections.filter(c => hit(c.name) || hit(c.note));
  const works = t.works.filter(w => hit(w.name) || hit(w.desc) || hit(w.meta));
  out += `<p class="meta">在本主题（${t.label}）内命中：文章 ${arts.length} · 生活 ${lifes.length} · 收藏 ${cols.length} · 作品 ${works.length}。三个主题内容各自独立，如需全站请逐个主题搜索。</p>`;
  if (arts.length) out += `<h3>文章</h3>${articleRows(tk, arts)}`;
  if (lifes.length) out += `<h3>生活记录</h3>${lifeTL({ life: lifes })}`;
  if (cols.length) out += `<h3>收藏</h3><div class="grid">${cols.map(c => `<div class="card"><div class="meta">${esc(c.kind)}</div><strong>${esc(c.name)}</strong><p>${esc(c.note)}</p></div>`).join('')}</div>`;
  if (works.length) out += `<h3>作品</h3><div class="grid">${works.map(w => `<div class="card"><h3>${esc(w.name)}</h3><p>${esc(w.desc)}</p><div class="meta">${esc(w.meta)}</div>${w.link ? `<p><a class="acc" href="${esc(w.link)}" target="_blank" rel="noopener">访问 →</a></p>` : ''}</div>`).join('')}</div>`;
  return layout(tk, '搜索', '/search', out);
}
function page404(tk) { return layout(tk, '404', '', `<div class="nf-code">404</div><h2 class="sec" style="margin-top:10px">这一页不在场。</h2><p class="meta">它可能从未存在，也可能已经离开。</p><p class="more"><a class="acc" href="/">回首页 →</a></p>`, 'calm'); }

/* ---------------- admin ---------------- */
const ADMIN_DEFAULT_PW = 'zc-923c002b';
function storeSecret(st) { if (!st.secret) { st.secret = crypto.randomBytes(24).toString('hex'); saveStore(st); } return st.secret; }
function adminAuthed(req) {
  const c = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.indexOf('zc_admin=') === 0);
  if (!c) return false;
  const v = c.slice('zc_admin='.length); const dot = v.lastIndexOf('.');
  if (dot < 0) return false;
  const exp = v.slice(0, dot), sig = v.slice(dot + 1);
  if (!exp || +exp < Date.now()) return false;
  const st = loadStore();
  return sig === crypto.createHmac('sha256', storeSecret(st)).update(exp).digest('hex');
}
function adminSessionCookie() {
  const st = loadStore();
  const exp = String(Date.now() + 7 * 24 * 3600 * 1000);
  const sig = crypto.createHmac('sha256', storeSecret(st)).update(exp).digest('hex');
  return 'zc_admin=' + exp + '.' + sig + '; Path=/; Max-Age=604800; HttpOnly; SameSite=Lax';
}
const ADMIN_CSS = 'body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:#F4F2ED;color:#23201B;margin:0}.aw{max-width:940px;margin:0 auto;padding:18px 16px 70px}.abar{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;border-bottom:2px solid #23201B;padding-bottom:12px;margin-bottom:22px}.abar b{font-size:19px;letter-spacing:.06em}.abar a{color:#6E675C;text-decoration:none;font-size:14px}.abar a:hover{color:#A6493B}.abar .sp{margin-left:auto}table{width:100%;border-collapse:collapse;background:#FFFDF8;border:1px solid #E3DCD0}th,td{text-align:left;padding:9px 12px;border-bottom:1px solid #EDE8DC;font-size:14px;vertical-align:top}th{background:#FAF8F3;color:#6E675C;font-weight:600}.btn{display:inline-block;background:#23201B;color:#FAF8F3;border:none;padding:8px 16px;border-radius:5px;font-size:14px;cursor:pointer;text-decoration:none;font-family:inherit}.btn.acc{background:#A6493B}.btn.ghost{background:none;color:#6E675C;border:1px solid #D8D2C4}.fld{margin-bottom:14px}.fld label{display:block;font-size:13px;color:#6E675C;margin-bottom:5px}.fld input,.fld select,.fld textarea{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #D8D2C4;border-radius:5px;font-size:14.5px;background:#FFFDF8;font-family:inherit}.fld textarea{min-height:300px;line-height:1.7;font-size:14px}.row2{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(max-width:640px){.row2{grid-template-columns:1fr}}.err{background:#F9E8E4;border:1px solid #D8A79C;color:#8C3A2D;padding:10px 14px;border-radius:5px;margin-bottom:16px;font-size:14px}.ok{background:#EAF0E4;border:1px solid #A9BC97;color:#47602F;padding:10px 14px;border-radius:5px;margin-bottom:16px;font-size:14px}.badge{font-size:12px;padding:2px 8px;border-radius:99px;background:#EDE8DC;color:#6E675C}.badge.draft{background:#F3DFC8;color:#8C5A1D}.mut{color:#6E675C;font-size:13px}.stat{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:24px}.stat div{background:#FFFDF8;border:1px solid #E3DCD0;border-radius:6px;padding:14px}.stat b{font-size:24px;display:block}.help{font-size:12.5px;color:#6E675C;line-height:1.9}.tabs{margin-bottom:16px}.tabs a{margin-right:8px}';
function adminShell(title, inner) {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · 在场后台</title><style>${ADMIN_CSS}</style></head><body><div class="aw"><div class="abar"><b>在场 · 后台</b><a href="/admin">总览</a><a href="/admin/articles?theme=zhijian">文章管理</a><a href="/admin/messages">留言</a><a href="/" target="_blank">看网站</a><span class="sp"></span><a href="/admin/logout">退出</a></div>${inner}</div></body></html>`;
}
function pageAdminLogin(err) {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>登录 · 在场后台</title><style>${ADMIN_CSS}</style></head><body><div class="aw" style="max-width:420px;padding-top:60px"><h1 style="font-size:22px">在场 · 管理后台</h1>${err ? `<div class="err">${esc(err)}</div>` : ''}<form method="post" action="/admin/login"><div class="fld"><label>管理员口令</label><input type="password" name="pw" autofocus required></div><button class="btn acc" type="submit" style="width:100%">登录</button></form><p class="help">登录后可管理三个主题的文章、查看留言、修改口令。</p></div></body></html>`;
}
function pageAdminHome(msg) {
  const counts = readJSON(COUNT_FILE, {}); const likes = readJSON(LIKE_FILE, {}); const msgs = readJSON(MSG_FILE, []);
  const sum = (obj, tk) => Object.keys(obj).filter(k => k.indexOf(tk + ':') === 0).reduce((s, k) => s + (obj[k] || 0), 0);
  const cards = THEME_KEYS.map(tk => { const all = effArticles(tk); const pub = all.filter(a => a.status !== 'draft').length; return `<div><span class="mut">${THEMES[tk].label} · 文章</span><b>${pub} <span class="mut" style="font-size:13px">已发布 / ${all.length - pub} 草稿</span></b><span class="mut">阅读 ${sum(counts, tk)} · 点赞 ${sum(likes, tk)}</span></div>`; }).join('');
  return adminShell('总览', `${msg ? `<div class="ok">${esc(msg)}</div>` : ''}<div class="stat">${cards}<div><span class="mut">联系留言</span><b>${msgs.length}</b><a href="/admin/messages">查看留言 →</a></div></div><h3>修改管理员口令</h3><form method="post" action="/admin/password"><div class="row2"><div class="fld"><label>旧口令</label><input type="password" name="old" required></div><div class="fld"><label>新口令（至少 6 位）</label><input type="password" name="new" required></div></div><button class="btn" type="submit">更新口令</button></form><p class="help">提示：当前部署在 Render 免费版，后台里新增/修改的内容保存在服务器本地，服务重新部署后会清零；要长期保存，后续需接数据库。内置文章的原文仍以代码为准。</p>`);
}
function pageAdminArticles(tk) {
  if (!THEMES[tk]) tk = 'zhijian';
  const counts = readJSON(COUNT_FILE, {}); const likes = readJSON(LIKE_FILE, {});
  const tabs = THEME_KEYS.map(k => `<a class="btn ${k === tk ? 'acc' : 'ghost'}" href="/admin/articles?theme=${k}">${THEMES[k].label}</a>`).join('');
  const rows = effArticles(tk).map(a => `<tr><td><a href="/admin/edit?theme=${tk}&id=${a.id}"><strong>${esc(a.title)}</strong></a><div class="mut">${a.id}</div></td><td>${esc(a.date)}</td><td>${esc(a.cat)}</td><td><span class="badge ${a.status === 'draft' ? 'draft' : ''}">${a.status === 'draft' ? '草稿' : '已发布'}</span></td><td>${counts[tk + ':' + a.id] || 0}</td><td>${likes[tk + ':' + a.id] || 0}</td><td style="white-space:nowrap"><a class="btn ghost" href="/admin/edit?theme=${tk}&id=${a.id}">编辑</a> <form method="post" action="/admin/delete" style="display:inline" onsubmit="return confirm('确定删除这篇文章？')"><input type="hidden" name="theme" value="${tk}"><input type="hidden" name="id" value="${a.id}"><button class="btn ghost" type="submit">删除</button></form></td></tr>`).join('');
  return adminShell('文章管理', `<div class="tabs">${tabs}<a class="btn acc" href="/admin/edit?theme=${tk}">＋ 新建文章</a></div><table><tr><th>标题</th><th>日期</th><th>分类</th><th>状态</th><th>阅读</th><th>赞</th><th>操作</th></tr>${rows}</table>`);
}
function bodyToText(body) {
  return (body || []).map(p => {
    if (typeof p === 'string') return p;
    if (p.h) return '# ' + p.h;
    if (p.q) return '> ' + p.q;
    if (p.code) return '```\n' + p.code + '\n```';
    if (p.img) return 'IMG ' + p.img + (p.cap ? ' | ' + p.cap : '');
    return '';
  }).join('\n\n');
}
function textToBody(text) {
  return String(text || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
    if (b.indexOf('# ') === 0) return { h: b.slice(2).trim() };
    if (b.indexOf('> ') === 0) return { q: b.slice(2).trim() };
    if (b.indexOf('```') === 0) return { code: b.replace(/^```\n?/, '').replace(/\n?```$/, '') };
    if (b.indexOf('IMG ') === 0) { const parts = b.slice(4).split('|'); return { img: (parts[0] || '').trim(), cap: (parts[1] || '').trim() }; }
    return b.replace(/\n/g, '');
  });
}
function pageAdminEdit(tk, a, err) {
  if (!THEMES[tk]) tk = 'zhijian';
  const isNew = !a;
  a = a || { id: '', title: '', date: new Date().toISOString().slice(0, 10), cat: '随笔', tags: [], img: '', cap: '', status: 'published', body: [] };
  return adminShell(isNew ? '新建文章' : '编辑文章', `${err ? `<div class="err">${esc(err)}</div>` : ''}<h3>${isNew ? '新建文章' : '编辑文章'} · ${THEMES[tk].label}</h3><form method="post" action="/admin/edit"><input type="hidden" name="theme" value="${tk}"><input type="hidden" name="origId" value="${esc(a.id)}"><div class="row2"><div class="fld"><label>标题</label><input name="title" value="${esc(a.title)}" required></div><div class="fld"><label>文章 ID（小写字母/数字/连字符，发布后尽量别改）</label><input name="id" value="${esc(a.id)}" required></div></div><div class="row2"><div class="fld"><label>日期</label><input name="date" value="${esc(a.date)}"></div><div class="fld"><label>分类</label><input name="cat" value="${esc(a.cat)}"></div></div><div class="row2"><div class="fld"><label>标签（逗号分隔）</label><input name="tags" value="${esc((a.tags || []).join(', '))}"></div><div class="fld"><label>状态</label><select name="status"><option value="published" ${a.status !== 'draft' ? 'selected' : ''}>已发布</option><option value="draft" ${a.status === 'draft' ? 'selected' : ''}>草稿</option></select></div></div><div class="row2"><div class="fld"><label>封面图（Unsplash 图片 ID 如 photo-xxxx，或完整图片链接）</label><input name="img" value="${esc(a.img || '')}"></div><div class="fld"><label>封面图注</label><input name="cap" value="${esc(a.cap || '')}"></div></div><div class="fld"><label>正文</label><textarea name="body">${esc(bodyToText(a.body))}</textarea></div><p class="help">正文格式：空行分段落；「# 」开头 = 小标题（会进目录）；「&gt; 」开头 = 引用块；「IMG photo-xxxx | 图注」= 文中插图；三反引号包裹 = 代码块。</p><button class="btn acc" type="submit">保存</button> <a class="btn ghost" href="/admin/articles?theme=${tk}">取消</a></form>`);
}
function pageAdminMessages() {
  const msgs = readJSON(MSG_FILE, []).slice().reverse();
  const rows = msgs.map(m => `<tr><td style="white-space:nowrap">${esc((m.at || '').slice(0, 16).replace('T', ' '))}</td><td>${esc(m.name || '')}<div class="mut">${esc(m.contact || '')}</div></td><td>${esc(m.theme || '')}</td><td>${esc(m.message || '')}</td></tr>`).join('');
  return adminShell('留言', `<h3>联系留言（${msgs.length}）</h3>${msgs.length ? `<table><tr><th>时间</th><th>访客</th><th>主题</th><th>内容</th></tr>${rows}</table>` : '<p class="mut">还没有留言。</p>'}`);
}
function adminSaveArticle(f) {
  const tk = f.get('theme') || 'zhijian';
  if (!THEMES[tk]) return { err: '主题不对。' };
  const origId = (f.get('origId') || '').trim();
  const id = (f.get('id') || '').trim();
  if (!/^[a-z0-9-]+$/.test(id)) return { err: '文章 ID 只能用小写字母、数字和连字符。' };
  const title = (f.get('title') || '').trim();
  if (!title) return { err: '标题不能为空。' };
  if (effArticles(tk).some(x => x.id === id && x.id !== origId)) return { err: '这个 ID 已经被占用。' };
  const a = { id, title, date: (f.get('date') || '').trim() || new Date().toISOString().slice(0, 10), cat: (f.get('cat') || '随笔').trim(), tags: (f.get('tags') || '').split(/[,，]/).map(s => s.trim()).filter(Boolean), status: f.get('status') === 'draft' ? 'draft' : 'published', body: textToBody(f.get('body') || '') };
  const img = (f.get('img') || '').trim();
  if (img) { a.img = img; const cap = (f.get('cap') || '').trim(); if (cap) a.cap = cap; }
  const st = loadStore();
  const key = tk + ':' + origId;
  const isBuiltin = origId && THEMES[tk].articles.some(x => x.id === origId);
  if (!st.added[tk]) st.added[tk] = [];
  if (origId && id !== origId) {
    if (isBuiltin) { if (st.deleted.indexOf(key) < 0) st.deleted.push(key); delete st.overrides[key]; }
    else st.added[tk] = st.added[tk].filter(x => x.id !== origId);
    st.added[tk].push(a);
  } else if (origId) {
    if (isBuiltin) st.overrides[key] = a;
    else { const i = st.added[tk].findIndex(x => x.id === origId); if (i > -1) st.added[tk][i] = a; else st.added[tk].push(a); }
  } else {
    st.added[tk].push(a);
  }
  saveStore(st);
  return { ok: true };
}
function adminDeleteArticle(tk, id) {
  if (!THEMES[tk] || !id) return;
  const st = loadStore(); const key = tk + ':' + id;
  if (THEMES[tk].articles.some(x => x.id === id)) { if (st.deleted.indexOf(key) < 0) st.deleted.push(key); delete st.overrides[key]; }
  if (st.added[tk]) st.added[tk] = st.added[tk].filter(x => x.id !== id);
  saveStore(st);
}

/* ---------------- server ---------------- */
function parseCookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
  return out;
}
function getTheme(req, url) {
  const q = url.searchParams.get('t');
  if (q && THEMES[q]) return q;
  const c = parseCookies(req).theme;
  return THEMES[c] ? c : 'zhijian';
}
function send(res, code, html, extra) {
  res.writeHead(code, Object.assign({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }, extra || {}));
  res.end(html);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const tk = getTheme(req, url);

  if (p === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('zaichang ok'); }
  if (p === '/set-theme') {
    const t = url.searchParams.get('t');
    const dest = THEME_KEYS.includes(t) ? '/?t=' + t : '/';
    res.writeHead(302, { 'Set-Cookie': `theme=${THEME_KEYS.includes(t) ? t : 'zhijian'}; Path=/; Max-Age=31536000`, Location: dest });
    return res.end();
  }
  if (p === '/' ) return send(res, 200, pageHome(tk));
  if (p === '/about') return send(res, 200, pageAbout(tk));
  if (p === '/life') return send(res, 200, pageLife(tk));
  if (p === '/journal') return send(res, 200, pageJournal(tk));
  if (p === '/works') return send(res, 200, pageWorks(tk));
  if (p === '/collections') return send(res, 200, pageCollections(tk));
  if (p === '/search') return send(res, 200, pageSearch(tk, url.searchParams.get('q') || ''));
  if (p === '/contact' && req.method === 'GET') return send(res, 200, pageContact(tk, url.searchParams.get('ok')));
  if (p === '/contact' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 20000) req.destroy(); });
    req.on('end', () => {
      const f = new URLSearchParams(body);
      const msgs = readJSON(MSG_FILE, []);
      msgs.push({ at: new Date().toISOString(), theme: tk, name: (f.get('name') || '').slice(0, 60), contact: (f.get('contact') || '').slice(0, 120), message: (f.get('message') || '').slice(0, 2000) });
      writeJSON(MSG_FILE, msgs.slice(-500));
      res.writeHead(302, { Location: '/contact?ok=1' });
      res.end();
    });
    return;
  }
  if (p === '/admin/login' && req.method === 'POST') {
    return readForm(req, f => {
      const st = loadStore();
      const want = st.pwHash || sha256(ADMIN_DEFAULT_PW);
      if (sha256(f.get('pw') || '') === want) { res.writeHead(302, { 'Set-Cookie': adminSessionCookie(), Location: '/admin' }); return res.end(); }
      return send(res, 200, pageAdminLogin('口令不对，再试一次。'));
    });
  }
  if (p === '/admin/logout') { res.writeHead(302, { 'Set-Cookie': 'zc_admin=; Path=/; Max-Age=0', Location: '/' }); return res.end(); }
  if (p.indexOf('/admin') === 0) {
    if (!adminAuthed(req)) return send(res, 200, pageAdminLogin());
    if (p === '/admin') return send(res, 200, pageAdminHome());
    if (p === '/admin/articles') return send(res, 200, pageAdminArticles(url.searchParams.get('theme') || 'zhijian'));
    if (p === '/admin/messages') return send(res, 200, pageAdminMessages());
    if (p === '/admin/edit' && req.method === 'GET') {
      const etk = url.searchParams.get('theme') || 'zhijian'; const eid = url.searchParams.get('id');
      const ea = eid ? effArticles(etk).find(x => x.id === eid) : null;
      return send(res, 200, pageAdminEdit(etk, ea));
    }
    if (p === '/admin/edit' && req.method === 'POST') {
      return readForm(req, f => {
        const r = adminSaveArticle(f);
        if (r.err) return send(res, 200, pageAdminEdit(f.get('theme') || 'zhijian', null, r.err));
        res.writeHead(302, { Location: '/admin/articles?theme=' + (f.get('theme') || 'zhijian') }); return res.end();
      });
    }
    if (p === '/admin/delete' && req.method === 'POST') {
      return readForm(req, f => { adminDeleteArticle(f.get('theme') || 'zhijian', f.get('id') || ''); res.writeHead(302, { Location: '/admin/articles?theme=' + (f.get('theme') || 'zhijian') }); return res.end(); });
    }
    if (p === '/admin/password' && req.method === 'POST') {
      return readForm(req, f => {
        const st = loadStore(); const want = st.pwHash || sha256(ADMIN_DEFAULT_PW);
        let msg;
        if (sha256(f.get('old') || '') !== want) msg = '旧口令不对，口令未修改。';
        else if (!f.get('new') || f.get('new').length < 6) msg = '新口令至少 6 位，口令未修改。';
        else { st.pwHash = sha256(f.get('new')); saveStore(st); msg = '口令已更新，下次登录用新口令。'; }
        return send(res, 200, pageAdminHome(msg));
      });
    }
    return send(res, 404, pageAdminLogin());
  }
  if (p === '/sitemap.xml') {
    const base = 'https://' + (req.headers.host || 'zaichang-768q.onrender.com');
    const urls = ['/', '/about', '/life', '/journal', '/works', '/collections', '/contact'].map(u => `<url><loc>${base}${u}</loc></url>`);
    pubArticles('zhijian').forEach(a => urls.push(`<url><loc>${base}/article/${a.id}</loc><lastmod>${a.date}</lastmod></url>`));
    res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
    return res.end('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>');
  }
  if (p === '/robots.txt') {
    const base = 'https://' + (req.headers.host || 'zaichang-768q.onrender.com');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('User-agent: *\nAllow: /\nSitemap: ' + base + '/sitemap.xml\n');
  }
  const lm = p.match(/^\/like\/([a-z0-9-]+)$/);
  if (lm && req.method === 'POST') {
    const a = pubArticles(tk).find(x => x.id === lm[1]);
    if (!a) { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"not found"}'); }
    const likes = readJSON(LIKE_FILE, {});
    const key = tk + ':' + a.id;
    const mark = 'liked_' + tk + '_' + a.id;
    const has = (req.headers.cookie || '').split(';').some(c => c.trim().indexOf(mark + '=') === 0);
    if (!has) { likes[key] = (likes[key] || 0) + 1; writeJSON(LIKE_FILE, likes); }
    res.writeHead(200, { 'Content-Type': 'application/json', 'Set-Cookie': mark + '=1; Path=/; Max-Age=31536000; SameSite=Lax' });
    return res.end(JSON.stringify({ likes: likes[key] || 0 }));
  }
  const m = p.match(/^\/article\/([a-z0-9-]+)$/);
  if (m) {
    const a = pubArticles(tk).find(x => x.id === m[1]);
    if (a) {
      const counts = readJSON(COUNT_FILE, {});
      const key = tk + ':' + a.id;
      counts[key] = (counts[key] || 0) + 1;
      writeJSON(COUNT_FILE, counts);
      const likes = readJSON(LIKE_FILE, {});
      return send(res, 200, pageArticle(tk, a, counts[key], likes[key] || 0));
    }
  }
  return send(res, 404, page404(tk));
});
server.listen(PORT, () => console.log('zaichang-site listening on ' + PORT));
