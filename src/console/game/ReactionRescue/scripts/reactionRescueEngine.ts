// products/src/console/game/ReactionRescue/scripts/reactionRescueEngine.ts
// リアクションレスキューの進行 (純粋なロジック。描画・音・入力は持たない)。
// - createGame で状態を作り、stepGame(state, dt) で進める。リアクションは addReactions で足す
// - 演出が要る出来事は state.events に溜まる。描画側が drainEvents で受け取る
import { createRng, type Rng } from '../../common/rng'
import {
  BOTTOM_ROW,
  COLS,
  EPS,
  FALL_RAMP_SPAWNS,
  FALL_STEP_MIN_SECONDS,
  FALL_STEP_START_SECONDS,
  FILTER_BOOST_FACTOR,
  FILTER_ROW,
  FILTER_SPEED_TILES_PER_SECOND,
  FILTER_TILE_COUNT,
  FILTER_TILE_WEIGHTS,
  PLAIN_TILE,
  JUDGE_SECONDS,
  MAX_HP,
  PLAYER_MOVE_SECONDS,
  RAINBOW_VALUE,
  REACTION_KEYS,
  RISE_SECONDS,
  TIER_THRESHOLDS,
  type FilterTile,
} from './reactionRescueConstants'

export type ReactionKey = (typeof REACTION_KEYS)[number]
export type ReactionCounts = Partial<Record<ReactionKey, number>>

/** 落ちてくる棒人間 (row は整数のマス。acc は次のマスへ進むまでの積算秒) */
export type FallingObject = { id: number; col: number; row: number; value: number; face: ReactionKey; acc: number }
/** 打ち上がっている棒人間 (y は行の位置。地面=BOTTOM_ROW から 0 へ向かう) */
export type RisingObject = { id: number; col: number; y: number; value: number; face: ReactionKey; filtered: boolean }

/** 描画・音のための出来事 */
export type GameEvent =
  | { kind: 'spawn'; id: number; col: number; value: number; face: ReactionKey }
  | { kind: 'filter'; id: number; col: number; phase: 'fall' | 'rise'; tile: FilterTile; value: number }
  /** 0 倍のタイルで消えた (ダメージなし) */
  | { kind: 'vanish'; id: number; col: number; row: number; phase: 'fall' | 'rise'; value: number }
  | { kind: 'return'; id: number; col: number; value: number }
  | { kind: 'absorb'; riseId: number; fallId: number; col: number; value: number }
  | { kind: 'score'; id: number; col: number; value: number }
  /** 地面で爆発した (キャッチできなかった) */
  | { kind: 'explode'; id: number; col: number; row: number; value: number; damage: number }
  | { kind: 'damage'; amount: number; hp: number }
  | { kind: 'gameOver'; score: number }

export type GameState = {
  hp: number
  score: number
  over: boolean
  elapsed: number
  playerCol: number
  moveInput: -1 | 0 | 1
  moveAcc: number
  filterTiles: readonly FilterTile[]
  filterOffset: number
  filterBoost: boolean
  judgeAcc: number
  pending: Record<ReactionKey, number>
  spawnCol: number
  spawnDir: 1 | -1
  /** 降らせた数 (落下の加速に使う) */
  spawned: number
  /** 打ち返した数 */
  returned: number
  falling: FallingObject[]
  rising: RisingObject[]
  events: GameEvent[]
  nextId: number
  rng: Rng
}

export type CreateGameOptions = {
  seed: number
  /** テスト用: フィルターのタイルを指定する (省略時は抽選) */
  tiles?: readonly FilterTile[]
}

const emptyCounts = (): Record<ReactionKey, number> => ({ heart: 0, smile: 0, celebrate: 0, surprise: 0, praise: 0 })

const drawTiles = (rng: Rng): FilterTile[] => {
  const total = FILTER_TILE_WEIGHTS.reduce((sum, tile) => sum + tile.weight, 0)
  return Array.from({ length: FILTER_TILE_COUNT }, () => {
    let pick = rng() * total
    for (const tile of FILTER_TILE_WEIGHTS) {
      pick -= tile.weight
      if (pick < 0) return tile.tile
    }
    return PLAIN_TILE
  })
}

export const createGame = (options: CreateGameOptions): GameState => {
  const rng = createRng(options.seed)
  return {
    hp: MAX_HP,
    score: 0,
    over: false,
    elapsed: 0,
    playerCol: Math.floor(COLS / 2),
    moveInput: 0,
    moveAcc: PLAYER_MOVE_SECONDS,
    filterTiles: options.tiles ? [...options.tiles] : drawTiles(rng),
    filterOffset: 0,
    filterBoost: false,
    judgeAcc: 0,
    pending: emptyCounts(),
    spawnCol: 0,
    spawnDir: 1,
    spawned: 0,
    returned: 0,
    falling: [],
    rising: [],
    events: [],
    nextId: 1,
    rng,
  }
}

// ===== 入力 =====

/** 届いたリアクション (種類ごとの増分) を、次の判定に足す */
export const addReactions = (state: GameState, counts: ReactionCounts): void => {
  if (state.over) return
  for (const key of REACTION_KEYS) {
    const n = counts[key]
    if (n && n > 0) state.pending[key] += Math.floor(n)
  }
}

/** A/D の押している向き (-1=左, 0=なし, 1=右) */
export const setMoveInput = (state: GameState, dx: -1 | 0 | 1): void => {
  state.moveInput = dx
}

/** S キー: フィルターを速く動かす */
export const setFilterBoost = (state: GameState, on: boolean): void => {
  state.filterBoost = on
}

export const drainEvents = (state: GameState): GameEvent[] => {
  const events = state.events
  state.events = []
  return events
}

// ===== 見た目の判定 (描画側も使う) =====

/** 数値の色の段階: 0..3 は数値が高いほど次の色、4 は虹色 (RAINBOW_VALUE 以上) */
export const valueTier = (value: number): 0 | 1 | 2 | 3 | 4 => {
  let tier = 0
  for (const threshold of TIER_THRESHOLDS) if (value >= threshold) tier++
  return tier as 0 | 1 | 2 | 3 | 4
}

/** 爆発の回数 (数値が大きいほど多い。1〜5 回) */
export const explosionCountOf = (value: number): number =>
  Math.min(5, 1 + Math.floor(Math.log10(Math.max(1, value))) * 2)

/** 落下の 1 マスぶんの秒数 (降らせた数が増えるほど速い) */
export const fallStepSeconds = (spawned: number): number => {
  const ratio = Math.min(1, spawned / FALL_RAMP_SPAWNS)
  return FALL_STEP_START_SECONDS * Math.pow(FALL_STEP_MIN_SECONDS / FALL_STEP_START_SECONDS, ratio)
}

/** col の位置にいま来ているフィルターのタイル */
export const tileAt = (state: GameState, col: number): FilterTile => {
  const len = state.filterTiles.length
  const index = (((Math.round(state.filterOffset) + col) % len) + len) % len
  return state.filterTiles[index]
}

// ===== 進行 =====

const push = (state: GameState, event: GameEvent): void => {
  state.events.push(event)
}

const damage = (state: GameState, value: number): number => (value >= RAINBOW_VALUE ? state.hp : value)

const hurt = (state: GameState, amount: number): void => {
  if (amount <= 0 || state.over) return
  state.hp = Math.max(0, state.hp - amount)
  push(state, { kind: 'damage', amount, hp: state.hp })
  if (state.hp === 0) {
    state.over = true
    push(state, { kind: 'gameOver', score: state.score })
  }
}

/** 地面での爆発。ライフが減るのは、キャッチできなかったときだけ */
const explode = (state: GameState, obj: { id: number; col: number; value: number }, row: number, dmg: number): void => {
  push(state, { kind: 'explode', id: obj.id, col: obj.col, row, value: obj.value, damage: dmg })
  hurt(state, dmg)
}

/** タイルをかける/足す。結果が 0 ならその場で消失 (ダメージなし)。戻り値は新しい数値 */
const applyTile = (tile: FilterTile, value: number): number => (tile.kind === 'mul' ? value * tile.n : value + tile.n)

/** 判定: 溜まったリアクションを 1 体にして降らせる。出現列は判定のたびに 1 列動く (端で折り返す) */
const judge = (state: GameState): void => {
  const total = REACTION_KEYS.reduce((sum, key) => sum + state.pending[key], 0)
  if (total > 0) {
    const top = Math.max(...REACTION_KEYS.map((key) => state.pending[key]))
    const leaders = REACTION_KEYS.filter((key) => state.pending[key] === top)
    const face = leaders[Math.floor(state.rng() * leaders.length)]
    const obj: FallingObject = { id: state.nextId++, col: state.spawnCol, row: 0, value: total, face, acc: 0 }
    state.falling.push(obj)
    state.spawned++
    push(state, { kind: 'spawn', id: obj.id, col: obj.col, value: obj.value, face })
    state.pending = emptyCounts()
  }
  if (state.spawnCol + state.spawnDir < 0 || state.spawnCol + state.spawnDir >= COLS)
    state.spawnDir = state.spawnDir === 1 ? -1 : 1
  state.spawnCol += state.spawnDir
}

/** 落下中にフィルターへ入る。0 倍なら消失 (戻り値 false = 消えた。ダメージなし) */
const filterFall = (state: GameState, obj: FallingObject): boolean => {
  const tile = tileAt(state, obj.col)
  obj.value = applyTile(tile, obj.value)
  push(state, { kind: 'filter', id: obj.id, col: obj.col, phase: 'fall', tile, value: obj.value })
  if (obj.value === 0) {
    push(state, { kind: 'vanish', id: obj.id, col: obj.col, row: obj.row, phase: 'fall', value: 0 })
    return false
  }
  return true
}

/** 最下行に着いた。プレイヤーが同じ列にいれば打ち返す。いなければ地面で爆発  */
const arrive = (state: GameState, obj: FallingObject): void => {
  if (obj.col === state.playerCol) {
    state.returned++
    state.rising.push({ id: obj.id, col: obj.col, y: BOTTOM_ROW, value: obj.value, face: obj.face, filtered: false })
    push(state, { kind: 'return', id: obj.id, col: obj.col, value: obj.value })
  } else {
    explode(state, obj, BOTTOM_ROW, damage(state, obj.value))
  }
}

const advanceFalling = (state: GameState, dt: number): void => {
  const interval = fallStepSeconds(state.spawned)
  const alive: FallingObject[] = []
  for (const obj of state.falling) {
    obj.acc += dt
    let gone = false
    while (!gone && obj.acc >= interval - EPS && obj.row < BOTTOM_ROW) {
      obj.acc -= interval
      obj.row++
      if (obj.row === FILTER_ROW && !filterFall(state, obj)) gone = true
      else if (obj.row === BOTTOM_ROW) {
        arrive(state, obj)
        gone = true
      }
    }
    if (!gone) alive.push(obj)
  }
  state.falling = alive
}

/** 打ち上がり中の棒人間が、同じ列で自分に追いついた落下中の棒人間を巻き込む */
const absorb = (state: GameState, rise: RisingObject, accept: (o: FallingObject) => boolean): void => {
  state.falling = state.falling.filter((obj) => {
    if (obj.col !== rise.col || obj.row < rise.y || !accept(obj)) return true
    rise.value += obj.value
    push(state, { kind: 'absorb', riseId: rise.id, fallId: obj.id, col: rise.col, value: obj.value })
    return false
  })
}

const advanceRising = (state: GameState, dt: number): void => {
  const speed = BOTTOM_ROW / RISE_SECONDS
  const alive: RisingObject[] = []
  for (const rise of state.rising) {
    rise.y = Math.max(0, rise.y - speed * dt)
    // フィルターより下の落下中は、フィルターを通る前に巻き込む
    absorb(state, rise, (o) => o.row > FILTER_ROW)
    if (!rise.filtered && rise.y <= FILTER_ROW + EPS) {
      rise.filtered = true
      const tile = tileAt(state, rise.col)
      rise.value = applyTile(tile, rise.value)
      push(state, { kind: 'filter', id: rise.id, col: rise.col, phase: 'rise', tile, value: rise.value })
      if (rise.value === 0) {
        push(state, { kind: 'vanish', id: rise.id, col: rise.col, row: FILTER_ROW, phase: 'rise', value: 0 })
        continue
      }
    }
    absorb(state, rise, () => true)
    if (rise.y <= EPS) {
      state.score += rise.value
      push(state, { kind: 'score', id: rise.id, col: rise.col, value: rise.value })
      continue
    }
    alive.push(rise)
  }
  state.rising = alive
}

const movePlayer = (state: GameState, dt: number): void => {
  state.moveAcc += dt
  if (state.moveInput === 0) {
    state.moveAcc = PLAYER_MOVE_SECONDS // 離したあと、次に押したときはすぐ 1 列動く
    return
  }
  if (state.moveAcc >= PLAYER_MOVE_SECONDS - EPS) {
    state.moveAcc = 0
    state.playerCol = Math.min(COLS - 1, Math.max(0, state.playerCol + state.moveInput))
  }
}

export const stepGame = (state: GameState, dt: number): void => {
  if (state.over || dt <= 0) return
  state.elapsed += dt
  movePlayer(state, dt)
  state.filterOffset += FILTER_SPEED_TILES_PER_SECOND * (state.filterBoost ? FILTER_BOOST_FACTOR : 1) * dt
  state.judgeAcc += dt
  while (state.judgeAcc >= JUDGE_SECONDS - EPS) {
    state.judgeAcc -= JUDGE_SECONDS
    judge(state)
  }
  advanceFalling(state, dt)
  if (!state.over) advanceRising(state, dt)
}
