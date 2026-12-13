// products/src/console/game/ReactionRescue/scripts/reactionRescueConstants.ts
// リアクションレスキューの定数 (数値はすべて仮。プレイして調整する)

/** YouTube のリアクション 5 種 (本家の YoutubeReactionType と同じキー。ゲーム同士・本家型へ依存しないよう、ここに持つ) */
export const REACTION_KEYS = ['heart', 'smile', 'celebrate', 'surprise', 'praise'] as const

/** 盤面: 5 行 × 10 列。行 0 が天井、最下行が地面 */
export const COLS = 10
export const ROWS = 5
export const BOTTOM_ROW = ROWS - 1
/** フィルターが当たる行 (真ん中) */
export const FILTER_ROW = 2

/** リアクションの判定周期 (秒)。この間のリアクションを合計して、1 体を降らせる */
export const JUDGE_SECONDS = 1

/** 落下: 1 マスぶんの秒数。降らせた数が増えるほど、START から MIN へ指数的に速くなる */
export const FALL_STEP_START_SECONDS = 0.5 // 地面まで 2 秒
export const FALL_STEP_MIN_SECONDS = 0.125 // 地面まで 0.5 秒
export const FALL_RAMP_SPAWNS = 100

/** 打ち返し: 地面から天井まで (秒) */
export const RISE_SECONDS = 0.5

/** プレイヤーの移動: 押し続けたとき、1 列動く間隔 (秒) */
export const PLAYER_MOVE_SECONDS = 0.1

/** ライフ。回復はない */
export const MAX_HP = 100
/** この数値以上は虹色。落とすと即死 */
export const RAINBOW_VALUE = 100
/** 色の段階の境目 (この数値以上で次の色) */
export const TIER_THRESHOLDS = [10, 30, 60, RAINBOW_VALUE] as const

/** フィルター: タイルの数 (輪になっている)、1 秒に進むタイル数、S キーで速くしたときの倍率 */
export const FILTER_TILE_COUNT = 36
export const FILTER_SPEED_TILES_PER_SECOND = 1
export const FILTER_BOOST_FACTOR = 3
export const MAX_MULTIPLIER = 20

/** タイル: 倍率 (mul) か、加算 (add) */
export type FilterTile = { kind: 'mul'; n: number } | { kind: 'add'; n: number }

/** フィルターなし (1 倍) のタイル */
export const PLAIN_TILE: FilterTile = { kind: 'mul', n: 1 }

/**
 * タイルの出やすさ (合計 1000)。
 * 1 倍 (フィルターなし) が 67%、残り 33% がフィルター。フィルターのうち約 10% (全体の 3.3%) が 0 倍 (消失)。
 * 数値は仮。
 */
export const FILTER_TILE_WEIGHTS: ReadonlyArray<{ tile: FilterTile; weight: number }> = [
  { tile: PLAIN_TILE, weight: 670 },
  { tile: { kind: 'mul', n: 0 }, weight: 33 },
  { tile: { kind: 'mul', n: 2 }, weight: 90 },
  { tile: { kind: 'mul', n: 3 }, weight: 50 },
  { tile: { kind: 'mul', n: 5 }, weight: 30 },
  { tile: { kind: 'mul', n: 10 }, weight: 12 },
  { tile: { kind: 'mul', n: MAX_MULTIPLIER }, weight: 5 },
  { tile: { kind: 'add', n: 5 }, weight: 40 },
  { tile: { kind: 'add', n: 10 }, weight: 50 },
  { tile: { kind: 'add', n: 20 }, weight: 20 },
]

/** 浮動小数の誤差の許容 (秒の積算が境目ちょうどになるとき用) */
export const EPS = 1e-9

/** 描画: 1 マスの大きさ (px)。盤面は COLS × ROWS マス */
export const CELL_PX = 64
