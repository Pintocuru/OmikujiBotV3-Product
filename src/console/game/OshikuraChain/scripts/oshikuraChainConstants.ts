// products/src/console/game/OshikuraChain/scripts/oshikuraChainConstants.ts
// おしくらチェインの定数。マス目・時間の刻み・記録の名前は、ここだけを変える

// ---- マス目 (横長: 横 11 × 縦 8) ----
export const GRID_COLS = 11
export const GRID_ROWS = 7
/** 1マスの描画の大きさ (px。画面の大きさに合わせて、縮尺は自動で変わる) */
export const CELL_PX = 64

// ---- 時間 ----
/** シミュレーションの1刻み (秒)。1フレームの経過時間を、この刻みで進める */
export const STEP_SECONDS = 0.05
/** 1回の更新で進める刻みの上限 (安全装置。通常のフレームでは届かない) */
export const MAX_STEPS_PER_ADVANCE = 6000
/**
 * 1フレームで進めるゲーム内の時間の上限 (秒)。
 * ウィンドウが非表示の間は requestAnimationFrame が止まり、ゲームも止まる。再表示された最初のフレームで、
 * 止まっていた時間がまとめて進まないようにする (処理落ちしたときも同じ)
 */
export const MAX_FRAME_SECONDS = 0.25

/** 巨大化するユーザーの出現間隔 (秒) */
export const GIANT_INTERVAL_SECONDS = 120
/** 巨大アイコンを押し出したときの獲得秒数の倍率 (通常アイコン比。連鎖数は増やさない) */
export const GIANT_SCORE_MULTIPLIER = 5

// ---- タイムアタック ----
/** タイムアタックの目標 (獲得秒数の合計)。これに届くまでのタイムを競う (仮の値。プレイして調整する) */
export const TIME_ATTACK_TARGET_SECONDS = 3600

// ---- コメントオートモード (実コメントの代わりに、一定間隔で架空のコメントを入れる) ----
/** コメントを入れる間隔 (ゲーム内の時計の秒。きっちり、この間隔) */
export const AUTO_COMMENT_INTERVAL_SECONDS = 5
/** オートモードの投稿者のプールの人数 (テストコメントの「想定ユーザー数」と同じ考え方) */
export const AUTO_COMMENT_USER_COUNT = 50

// ---- 演出 ----
/** 大連鎖として祝う連鎖数 (連鎖がこの数以上で終わったとき、祝いの音を鳴らす。音階が 1 オクターブ上のドになる 8 連鎖を目安にした) */
export const BIG_CHAIN_MIN = 8

// ---- 主人公 ----
/** 1マス動く間隔 (秒)。キーを押し続けている間、この間隔で動く */
export const HERO_MOVE_INTERVAL_SECONDS = 0.14
/** 初見さんのコメントで倍率が戻ったことを、演出で知らせるのは、倍率がこの値を上回っていたとき (わずかな上がりでは知らせない) */
export const MULTIPLIER_RESET_NOTICE_ABOVE = 1.5
/** 画面の外へ押し出して得点したあと、次に動けるまでの間隔 (秒。クールダウン。得点のリズムになる) */
export const HERO_PUSH_INTERVAL_SECONDS = 0.5
/** 連鎖して押されるとき、1 つ後ろにつき動き出しを遅らせる秒数 (ウェーブ状に見せる。見た目だけで、位置は即座に変わる) */
export const PUSH_WAVE_DELAY_SECONDS = 0.15

// ---- アイコン (コメントした人) ----
/** アイコンが占めるマスの一辺の上限 (大きさの倍率を四捨五入して、1〜この値) */
export const MAX_FOOTPRINT = 3

// ---- コメントの文字 (ことば。押し出せて、時間が経つと爆発する) ----
/** 1 つの「ことば」に入れる文字数。コメントの文字数がこれを超えるごとに、1 つ増える */
export const WORD_CHARS_PER_ITEM = 5
/** 1 コメントから降ってくる「ことば」の上限 */
export const WORD_MAX_PER_COMMENT = 5
/** 同時に盤面にある「ことば」の上限。超えたら、古いものから (爆発させずに) 消す */
export const WORD_MAX = 30
/** 横並びのアンカーになる窓 (秒)。この時間以内に降ったことばの左右隣に、確率で降る */
export const WORD_CLUSTER_WINDOW_SECONDS = 3
/** 横並びの確率 (配信スタイル別。仮。炎上はことばが嫌がらせに徹するので 0) */
export const WORD_CLUSTER_CHANCE: Record<number, number> = { 1: 0.75, 2: 0.75, 3: 0 }
/** 「ことば」が爆発するまでの最初の持ち時間 (秒)。この範囲でランダム */
export const WORD_SECONDS_MIN = 8
export const WORD_SECONDS_MAX = 15
/** ことばが 1 回移動するたびに、残り時間に足す秒数 */
export const WORD_MOVE_BONUS_SECONDS = 10
/** ことばの残り時間の最大値 (秒。ギフトで保護されたものは除く) */
export const WORD_LIFE_CAP_SECONDS = 30
/** 円グラフで満タンとする残り時間 (秒)。これを超えたぶんは、色の違う円を上に重ねて見せる */
export const WORD_PIE_FULL_SECONDS = 15
/** ことばが爆発するたびに、倍率 (ヒート) が増える量 (仮。巻き込んだ数ではなく、爆発の回数で増える) */
export const EXPLOSION_HEAT = 0.1
/** ボーナス語 (緑の縁。押すと安定して爆発しなくなり、アイコンと同じ獲得秒数) の出現率と、出現し始める経過秒 (仮) */
export const BONUS_RATE = 0.08
export const BONUS_FROM_SECONDS = 120
/** 危険語 (赤の縁。爆発したときの倍率増加と減る秒数が DANGER_PENALTY_MULTIPLIER 倍) の出現率と、出現し始める経過秒 (仮) */
export const DANGER_RATE = 0.08
export const DANGER_FROM_SECONDS = 300
/** 危険語が爆発したときの、倍率増加と減る秒数の倍率 */
export const DANGER_PENALTY_MULTIPLIER = 3

// ---- ギフト効果 (ワード保護・倍率冷却) ----
/** 金額に応じたワード保護時間 (秒) */
export const GIFT_PROTECT_TIERS: readonly { minPrice: number; seconds: number }[] = [
  { minPrice: 10001, seconds: 60 },
  { minPrice: 5001, seconds: 40 },
  { minPrice: 2001, seconds: 30 },
  { minPrice: 1001, seconds: 20 },
  { minPrice: 501, seconds: 15 },
  { minPrice: 201, seconds: 10 },
  { minPrice: 1, seconds: 5 },
  { minPrice: 0, seconds: 0 },
]

/** ギフト金額による倍率引き下げ係数 (金額 / この値 だけ倍率を下げる。1000円で ×1.0 低下) */
export const GIFT_COOL_PRICE_UNIT = 1000

// ---- 記録 (GameLog) ----
/** ユーザーごとの貢献度 (その人のものが生んだ秒数) の eventKey。生存時間とは別のランキングにする */
export const CONTRIBUTION_EVENT_KEY = 'oshikuraChainSeconds'
/** ゲーム全体の生存時間の eventKey (貢献度とは別にして、ランキングを混ぜない) */
export const SURVIVAL_EVENT_KEY = 'oshikuraChainTime'
/** タイムアタックのクリアタイムの eventKey (生存時間とは別にして、ランキングを混ぜない。小さいほど良い記録) */
export const TIME_ATTACK_EVENT_KEY = 'oshikuraChainTimeAttack'
/** 生存時間の記録に使う、プレイヤー (配信者) の userId と表示名。ユーザーリストにはいない */
export const PLAYER_USER_ID = 'player'
export const PLAYER_USER_NAME = '配信者'

/** 設定をサーバーに保存するときの gameKey (ConsoleViewKey と同じ) */
export const CONFIG_GAME_KEY = 'oshikuraChain'

// ---- 残り時間の警告 (耐久のみ) ----
/** 残り時間がこれ以下になったら警告を始める (秒) */
export const LOW_TIME_WARNING_SECONDS = 60
/** 警告中、残り時間がこれを超えたら止める (秒。境目でばたつかないよう差を持たせる) */
export const LOW_TIME_RELEASE_SECONDS = 70
/** 「残り1分！」の表示時間 (秒) */
export const LOW_TIME_BANNER_SECONDS = 2
/** 警告ビープの間隔 (秒) と音 (ブラウザの音。控えめにする) */
export const LOW_TIME_BEEP_INTERVAL_SECONDS = 1
export const LOW_TIME_BEEP_FREQUENCY = 880
export const LOW_TIME_BEEP_DURATION_SECONDS = 0.12
export const LOW_TIME_BEEP_VOLUME = 0.15

// ---- オートモードのワード数 (時間とともに増える。仮の表) ----
/**
 * 配信スタイル別に、開始からの経過秒 (fromSeconds) 以降に、5 秒ごとに降ることばの数。
 * アイコンは増やさない (得点源のため)。ことばは爆発のリスクでもある
 */
export const AUTO_WORD_COUNTS: Record<number, readonly { fromSeconds: number; count: number }[]> = {
  // まったりはヒート 3 倍 (600 秒) から 2 語。上限は 2 語 (人気の終盤と同じ流入にしない)
  1: [
    { fromSeconds: 0, count: 1 },
    { fromSeconds: 600, count: 2 },
  ],
  2: [
    { fromSeconds: 0, count: 1 },
    { fromSeconds: 180, count: 2 },
    { fromSeconds: 360, count: 3 },
  ],
  3: [
    { fromSeconds: 0, count: 1 },
    { fromSeconds: 60, count: 2 },
    { fromSeconds: 180, count: 3 },
  ],
}

// ---- ボスラッシュ (ボスアタック。オートモード専用。まったり・配信モードでは発動しない) ----
/** 1 回目の発動時刻 (開始からの秒) と、それ以降の間隔 (仮) */
export const BOSS_ATTACK_FIRST_SECONDS = 60
export const BOSS_ATTACK_INTERVAL_SECONDS = 120
/** 置き換える通常の降下の回数 (= 波の数)、1 波の語数、語の間隔 (仮) */
export const BOSS_WAVE_COUNT = 4
export const BOSS_WAVE_WORDS_MIN = 5
export const BOSS_WAVE_WORDS_MAX = 8
export const BOSS_WORD_INTERVAL_SECONDS = 0.25
/** 階音 (ハ長調、波の中の i 番目の語)。playTone で鳴らす */
export const BOSS_SCALE_FREQUENCIES = [523, 587, 659, 698, 784, 880, 988, 1047] as const
export const BOSS_NOTE_DURATION_SECONDS = 0.15
export const BOSS_NOTE_VOLUME = 0.2
/** 「ボスラッシュ発動！」の表示時間 (秒) */
export const BOSS_RUSH_BANNER_SECONDS = 2

/** ボスラッシュの配信スタイル別の設定 (仮)。まったり (1) は null */
export type BossAttackProfile = {
  /** ボーナス語の確率 (人気はチャンス) */
  bonusRate: number
  /** 危険語の確率 (炎上は嫌がらせ) */
  dangerRate: number
  /** その波で降った語の左右隣に降る確率 (人気は横に長く並ぶ。炎上はランダム) */
  clusterChance: number
}
export const BOSS_ATTACK_PROFILES: Record<number, BossAttackProfile | null> = {
  1: null,
  2: { bonusRate: 0.15, dangerRate: 0, clusterChance: 0.75 },
  3: { bonusRate: 0, dangerRate: 0.2, clusterChance: 0 },
}

// ---- スタートのカウントダウン ----
/** 3・2・1・GO! の 1 つあたりの秒数 (合計 2 秒。長く待たせない) */
export const COUNTDOWN_STEP_SECONDS = 0.5

// ---- 遊びかた ----
/** 遊びかたの詳細ページ (OmikujiBotV3-Docs)。「？」のダイアログから、別タブで開く */
export const HOW_TO_PLAY_URL =
  'https://github.com/Pintocuru/OmikujiBotV3-Docs/blob/main/2026-Q4/OshikuraChain/HowToPlay.ja.md'
