(function (global) {
  'use strict';

  /** @type {readonly string[]} */
  const FEELING_SUBJECTS = ['パパ', 'ママ', 'せんせい', 'ともだち'];

  /**
   * 現在の主語以外からランダムに主語を選ぶ
   * @param {string} [exclude]
   * @returns {string}
   */
  function pickRandomSubject(exclude) {
    const candidates = exclude
      ? FEELING_SUBJECTS.filter(function (s) { return s !== exclude; })
      : FEELING_SUBJECTS;
    const pool = candidates.length > 0 ? candidates : FEELING_SUBJECTS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * 6作品＋きもちのことばデータ
   * characters の各要素は純粋なひらがな（＋長音「ー」のみ）で統一。
   * カタカナ表示時は toKatakana() で全文字を確実にカタカナへ変換する。
   */
  const SERIES = [
    {
      id: 'pokemon',
      label: 'ポケモン',
      fromText: 'ポケモン より',
      badgeColor: '#f59e0b',
      characters: [
        'ぴかちゅう',
        'いーぶい',
        'にゃおは',
        'ほげーた',
        'くわっす',
        'ぽっちゃま',
        'かびごん',
        'めたもん',
        'りざーどん',
        'げんがー',
        'ぷりん',
        'ぴちゅー',
        'るかりお',
        'にんふぃあ',
        'みみっきゅ',
        'ででんね',
        'ぱも',
        'みゅう',
        'こだっく',
        'ふしぎだね',
        'ひとかげ',
        'ぜにがめ',
        'やどん',
        'とげぴー',
        'もくろー',
        'げっこうが',
        'わんぱち',
        'かいりゅう',
        'れっくうざ'
      ]
    },
    {
      id: 'sanrio',
      label: 'サンリオ',
      fromText: 'サンリオ より',
      badgeColor: '#fb7185',
      characters: [
        'はろーきてぃ',
        'まいめろでぃ',
        'くろみ',
        'しなもろーる',
        'ぽむぽむぷりん',
        'ぽちゃっこ',
        'けろけろけろっぴ',
        'ばつまる',
        'はんぎょどん',
        'たきしーどさむ',
        'ぐでたま',
        'こぎみゅん',
        'きき',
        'らら',
        'うぃっしゅみーめる',
        'あひるのぺっくる',
        'ぼんぼんりぼん',
        'まるもふびより',
        'はなまるおばけ',
        'うさはな',
        'きりみちゃん',
        'ころころくりりん',
        'しゅがーばにーず'
      ]
    },
    {
      id: 'sanx',
      label: 'サンエックスユニバース',
      fromText: 'サンエックスユニバース より',
      badgeColor: '#f97316',
      characters: [
        'りらっくま',
        'こりらっくま',
        'きいろいとり',
        'ちゃいろいこぐま',
        'しろくま',
        'ぺんぎん',
        'とんかつ',
        'ねこ',
        'とかげ',
        'えびふらいのしっぽ',
        'たれぱんだ',
        'こげぱん',
        'まめごま',
        'じんべえさん',
        'ころころころにゃん',
        'ぽかんとたん',
        'しゅがーここむー',
        'いしよわちゃん',
        'たぴおか',
        'ふろしき',
        'ざっそう',
        'あふろけん',
        'みかんぼうや'
      ]
    },
    {
      id: 'zorori',
      label: 'かいけつゾロリ',
      fromText: 'かいけつゾロリ より',
      badgeColor: '#ea580c',
      characters: [
        'ぞろり',
        'いしし',
        'のしし',
        'ぶるる',
        'こぶる',
        'あーさー',
        'えるぜ',
        'ねりー',
        'びーと',
        'みゃん',
        'ぞろりーぬ',
        'いぬたく'
      ]
    },
    {
      id: 'precure',
      label: '名探偵プリキュア！',
      fromText: '名探偵プリキュア！ より',
      badgeColor: '#ec4899',
      characters: [
        'きゅああんさー',
        'きゅあみすてぃっく',
        'きゅあえくれーる',
        'きゅああるかな',
        'あけちあんな',
        'こばやしみくる',
        'ほわくれあ',
        'もりあるるか',
        'ぽちたん',
        'しゅしゅたん',
        'ましゅたん',
        'まふるしょちょう',
        'じぇっとせんぱい'
      ]
    },
    {
      id: 'sunsun',
      label: 'サンサンキッズTV',
      fromText: 'サンサンキッズTV より',
      badgeColor: '#eab308',
      characters: [
        'さんさん',
        'くもりん',
        'ぷりる',
        'のいず',
        'つくも',
        'びーびー',
        'ききりん',
        'そーだおじさん'
      ]
    },
    {
      id: 'kimochi',
      label: 'きもちのことば',
      fromText: 'きもちのことば より',
      kind: 'feeling',
      badgeColor: '#f59e0b',
      characters: [
        { text: 'うれしい', emoji: '😄', example: '{s} と いっしょに いて うれしい！' },
        { text: 'たのしい', emoji: '😆', example: '{s} と あそぶ のは たのしいな！' },
        { text: 'かなしい', emoji: '😢', example: '{s}、きょうは ちょっと かなしいよ。' },
        { text: 'さびしい', emoji: '🥺', example: '{s} が いないと さびしいな。' },
        { text: 'くやしい', emoji: '😣', example: '{s}、うまく できなくて くやしいよ！' },
        { text: 'はずかしい', emoji: '😳', example: '{s} に みられて ちょっと はずかしいな。' },
        { text: 'こわい', emoji: '😨', example: '{s}、くらい ところは こわいよ。' },
        { text: 'おこった', emoji: '😠', example: '{s}、いやな ことが あって おこったよ！' },
        { text: 'びっくり', emoji: '😲', example: '{s} の はなし を きいて びっくり した！' },
        { text: 'どきどき', emoji: '💓', example: '{s} の まえで どきどき するよ。' },
        { text: 'わくわく', emoji: '✨', example: '{s} と おでかけ できて わくわく する！' },
        { text: 'ほっとした', emoji: '😌', example: '{s} が そばに いて ほっとしたよ。' },
        { text: 'ねむい', emoji: '😴', example: '{s}、きょうは もう ねむいよ。' },
        { text: 'つかれた', emoji: '😮‍💨', example: '{s}、たくさん うごいて つかれたよ。' },
        { text: 'おいしい', emoji: '😋', example: '{s} と たべる ごはんは おいしいね！' },
        { text: 'だいすき', emoji: '🥰', example: '{s} の こと が だいすき だよ！' },
        { text: 'ありがとう', emoji: '🙏', example: '{s}、いつも ありがとう！' },
        { text: 'ごめんね', emoji: '🙇', example: '{s}、さっきは ごめんね。' },
        { text: 'やさしい', emoji: '😊', example: '{s} は いつも やさしいね。' },
        { text: 'むずかしい', emoji: '', example: '{s}、この もんだい は むずかしいよ。' },
        { text: 'かんたん', emoji: '', example: '{s}、これなら かんたん に できるよ！' },
        { text: 'もやもや', emoji: '', example: '{s}、なんだか きもちが もやもや するよ。' },
        { text: 'いらいら', emoji: '', example: '{s}、うまく いかなくて いらいら するよ。' },
        { text: 'がんばった', emoji: '', example: '{s}、きょうも たくさん がんばったよ！' },
        { text: 'おもしろい', emoji: '', example: '{s} が おしえてくれた のは おもしろいね！' },
        { text: 'ふしぎ', emoji: '', example: '{s}、これって なんだか ふしぎ だね！' },
        { text: 'すっきり', emoji: '', example: '{s} に はなしたら きもちが すっきり した！' }
      ]
    },
    {
      id: 'kanji1',
      label: '1ねんせい の かんじ',
      fromText: '1ねんせい の かんじ より',
      kind: 'kanji',
      badgeColor: '#0f766e',
      characters: [
        { text: '一', reading: 'いち・ひとつ', strokes: 1, emoji: '1️⃣', example: 'りんごが 一 つ あるよ。' },
        { text: '二', reading: 'に・ふたつ', strokes: 2, emoji: '2️⃣', example: 'みかんを 二 つ たべたよ。' },
        { text: '三', reading: 'さん・みっつ', strokes: 3, emoji: '3️⃣', example: 'いぬが 三 びき あそんでいるよ。' },
        { text: '四', reading: 'し・よっつ', strokes: 5, emoji: '4️⃣', example: 'くるまの タイヤは 四 つ だよ。' },
        { text: '五', reading: 'ご・いつつ', strokes: 4, emoji: '5️⃣', example: 'ての ゆびは 五 ほん あるよ。' },
        { text: '六', reading: 'ろく・むっつ', strokes: 4, emoji: '6️⃣', example: 'あめを 六 こ もらったよ。' },
        { text: '七', reading: 'なな・しち', strokes: 2, emoji: '7️⃣', example: 'にじは 七 いろに ひかるよ。' },
        { text: '八', reading: 'はち・やっつ', strokes: 2, emoji: '8️⃣', example: 'たこの あしは 八 ほん あるよ。' },
        { text: '九', reading: 'きゅう・ここのつ', strokes: 2, emoji: '9️⃣', example: 'よる 九 じに ねるよ。' },
        { text: '十', reading: 'じゅう・とお', strokes: 2, emoji: '🔟', example: 'りょうての ゆびは 十 ぽん だよ。' },
        { text: '百', reading: 'ひゃく', strokes: 6, emoji: '💯', example: 'テストで 百 てん とったよ！' },
        { text: '千', reading: 'せん', strokes: 3, emoji: '', example: 'おりづるを 千 ば おるよ。' },
        { text: '円', reading: 'えん', strokes: 4, emoji: '🪙', example: 'ひゃく 円 で おかしを かったよ。' },
        { text: '上', reading: 'うえ・あがる', strokes: 3, emoji: '⬆️', example: 'つくえの 上 に ほんが あるよ。' },
        { text: '下', reading: 'した・さがる', strokes: 3, emoji: '⬇️', example: 'いすの 下 に ボールが あるよ。' },
        { text: '左', reading: 'ひだり', strokes: 5, emoji: '⬅️', example: '左 の てを あげてみよう！' },
        { text: '右', reading: 'みぎ', strokes: 5, emoji: '➡️', example: '右 の てで えんぴつを もつよ。' },
        { text: '中', reading: 'なか', strokes: 4, emoji: '', example: 'はこの 中 に なにが あるかな？' },
        { text: '大', reading: 'おおきい', strokes: 3, emoji: '', example: 'ぞうは とっても 大 きいね！' },
        { text: '小', reading: 'ちいさい', strokes: 3, emoji: '', example: 'ありは 小 さくて かわいいね。' },
        { text: '日', reading: 'ひ・にち', strokes: 4, emoji: '☀️', example: 'きょうは いい 日 だね！' },
        { text: '月', reading: 'つき・がつ', strokes: 4, emoji: '🌙', example: 'よぞらに まるい 月 が みえるよ。' },
        { text: '火', reading: 'ひ・か', strokes: 4, emoji: '🔥', example: 'キャンプの 火 は あたたかいね。' },
        { text: '水', reading: 'みず', strokes: 4, emoji: '💧', example: 'つめたい 水 を ごくごく のんだよ。' },
        { text: '木', reading: 'き', strokes: 4, emoji: '🌳', example: 'こうえんに おおきな 木 が あるよ。' },
        { text: '金', reading: 'きん・かね', strokes: 8, emoji: '🥇', example: 'ぴかぴかの 金 メダルが ほしいな！' },
        { text: '土', reading: 'つち・ど', strokes: 3, emoji: '', example: '土 の なかに たねを うえたよ。' },
        { text: '山', reading: 'やま', strokes: 3, emoji: '⛰️', example: 'たかい 山 に のぼったよ。' },
        { text: '川', reading: 'かわ', strokes: 3, emoji: '🏞️', example: 'きれいな 川 で さかなを みたよ。' },
        { text: '田', reading: 'た', strokes: 5, emoji: '🌾', example: '田 んぼに いねが たくさん あるよ。' },
        { text: '空', reading: 'そら', strokes: 8, emoji: '🌤️', example: 'あおい 空 に くもが うかんでいるよ。' },
        { text: '雨', reading: 'あめ', strokes: 8, emoji: '☔', example: '雨 が ふったら かさを さすよ。' },
        { text: '天', reading: 'てん', strokes: 4, emoji: '☀️', example: 'きょうは いい 天 きだね！' },
        { text: '気', reading: 'き', strokes: 6, emoji: '✨', example: 'げん 気 に あいさつ しよう！' },
        { text: '夕', reading: 'ゆう', strokes: 3, emoji: '🌆', example: '夕 がたに そらが あかくなるよ。' },
        { text: '林', reading: 'はやし', strokes: 8, emoji: '🌲', example: '林 の なかを おさんぽ したよ。' },
        { text: '森', reading: 'もり', strokes: 12, emoji: '🌳', example: '森 の なかには どうぶつが すんでいるよ。' },
        { text: '花', reading: 'はな', strokes: 7, emoji: '🌸', example: 'きれいな 花 が さいたよ！' },
        { text: '草', reading: 'くさ', strokes: 9, emoji: '🌿', example: 'みどりの 草 が たくさん はえているよ。' },
        { text: '竹', reading: 'たけ', strokes: 6, emoji: '🎋', example: 'パンダは 竹 の はっぱが だいすきだよ。' },
        { text: '石', reading: 'いし', strokes: 5, emoji: '🪨', example: 'かわらで まるい 石 を ひろったよ。' },
        { text: '虫', reading: 'むし', strokes: 6, emoji: '🐞', example: 'くさむらで 虫 を みつけたよ！' },
        { text: '貝', reading: 'かい', strokes: 7, emoji: '🐚', example: 'うみべで きれいな 貝 がらを ひろったよ。' },
        { text: '犬', reading: 'いぬ', strokes: 4, emoji: '🐶', example: 'かわいい 犬 が わんわん ないているよ。' },
        { text: '人', reading: 'ひと', strokes: 2, emoji: '🧑', example: 'やさしい 人 に なりたいな。' },
        { text: '男', reading: 'おとこ', strokes: 7, emoji: '👦', example: '男 の こが げんきに はしっているよ。' },
        { text: '女', reading: 'おんな', strokes: 3, emoji: '👧', example: '女 の こが うたを うたっているよ。' },
        { text: '子', reading: 'こ', strokes: 3, emoji: '🧒', example: 'ねこの 子 が すやすや ねているよ。' },
        { text: '目', reading: 'め', strokes: 5, emoji: '👀', example: 'よく 目 を あけて みてみよう！' },
        { text: '耳', reading: 'みみ', strokes: 6, emoji: '👂', example: 'うさぎの 耳 は ながいね。' },
        { text: '口', reading: 'くち', strokes: 3, emoji: '👄', example: 'おおきな 口 を あけて わらったよ。' },
        { text: '手', reading: 'て', strokes: 4, emoji: '✋', example: 'ごはんの まえに 手 を あらおう！' },
        { text: '足', reading: 'あし', strokes: 7, emoji: '🦶', example: '足 を そろえて くつを ぬぐよ。' },
        { text: '力', reading: 'ちから', strokes: 2, emoji: '💪', example: '力 を あわせて がんばろう！' },
        { text: '赤', reading: 'あか', strokes: 7, emoji: '🔴', example: '赤 い りんごが おいしそう！' },
        { text: '青', reading: 'あお', strokes: 8, emoji: '🔵', example: '青 い うみが ひろがっているよ。' },
        { text: '白', reading: 'しろ', strokes: 5, emoji: '⚪', example: '白 い くもが ふわふわ うかんでいるよ。' },
        { text: '玉', reading: 'たま', strokes: 5, emoji: '🔮', example: 'しゃぼん 玉 が そらへ とんだよ。' },
        { text: '糸', reading: 'いと', strokes: 6, emoji: '🧵', example: 'あかい 糸 で リボンを むすんだよ。' },
        { text: '音', reading: 'おと', strokes: 9, emoji: '🎵', example: 'ピアノの きれいな 音 が きこえるよ。' },
        { text: '車', reading: 'くるま', strokes: 7, emoji: '🚗', example: 'あかい 車 が はしっていくよ。' },
        { text: '本', reading: 'ほん', strokes: 5, emoji: '📖', example: 'たのしい 本 を よんだよ。' },
        { text: '文', reading: 'ぶん', strokes: 4, emoji: '📝', example: 'ノートに 文 を かいてみよう！' },
        { text: '字', reading: 'じ', strokes: 6, emoji: '✏️', example: 'ていねいに 字 を かいたよ。' },
        { text: '名', reading: 'な', strokes: 6, emoji: '🏷️', example: 'じぶんの 名 まえを かけるよ！' },
        { text: '学', reading: 'がく・まなぶ', strokes: 8, emoji: '🏫', example: 'がっこうで たのしく 学 ぶよ。' },
        { text: '校', reading: 'こう', strokes: 10, emoji: '🎒', example: 'まいにち がっ 校 へ いくよ。' },
        { text: '先', reading: 'さき・せん', strokes: 6, emoji: '', example: '先 せい、おはようございます！' },
        { text: '生', reading: 'せい・いきる', strokes: 5, emoji: '🌱', example: 'いちねん 生 になって うれしいな！' },
        { text: '年', reading: 'ねん・とし', strokes: 6, emoji: '📅', example: 'ことしも いい 年 に なるといいね。' },
        { text: '王', reading: 'おう', strokes: 4, emoji: '👑', example: 'ライオンは どうぶつの 王 さまだよ。' },
        { text: '村', reading: 'むら', strokes: 7, emoji: '🏡', example: 'やまの ふもとに 村 が あるよ。' },
        { text: '町', reading: 'まち', strokes: 7, emoji: '🏘️', example: 'みんなの 町 は にぎやかだね。' },
        { text: '入', reading: 'はいる・いれる', strokes: 2, emoji: '', example: 'おふろに 入 って ぽかぽかだよ。' },
        { text: '出', reading: 'でる・だす', strokes: 5, emoji: '', example: 'そとに 出 て げんきに あそぼう！' },
        { text: '立', reading: 'たつ', strokes: 5, emoji: '', example: 'まっすぐ 立 って あいさつ しよう。' },
        { text: '見', reading: 'みる', strokes: 7, emoji: '👀', example: 'よぞらの ほしを 見 てみよう！' },
        { text: '休', reading: 'やすむ', strokes: 6, emoji: '🛋️', example: 'つかれたら ゆっくり 休 もうね。' },
        { text: '早', reading: 'はやい', strokes: 6, emoji: '⏰', example: 'あさ 早 く おきたよ！' },
        { text: '正', reading: 'ただしい', strokes: 5, emoji: '⭕', example: '正 しい こたえが わかったよ！' }
      ]
    },
    {
      id: 'english',
      label: 'かんたん えいたんご',
      fromText: 'かんたん えいたんご より',
      kind: 'english',
      badgeColor: '#2563eb',
      characters: [
        { text: 'dog', meaning: 'いぬ', reading: 'ドッグ', emoji: '🐶' },
        { text: 'cat', meaning: 'ねこ', reading: 'キャット', emoji: '🐱' },
        { text: 'sun', meaning: 'たいよう', reading: 'サン', emoji: '☀️' },
        { text: 'car', meaning: 'くるま', reading: 'カー', emoji: '🚗' },
        { text: 'bus', meaning: 'バス', reading: 'バス', emoji: '🚌' },
        { text: 'cup', meaning: 'コップ', reading: 'カップ', emoji: '☕' },
        { text: 'pen', meaning: 'ペン', reading: 'ペン', emoji: '🖊️' },
        { text: 'bag', meaning: 'かばん', reading: 'バッグ', emoji: '🎒' },
        { text: 'hat', meaning: 'ぼうし', reading: 'ハット', emoji: '👒' },
        { text: 'bed', meaning: 'ベッド', reading: 'ベッド', emoji: '🛏️' },
        { text: 'box', meaning: 'はこ', reading: 'ボックス', emoji: '📦' },
        { text: 'egg', meaning: 'たまご', reading: 'エッグ', emoji: '🥚' },
        { text: 'pig', meaning: 'ぶた', reading: 'ピッグ', emoji: '🐷' },
        { text: 'fox', meaning: 'きつね', reading: 'フォックス', emoji: '🦊' },
        { text: 'bee', meaning: 'はち', reading: 'ビー', emoji: '🐝' },
        { text: 'ant', meaning: 'あり', reading: 'アント', emoji: '🐜' },
        { text: 'jam', meaning: 'ジャム', reading: 'ジャム', emoji: '🍓' },
        { text: 'van', meaning: 'バン（くるま）', reading: 'ヴァン', emoji: '🚐' },
        { text: 'yes', meaning: 'はい', reading: 'イエス', emoji: '🙆' },
        { text: 'zoo', meaning: 'どうぶつえん', reading: 'ズー', emoji: '🦁' },
        { text: 'red', meaning: 'あか', reading: 'レッド', emoji: '🔴' },
        { text: 'blue', meaning: 'あお', reading: 'ブルー', emoji: '🔵' },
        { text: 'star', meaning: 'ほし', reading: 'スター', emoji: '⭐' },
        { text: 'moon', meaning: 'つき', reading: 'ムーン', emoji: '🌙' },
        { text: 'fish', meaning: 'さかな', reading: 'フィッシュ', emoji: '🐟' },
        { text: 'bird', meaning: 'とり', reading: 'バード', emoji: '🐦' },
        { text: 'bear', meaning: 'くま', reading: 'ベアー', emoji: '🐻' },
        { text: 'frog', meaning: 'かえる', reading: 'フロッグ', emoji: '🐸' },
        { text: 'milk', meaning: 'ぎゅうにゅう', reading: 'ミルク', emoji: '🥛' },
        { text: 'cake', meaning: 'ケーキ', reading: 'ケイク', emoji: '🍰' },
        { text: 'book', meaning: 'ほん', reading: 'ブック', emoji: '📖' },
        { text: 'ball', meaning: 'ボール', reading: 'ボール', emoji: '⚽' },
        { text: 'tree', meaning: 'き', reading: 'ツリー', emoji: '🌳' },
        { text: 'rain', meaning: 'あめ', reading: 'レイン', emoji: '☔' },
        { text: 'wind', meaning: 'かぜ', reading: 'ウィンド', emoji: '💨' },
        { text: 'quiz', meaning: 'クイズ', reading: 'クイズ', emoji: '❓' },
        { text: 'apple', meaning: 'りんご', reading: 'アップル', emoji: '🍎' },
        { text: 'smile', meaning: 'えがお', reading: 'スマイル', emoji: '😊' }
      ]
    }
  ];

  // ひらがな → カタカナ（すべてのひらがなを確実にカタカナへ変換）
  function toKatakana(str) {
    return String(str).replace(/[\u3041-\u3096]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) + 0x60);
    });
  }

  // カタカナ → ひらがな（すべてのカタカナを確実にひらがなへ変換）
  function toHiragana(str) {
    return String(str).replace(/[\u30A1-\u30F6]/g, function (ch) {
      return String.fromCharCode(ch.charCodeAt(0) - 0x60);
    });
  }

  // 小書き文字・長音記号（なぞり対象の優先度判定に使用）
  const SMALL_OR_MARK = /^[ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ\s・]$/;
  const NON_TRACEABLE = /^[ー\s・]$/;

  /**
   * 練習対象の1文字のインデックスをランダムに選ぶ。
   * 伸ばし棒「ー」などは避け、通常の大きな文字を優先して選ぶ。
   */
  function pickTargetIndex(displayName) {
    const chars = Array.from(displayName);
    const preferred = [];
    const fallback = [];

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (NON_TRACEABLE.test(ch)) continue;
      if (!SMALL_OR_MARK.test(ch)) {
        preferred.push(i);
      } else {
        fallback.push(i);
      }
    }

    const pool = preferred.length > 0 ? preferred : fallback;
    if (pool.length === 0) return 0;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * ランダムな出題を1件生成する
   * @param {Object} opts
   * @param {'random' | 'hiragana' | 'katakana' | 'kanji' | 'english'} opts.scriptMode
   * @param {string} opts.seriesFilter 'all' | series.id
   * @param {string} [opts.lastKey] 直前と同じ出題を避けるためのキー
   * @returns {{
   *   seriesId: string,
   *   seriesLabel: string,
   *   fromText: string,
   *   kind: 'character' | 'feeling' | 'kanji' | 'english',
   *   emoji: string,
   *   reading: string,
   *   meaning: string,
   *   strokeCount: number,
   *   exampleTemplate: string,
   *   subject: string,
   *   badgeColor: string,
   *   script: 'hiragana' | 'katakana' | 'kanji' | 'english',
   *   scriptLabel: string,
   *   displayName: string,
   *   chars: string[],
   *   targetIndex: number,
   *   targetChar: string,
   *   key: string
   * }}
   */
  function pickQuestion(opts) {
    const scriptMode = (opts && opts.scriptMode) || 'random';
    const seriesFilter = (opts && opts.seriesFilter) || 'all';
    const lastKey = (opts && opts.lastKey) || '';

    let activeSeries =
      seriesFilter === 'all'
        ? SERIES
        : SERIES.filter(function (s) {
            return s.id === seriesFilter;
          });

    // 「ぜんぶ」選択時は scriptMode に合うカテゴリへ絞り込む
    if (seriesFilter === 'all') {
      if (scriptMode === 'hiragana' || scriptMode === 'katakana') {
        activeSeries = activeSeries.filter(function (s) {
          return s.kind !== 'kanji' && s.kind !== 'english';
        });
      } else if (scriptMode === 'kanji') {
        activeSeries = activeSeries.filter(function (s) {
          return s.kind === 'kanji';
        });
      } else if (scriptMode === 'english') {
        activeSeries = activeSeries.filter(function (s) {
          return s.kind === 'english';
        });
      }
    }

    const poolSeries = activeSeries.length > 0 ? activeSeries : SERIES;

    // 各カテゴリの項目数に比例した出現比率になるよう、全対象アイテムをフラットに展開して抽選
    const weightedPool = [];
    for (let s = 0; s < poolSeries.length; s++) {
      const series = poolSeries[s];
      for (let c = 0; c < series.characters.length; c++) {
        const entry = series.characters[c];
        const rawText = typeof entry === 'string' ? entry : entry.text;
        const emoji = typeof entry === 'string' ? '' : (entry.emoji || '');
        const reading = typeof entry === 'string' ? '' : (entry.reading || '');
        const meaning = typeof entry === 'string' ? '' : (entry.meaning || '');
        const strokeCount = typeof entry === 'string' ? 0 : (entry.strokes || 0);
        const exampleTemplate = typeof entry === 'string' ? '' : (entry.example || '');
        weightedPool.push({
          series: series,
          rawText: rawText,
          emoji: emoji,
          reading: reading,
          meaning: meaning,
          strokeCount: strokeCount,
          exampleTemplate: exampleTemplate
        });
      }
    }

    let chosenSeries = weightedPool[0].series;
    let rawText = weightedPool[0].rawText;
    let chosenEmoji = weightedPool[0].emoji;
    let chosenReading = weightedPool[0].reading;
    let chosenMeaning = weightedPool[0].meaning;
    let chosenStrokeCount = weightedPool[0].strokeCount;
    let chosenExample = weightedPool[0].exampleTemplate;
    let script = 'hiragana';
    let scriptLabel = 'ひらがな';
    let displayName = rawText;
    let targetIndex = 0;

    for (let attempt = 0; attempt < 8; attempt++) {
      const picked = weightedPool[Math.floor(Math.random() * weightedPool.length)];
      chosenSeries = picked.series;
      rawText = picked.rawText;
      chosenEmoji = picked.emoji;
      chosenReading = picked.reading;
      chosenMeaning = picked.meaning;
      chosenStrokeCount = picked.strokeCount;
      chosenExample = picked.exampleTemplate;

      const kind = chosenSeries.kind || 'character';
      if (kind === 'kanji') {
        script = 'kanji';
        scriptLabel = 'かんじ';
        displayName = rawText;
      } else if (kind === 'english') {
        script = 'english';
        const isUpper = Math.random() < 0.5;
        scriptLabel = isUpper ? 'えいご（おおもじ）' : 'えいご（こもじ）';
        displayName = isUpper ? rawText.toUpperCase() : rawText.toLowerCase();
      } else {
        if (scriptMode === 'hiragana') {
          script = 'hiragana';
        } else if (scriptMode === 'katakana') {
          script = 'katakana';
        } else {
          script = Math.random() < 0.5 ? 'hiragana' : 'katakana';
        }
        scriptLabel = script === 'hiragana' ? 'ひらがな' : 'カタカナ';
        displayName =
          script === 'hiragana' ? toHiragana(rawText) : toKatakana(rawText);
      }

      targetIndex = pickTargetIndex(displayName);

      const candidateKey = chosenSeries.id + ':' + displayName + ':' + targetIndex;
      if (candidateKey !== lastKey) {
        break;
      }
    }

    const chars = Array.from(displayName);
    const kind = chosenSeries.kind || 'character';
    const subject =
      kind === 'feeling' && chosenExample && chosenExample.indexOf('{s}') !== -1
        ? pickRandomSubject()
        : '';

    return {
      seriesId: chosenSeries.id,
      seriesLabel: chosenSeries.label,
      fromText: chosenSeries.fromText,
      kind: kind,
      emoji: chosenEmoji,
      reading: chosenReading,
      meaning: chosenMeaning,
      strokeCount: chosenStrokeCount,
      exampleTemplate: chosenExample,
      subject: subject,
      badgeColor: chosenSeries.badgeColor,
      script: script,
      scriptLabel: scriptLabel,
      displayName: displayName,
      chars: chars,
      targetIndex: targetIndex,
      targetChar: chars[targetIndex],
      key: chosenSeries.id + ':' + displayName + ':' + targetIndex
    };
  }

  global.MojiNazori = global.MojiNazori || {};
  global.MojiNazori.SERIES = SERIES;
  global.MojiNazori.FEELING_SUBJECTS = FEELING_SUBJECTS;
  global.MojiNazori.pickRandomSubject = pickRandomSubject;
  global.MojiNazori.toHiragana = toHiragana;
  global.MojiNazori.toKatakana = toKatakana;
  global.MojiNazori.pickQuestion = pickQuestion;
})(window);
