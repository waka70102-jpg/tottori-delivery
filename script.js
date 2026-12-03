"use strict";

// ========================================
// 1. HTML要素の取得
// ========================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const message = document.getElementById("message");
const messageText = document.getElementById("messageText");
const tapHint = document.getElementById("tapHint");
const diceBtn = document.getElementById("diceBtn");
const cardBtn = document.getElementById("cardBtn");

const titleScreen = document.getElementById("titleScreen");
const startGameBtn = document.getElementById("startGameBtn");
const roomMenuBtn = document.getElementById("roomMenuBtn");
const howtoBtn = document.getElementById("howtoBtn");
const zukanBtn = document.getElementById("zukanBtn");
const diffBtns = document.querySelectorAll(".diff-btn");

const playerRankTitle = document.getElementById("playerRankTitle");
const zukanProgressText = document.getElementById("zukanProgressText");
const totalDeliverText = document.getElementById("totalDeliverText");

// ルーム通信対戦UI
const roomScreen = document.getElementById("roomScreen");
const roomCloseBtn = document.getElementById("roomCloseBtn");
const roomReturnBtn = document.getElementById("roomReturnBtn");
const tabCreateRoom = document.getElementById("tabCreateRoom");
const tabJoinRoom = document.getElementById("tabJoinRoom");
const hostPanel = document.getElementById("hostPanel");
const guestPanel = document.getElementById("guestPanel");

const hostNameInput = document.getElementById("hostNameInput");
const openHostRoomBtn = document.getElementById("openHostRoomBtn");
const hostLobbyArea = document.getElementById("hostLobbyArea");
const roomCodeDisplay = document.getElementById("roomCodeDisplay");
const hostMemberList = document.getElementById("hostMemberList");
const hostStatusMsg = document.getElementById("hostStatusMsg");
const roomBotDiffSelect = document.getElementById("roomBotDiffSelect");
const startRoomGameBtn = document.getElementById("startRoomGameBtn");

const guestNameInput = document.getElementById("guestNameInput");
const joinRoomCodeInput = document.getElementById("joinRoomCodeInput");
const joinRoomBtn = document.getElementById("joinRoomBtn");
const guestStatusMsg = document.getElementById("guestStatusMsg");

const howtoScreen = document.getElementById("howtoScreen");
const howtoCloseBtn = document.getElementById("howtoCloseBtn");
const howtoReturnBtn = document.getElementById("howtoReturnBtn");

const zukanScreen = document.getElementById("zukanScreen");
const zukanCloseBtn = document.getElementById("zukanCloseBtn");
const zukanReturnBtn = document.getElementById("zukanReturnBtn");
const zukanGrid = document.getElementById("zukanGrid");

const gameHud = document.getElementById("gameHud");
const hudTitleBar = document.getElementById("hudTitleBar");
const hudHomeBtn = document.getElementById("hudHomeBtn");
const hudToggleBtn = document.getElementById("hudToggleBtn");
const hudRoomLabel = document.getElementById("hudRoomLabel");

const turnDisplay = document.getElementById("turnDisplay");
const activePlayerDisplay = document.getElementById("activePlayerDisplay");
const vehicleDisplay = document.getElementById("vehicleDisplay");
const moneyDisplay = document.getElementById("moneyDisplay");
const productDisplay = document.getElementById("productDisplay");
const itemStatusDisplay = document.getElementById("itemStatusDisplay");

const playerLabels = [
  document.getElementById("playerLabel0"),
  document.getElementById("playerLabel1"),
  document.getElementById("playerLabel2"),
  document.getElementById("playerLabel3")
];
const playerDisplays = [
  document.getElementById("playerDisplay0"),
  document.getElementById("playerDisplay1"),
  document.getElementById("playerDisplay2"),
  document.getElementById("playerDisplay3")
];

const shopScreen = document.getElementById("shopScreen");
const shopTitle = document.getElementById("shopTitle");
const shopCloseBtn = document.getElementById("shopCloseBtn");
const shopReturnBtn = document.getElementById("shopReturnBtn");
const shopMoney = document.getElementById("shopMoney");
const shopProductsContainer = document.getElementById("shopProducts");

const garageScreen = document.getElementById("garageScreen");
const garageTitle = document.getElementById("garageTitle");
const garageCloseBtn = document.getElementById("garageCloseBtn");
const garageReturnBtn = document.getElementById("garageReturnBtn");
const garageMoney = document.getElementById("garageMoney");
const garageCurrentVehicle = document.getElementById("garageCurrentVehicle");
const garageUpgradesContainer = document.getElementById("garageUpgrades");

const cardScreen = document.getElementById("cardScreen");
const cardCloseBtn = document.getElementById("cardCloseBtn");
const cardReturnBtn = document.getElementById("cardReturnBtn");
const cardList = document.getElementById("cardList");

const quizScreen = document.getElementById("quizScreen");
const quizQuestionText = document.getElementById("quizQuestionText");
const quizOptionsContainer = document.getElementById("quizOptionsContainer");

const resultScreen = document.getElementById("resultScreen");
const winnerMessage = document.getElementById("winnerMessage");
const resultTableBody = document.getElementById("resultTableBody");
const replayBtn = document.getElementById("replayBtn");
const restartBtn = document.getElementById("restartBtn");

if (!canvas || !ctx) {
  throw new Error('index.html に id="gameCanvas" の canvas がありません。');
}

// ========================================
// 2. 基本定数・Bot難易度・全16特産品データ・クイズ16問
// ========================================
const MAIN_NODES_COUNT = 69;
const MAX_TURNS = 20;

const STORAGE_KEY = "tottori_delivery_save_v1";
const PEER_PREFIX = "tottori-delivery-room-";

// 二股分岐ルートの定義（メインマスから分岐し、合流先メインマスへつながる）
const BRANCH_DEFINITIONS = [
  {
    id: "east_shortcut",
    kind: "shortcut",
    name: "🌲 若桜・八頭 近道ルート",
    startMainId: 8,
    endMainId: 16, // 本来8マスかかる区間を3マスでショートカット！
    nodes: [
      { x: 1350, y: 420, type: "blue", municipality: "若桜町", area: "東部" },
      { x: 1270, y: 465, type: "card", municipality: "八頭町", area: "東部" },
      { x: 1185, y: 505, type: "red", municipality: "鳥取市", area: "東部" }
    ]
  },
  {
    id: "central_shortcut",
    kind: "shortcut",
    name: "🌲 三朝・倉吉 湯けむり近道",
    startMainId: 19,
    endMainId: 28, // 本来9マスかかる区間を3マスで倉吉駅へ直行！
    nodes: [
      { x: 520, y: 520, type: "blue", municipality: "三朝町", area: "中部" },
      { x: 390, y: 515, type: "shop", municipality: "倉吉市", area: "中部" },
      { x: 265, y: 575, type: "blue", municipality: "倉吉市", area: "中部" }
    ]
  },
  {
    id: "west_shortcut",
    kind: "shortcut",
    name: "🌲 日野・伯耆 山麓ショートカット",
    startMainId: 36,
    endMainId: 45, // 本来9マスかかる区間を3マスで境港へ直行！
    nodes: [
      { x: 270, y: 365, type: "red", municipality: "日野町", area: "西部" },
      { x: 310, y: 335, type: "blue", municipality: "伯耆町", area: "西部" },
      { x: 345, y: 310, type: "card", municipality: "米子市", area: "西部" }
    ]
  },
  {
    id: "milkyway_east_west",
    kind: "milkyway",
    name: "🌌 星取県・天の川超特急ルート",
    startMainId: 58, // 12ターン目以降に開通する超ショートカット！
    endMainId: 4,   // 鳥取市〜岩美町へ一気にワープ級ショートカット（15マス分を4マスで突破）
    nodes: [
      { x: 1120, y: 320, type: "blue", municipality: "北栄町", area: "中部" },
      { x: 1210, y: 265, type: "card", municipality: "湯梨浜町", area: "中部" },
      { x: 1310, y: 235, type: "blue", municipality: "鳥取市", area: "東部" },
      { x: 1410, y: 245, type: "blue", municipality: "岩美町", area: "東部" }
    ]
  }
];

const BOT_DIFFICULTY_CONFIG = {
  easy: {
    label: "🌱やさしい",
    buyChance: 0.45,
    deliverChance: 0.20,
    upgradeBuffer: 1500,
    preferHighReward: false,
    bonusDice: 0
  },
  normal: {
    label: "🔥ふつう",
    buyChance: 0.75,
    deliverChance: 0.35,
    upgradeBuffer: 500,
    preferHighReward: false,
    bonusDice: 0
  },
  hard: {
    label: "👑むずかしい",
    buyChance: 0.95,
    deliverChance: 0.55,
    upgradeBuffer: 100,
    preferHighReward: true,
    bonusDice: 1
  }
};

const GARAGE_SPOT_MAP = {
  0: "鳥取駅",
  28: "倉吉駅",
  45: "境港",
  48: "米子駅",
  60: "道の駅 琴の浦"
};

const VEHICLE_DATA = [
  { id: "bike", name: "自転車", icon: "🚲", cost: 0, redCut: 0, movePlus: 0, desc: "初期装備。標準的な自転車。" },
  { id: "motorcycle", name: "バイク", icon: "🛵", cost: 1000, redCut: 0.2, movePlus: 0, desc: "【スピードUP】赤マスダメージ20%軽減" },
  { id: "truck", name: "軽トラ", icon: "🛻", cost: 2500, redCut: 0.5, movePlus: 1, desc: "【最強車両】赤マス50%軽減＆出目+1！" }
];

const TOTTORI_QUIZZES = [
  { question: "鳥取県にある、日本最大級の砂丘の名前は何でしょう？", options: ["1. 吹上砂丘", "2. 鳥取砂丘", "3. 九十九里浜"], answer: 2 },
  { question: "鳥取県で特に有名な、甘くてジューシーな梨の品種はどれ？", options: ["1. 二十世紀梨", "2. 幸水", "3. 豊水"], answer: 1 },
  { question: "「ゲゲゲの鬼太郎」の作者・水木しげる先生の出身地として有名な境港市の通りは？", options: ["1. コナンロード", "2. 水木しげるロード", "3. 鬼太郎ロード"], answer: 2 },
  { question: "鳥取県の中部にある、レトロな赤い瓦の建物が並ぶ有名な観光地は？", options: ["1. 白壁土蔵群", "2. 出雲大社", "3. 大山阿夫利神社"], answer: 1 },
  { question: "鳥取県の名物ラーメンで、牛の骨から出汁をとる独特のラーメンは？", options: ["1. 牛骨ラーメン", "2. 高山ラーメン", "3. 喜多方ラーメン"], answer: 1 },
  { question: "鳥取市などで昔から食べられている、魚のすり身と豆腐を混ぜて作る名物は？", options: ["1. とうふちくわ", "2. さつま揚げ", "3. はんぺん"], answer: 1 },
  { question: "鳥取砂丘の近くで栽培されている、シャキシャキ食感の有名な野菜は？", options: ["1. 砂丘らっきょう", "2. 玉ねぎ", "3. にんにく"], answer: 1 },
  { question: "中国地方で一番高い山で、「伯耆富士（ほうきふじ）」とも呼ばれる山は？", options: ["1. 大山（だいせん）", "2. 氷ノ山", "3. 三徳山"], answer: 1 },
  { question: "鳥取県が夜空の美しさからPRしている別名は「何県」？", options: ["1. 星取県", "2. 月見県", "3. 銀河県"], answer: 1 },
  { question: "倉吉市の伝統的なお団子で、3色のあんこ（白・緑・小豆）が特徴のお菓子は？", options: ["1. 打吹公園だんご", "2. 吉備団子", "3. ずんだ餅"], answer: 1 },
  { question: "鳥取県中部（北栄町など）で栽培される、粘りが強くて甘いブランド長芋は？", options: ["1. ねばりっこ", "2. 自然薯", "3. 大和芋"], answer: 1 },
  { question: "境港などで冬に水揚げされる、赤いタグが目印の高級ブランドカニは？", options: ["1. 松葉ガニ", "2. タラバガニ", "3. 毛ガニ"], answer: 1 },
  { question: "鳥取県が全国トップクラスの生産量を誇る、パッケージのバラの花が有名な牛乳は？", options: ["1. 大山白バラ牛乳", "2. 阿蘇牛乳", "3. 六甲牛乳"], answer: 1 },
  { question: "北栄町出身の漫画家・青山剛昌先生の代表作といえば何？", options: ["1. 名探偵コナン", "2. ドラえもん", "3. ワンピース"], answer: 1 },
  { question: "三朝町にある、世界屈指のラドン含有量を誇る有名な温泉地は？", options: ["1. 三朝温泉", "2. 皆生温泉", "3. 岩井温泉"], answer: 1 },
  { question: "神話「因幡の白うさぎ」の舞台となった、鳥取市の美しい海岸は？", options: ["1. 白兎海岸", "2. 浦富海岸", "3. 弓ヶ浜"], answer: 1 }
];

const ALL_PRODUCTS_MASTER = [
  {
    id: "pudding", name: "砂プリン", icon: "🍮", area: "東部",
    img: "img/pudding.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E7%A0%82%E3%83%97%E3%83%AA%E3%83%B3",
    desc: "【東部・鳥取市】鳥取砂丘の砂をイメージした特製粉末カラメルをかけて食べる大人気プリン！なめらかな食感とジャリッとしたカラメルが絶妙。"
  },
  {
    id: "pear", name: "二十世紀梨", icon: "🍐", area: "東部",
    img: "img/pear.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E4%BA%8C%E5%8D%81%E4%B8%96%E7%B4%80%E6%A2%A8",
    desc: "【東部・全域】みずみずしい果汁とシャキシャキした歯ざわりが自慢の鳥取県を代表する青梨。明治時代から大切に育てられています。"
  },
  {
    id: "rabbit", name: "因幡の白うさぎ", icon: "🐇", area: "東部",
    img: "img/rabbit.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E5%9B%A0%E5%B9%A1%E3%81%AE%E7%99%BD%E3%81%86%E3%81%95%E3%81%8E",
    desc: "【東部・鳥取市】神話「因幡の白うさぎ」から生まれた山陰銘菓！地元産バターを使った香ばしい生地と上品な黄身餡が特徴。"
  },
  {
    id: "rakkyo", name: "砂丘らっきょう", icon: "🧅", area: "東部",
    img: "img/rakkyo.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E3%82%89%E3%81%A3%E3%81%8D%E3%82%87%E3%81%86",
    desc: "【東部・鳥取市】鳥取砂丘の砂地で育つため、色白で繊維が細かくシャキシャキ感が抜群！甘酢漬けやカレーのお供に大人気。"
  },
  {
    id: "chikuwa", name: "とうふちくわ", icon: "🍢", area: "東部",
    img: "img/chikuwa.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E3%81%A8%E3%81%86%E3%81%B5%E3%81%A1%E3%81%8F%E3%82%8F",
    desc: "【東部・鳥取市/八頭】木綿豆腐と白身魚のすり身を約7：3で混ぜて蒸し上げたヘルシーな郷土料理。江戸時代から親しまれています。"
  },
  {
    id: "watermelon", name: "北栄町のすいか", icon: "🍉", area: "中部",
    img: "img/watermelon.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E3%81%99%E3%81%84%E3%81%8B",
    desc: "【中部・北栄町】「大栄すいか」として全国的にも有名な大玉すいか！火山灰土の畑で育ち、シャリッとした食感と高い糖度が自慢。"
  },
  {
    id: "ramen", name: "牛骨ラーメン", icon: "🍜", area: "中部",
    img: "img/ramen.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E7%89%9B%E9%AA%A8%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3",
    desc: "【中部・倉吉/琴浦】全国でも珍しい牛の骨から出汁をとるご当地ラーメン！香ばしい牛脂の甘みとあっさり醤油スープがクセになります。"
  },
  {
    id: "dango", name: "打吹公園だんご", icon: "🍡", area: "中部",
    img: "img/dango.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E6%89%93%E5%90%B9%E5%85%AC%E5%9C%92%E3%81%A0%E3%82%93%E3%81%94",
    desc: "【中部・倉吉市】明治13年創業の老舗銘菓。地元産の餅粉を使った柔らかいお餅を、白餡・小豆餡・抹茶餡の3色で包んだ可愛いお団子。"
  },
  {
    id: "wasabi", name: "関金わさび", icon: "🌿", area: "中部",
    img: "img/wasabi.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E3%82%8F%E3%81%95%E3%81%B3",
    desc: "【中部・倉吉市関金】大山山系の清らかな湧水で育てられる西日本最大級のわさび田の名産品。爽やかな香りと甘みのある辛さが特徴。"
  },
  {
    id: "nebarikko", name: "ねばりっこ", icon: "🥔", area: "中部",
    img: "img/nebarikko.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E3%81%AD%E3%81%B0%E3%82%8A%E3%81%A3%E3%81%93",
    desc: "【中部・北栄町】鳥取県が開発したオリジナル品種の長芋！普通の長芋より粘りが強く、コクと甘みがあってとろろご飯に最高です。"
  },
  {
    id: "crab", name: "松葉ガニ", icon: "🦀", area: "西部",
    img: "img/crab.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E6%9D%BE%E8%91%89%E3%82%AC%E3%83%8B",
    desc: "【西部・境港市】冬の味覚の王者！山陰沖で水揚げされる成長した雄のズワイガニで、ぎっしり詰まった甘い身と濃厚なカニ味噌が絶品。"
  },
  {
    id: "negi", name: "白ネギ", icon: "🥬", area: "西部",
    img: "img/negi.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E7%99%BD%E3%83%8D%E3%82%AE",
    desc: "【西部・米子市】弓ヶ浜半島の砂地で育つ名産品。白い部分が長く柔らかで、加熱するとトロッと甘くなるのが特徴です。"
  },
  {
    id: "milk", name: "大山白バラ牛乳", icon: "🥛", area: "西部",
    img: "img/milk.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E7%99%BD%E3%83%90%E3%83%A9%E7%89%9B%E4%B9%B3",
    desc: "【西部・琴浦/大山】鳥取県民のソウルドリンク！自然豊かな大山山麓の酪農家が搾った新鮮な生乳で作られる濃厚で美味しい牛乳。"
  },
  {
    id: "okowa", name: "大山おこわ", icon: "🍙", area: "西部",
    img: "img/okowa.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E5%A4%A7%E5%B1%B1%E3%81%8A%E3%81%93%E3%82%8F",
    desc: "【西部・大山町】大山の山菜や鶏肉、栗などをもち米と一緒に醤油ベースの出汁で炊き上げた、具だくさんで香り豊かな郷土料理。"
  },
  {
    id: "yokai", name: "妖怪まんじゅう", icon: "👻", area: "西部",
    img: "img/yokai.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E6%B0%B4%E6%9C%A8%E3%81%97%E3%81%92%E3%82%8B%E3%83%AD%E3%83%BC%E3%83%89",
    desc: "【西部・境港市】水木しげるロードの人気お土産！鬼太郎や目玉おやじなど、かわいい妖怪たちの形をしたカステラ焼きまんじゅう。"
  },
  {
    id: "tomato", name: "日南トマト", icon: "🍅", area: "西部",
    img: "img/tomato.jpg",
    url: "https://www.tottori-guide.jp/gourmet/search/?keyword=%E6%97%A5%E5%8D%97%E7%94%BA",
    desc: "【西部・日南町】標高の高い日南町の昼夜の寒暖差を活かして育てられる夏秋トマト。実が引き締まり、甘みと酸味のバランスが抜群！"
  }
];

const shopItemsByArea = {
  "東部": [
    { id: "pudding", name: "砂プリン", icon: "🍮", price: 300, reward: 3600, rewardMult: 1.8, limitTurns: 3, redRate: 3, desc: "【超ハイリスク・報酬1.8倍！】赤マス3倍＆3ターン制限" },
    { id: "pear", name: "二十世紀梨", icon: "🍐", price: 400, reward: 2500, rewardMult: 1.25, redRate: 2, desc: "【中リスク・報酬1.25倍】赤マスダメージ2倍" },
    { id: "rabbit", name: "因幡の白うさぎ", icon: "🐇", price: 300, reward: 2000, rewardMult: 1.0, desc: "【安定・標準報酬】リスクなしで堅実に稼げる人気お土産" },
    { id: "rakkyo", name: "砂丘らっきょう", icon: "🧅", price: 350, reward: 2200, rewardMult: 1.1, ignoreRed: true, desc: "【頑丈・報酬1.1倍】ビン詰めなので赤マスダメージ無効！" },
    { id: "chikuwa", name: "とうふちくわ", icon: "🍢", price: 250, reward: 1900, rewardMult: 1.0, desc: "【お手軽・標準報酬】安く仕入れられる鳥取の定番グルメ" }
  ],
  "中部": [
    { id: "watermelon", name: "北栄町のすいか", icon: "🍉", price: 500, reward: 2600, rewardMult: 1.3, moveBonus: -1, desc: "【中リスク・報酬1.3倍】重たくて出目が常にマイナス1" },
    { id: "ramen", name: "牛骨ラーメン", icon: "🍜", price: 450, reward: 2800, rewardMult: 1.4, limitTurns: 5, expireZero: true, desc: "【ハイリスク・報酬1.4倍】5ターン以内に届けないと報酬0円！" },
    { id: "dango", name: "打吹公園だんご", icon: "🍡", price: 300, reward: 2000, rewardMult: 1.0, desc: "【安定・標準報酬】3色あんこが人気の倉吉銘菓" },
    { id: "wasabi", name: "関金わさび", icon: "🌿", price: 400, reward: 2500, rewardMult: 1.25, limitTurns: 4, desc: "【新鮮命・報酬1.25倍】香りが命の4ターン制限！" },
    { id: "nebarikko", name: "ねばりっこ", icon: "🥔", price: 350, reward: 2200, rewardMult: 1.1, ignoreRed: true, desc: "【頑丈・報酬1.1倍】土付きで丈夫！赤マスダメージ無効" }
  ],
  "西部": [
    { id: "crab", name: "松葉ガニ", icon: "🦀", price: 800, reward: 3600, rewardMult: 1.6, desc: "【高級・報酬1.6倍】仕入れ値は高いが成功で超高額報酬！" },
    { id: "negi", name: "白ネギ", icon: "🥬", price: 350, reward: 2100, rewardMult: 1.05, ignoreRed: true, desc: "【鉄壁・報酬1.05倍】頑丈で赤マスダメージを完全無効化！" },
    { id: "milk", name: "大山白バラ牛乳", icon: "🥛", price: 400, reward: 2800, rewardMult: 1.4, limitTurns: 5, desc: "【ハイリスク・報酬1.4倍】5ターン以内のスピード配達" },
    { id: "okowa", name: "大山おこわ", icon: "🍙", price: 350, reward: 2300, rewardMult: 1.15, limitTurns: 5, desc: "【温かさ命・報酬1.15倍】5ターン以内の配達で高評価" },
    { id: "yokai", name: "妖怪まんじゅう", icon: "👻", price: 300, reward: 2000, rewardMult: 1.0, desc: "【安定・標準報酬】境港の大人気お土産！初心者におすすめ" },
    { id: "tomato", name: "日南トマト", icon: "🍅", price: 350, reward: 2400, rewardMult: 1.2, redRate: 2, desc: "【デリケート・報酬1.2倍】つぶれやすいので赤マス2倍" }
  ]
};

const NODE_COLORS = {
  normal: "#ffffff",
  blue: "#007bff",
  red: "#ff2a2a",
  shop: "#ff9500",
  garage: "#8a2be2",
  branch: "#00bfa5",
  card: "#ffd000"
};

const routeAnchors = [
  [1220, 320], [1300, 295], [1385, 280], [1465, 285], [1510, 330], [1510, 395],
  [1495, 450], [1455, 490], [1395, 480], [1345, 515], [1285, 545], [1210, 565],
  [1130, 575], [1050, 580], [970, 580], [890, 580], [820, 575], [750, 570],
  [680, 565], [610, 565], [540, 565], [470, 565], [400, 565], [350, 600],
  [300, 650], [250, 690], [215, 710], [180, 690], [170, 650], [180, 610],
  [195, 570], [200, 530], [225, 490], [225, 450], [220, 410], [215, 375],
  [220, 345], [250, 325], [235, 300], [220, 275], [215, 250], [220, 225],
  [250, 235], [280, 260], [315, 280], [350, 290], [420, 295], [490, 305],
  [540, 320], [610, 335], [680, 350], [750, 370], [820, 390], [880, 405],
  [915, 425], [940, 450], [965, 470], [1000, 465], [1035, 445], [1070, 420],
  [1100, 390], [1135, 365], [1175, 340], [1220, 320]
];

const PIECE_COLORS = ["#00c878", "#ff3366", "#ffd700", "#b366ff"];
const PIECE_OFFSETS = [
  { x: 0, y: -12 },
  { x: -14, y: 12 },
  { x: 14, y: 12 },
  { x: 0, y: 22 }
];

// ========================================
// 3. セーブデータ（図鑑・称号・累計記録）管理
// ========================================
let saveData = {
  unlockedIds: [],
  totalDeliveries: 0,
  totalGames: 0
};

function loadSaveData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.unlockedIds)) saveData.unlockedIds = parsed.unlockedIds;
      if (typeof parsed.totalDeliveries === "number") saveData.totalDeliveries = parsed.totalDeliveries;
      if (typeof parsed.totalGames === "number") saveData.totalGames = parsed.totalGames;
    }
  } catch (e) {
    console.warn("Save data load error:", e);
  }
  updateTitleRankBadge();
}

function persistSaveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
  } catch (e) {
    console.warn("Save data write error:", e);
  }
  updateTitleRankBadge();
}

function unlockProductInZukan(productId) {
  if (!saveData.unlockedIds.includes(productId)) {
    saveData.unlockedIds.push(productId);
    persistSaveData();
  }
}

function getRankTitle() {
  const count = saveData.unlockedIds.length;
  const deliv = saveData.totalDeliveries;
  if (count >= 16 && deliv >= 15) return "👑 伝説の星取県エクスプレス";
  if (count >= 12 || deliv >= 10) return "🥇 鳥取特産品マスター";
  if (count >= 6 || deliv >= 4) return "🥈 鳥取一人前ドライバー";
  return "🔰 見習い配達員";
}

function updateTitleRankBadge() {
  if (playerRankTitle) playerRankTitle.textContent = getRankTitle();
  if (zukanProgressText) zukanProgressText.textContent = `${saveData.unlockedIds.length} / ${ALL_PRODUCTS_MASTER.length}`;
  if (totalDeliverText) totalDeliverText.textContent = `${saveData.totalDeliveries}回`;
}

// ========================================
// 4. オンライン通信対戦（PeerJS）状態管理
// ========================================
let netRole = "local"; // "local" | "host" | "guest"
let myPlayerIndex = 0; // 自分の操作担当インデックス（0〜3）
let peerInstance = null;
let hostConnections = [];
let guestConnection = null;
let lobbyParticipants = [];
let lastBroadcastTime = 0;
let connectTimeoutTimer = null;

function setStatusBox(el, text, isError = false) {
  if (!el) return;
  el.removeAttribute("hidden");
  el.style.display = "block";
  el.textContent = text;
  if (isError) el.classList.add("error");
  else el.classList.remove("error");
}

function cleanupNetwork() {
  if (connectTimeoutTimer) {
    clearTimeout(connectTimeoutTimer);
    connectTimeoutTimer = null;
  }
  hostConnections.forEach(c => {
    try { c.conn.close(); } catch (e) {}
  });
  hostConnections = [];
  if (guestConnection) {
    try { guestConnection.close(); } catch (e) {}
    guestConnection = null;
  }
  if (peerInstance) {
    try { peerInstance.destroy(); } catch (e) {}
    peerInstance = null;
  }
  netRole = "local";
  myPlayerIndex = 0;
  lobbyParticipants = [];
}

function isMyTurnToOperate() {
  if (netRole === "local") {
    const ap = getActivePlayer();
    return ap && !ap.isBot;
  }
  return turnPlayerIndex === myPlayerIndex;
}

function broadcastStateToGuests(force = false) {
  if (netRole !== "host" || hostConnections.length === 0) return;
  const now = Date.now();
  if (!force && now - lastBroadcastTime < 120) return;
  lastBroadcastTime = now;

  const payload = {
    type: "SYNC_STATE",
    currentTurn,
    turnPlayerIndex,
    isNightMode,
    currentBotDifficulty,
    boardNodes,
    players: players.map(p => ({
      id: p.id,
      name: p.name,
      isBot: p.isBot,
      isRemote: !!p.isRemote,
      color: p.color,
      position: p.position,
      money: p.money,
      earned: p.earned,
      deliverCount: p.deliverCount,
      hasProduct: p.hasProduct,
      product: p.product,
      itemHp: p.itemHp,
      turnsHeld: p.turnsHeld,
      vehicleIndex: p.vehicleIndex,
      mission: p.mission,
      cards: p.cards
    })),
    msgText: messageText ? messageText.textContent : "",
    tapHintVisible: tapHint ? !tapHint.hasAttribute("hidden") : false,
    isMoving,
    turnStartedByDice
  };

  hostConnections.forEach(item => {
    if (item.conn && item.conn.open) {
      item.conn.send(payload);
    }
  });
}

function broadcastEventToGuests(eventData) {
  if (netRole !== "host") return;
  hostConnections.forEach(item => {
    if (item.conn && item.conn.open) {
      item.conn.send(eventData);
    }
  });
}

function handleGuestIncomingData(data) {
  if (!data || typeof data !== "object") return;

  if (data.type === "LOBBY_UPDATE") {
    setStatusBox(
      guestStatusMsg,
      `✅ ルーム #${data.roomCode} に参加中！\n現在の参加者: ${data.names.join(" / ")}\n（ホストが「出発！」を押すのを待っています…）`,
      false
    );
  } else if (data.type === "START_MATCH") {
    myPlayerIndex = data.assignedIndex;
    isMatchActive = true;
    boardNodes = data.boardNodes;
    currentTurn = 1;
    turnPlayerIndex = 0;
    isNightMode = false;
    document.body.classList.remove("night-mode");

    if (hudRoomLabel) hudRoomLabel.textContent = `ルーム #${data.roomCode} (${myPlayerIndex + 1}P)`;
    if (roomScreen) roomScreen.setAttribute("hidden", "true");
    if (titleScreen) titleScreen.setAttribute("hidden", "true");
    if (resultScreen) resultScreen.setAttribute("hidden", "true");

    applySyncedPlayers(data.players, true);
    resizeCanvas();
  } else if (data.type === "SYNC_STATE") {
    currentTurn = data.currentTurn;
    turnPlayerIndex = data.turnPlayerIndex;
    if (data.isNightMode && !isNightMode) {
      isNightMode = true;
      document.body.classList.add("night-mode");
    }
    applySyncedPlayers(data.players, false);

    if (messageText && data.msgText) {
      messageText.textContent = data.msgText;
    }
    if (tapHint) {
      if (data.tapHintVisible && isMyTurnToOperate()) {
        tapHint.removeAttribute("hidden");
        tapHint.style.display = "";
      } else {
        tapHint.setAttribute("hidden", "true");
        tapHint.style.display = "none";
      }
    }

    const canAct = isMyTurnToOperate() && !data.isMoving && !data.turnStartedByDice;
    if (diceBtn) diceBtn.disabled = !canAct;
    if (cardBtn) cardBtn.disabled = !canAct;
    updateHUD();
  } else if (data.type === "OPEN_REMOTE_MODAL") {
    if (data.targetPlayerIndex === myPlayerIndex) {
      if (data.modal === "shop") {
        currentShopLineup = data.lineup;
        if (shopTitle) shopTitle.textContent = data.title;
        if (shopMoney) shopMoney.textContent = `${players[myPlayerIndex].money}円`;
        renderShopProducts();
        if (shopScreen) shopScreen.removeAttribute("hidden");
      } else if (data.modal === "garage") {
        if (garageTitle) garageTitle.textContent = data.title;
        if (garageMoney) garageMoney.textContent = `${players[myPlayerIndex].money}円`;
        const curVeh = VEHICLE_DATA[players[myPlayerIndex].vehicleIndex] || VEHICLE_DATA[0];
        if (garageCurrentVehicle) garageCurrentVehicle.textContent = `${curVeh.icon} ${curVeh.name}`;
        renderGarageUpgrades();
        if (garageScreen) garageScreen.removeAttribute("hidden");
      } else if (data.modal === "quiz") {
        openQuizModal(data.quiz);
      } else if (data.modal === "branch") {
        showBranchChoice(data.branchDef);
      }
    }
  } else if (data.type === "END_GAME") {
    showResultModalWithRanking(data.ranking);
  }
}

function applySyncedPlayers(syncedList, snapPosition = false) {
  if (!Array.isArray(syncedList)) return;
  if (players.length !== syncedList.length) {
    players = syncedList.map(sp => {
      const node = boardNodes[sp.position] || { x: 1220, y: 320 };
      return {
        ...sp,
        visualX: node.x,
        visualY: node.y,
        hop: 0
      };
    });
  } else {
    syncedList.forEach((sp, i) => {
      const target = players[i];
      Object.assign(target, sp);
      if (snapPosition && boardNodes[sp.position]) {
        target.visualX = boardNodes[sp.position].x;
        target.visualY = boardNodes[sp.position].y;
      }
    });
  }
}

function handleHostIncomingAction(conn, data) {
  if (netRole !== "host" || !data || typeof data !== "object") return;
  const senderEntry = hostConnections.find(c => c.conn === conn);

  if (data.type === "JOIN_REQUEST") {
    if (isMatchActive) {
      conn.send({ type: "JOIN_REJECTED", reason: "すでに対戦が始まっています。" });
      return;
    }
    if (lobbyParticipants.length >= 4) {
      conn.send({ type: "JOIN_REJECTED", reason: "ルームが満員（4人）です。" });
      return;
    }
    const assignedIdx = lobbyParticipants.length;
    const guestName = (data.name || `ゲスト${assignedIdx}`).slice(0, 8);
    lobbyParticipants.push({ name: guestName, isRemote: true, peerId: conn.peer });
    hostConnections.push({ conn, peerId: conn.peer, name: guestName, playerIndex: assignedIdx });
    updateHostLobbyUI();
    return;
  }

  if (!senderEntry || senderEntry.playerIndex !== turnPlayerIndex) return;

  if (data.type === "ACTION_ROLL_DICE") {
    forcedSteps = data.forcedSteps || null;
    executeRollDiceCore();
  } else if (data.type === "ACTION_TAP_NEXT") {
    handleTapProgress(true);
  } else if (data.type === "ACTION_BUY_PRODUCT") {
    const p = players[turnPlayerIndex];
    const item = data.item;
    if (p && item && p.money >= item.price && !p.hasProduct) {
      p.money -= item.price;
      p.hasProduct = true;
      p.product = item;
      p.itemHp = 100;
      p.turnsHeld = 0;
      createMissionForPlayer(p);
      broadcastStateToGuests(true);
    }
  } else if (data.type === "ACTION_CLOSE_SHOP") {
    nodeClosedThisTurn = true;
    advanceNextTurnPlayer();
  } else if (data.type === "ACTION_BUY_GARAGE") {
    const p = players[turnPlayerIndex];
    const veh = VEHICLE_DATA[data.index];
    if (p && veh && p.money >= veh.cost && p.vehicleIndex < data.index) {
      p.money -= veh.cost;
      p.vehicleIndex = data.index;
      broadcastStateToGuests(true);
    }
  } else if (data.type === "ACTION_CLOSE_GARAGE") {
    nodeClosedThisTurn = true;
    advanceNextTurnPlayer();
  } else if (data.type === "ACTION_ANSWER_QUIZ") {
    answerQuiz(data.selected, data.correct);
  } else if (data.type === "ACTION_BRANCH_CHOICE") {
    applyBranchSelection(data.choice, data.branchDef);
  } else if (data.type === "ACTION_USE_CARD") {
    const p = players[turnPlayerIndex];
    if (p && p.cards[data.index]) {
      const card = p.cards[data.index];
      p.cards.splice(data.index, 1);
      if (card.id === "repair") {
        if (p.hasProduct) p.itemHp = Math.min(100, p.itemHp + 50);
        setMessageWithTap(`🛠️ ${p.name} が特産品を修理した！`, null);
        broadcastStateToGuests(true);
      } else {
        forcedSteps = data.forcedSteps || 3;
        executeRollDiceCore();
      }
    }
  }
}

// ========================================
// 5. ゲーム状態変数
// ========================================
const BASE_MAP_WIDTH = 1695;
const BASE_MAP_HEIGHT = 928;
let MAP_WIDTH = BASE_MAP_WIDTH;
let MAP_HEIGHT = BASE_MAP_HEIGHT;

let boardNodes = [];
let branchRoutes = []; // 実際のサブマス配列を含んだ分岐データ
let currentTurn = 1;
let isNightMode = false;
let starPositions = [];
let currentRoomCode = "1234";
let currentBotDifficulty = "normal";
let isMatchActive = false;

let players = [];
let turnPlayerIndex = 0;
let waitingForTapCallback = null;

let isZoomedIn = true;
let camX = 1220;
let camY = 320;
let camZoom = 1.65;

let remainingSteps = 0;
let isMoving = false;
let turnStartedByDice = false;
let nodeClosedThisTurn = false;
let forcedSteps = null;

let mapLoaded = false;
let branchPromptHandledAtNode = null;
let branchOverlay = null;

function createDefaultPlayers(customConfigs = null) {
  const configs = customConfigs || [
    { name: "あなた", isBot: false, isRemote: false },
    { name: "トリピー号", isBot: true, isRemote: false },
    { name: "ラビィ号", isBot: true, isRemote: false },
    { name: "ラクダ号", isBot: true, isRemote: false }
  ];

  const startX = boardNodes[0] ? boardNodes[0].x : 1220;
  const startY = boardNodes[0] ? boardNodes[0].y : 320;

  players = configs.map((cfg, idx) => ({
    id: idx,
    name: cfg.name || `プレイヤー${idx + 1}`,
    isBot: !!cfg.isBot,
    isRemote: !!cfg.isRemote,
    color: PIECE_COLORS[idx],
    position: 0,
    visualX: startX,
    visualY: startY,
    hop: 0,
    money: 500,
    earned: 0,
    deliverCount: 0,
    hasProduct: false,
    product: null,
    itemHp: 100,
    turnsHeld: 0,
    vehicleIndex: 0,
    mission: null,
    cards: [
      { id: "fixed", name: "🎯 マス指定カード", desc: "1〜6の好きな出目を選んで進める！" },
      { id: "dash", name: "🚀 ダッシュカード", desc: "サイコロを2個振って大移動できる！" }
    ]
  }));
}

function getActivePlayer() {
  return players[turnPlayerIndex] || players[0];
}

// ========================================
// 6. メッセージ・タップ ＆ HUD折りたたみ・ホーム戻る
// ========================================
function toggleHud() {
  if (!gameHud || !hudToggleBtn) return;
  const isCollapsed = gameHud.classList.toggle("collapsed");
  hudToggleBtn.textContent = isCollapsed ? "▼" : "▲";
}

if (hudTitleBar) hudTitleBar.addEventListener("click", toggleHud);

function returnToHomeScreen(skipConfirm = false) {
  if (!skipConfirm) {
    const ok = confirm("タイトル画面（ホーム）に戻りますか？\n※現在の対局やルーム通信は終了します。");
    if (!ok) return;
  }

  cleanupNetwork();
  isMatchActive = false;
  isMoving = false;
  turnStartedByDice = false;
  remainingSteps = 0;
  waitingForTapCallback = null;
  branchPromptHandledAtNode = null;
  closeBranchChoice();

  [shopScreen, garageScreen, cardScreen, quizScreen, resultScreen, roomScreen, howtoScreen, zukanScreen].forEach(el => {
    if (el) el.setAttribute("hidden", "true");
  });

  if (titleScreen) titleScreen.removeAttribute("hidden");
  updateTitleRankBadge();
}

if (hudHomeBtn) {
  hudHomeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    returnToHomeScreen(false);
  });
}

function createZoomToggleButton() {
  if (document.getElementById("zoomToggleBtn")) return;
  const btn = document.createElement("button");
  btn.id = "zoomToggleBtn";
  btn.textContent = "🔍 全体マップを見る";
  Object.assign(btn.style, {
    position: "fixed",
    bottom: "145px",
    right: "16px",
    zIndex: "50",
    padding: "8px 14px",
    fontSize: "13px",
    fontWeight: "bold",
    borderRadius: "20px",
    border: "2px solid #ffffff",
    background: "rgba(30, 41, 59, 0.88)",
    color: "#ffffff",
    boxShadow: "0 4px 10px rgba(0,0,0,0.4)",
    cursor: "pointer"
  });
  btn.onclick = () => {
    isZoomedIn = !isZoomedIn;
    btn.textContent = isZoomedIn ? "🔍 全体マップを見る" : "🔎 拡大して見る";
  };
  document.body.appendChild(btn);
}

function setMessageWithTap(text, onTapNext) {
  if (messageText) messageText.textContent = text;
  else if (message) message.textContent = text;

  const ap = getActivePlayer();
  const isLocalActive = ap && !ap.isBot && !ap.isRemote;

  if (onTapNext) {
    waitingForTapCallback = onTapNext;
    if (tapHint) {
      if (isLocalActive) {
        tapHint.removeAttribute("hidden");
        tapHint.style.display = "";
      } else {
        tapHint.setAttribute("hidden", "true");
        tapHint.style.display = "none";
      }
    }
  } else {
    waitingForTapCallback = null;
    if (tapHint) {
      tapHint.setAttribute("hidden", "true");
      tapHint.style.display = "none";
    }
  }

  if (netRole === "host") {
    broadcastStateToGuests(true);
  }
}

function handleTapProgress(fromRemote = false) {
  if (!isMatchActive) return;

  if (netRole === "guest" && !fromRemote) {
    if (isMyTurnToOperate() && guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_TAP_NEXT" });
    }
    return;
  }

  const ap = getActivePlayer();
  if (!fromRemote && ap && ap.isRemote) return;

  if (waitingForTapCallback) {
    const cb = waitingForTapCallback;
    waitingForTapCallback = null;
    if (tapHint) {
      tapHint.setAttribute("hidden", "true");
      tapHint.style.display = "none";
    }
    cb();
  }
}

if (message) message.addEventListener("click", () => handleTapProgress(false));
window.addEventListener("click", (e) => {
  if (!e.target.closest("button") && !e.target.closest(".modal-window") && !e.target.closest("#gameHud")) {
    handleTapProgress(false);
  }
});

// ========================================
// 7. マス＆二股分岐ルート生成（全19市町村配置）
// ========================================
function createPath(anchors, count) {
  const points = anchors.map(([x, y]) => ({ x, y }));
  const lengths = [];
  let totalLength = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    lengths.push(len);
    totalLength += len;
  }
  const result = [];
  for (let i = 0; i < count; i++) {
    const target = totalLength * i / count;
    let passed = 0, segment = 0;
    while (segment < lengths.length - 1 && passed + lengths[segment] < target) {
      passed += lengths[segment];
      segment++;
    }
    const ratio = (target - passed) / (lengths[segment] || 1);
    result.push({
      x: points[segment].x + (points[segment + 1].x - points[segment].x) * ratio,
      y: points[segment].y + (points[segment + 1].y - points[segment].y) * ratio
    });
  }
  return result;
}

function getTownByNodeIndex(id) {
  if (id <= 2) return { name: "鳥取市", area: "東部" };
  if (id <= 5) return { name: "岩美町", area: "東部" };
  if (id <= 8) return { name: "若桜町", area: "東部" };
  if (id <= 11) return { name: "智頭町", area: "東部" };
  if (id <= 14) return { name: "八頭町", area: "東部" };
  if (id <= 17) return { name: "鳥取市", area: "東部" };

  if (id <= 21) return { name: "三朝町", area: "中部" };
  if (id <= 24) return { name: "湯梨浜町", area: "中部" };
  if (id <= 29) return { name: "倉吉市", area: "中部" };

  if (id <= 32) return { name: "江府町", area: "西部" };
  if (id <= 35) return { name: "日南町", area: "西部" };
  if (id <= 38) return { name: "日野町", area: "西部" };
  if (id <= 41) return { name: "南部町", area: "西部" };
  if (id <= 43) return { name: "伯耆町", area: "西部" };
  if (id <= 46) return { name: "境港市", area: "西部" };
  if (id <= 49) return { name: "米子市", area: "西部" };
  if (id <= 51) return { name: "日吉津村", area: "西部" };
  if (id <= 54) return { name: "大山町", area: "西部" };

  if (id <= 58) return { name: "琴浦町", area: "中部" };
  if (id <= 61) return { name: "北栄町", area: "中部" };
  if (id <= 64) return { name: "湯梨浜町", area: "中部" };
  return { name: "鳥取市", area: "東部" };
}

function generateBoardNodes() {
  const path = createPath(routeAnchors, MAIN_NODES_COUNT);
  const branchStartSet = new Set(BRANCH_DEFINITIONS.map(b => b.startMainId));

  const baseTypes = { normal: 22, blue: 15, red: 13, shop: 0, card: 3 };
  const randomPool = [];
  for (const [type, count] of Object.entries(baseTypes)) {
    for (let i = 0; i < count; i++) randomPool.push(type);
  }

  for (let i = randomPool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [randomPool[i], randomPool[j]] = [randomPool[j], randomPool[i]];
  }

  function getGuaranteedShopIndices(start, end, count) {
    const candidates = [];
    for (let i = start; i <= end; i++) {
      if (!GARAGE_SPOT_MAP[i] && !branchStartSet.has(i)) candidates.push(i);
    }
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    return new Set(candidates.slice(0, count));
  }

  const guaranteedShops = new Set([
    ...getGuaranteedShopIndices(1, 17, 2),
    ...getGuaranteedShopIndices(18, 29, 2),
    ...getGuaranteedShopIndices(30, 54, 2)
  ]);

  let poolIndex = 0;
  // 1. メインルートのノード生成（ID: 0 〜 68）
  boardNodes = path.map((point, index) => {
    const town = getTownByNodeIndex(index);
    let type;
    let spotName = null;

    if (GARAGE_SPOT_MAP[index]) {
      type = "garage";
      spotName = GARAGE_SPOT_MAP[index];
    } else if (branchStartSet.has(index)) {
      type = "branch";
    } else if (guaranteedShops.has(index)) {
      type = "shop";
    } else {
      type = randomPool[poolIndex++] || "normal";
    }

    return {
      id: index,
      x: point.x,
      y: point.y,
      type,
      municipality: town.name,
      area: town.area,
      spotName,
      isBranchSub: false,
      branchId: null,
      branchKind: null,
      nextNodeId: (index + 1) % MAIN_NODES_COUNT
    };
  });

  // 2. 二股分岐ルートのサブマス生成（ID: 69 〜）
  branchRoutes = [];
  BRANCH_DEFINITIONS.forEach(def => {
    const subIds = [];
    def.nodes.forEach((nInfo, subIdx) => {
      const newId = boardNodes.length;
      subIds.push(newId);
      boardNodes.push({
        id: newId,
        x: nInfo.x,
        y: nInfo.y,
        type: nInfo.type,
        municipality: nInfo.municipality,
        area: nInfo.area,
        spotName: null,
        isBranchSub: true,
        branchId: def.id,
        branchKind: def.kind,
        nextNodeId: def.endMainId // 仮設定（下で連結）
      });
    });

    // サブマス同士を連結し、最後のサブマスを合流先のメインマスへつなぐ
    for (let i = 0; i < subIds.length; i++) {
      const currId = subIds[i];
      boardNodes[currId].nextNodeId = (i < subIds.length - 1) ? subIds[i + 1] : def.endMainId;
    }

    branchRoutes.push({
      ...def,
      subNodeIds: subIds
    });
  });

  if (boardNodes[0]) {
    camX = boardNodes[0].x;
    camY = boardNodes[0].y;
    players.forEach(p => {
      p.visualX = boardNodes[0].x;
      p.visualY = boardNodes[0].y;
    });
  }

  starPositions = [];
  for (let i = 0; i < 45; i++) {
    starPositions.push({
      x: Math.random(), y: Math.random(), size: 1 + Math.random() * 2,
      speed: 0.002 + Math.random() * 0.003, phase: Math.random() * Math.PI * 2
    });
  }
  updateHUD();
}

// ========================================
// 8. コマの滑らかモーション＆カメラ追従計算
// ========================================
function updatePieceAnimations() {
  players.forEach(p => {
    const target = boardNodes[p.position];
    if (target) {
      const dx = target.x - p.visualX;
      const dy = target.y - p.visualY;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.5) {
        p.visualX += dx * 0.25;
        p.visualY += dy * 0.25;
        p.hop = Math.min(18, dist * 0.35);
      } else {
        p.visualX = target.x;
        p.visualY = target.y;
        p.hop *= 0.7;
      }
    }
  });

  const screenW = canvas.clientWidth;
  const screenH = canvas.clientHeight;
  const baseScale = Math.min(screenW / MAP_WIDTH, screenH / MAP_HEIGHT);

  let targetX = MAP_WIDTH / 2;
  let targetY = MAP_HEIGHT / 2;
  let targetZoom = baseScale;

  if (isZoomedIn) {
    const focusObj = getActivePlayer();
    if (focusObj) {
      targetX = focusObj.visualX;
      targetY = focusObj.visualY;
      targetZoom = baseScale * 1.85;
    }
  }

  camX += (targetX - camX) * 0.12;
  camY += (targetY - camY) * 0.12;
  camZoom += (targetZoom - camZoom) * 0.12;
}

// ========================================
// 9. HUD＆描画（二股分岐道路の描画対応）
// ========================================
function updateHUD() {
  const ap = getActivePlayer();
  if (!ap) return;

  if (turnDisplay) turnDisplay.textContent = `${MAX_TURNS - currentTurn + 1} / ${MAX_TURNS}`;
  if (activePlayerDisplay) {
    activePlayerDisplay.textContent = ap.isBot ? `🤖 ${ap.name}` : `👤 ${ap.name}`;
    activePlayerDisplay.style.color = ap.color;
  }

  const selfPlayer = players[myPlayerIndex] || ap;
  const veh = VEHICLE_DATA[selfPlayer.vehicleIndex] || VEHICLE_DATA[0];
  if (vehicleDisplay) vehicleDisplay.textContent = `${veh.icon} ${veh.name}`;
  if (moneyDisplay) moneyDisplay.textContent = `${selfPlayer.money}円`;
  if (productDisplay) {
    productDisplay.textContent = (selfPlayer.hasProduct && selfPlayer.product) ? `${selfPlayer.product.name} (HP:${selfPlayer.itemHp}%)` : "なし";
  }

  if (itemStatusDisplay) {
    if (!selfPlayer.hasProduct || !selfPlayer.product) itemStatusDisplay.textContent = "なし";
    else if (selfPlayer.product.limitTurns) {
      const rem = Math.max(0, selfPlayer.product.limitTurns - selfPlayer.turnsHeld);
      itemStatusDisplay.textContent = rem > 0 ? `残り${rem}ターン` : "期限切れ！";
    } else {
      itemStatusDisplay.textContent = "良好";
    }
  }

  players.forEach((p, i) => {
    if (playerLabels[i]) {
      const prefix = p.isBot ? "🤖" : (i === myPlayerIndex ? "⭐" : "🌐");
      const turnMark = (i === turnPlayerIndex) ? "▶ " : "";
      playerLabels[i].textContent = `${turnMark}${prefix} ${p.name}`;
    }
    if (playerDisplays[i]) {
      const pVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
      const itemInfo = (p.hasProduct && p.product) ? ` [📦${p.product.name}]` : "";
      playerDisplays[i].textContent = `${pVeh.icon} 売上: ${p.earned.toLocaleString()}円${itemInfo}`;
    }
  });

  if (cardBtn && selfPlayer) {
    cardBtn.textContent = `🎴 カード(${selfPlayer.cards ? selfPlayer.cards.length : 0})`;
  }
}

function resizeCanvas() {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  const dpr = Math.max(1, window.devicePixelRatio || 1);

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawBranchRoads(pulse) {
  branchRoutes.forEach(br => {
    if (br.kind === "milkyway" && !isNightMode) return; // 天の川ルートは夜モードのみ表示

    const startNode = boardNodes[br.startMainId];
    const endNode = boardNodes[br.endMainId];
    if (!startNode || !endNode) return;

    const pts = [
      startNode,
      ...br.subNodeIds.map(id => boardNodes[id]),
      endNode
    ];

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 外枠
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.lineWidth = 18;
    ctx.strokeStyle = br.kind === "milkyway"
      ? `rgba(224, 64, 251, ${0.45 + pulse * 0.35})`
      : "rgba(255, 255, 255, 0.85)";
    ctx.stroke();

    // 道路本体
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.lineWidth = 12;
    ctx.strokeStyle = br.kind === "milkyway" ? "#6a1b9a" : "#e65100";
    ctx.stroke();

    // 中央破線
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = br.kind === "milkyway" ? "#80d8ff" : "#ffe082";
    ctx.stroke();
    ctx.restore();
  });
}

function draw() {
  if (!ctx || !canvas) return;
  updatePieceAnimations();

  const screenW = canvas.clientWidth;
  const screenH = canvas.clientHeight;

  ctx.clearRect(0, 0, screenW, screenH);

  const bgGrad = ctx.createLinearGradient(0, 0, 0, screenH);
  if (isNightMode) {
    bgGrad.addColorStop(0, "#091526");
    bgGrad.addColorStop(1, "#0d253f");
  } else {
    bgGrad.addColorStop(0, "#63c5ff");
    bgGrad.addColorStop(0.35, "#9be0ff");
    bgGrad.addColorStop(0.5, "#3ab0ff");
    bgGrad.addColorStop(1, "#5cc4ff");
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, screenW, screenH);

  ctx.save();
  ctx.translate(screenW / 2, screenH / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-camX, -camY);

  if (mapLoaded) {
    ctx.drawImage(mapImage, 0, 0, MAP_WIDTH, MAP_HEIGHT);
    ctx.fillStyle = isNightMode ? "rgba(10, 22, 48, 0.45)" : "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(0, 0, MAP_WIDTH, MAP_HEIGHT);
  }

  const pulse = (Math.sin(Date.now() / 180) + 1) / 2;

  // 1. 二股分岐ルート（近道・天の川）を先に描画
  drawBranchRoads(pulse);

  // 2. メインルートの道路を描画
  if (boardNodes.length >= MAIN_NODES_COUNT) {
    const roadWidth = 22;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;

    ctx.beginPath();
    for (let i = 0; i < MAIN_NODES_COUNT; i++) {
      if (i === 0) ctx.moveTo(boardNodes[i].x, boardNodes[i].y);
      else ctx.lineTo(boardNodes[i].x, boardNodes[i].y);
    }
    ctx.closePath();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.lineWidth = roadWidth + 8;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    for (let i = 0; i < MAIN_NODES_COUNT; i++) {
      if (i === 0) ctx.moveTo(boardNodes[i].x, boardNodes[i].y);
      else ctx.lineTo(boardNodes[i].x, boardNodes[i].y);
    }
    ctx.closePath();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = roadWidth;
    ctx.strokeStyle = "#2b2d30";
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < MAIN_NODES_COUNT; i++) {
      if (i === 0) ctx.moveTo(boardNodes[i].x, boardNodes[i].y);
      else ctx.lineTo(boardNodes[i].x, boardNodes[i].y);
    }
    ctx.closePath();
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#ffd700";
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 3. マス（メイン＋分岐サブマス）の描画
  const selfP = players[myPlayerIndex] || getActivePlayer();

  for (const node of boardNodes) {
    // 夜モード前の天の川サブマスは非表示
    if (node.branchKind === "milkyway" && !isNightMode) continue;

    const nodeRadius = node.isBranchSub ? 14 : 17;

    if (selfP && selfP.hasProduct && selfP.mission && !selfP.mission.completed && node.id === selfP.mission.destinationNodeId) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, nodeRadius + 10 + pulse * 7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 50, 50, ${0.45 + pulse * 0.4})`;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 7;
    ctx.shadowOffsetY = 3;

    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius + 2.5, 0, Math.PI * 2);
    ctx.fillStyle = node.branchKind === "milkyway" ? "#e040fb" : "#ffffff";
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius, 0, Math.PI * 2);
    ctx.fillStyle = NODE_COLORS[node.type] || "#ffffff";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#1a1a1a";
    ctx.stroke();

    ctx.font = node.isBranchSub ? "bold 11px sans-serif" : "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (node.type === "shop") ctx.fillText("🏪", node.x, node.y);
    else if (node.type === "garage") ctx.fillText("🔧", node.x, node.y);
    else if (node.type === "card") ctx.fillText("🎴", node.x, node.y);
    else if (node.type === "branch") ctx.fillText("🪧", node.x, node.y);

    // メインルートの市町村・駅名ラベル描画
    if (!node.isBranchSub) {
      const prevNode = boardNodes[(node.id - 1 + MAIN_NODES_COUNT) % MAIN_NODES_COUNT];
      const isMunicipalityStart = !prevNode || prevNode.municipality !== node.municipality;

      if (node.type === "garage" && node.spotName) {
        const label = `${node.municipality}・${node.spotName}`;
        ctx.font = "900 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#000000";
        ctx.strokeText(label, node.x, node.y - nodeRadius - 5);
        ctx.fillStyle = "#ffe600";
        ctx.fillText(label, node.x, node.y - nodeRadius - 5);
      } else if (isMunicipalityStart) {
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#000000";
        ctx.strokeText(node.municipality, node.x, node.y - nodeRadius - 4);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(node.municipality, node.x, node.y - nodeRadius - 4);
      }
    }
  }

  // 4. プレイヤーコマの描画
  const drawOrder = [0, 1, 2, 3].sort((a, b) => (a === turnPlayerIndex ? 1 : b === turnPlayerIndex ? -1 : 0));

  drawOrder.forEach(idx => {
    const p = players[idx];
    if (!p) return;
    const isCurrent = (idx === turnPlayerIndex);
    const offset = PIECE_OFFSETS[idx % PIECE_OFFSETS.length];
    const px = p.visualX + offset.x;
    const py = p.visualY + offset.y - p.hop;
    const nodeRadius = 17;

    ctx.beginPath();
    ctx.ellipse(p.visualX + offset.x, p.visualY + offset.y + 8, nodeRadius * 0.85, nodeRadius * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fill();

    if (isCurrent) {
      ctx.beginPath();
      ctx.arc(px, py, nodeRadius + 9 + pulse * 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 215, 0, ${0.45 + pulse * 0.4})`;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(px, py, isCurrent ? nodeRadius + 3 : nodeRadius + 1, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.lineWidth = isCurrent ? 4 : 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    const pVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
    ctx.font = isCurrent ? "20px sans-serif" : "17px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pVeh.icon, px, py);

    if (isCurrent) {
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(`★${p.name}`, px, py - nodeRadius - 8);
      ctx.fillStyle = "#00ffcc";
      ctx.fillText(`★${p.name}`, px, py - nodeRadius - 8);
    }
  });

  ctx.restore();

  if (isNightMode) {
    const now = Date.now();
    starPositions.forEach(st => {
      const alpha = (Math.sin(now * st.speed + st.phase) + 1) / 2;
      ctx.fillStyle = `rgba(255, 255, 255, ${0.2 + alpha * 0.8})`;
      ctx.beginPath();
      ctx.arc(st.x * screenW, st.y * screenH, st.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  if (netRole === "host") {
    broadcastStateToGuests(false);
  }
  updateHUD();
}

function gameLoop() {
  draw();
  requestAnimationFrame(gameLoop);
}

// ========================================
// 10. ミッション作成（プレイヤー個別管理）
// ========================================
function createMissionForPlayer(p, customPrefix = null) {
  // メインルートのうち分岐マス・赤マス以外を配達先候補にする
  let candidates = boardNodes.filter(node => {
    if (node.isBranchSub || node.type === "branch" || node.type === "red") return false;
    if (p.position < MAIN_NODES_COUNT) {
      let distance = (node.id - p.position + MAIN_NODES_COUNT) % MAIN_NODES_COUNT;
      return distance >= 5 && distance <= 25;
    }
    return true;
  });

  if (candidates.length === 0) {
    candidates = boardNodes.filter(node => !node.isBranchSub && node.type !== "branch" && node.type !== "red" && node.id !== p.position);
  }

  const dest = candidates[Math.floor(Math.random() * candidates.length)];
  const baseRewards = [1500, 2000, 2500, 3000];
  let rawReward = baseRewards[Math.floor(Math.random() * baseRewards.length)];

  const mult = (p.hasProduct && p.product && p.product.rewardMult) ? p.product.rewardMult : 1.0;
  const finalReward = Math.round((rawReward * mult) / 100) * 100;

  p.mission = {
    destination: dest.municipality,
    destinationArea: dest.area,
    destinationNodeId: dest.id,
    reward: finalReward,
    completed: false
  };

  if (p.id === turnPlayerIndex && !p.isBot) {
    showMissionMessage(p, customPrefix);
  }
}

function showMissionMessage(p, customPrefix = null) {
  if (!p || p.isBot) return;

  if (!p.hasProduct || !p.product || !p.mission) {
    setMessageWithTap(`👤【${p.name}の番】🏪 オレンジ色のお店マスに止まって、鳥取の特産品を仕入れよう！`, null);
  } else {
    const prefix = customPrefix || `👤【${p.name}の番】🚚 配達中！`;
    const multTag = (p.product.rewardMult && p.product.rewardMult > 1)
      ? `（報酬${p.product.rewardMult}倍！）`
      : "";
    setMessageWithTap(`${prefix} 『${p.product.name}』を ${p.mission.destinationArea}の「${p.mission.destination}」へ届けよう！【報酬: ${p.mission.reward.toLocaleString()}円${multTag}】`, null);
  }
}

// ========================================
// 11. サイコロ・移動処理（実サブマス歩行＆二股分岐対応）
// ========================================
function rollDice() {
  if (!isMatchActive) return;
  const p = getActivePlayer();
  if (!p || p.isBot || isMoving || turnStartedByDice || boardNodes.length === 0) return;

  if (!isMyTurnToOperate()) return;

  if (netRole === "guest") {
    if (diceBtn) diceBtn.disabled = true;
    if (cardBtn) cardBtn.disabled = true;
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_ROLL_DICE", forcedSteps });
    }
    forcedSteps = null;
    return;
  }

  executeRollDiceCore();
}

function executeRollDiceCore() {
  const p = getActivePlayer();
  if (!p || isMoving || turnStartedByDice) return;

  turnStartedByDice = true;
  nodeClosedThisTurn = false;
  branchPromptHandledAtNode = null;

  let roll = forcedSteps ? forcedSteps : Math.floor(Math.random() * 6) + 1;
  forcedSteps = null;

  const playerVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
  roll += playerVeh.movePlus;

  if (p.hasProduct && p.product && p.product.moveBonus) {
    roll = Math.max(1, roll + p.product.moveBonus);
  }

  remainingSteps = roll;
  isMoving = true;

  if (diceBtn) diceBtn.disabled = true;
  if (cardBtn) cardBtn.disabled = true;
  setMessageWithTap(`🎲 ${p.name} のサイコロ出目：${remainingSteps}！ 移動中…`, null);

  setTimeout(movePlayerStep, 350);
}

function getBranchAtMainNode(mainId) {
  return branchRoutes.find(b => {
    if (b.startMainId !== mainId) return false;
    if (b.kind === "milkyway" && !isNightMode) return false;
    return true;
  }) || null;
}

function applyBranchSelection(choice, branchDef) {
  const p = getActivePlayer();
  if (!p || !branchDef) return;

  branchPromptHandledAtNode = p.position;

  if (choice === "branch" && branchDef.subNodeIds && branchDef.subNodeIds.length > 0) {
    // 分岐ルートの最初のサブマスへ1歩進む
    p.position = branchDef.subNodeIds[0];
    remainingSteps--;
    setMessageWithTap(`🪧 ${p.name} は『${branchDef.name}』へ進んだ！（残り${remainingSteps}マス）`, null);
  } else {
    // 通常ルートへ1歩進む
    p.position = (p.position + 1) % MAIN_NODES_COUNT;
    remainingSteps--;
    setMessageWithTap(`➡️ ${p.name} は通常ルートを進んだ！（残り${remainingSteps}マス）`, null);
  }

  if (checkDelivery()) return;

  if (remainingSteps > 0) {
    setTimeout(movePlayerStep, 260);
  } else {
    setTimeout(finishPlayerTurn, 260);
  }
}

function movePlayerStep() {
  if (!isMatchActive) return;
  const p = getActivePlayer();
  if (!isMoving || !p) return;

  if (remainingSteps <= 0) {
    finishPlayerTurn();
    return;
  }

  const currentNode = boardNodes[p.position];

  // 分岐地点にいて、まだこのマスで分岐選択をしていない場合
  if (currentNode && currentNode.type === "branch" && branchPromptHandledAtNode !== p.position) {
    const branchDef = getBranchAtMainNode(p.position);
    if (branchDef) {
      if (p.isRemote) {
        broadcastEventToGuests({
          type: "OPEN_REMOTE_MODAL",
          targetPlayerIndex: p.id,
          modal: "branch",
          branchDef
        });
      } else {
        showBranchChoice(branchDef);
      }
      return;
    }
  }

  // 1マス先へ進む（サブマスならサブマスの次へ、メインならメインの次へ）
  p.position = currentNode ? currentNode.nextNodeId : ((p.position + 1) % MAIN_NODES_COUNT);
  remainingSteps--;

  if (checkDelivery()) return;

  if (remainingSteps > 0) {
    setTimeout(movePlayerStep, 260);
  } else {
    setTimeout(finishPlayerTurn, 260);
  }
}

function finishPlayerTurn() {
  if (!isMatchActive) return;
  const p = getActivePlayer();
  isMoving = false;
  turnStartedByDice = false;
  remainingSteps = 0;
  if (!p) return;

  const node = boardNodes[p.position];

  if (node && node.type === "red") {
    let basePenalty = 200;
    let baseDamage = 25;
    const playerVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
    let penalty = Math.round(basePenalty * (1 - playerVeh.redCut));

    p.money = Math.max(0, p.money - penalty);
    let msg = `💥 ${p.name} が赤マスを踏んでしまった！ 所持金 -${penalty}円！`;

    if (p.hasProduct && p.product) {
      if (p.product.ignoreRed) {
        msg += ` （『${p.product.name}』の頑丈な効果で荷物ダメージ無効！）`;
      } else {
        let dmgMult = p.product.redRate || 1;
        let actualDmg = Math.round(baseDamage * dmgMult);
        p.itemHp = Math.max(0, p.itemHp - actualDmg);
        msg += ` 📦 『${p.product.name}』の耐久が ${actualDmg}% 減少！(残りHP:${p.itemHp}%)`;

        if (p.itemHp <= 0) {
          msg = `😱 赤マスの衝撃で『${p.product.name}』が完全に壊れてしまった…！`;
          p.hasProduct = false;
          p.product = null;
        }
      }
    }
    setMessageWithTap(msg, () => advanceNextTurnPlayer());
  } else if (node && node.type === "blue") {
    if (Math.random() < 0.65) {
      const q = TOTTORI_QUIZZES[Math.floor(Math.random() * TOTTORI_QUIZZES.length)];
      if (p.isRemote) {
        setMessageWithTap(`❓ ${p.name} が鳥取ご当地クイズに挑戦中！`, null);
        broadcastEventToGuests({
          type: "OPEN_REMOTE_MODAL",
          targetPlayerIndex: p.id,
          modal: "quiz",
          quiz: q
        });
      } else {
        openQuizModal(q);
      }
    } else {
      p.money += 300;
      setMessageWithTap(`✨ 青マス！ ${p.name} がボーナス 300円 を手に入れた！`, () => advanceNextTurnPlayer());
    }
  } else if (node && node.type === "card") {
    const newCard = getRandomCard();
    p.cards.push(newCard);
    setMessageWithTap(`🎴 カードマス！ ${p.name} が『${newCard.name}』を手に入れた！`, () => advanceNextTurnPlayer());
  } else if (node && node.type === "shop" && !nodeClosedThisTurn) {
    const pool = [...(shopItemsByArea[node.area] || shopItemsByArea["東部"])];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    currentShopLineup = pool.slice(0, 3);
    const titleStr = `🏪 ${node.municipality}のお店マス (${node.area})`;

    if (p.isRemote) {
      setMessageWithTap(`🏪 ${p.name} が ${node.municipality}のお店で特産品を選んでいます…`, null);
      broadcastEventToGuests({
        type: "OPEN_REMOTE_MODAL",
        targetPlayerIndex: p.id,
        modal: "shop",
        title: titleStr,
        lineup: currentShopLineup
      });
    } else {
      openShopScreen(titleStr);
    }
    return;
  } else if (node && node.type === "garage" && !nodeClosedThisTurn) {
    const titleStr = `🔧 ${node.municipality}・${node.spotName || "車庫マス"}`;
    if (p.isRemote) {
      setMessageWithTap(`🔧 ${p.name} が ${node.spotName || "車庫"} で乗り物を整備しています…`, null);
      broadcastEventToGuests({
        type: "OPEN_REMOTE_MODAL",
        targetPlayerIndex: p.id,
        modal: "garage",
        title: titleStr
      });
    } else {
      openGarageScreen(titleStr);
    }
    return;
  } else {
    advanceNextTurnPlayer();
  }
}

function checkDelivery() {
  const p = getActivePlayer();
  if (!p || p.isBot || !p.mission || p.mission.completed) return false;
  const node = boardNodes[p.position];

  if (node && node.id === p.mission.destinationNodeId) {
    if (!p.hasProduct || !p.product) return false;

    let earnedReward = p.mission.reward;
    earnedReward = Math.round(earnedReward * (0.5 + (p.itemHp / 200)));

    if (p.product.limitTurns && p.turnsHeld > p.product.limitTurns) {
      if (p.product.expireZero) {
        earnedReward = 0;
      } else {
        earnedReward = Math.round(earnedReward * 0.5);
      }
    }

    p.mission.completed = true;
    p.deliverCount++;
    p.earned += earnedReward;
    p.money += earnedReward;

    if (!p.isRemote) {
      saveData.totalDeliveries++;
      persistSaveData();
    }

    const qualityNote = (p.product.limitTurns && p.turnsHeld > p.product.limitTurns)
      ? "⚠️期限オーバー減額"
      : `荷物品質:${p.itemHp}%`;

    p.hasProduct = false;
    p.product = null;

    isMoving = false;
    const stepsLeftAfterDelivery = remainingSteps;

    setMessageWithTap(`🎉 ${p.name} 配達成功！ (${qualityNote}) 報酬 ${earnedReward.toLocaleString()}円を獲得！`, () => {
      createMissionForPlayer(p);
      if (stepsLeftAfterDelivery > 0) {
        remainingSteps = stepsLeftAfterDelivery;
        isMoving = true;
        setTimeout(movePlayerStep, 260);
      } else {
        finishPlayerTurn();
      }
    });
    return true;
  }
  return false;
}

// ========================================
// 12. ターン進行 ＆ 難易度対応Bot AI（分岐ルート走行対応）
// ========================================
function checkNightModeToggle() {
  if (currentTurn >= 12 && !isNightMode) {
    isNightMode = true;
    document.body.classList.add("night-mode");
    setMessageWithTap(`🌌 12ターン目！「星取県（夜モード）」突入！ 琴浦・北栄から「天の川超特急ルート」が開通したよ！`, null);
  }
}

function advanceNextTurnPlayer() {
  if (!isMatchActive) return;

  turnPlayerIndex++;
  if (turnPlayerIndex >= players.length) {
    turnPlayerIndex = 0;
    currentTurn++;
    checkNightModeToggle();
    if (currentTurn > MAX_TURNS) {
      endGame();
      return;
    }
  }

  const nextP = getActivePlayer();
  if (!nextP) return;

  if (nextP.hasProduct && nextP.product) {
    nextP.turnsHeld++;
    if (nextP.product.limitTurns && nextP.turnsHeld > nextP.product.limitTurns && nextP.product.expireZero) {
      if (!nextP.isBot) {
        setMessageWithTap(`😱 制限時間オーバー！${nextP.name}の『${nextP.product.name}』が冷めてしまい売り物にならなくなった…`, () => {
          nextP.hasProduct = false;
          nextP.product = null;
          beginActivePlayerTurn();
        });
        return;
      } else {
        nextP.hasProduct = false;
        nextP.product = null;
      }
    }
  }

  beginActivePlayerTurn();
}

function beginActivePlayerTurn() {
  if (!isMatchActive) return;
  const p = getActivePlayer();
  if (!p) return;

  if (!p.isBot) {
    if (diceBtn) diceBtn.disabled = p.isRemote;
    if (cardBtn) cardBtn.disabled = p.isRemote;
    showMissionMessage(p);
  } else {
    startBotTurn(p);
  }
}

function startBotTurn(bot) {
  if (!isMatchActive) return;
  if (diceBtn) diceBtn.disabled = true;
  if (cardBtn) cardBtn.disabled = true;

  const diffCfg = BOT_DIFFICULTY_CONFIG[currentBotDifficulty] || BOT_DIFFICULTY_CONFIG.normal;
  setMessageWithTap(`🤖 ${bot.name}（${diffCfg.label}）のターン！ サイコロを振ります…`, null);

  setTimeout(() => {
    if (!isMatchActive) return;
    const botVeh = VEHICLE_DATA[bot.vehicleIndex] || VEHICLE_DATA[0];
    let roll = Math.floor(Math.random() * 6) + 1 + botVeh.movePlus + diffCfg.bonusDice;
    let stepsLeft = roll;

    setMessageWithTap(`🤖 ${bot.name} はサイコロで ${roll} を出した！`, null);

    function moveBotStep() {
      if (!isMatchActive) return;
      if (stepsLeft > 0) {
        const currNode = boardNodes[bot.position];
        // Botが分岐マスに差し掛かったら50%の確率で近道・天の川ルートに入る
        if (currNode && currNode.type === "branch") {
          const br = getBranchAtMainNode(bot.position);
          if (br && Math.random() < 0.55) {
            bot.position = br.subNodeIds[0];
            stepsLeft--;
            setTimeout(moveBotStep, 210);
            return;
          }
        }
        bot.position = currNode ? currNode.nextNodeId : ((bot.position + 1) % MAIN_NODES_COUNT);
        stepsLeft--;
        setTimeout(moveBotStep, 210);
      } else {
        const botNode = boardNodes[bot.position];
        let actionMsg = `🤖 ${bot.name} は ${botNode.municipality}（${botNode.spotName || botNode.type + "マス"}）に到着！`;

        if (botNode.type === "blue") {
          bot.money += 300;
          actionMsg += " ✨ ボーナス獲得！";
        } else if (botNode.type === "red") {
          let pen = Math.round(200 * (1 - botVeh.redCut));
          bot.money = Math.max(0, bot.money - pen);
          actionMsg += ` 💥 ペナルティ（-${pen}円）！`;
        } else if (botNode.type === "shop") {
          const areaItems = shopItemsByArea[botNode.area] || shopItemsByArea["東部"];
          const affordableItems = areaItems.filter(item => bot.money >= item.price);
          if (!bot.hasProduct && affordableItems.length > 0 && Math.random() < diffCfg.buyChance) {
            let selectedItem;
            if (diffCfg.preferHighReward) {
              affordableItems.sort((a, b) => b.reward - a.reward);
              selectedItem = affordableItems[0];
            } else {
              selectedItem = affordableItems[Math.floor(Math.random() * affordableItems.length)];
            }
            bot.money -= selectedItem.price;
            bot.hasProduct = true;
            bot.product = selectedItem;
            bot.turnsHeld = 0;
            unlockProductInZukan(selectedItem.id);
            actionMsg += ` 🏪 特産品『${selectedItem.name}』を仕入れた！`;
          }
        } else if (botNode.type === "garage") {
          const nextVehIndex = bot.vehicleIndex + 1;
          const nextVeh = VEHICLE_DATA[nextVehIndex];
          if (nextVeh && bot.money >= nextVeh.cost + diffCfg.upgradeBuffer) {
            bot.money -= nextVeh.cost;
            bot.vehicleIndex = nextVehIndex;
            actionMsg += ` 🔧 車庫で『${nextVeh.icon}${nextVeh.name}』にランクアップした！`;
          }
        }

        if (bot.hasProduct && Math.random() < diffCfg.deliverChance) {
          const deliveredItem = bot.product;
          bot.hasProduct = false;
          bot.deliverCount++;
          const botReward = deliveredItem ? deliveredItem.reward : 2000;
          bot.earned += botReward;
          bot.money += botReward;
          bot.product = null;
          actionMsg += ` 🎉 配達成功！ (${botReward.toLocaleString()}円GET)`;
        }

        setMessageWithTap(actionMsg, null);
        setTimeout(() => {
          if (isMatchActive) advanceNextTurnPlayer();
        }, 1450);
      }
    }

    moveBotStep();
  }, 650);
}

function endGame() {
  isMatchActive = false;
  if (diceBtn) diceBtn.disabled = true;
  if (cardBtn) cardBtn.disabled = true;

  saveData.totalGames++;
  persistSaveData();

  const ranking = [...players]
    .map(p => ({
      name: p.name,
      isBot: p.isBot,
      count: p.deliverCount,
      earned: p.earned,
      veh: (VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0]).name
    }))
    .sort((a, b) => b.earned - a.earned);

  if (netRole === "host") {
    broadcastEventToGuests({ type: "END_GAME", ranking });
  }

  showResultModalWithRanking(ranking);
}

function showResultModalWithRanking(ranking) {
  const top = ranking[0];
  if (winnerMessage && top) {
    winnerMessage.textContent = !top.isBot
      ? `🎉 ${top.name} の優勝！！ おめでとう！`
      : `😭 ${top.name} の勝ち！ 次回リベンジだ！`;
  }

  if (resultTableBody) {
    resultTableBody.innerHTML = ranking.map((r, index) => `
      <tr class="${index === 0 ? 'rank-1' : ''}">
        <td>${index + 1}位</td>
        <td>${r.isBot ? "🤖" : "👤"} ${r.name}</td>
        <td>${r.veh}</td>
        <td>${r.count}回</td>
        <td><strong>${r.earned.toLocaleString()}円</strong></td>
      </tr>
    `).join("");
  }

  if (resultScreen) resultScreen.removeAttribute("hidden");
}

function startNewMatch(customConfigs = null, roomLabel = "デリバリーバトル") {
  isMatchActive = true;
  currentTurn = 1;
  turnPlayerIndex = 0;
  isNightMode = false;
  isMoving = false;
  turnStartedByDice = false;
  remainingSteps = 0;
  branchPromptHandledAtNode = null;
  document.body.classList.remove("night-mode");

  const diffCfg = BOT_DIFFICULTY_CONFIG[currentBotDifficulty] || BOT_DIFFICULTY_CONFIG.normal;
  if (hudRoomLabel) hudRoomLabel.textContent = `${roomLabel} (${diffCfg.label})`;

  generateBoardNodes();
  createDefaultPlayers(customConfigs);
  players.forEach(p => createMissionForPlayer(p));

  if (netRole === "host") {
    hostConnections.forEach(hc => {
      if (hc.conn && hc.conn.open) {
        hc.conn.send({
          type: "START_MATCH",
          assignedIndex: hc.playerIndex,
          roomCode: currentRoomCode,
          boardNodes,
          players
        });
      }
    });
  }

  if (resultScreen) resultScreen.setAttribute("hidden", "true");
  if (roomScreen) roomScreen.setAttribute("hidden", "true");
  if (titleScreen) titleScreen.setAttribute("hidden", "true");

  beginActivePlayerTurn();
  resizeCanvas();
}

// ========================================
// 13. カード・クイズ・お店・車庫・図鑑・分岐選択モーダル
// ========================================
function getRandomCard() {
  const pool = [
    { id: "fixed", name: "🎯 マス指定カード", desc: "1〜6の好きな出目を選んで進める！" },
    { id: "dash", name: "🚀 ダッシュカード", desc: "サイコロを2個振って大移動できる！" },
    { id: "repair", name: "🛠️ お直しカード", desc: "運んでいる特産品のHPを50回復する！" }
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

function openCardScreen() {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!p || !isMyTurnToOperate() || !cardScreen || !cardList) return;
  cardList.innerHTML = "";

  if (!p.cards || p.cards.length === 0) {
    cardList.innerHTML = `<p style="text-align:center; color:#666; width:100%;">持っているカードはありません。</p>`;
  } else {
    p.cards.forEach((card, index) => {
      const cardEl = document.createElement("div");
      cardEl.className = "shop-product";
      const canUse = !isMoving && !turnStartedByDice;

      cardEl.innerHTML = `
        <h2>${card.name}</h2>
        <div class="product-art">🎴</div>
        <div class="product-desc">${card.desc}</div>
        <button class="shop-buy" ${canUse ? "" : "disabled"}>使う</button>
      `;

      const buyBtn = cardEl.querySelector(".shop-buy");
      if (buyBtn && canUse) {
        buyBtn.addEventListener("click", () => useCard(index));
      }
      cardList.appendChild(cardEl);
    });
  }
  cardScreen.removeAttribute("hidden");
}

function useCard(index) {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!p) return;
  const card = p.cards[index];
  if (!card) return;

  let stepsVal = null;
  if (card.id === "fixed") {
    let num = prompt("1〜6の中から進みたいマス数を半角数字で入力してください：", "3");
    let parsed = parseInt(num, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 6) parsed = 3;
    stepsVal = parsed;
  } else if (card.id === "dash") {
    let roll1 = Math.floor(Math.random() * 6) + 1;
    let roll2 = Math.floor(Math.random() * 6) + 1;
    stepsVal = roll1 + roll2;
  }

  closeCardScreen();

  if (netRole === "guest") {
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_USE_CARD", index, forcedSteps: stepsVal });
    }
    return;
  }

  p.cards.splice(index, 1);

  if (card.id === "fixed" || card.id === "dash") {
    forcedSteps = stepsVal;
    if (card.id === "dash") {
      setMessageWithTap(`🚀 ダッシュカード発動！ 合計出目: ${forcedSteps}！`, () => executeRollDiceCore());
    } else {
      executeRollDiceCore();
    }
  } else if (card.id === "repair") {
    if (p.hasProduct) {
      p.itemHp = Math.min(100, p.itemHp + 50);
      setMessageWithTap(`🛠️ 特産品を修理した！ 耐久度がHP:${p.itemHp}%に回復！`, null);
    } else {
      setMessageWithTap(`🛠️ カードを使ったが、運んでいる特産品がなかった！`, null);
    }
  }
}

function closeCardScreen() {
  if (cardScreen) cardScreen.setAttribute("hidden", "true");
}

function openQuizModal(customQuiz = null) {
  const q = customQuiz || TOTTORI_QUIZZES[Math.floor(Math.random() * TOTTORI_QUIZZES.length)];
  if (quizQuestionText) quizQuestionText.textContent = q.question;
  if (quizOptionsContainer) {
    quizOptionsContainer.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-btn";
      btn.textContent = opt;
      btn.onclick = () => {
        if (quizScreen) quizScreen.setAttribute("hidden", "true");
        if (netRole === "guest") {
          if (guestConnection && guestConnection.open) {
            guestConnection.send({ type: "ACTION_ANSWER_QUIZ", selected: idx + 1, correct: q.answer });
          }
        } else {
          answerQuiz(idx + 1, q.answer);
        }
      };
      quizOptionsContainer.appendChild(btn);
    });
  }
  if (quizScreen) quizScreen.removeAttribute("hidden");
}

function answerQuiz(selected, correct) {
  const p = getActivePlayer();
  if (quizScreen) quizScreen.setAttribute("hidden", "true");
  if (selected === correct) {
    if (p) p.money += 300;
    setMessageWithTap(`🎉 ${p ? p.name : ""} クイズ大正解！ ボーナス 300円 を獲得！`, () => advanceNextTurnPlayer());
  } else {
    setMessageWithTap(`😭 残念！ 正解は 【${correct}番】 でした！`, () => advanceNextTurnPlayer());
  }
}

let currentShopLineup = [];

function openShopScreen(customTitle = null) {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!shopScreen || !p) return;
  if (shopTitle && customTitle) shopTitle.textContent = customTitle;

  shopScreen.removeAttribute("hidden");
  if (shopMoney) shopMoney.textContent = `${p.money}円`;
  renderShopProducts();
}

function renderShopProducts() {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!shopProductsContainer || !p) return;
  shopProductsContainer.innerHTML = "";

  currentShopLineup.forEach(item => {
    const card = document.createElement("div");
    card.className = "shop-product";
    const canBuy = p.money >= item.price && !p.hasProduct;

    card.innerHTML = `
      <h2>${item.name}</h2>
      <div class="product-art">${item.icon}</div>
      <div class="product-desc">${item.desc}</div>
      <div class="product-price">🪙 ${item.price}円</div>
      <button class="shop-buy" ${canBuy ? "" : "disabled"}>
        ${p.hasProduct ? "所持中" : (p.money < item.price ? "所持金不足" : "仕入れる")}
      </button>
    `;
    const buyBtn = card.querySelector(".shop-buy");
    if (buyBtn && canBuy) buyBtn.addEventListener("click", () => buyProduct(item));
    shopProductsContainer.appendChild(card);
  });
}

function buyProduct(item) {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!p || p.money < item.price || p.hasProduct) return;

  unlockProductInZukan(item.id);

  if (netRole === "guest") {
    p.money -= item.price;
    p.hasProduct = true;
    p.product = item;
    if (shopMoney) shopMoney.textContent = `${p.money}円`;
    renderShopProducts();
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_BUY_PRODUCT", item });
    }
    return;
  }

  p.money -= item.price;
  p.hasProduct = true;
  p.product = item;
  p.itemHp = 100;
  p.turnsHeld = 0;

  createMissionForPlayer(p);
  if (shopMoney) shopMoney.textContent = `${p.money}円`;
  renderShopProducts();
}

function closeShopScreen() {
  if (shopScreen) shopScreen.setAttribute("hidden", "true");
  if (netRole === "guest") {
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_CLOSE_SHOP" });
    }
    return;
  }
  nodeClosedThisTurn = true;
  advanceNextTurnPlayer();
}

function openGarageScreen(customTitle = null) {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!garageScreen || !p) return;
  if (garageTitle && customTitle) garageTitle.textContent = customTitle;
  garageScreen.removeAttribute("hidden");
  if (garageMoney) garageMoney.textContent = `${p.money}円`;
  const curVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
  if (garageCurrentVehicle) garageCurrentVehicle.textContent = `${curVeh.icon} ${curVeh.name}`;
  renderGarageUpgrades();
}

function renderGarageUpgrades() {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!garageUpgradesContainer || !p) return;
  garageUpgradesContainer.innerHTML = "";
  VEHICLE_DATA.forEach((veh, index) => {
    const card = document.createElement("div");
    card.className = "shop-product";
    const isCurrent = p.vehicleIndex === index;
    const canUpgrade = !isCurrent && p.vehicleIndex < index && p.money >= veh.cost;

    card.innerHTML = `
      <h2>${veh.name}</h2>
      <div class="product-art">${veh.icon}</div>
      <div class="product-desc">${veh.desc}</div>
      <div class="product-price">${veh.cost === 0 ? "無料" : `🪙 ${veh.cost}円`}</div>
      <button class="shop-buy" ${canUpgrade ? "" : "disabled"}>
        ${isCurrent ? "使用中" : (p.vehicleIndex > index ? "所有済み" : (p.money < veh.cost ? "所持金不足" : "ランクアップ"))}
      </button>
    `;
    const buyBtn = card.querySelector(".shop-buy");
    if (buyBtn && canUpgrade) buyBtn.addEventListener("click", () => buyVehicleUpgrade(index, veh));
    garageUpgradesContainer.appendChild(card);
  });
}

function buyVehicleUpgrade(index, veh) {
  const p = players[myPlayerIndex] || getActivePlayer();
  if (!p || p.money < veh.cost || p.vehicleIndex >= index) return;

  if (netRole === "guest") {
    p.money -= veh.cost;
    p.vehicleIndex = index;
    const curVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
    if (garageMoney) garageMoney.textContent = `${p.money}円`;
    if (garageCurrentVehicle) garageCurrentVehicle.textContent = `${curVeh.icon} ${curVeh.name}`;
    renderGarageUpgrades();
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_BUY_GARAGE", index });
    }
    return;
  }

  p.money -= veh.cost;
  p.vehicleIndex = index;
  const curVeh = VEHICLE_DATA[p.vehicleIndex] || VEHICLE_DATA[0];
  if (garageMoney) garageMoney.textContent = `${p.money}円`;
  if (garageCurrentVehicle) garageCurrentVehicle.textContent = `${curVeh.icon} ${curVeh.name}`;
  renderGarageUpgrades();
}

function closeGarageScreen() {
  if (garageScreen) garageScreen.setAttribute("hidden", "true");
  if (netRole === "guest") {
    if (guestConnection && guestConnection.open) {
      guestConnection.send({ type: "ACTION_CLOSE_GARAGE" });
    }
    return;
  }
  nodeClosedThisTurn = true;
  advanceNextTurnPlayer();
}

function createBranchOverlay() {
  if (branchOverlay) return;
  branchOverlay = document.createElement("div");
  Object.assign(branchOverlay.style, {
    position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)",
    width: "min(380px, 90vw)", padding: "22px", background: "#fffdf0",
    border: "4px solid #35b8a0", borderRadius: "20px", textAlign: "center", zIndex: "9999",
    boxShadow: "0 10px 30px rgba(0,0,0,0.45)"
  });
  document.body.appendChild(branchOverlay);
}

function showBranchChoice(branchDef) {
  createBranchOverlay();
  branchOverlay.replaceChildren();

  const title = document.createElement("h2");
  title.style.margin = "0 0 8px";
  title.style.color = "#58351b";
  title.textContent = "🪧 二股の別れ道！";

  const sub = document.createElement("p");
  sub.style.fontSize = "13px";
  sub.style.color = "#666";
  sub.style.margin = "0 0 14px";
  sub.textContent = `残り ${remainingSteps} マス進めます。どちらの道を行く？`;

  const btnNormal = document.createElement("button");
  btnNormal.textContent = "➡️ 通常ルート（大通りを進む）";
  styleBranchBtn(btnNormal, "#2788ff");

  const isMilky = branchDef && branchDef.kind === "milkyway";
  const btnBranch = document.createElement("button");
  btnBranch.textContent = isMilky
    ? `🌌 ${branchDef.name}（超ショートカット！）`
    : `🌲 ${branchDef ? branchDef.name : "近道ルート"}（ショートカット！）`;
  styleBranchBtn(btnBranch, isMilky ? "#9c27b0" : "#ff8c32");

  branchOverlay.append(title, sub, btnNormal, btnBranch);

  const choose = (choice) => {
    closeBranchChoice();
    if (netRole === "guest") {
      if (guestConnection && guestConnection.open) {
        guestConnection.send({ type: "ACTION_BRANCH_CHOICE", choice, branchDef });
      }
    } else {
      applyBranchSelection(choice, branchDef);
    }
  };

  btnNormal.onclick = () => choose("normal");
  btnBranch.onclick = () => choose("branch");
}

function styleBranchBtn(btn, col) {
  Object.assign(btn.style, {
    display: "block", width: "100%", padding: "13px", margin: "8px 0",
    background: col, color: "#fff", border: "2px solid #fff",
    borderRadius: "12px", fontWeight: "bold", fontSize: "14px",
    boxShadow: "0 4px 0 rgba(0,0,0,0.25)", cursor: "pointer"
  });
}

function closeBranchChoice() {
  if (branchOverlay) { branchOverlay.remove(); branchOverlay = null; }
}

// 図鑑画面
function openZukanScreen() {
  if (!zukanGrid) return;
  zukanGrid.innerHTML = "";
  ALL_PRODUCTS_MASTER.forEach(item => {
    const isUnlocked = saveData.unlockedIds.includes(item.id);
    const card = document.createElement("div");
    card.className = `zukan-card ${isUnlocked ? "" : "locked"}`;

    if (isUnlocked) {
      card.innerHTML = `
        <div>
          <div class="zukan-img-box">
            <img src="${item.img}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <div class="zukan-emoji-fallback" style="display:none;">${item.icon}</div>
          </div>
          <h3 style="margin:4px 0; font-size:15px; color:#58351b;">${item.icon} ${item.name}</h3>
          <p style="margin:0; font-size:11px; color:#555; line-height:1.4; text-align:left;">${item.desc}</p>
        </div>
        <div>
          <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="zukan-link-btn">🔗 鳥取公式ガイドで詳しく見る</a>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div>
          <div class="zukan-img-box">
            <div class="zukan-emoji-fallback">❓</div>
          </div>
          <h3 style="margin:4px 0; font-size:15px; color:#777;">？？？？（${item.area}）</h3>
          <p style="margin:0; font-size:11px; color:#888; line-height:1.4;">${item.area}のお店マスで仕入れると、実物写真と詳しい解説が解放されるよ！</p>
        </div>
      `;
    }
    zukanGrid.appendChild(card);
  });
  if (zukanScreen) zukanScreen.removeAttribute("hidden");
}

// ========================================
// 14. オンラインルーム画面の操作（ホスト作成＆ゲスト参加）
// ========================================
function switchRoomTab(mode) {
  if (mode === "host") {
    if (tabCreateRoom) tabCreateRoom.classList.add("active");
    if (tabJoinRoom) tabJoinRoom.classList.remove("active");
    if (hostPanel) {
      hostPanel.removeAttribute("hidden");
      hostPanel.style.display = "block";
    }
    if (guestPanel) {
      guestPanel.setAttribute("hidden", "true");
      guestPanel.style.display = "none";
    }
  } else {
    if (tabJoinRoom) tabJoinRoom.classList.add("active");
    if (tabCreateRoom) tabCreateRoom.classList.remove("active");
    if (guestPanel) {
      guestPanel.removeAttribute("hidden");
      guestPanel.style.display = "block";
    }
    if (hostPanel) {
      hostPanel.setAttribute("hidden", "true");
      hostPanel.style.display = "none";
    }
    if (startRoomGameBtn) {
      startRoomGameBtn.setAttribute("hidden", "true");
      startRoomGameBtn.style.display = "none";
    }
  }
}

function openRoomScreen() {
  cleanupNetwork();
  switchRoomTab("host");
  if (hostLobbyArea) {
    hostLobbyArea.setAttribute("hidden", "true");
    hostLobbyArea.style.display = "none";
  }
  if (startRoomGameBtn) {
    startRoomGameBtn.setAttribute("hidden", "true");
    startRoomGameBtn.style.display = "none";
  }
  if (guestStatusMsg) {
    guestStatusMsg.setAttribute("hidden", "true");
    guestStatusMsg.style.display = "none";
  }
  if (roomBotDiffSelect) roomBotDiffSelect.value = currentBotDifficulty;
  if (roomScreen) {
    roomScreen.removeAttribute("hidden");
    roomScreen.style.display = "flex";
  }
}

function updateHostLobbyUI() {
  if (!hostMemberList) return;
  hostMemberList.innerHTML = "";
  const botFallbackNames = ["トリピー号", "ラビィ号", "ラクダ号"];

  for (let i = 0; i < 4; i++) {
    const member = lobbyParticipants[i];
    const row = document.createElement("div");
    row.className = "room-member-item";
    if (member) {
      row.innerHTML = `
        <span>${i === 0 ? "👑 1P（あなた）" : `🌐 ${i + 1}P（通信参加）`}：<strong>${member.name}</strong></span>
        <span style="color:#2e7d32; font-size:12px;">● 接続OK</span>
      `;
    } else {
      const botName = botFallbackNames[i - 1] || `Bot${i}`;
      row.innerHTML = `
        <span style="color:#777;">🤖 ${i + 1}P（空き枠）：${botName}</span>
        <span style="color:#999; font-size:12px;">自動参加</span>
      `;
    }
    hostMemberList.appendChild(row);
  }

  const names = lobbyParticipants.map(m => m.name);
  hostConnections.forEach(hc => {
    if (hc.conn && hc.conn.open) {
      hc.conn.send({ type: "LOBBY_UPDATE", roomCode: currentRoomCode, names });
    }
  });
}

function createHostRoom() {
  cleanupNetwork();
  netRole = "host";
  myPlayerIndex = 0;

  if (hostLobbyArea) {
    hostLobbyArea.removeAttribute("hidden");
    hostLobbyArea.style.display = "block";
  }
  if (roomCodeDisplay) roomCodeDisplay.textContent = "接続中...";

  if (typeof Peer === "undefined") {
    if (roomCodeDisplay) roomCodeDisplay.textContent = "通信制限";
    setStatusBox(
      hostStatusMsg,
      "⚠️ 通信ライブラリが読み込めませんでした。\n学校のWi-Fiの制限で外部通信がブロックされている可能性があります。スマホのテザリングや自宅Wi-Fiで試してみてください！",
      true
    );
    return;
  }

  const myName = (hostNameInput ? hostNameInput.value.trim() : "") || "ホスト";
  currentRoomCode = String(Math.floor(1000 + Math.random() * 9000));
  lobbyParticipants = [{ name: myName, isRemote: false, peerId: "host" }];

  setStatusBox(hostStatusMsg, "📡 通信サーバーに接続しています…（数秒お待ちください）", false);
  updateHostLobbyUI();

  const peerId = PEER_PREFIX + currentRoomCode;
  try {
    peerInstance = new Peer(peerId);
  } catch (e) {
    if (roomCodeDisplay) roomCodeDisplay.textContent = "エラー";
    setStatusBox(hostStatusMsg, "⚠️ 通信の初期化に失敗しました。ページを再読み込みしてください。", true);
    return;
  }

  let isOpened = false;
  connectTimeoutTimer = setTimeout(() => {
    if (!isOpened) {
      if (roomCodeDisplay) roomCodeDisplay.textContent = "接続不可";
      setStatusBox(
        hostStatusMsg,
        "⚠️ 通信サーバーへの接続がタイムアウトしました。\n学校のネットワーク設定で通信が制限されている可能性があります。別のWi-Fi（自宅やスマホのテザリング）なら通信対戦が可能です！",
        true
      );
    }
  }, 8000);

  peerInstance.on("open", () => {
    isOpened = true;
    if (connectTimeoutTimer) clearTimeout(connectTimeoutTimer);
    if (roomCodeDisplay) roomCodeDisplay.textContent = currentRoomCode;
    setStatusBox(
      hostStatusMsg,
      `✅ ルーム作成完了！他の端末から番号「${currentRoomCode}」を入力すると参加できます！\n（1人＋Botのままでも下のボタンですぐ出発できます）`,
      false
    );
    if (startRoomGameBtn) {
      startRoomGameBtn.removeAttribute("hidden");
      startRoomGameBtn.style.display = "inline-flex";
    }
  });

  peerInstance.on("connection", (conn) => {
    conn.on("data", (data) => handleHostIncomingAction(conn, data));
    conn.on("close", () => {
      const idx = hostConnections.findIndex(c => c.conn === conn);
      if (idx !== -1) {
        const removed = hostConnections[idx];
        hostConnections.splice(idx, 1);
        lobbyParticipants = lobbyParticipants.filter(p => p.peerId !== removed.peerId);
        if (!isMatchActive) updateHostLobbyUI();
      }
    });
  });

  peerInstance.on("error", (err) => {
    if (connectTimeoutTimer) clearTimeout(connectTimeoutTimer);
    if (roomCodeDisplay) roomCodeDisplay.textContent = "エラー";
    setStatusBox(
      hostStatusMsg,
      `⚠️ 通信エラー（${err.type}）が発生しました。\n学校のWi-Fi制限で通信が止められているか、電波が不安定です。別のWi-Fiで試すか、もう一度「部屋を作成する」を押してください。`,
      true
    );
  });
}

function joinGuestRoom() {
  const code = joinRoomCodeInput ? joinRoomCodeInput.value.trim() : "";
  if (!/^\d{4}$/.test(code)) {
    setStatusBox(guestStatusMsg, "⚠️ 4桁の半角数字でルーム番号を入力してください。", true);
    return;
  }

  if (typeof Peer === "undefined") {
    setStatusBox(
      guestStatusMsg,
      "⚠️ 通信ライブラリが読み込めませんでした。\n学校のWi-Fi制限で外部通信がブロックされている可能性があります。",
      true
    );
    return;
  }

  const myName = (guestNameInput ? guestNameInput.value.trim() : "") || "ゲスト";

  cleanupNetwork();
  netRole = "guest";
  currentRoomCode = code;

  setStatusBox(guestStatusMsg, `📡 ルーム #${code} を探しています…（数秒お待ちください）`, false);

  try {
    peerInstance = new Peer();
  } catch (e) {
    setStatusBox(guestStatusMsg, "⚠️ 通信の初期化に失敗しました。", true);
    return;
  }

  let isConnected = false;
  connectTimeoutTimer = setTimeout(() => {
    if (!isConnected) {
      setStatusBox(
        guestStatusMsg,
        `⚠️ ルーム #${code} に接続できませんでした。\n・番号が間違っていないか\n・学校のWi-Fi制限で通信が止められていないか\nを確認してください。`,
        true
      );
    }
  }, 8000);

  peerInstance.on("open", () => {
    const conn = peerInstance.connect(PEER_PREFIX + code, { reliable: true });
    guestConnection = conn;

    conn.on("open", () => {
      isConnected = true;
      if (connectTimeoutTimer) clearTimeout(connectTimeoutTimer);
      conn.send({ type: "JOIN_REQUEST", name: myName });
    });

    conn.on("data", (data) => {
      if (data.type === "JOIN_REJECTED") {
        setStatusBox(guestStatusMsg, `❌ 参加できませんでした：${data.reason}`, true);
      } else {
        handleGuestIncomingData(data);
      }
    });

    conn.on("close", () => {
      if (isMatchActive) {
        alert("ホストとの通信が切断されました。ホーム画面に戻ります。");
        returnToHomeScreen(true);
      } else {
        setStatusBox(guestStatusMsg, "⚠️ ホストとの接続が切れました。", true);
      }
    });
  });

  peerInstance.on("error", () => {
    if (connectTimeoutTimer) clearTimeout(connectTimeoutTimer);
    setStatusBox(
      guestStatusMsg,
      `❌ ルーム #${code} が見つかりませんでした。番号が合っているか確認してください。`,
      true
    );
  });
}

function setBotDifficulty(diff) {
  if (!BOT_DIFFICULTY_CONFIG[diff]) return;
  currentBotDifficulty = diff;
  diffBtns.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.diff === diff);
  });
  if (roomBotDiffSelect) roomBotDiffSelect.value = diff;
}

// ========================================
// 15. イベントリスナー＆起動処理
// ========================================
if (tapHint) tapHint.style.display = "none";
createZoomToggleButton();
loadSaveData();

diffBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    setBotDifficulty(btn.dataset.diff);
  });
});

let lastMatchConfigs = null;
let lastRoomLabel = "デリバリーバトル";

if (startGameBtn) {
  startGameBtn.addEventListener("click", () => {
    cleanupNetwork();
    netRole = "local";
    myPlayerIndex = 0;
    lastMatchConfigs = null;
    lastRoomLabel = "ひとりモード";
    startNewMatch(null, lastRoomLabel);
  });
}

if (roomMenuBtn) roomMenuBtn.addEventListener("click", openRoomScreen);
if (roomCloseBtn) roomCloseBtn.addEventListener("click", () => { cleanupNetwork(); roomScreen && roomScreen.setAttribute("hidden", "true"); });
if (roomReturnBtn) roomReturnBtn.addEventListener("click", () => { cleanupNetwork(); roomScreen && roomScreen.setAttribute("hidden", "true"); });
if (tabCreateRoom) tabCreateRoom.addEventListener("click", () => switchRoomTab("host"));
if (tabJoinRoom) tabJoinRoom.addEventListener("click", () => switchRoomTab("guest"));
if (openHostRoomBtn) openHostRoomBtn.addEventListener("click", createHostRoom);
if (joinRoomBtn) joinRoomBtn.addEventListener("click", joinGuestRoom);

if (startRoomGameBtn) {
  startRoomGameBtn.addEventListener("click", () => {
    if (netRole !== "host") return;
    if (roomBotDiffSelect) {
      setBotDifficulty(roomBotDiffSelect.value);
    }
    const botFallbackNames = ["トリピー号", "ラビィ号", "ラクダ号"];
    const configs = [];
    for (let i = 0; i < 4; i++) {
      const m = lobbyParticipants[i];
      if (m) {
        configs.push({ name: m.name, isBot: false, isRemote: m.isRemote });
      } else {
        configs.push({ name: botFallbackNames[i - 1] || `Bot${i}`, isBot: true, isRemote: false });
      }
    }
    lastMatchConfigs = configs;
    lastRoomLabel = `ルーム #${currentRoomCode}`;
    startNewMatch(lastMatchConfigs, lastRoomLabel);
  });
}

if (howtoBtn) howtoBtn.addEventListener("click", () => howtoScreen && howtoScreen.removeAttribute("hidden"));
if (howtoCloseBtn) howtoCloseBtn.addEventListener("click", () => howtoScreen && howtoScreen.setAttribute("hidden", "true"));
if (howtoReturnBtn) howtoReturnBtn.addEventListener("click", () => howtoScreen && howtoScreen.setAttribute("hidden", "true"));

if (zukanBtn) zukanBtn.addEventListener("click", openZukanScreen);
if (zukanCloseBtn) zukanCloseBtn.addEventListener("click", () => zukanScreen && zukanScreen.setAttribute("hidden", "true"));
if (zukanReturnBtn) zukanReturnBtn.addEventListener("click", () => zukanScreen && zukanScreen.setAttribute("hidden", "true"));

if (shopCloseBtn) shopCloseBtn.addEventListener("click", closeShopScreen);
if (shopReturnBtn) shopReturnBtn.addEventListener("click", closeShopScreen);
if (garageCloseBtn) garageCloseBtn.addEventListener("click", closeGarageScreen);
if (garageReturnBtn) garageReturnBtn.addEventListener("click", closeGarageScreen);

if (cardBtn) cardBtn.addEventListener("click", openCardScreen);
if (cardCloseBtn) cardCloseBtn.addEventListener("click", closeCardScreen);
if (cardReturnBtn) cardReturnBtn.addEventListener("click", closeCardScreen);

if (replayBtn) {
  replayBtn.addEventListener("click", () => {
    if (netRole === "guest") {
      alert("ホストが次のゲームを開始するのを待っています。");
      return;
    }
    startNewMatch(lastMatchConfigs, lastRoomLabel);
  });
}

if (restartBtn) {
  restartBtn.addEventListener("click", () => {
    returnToHomeScreen(true);
  });
}

if (diceBtn) diceBtn.addEventListener("click", rollDice);
window.addEventListener("resize", resizeCanvas);

const mapImage = new Image();
mapImage.onload = () => {
  MAP_WIDTH = mapImage.naturalWidth || BASE_MAP_WIDTH;
  MAP_HEIGHT = mapImage.naturalHeight || BASE_MAP_HEIGHT;
  mapLoaded = true;
  resizeCanvas();
};
mapImage.src = "map.png";

generateBoardNodes();
createDefaultPlayers();
resizeCanvas();
gameLoop();
