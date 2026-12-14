// products/src/ui/game/EternalDoor/scripts/eternalDoorEngine.ts
// ゲーム進行(純粋な TypeScript)。描画・音・保存は知らない。時間は advance(dt) で進め、リアクションは pressReaction で渡す。
// 起きたことは events に積む。呼び出し側(useEternalDoor)が受け取って、音・保存・演出に使う
import {
  DOOR_SECONDS,
  DOOR_VISIBLE_SECONDS,
  HINT_SECONDS,
  LANE_COUNT,
  MOVE_COOLDOWN_SECONDS,
  RESTART_SECONDS,
  START_LANE,
} from './eternalDoorConstants'

export type Rng = () => number

export type GameEvent =
  | { type: 'laneMove'; from: number; to: number }
  | { type: 'hint'; lane: number }
  /** 安全なドアを突き破った(cleared は突破した後の数) */
  | { type: 'break'; lane: number; trapLane: number; cleared: number }
  /** ハズレのドアに跳ね返された */
  | { type: 'bounce'; lane: number; trapLane: number }
  /** ゲームオーバー(cleared はこの回の突破数) */
  | { type: 'gameOver'; cleared: number }
  | { type: 'restart' }

export type GameState = {
  phase: 'running' | 'gameOver'
  /** キャラクターのいるレーン(0 = 上、1 = 真ん中、2 = 下) */
  lane: number
  /** ハズレのドアのレーン */
  trapLane: number
  /** 今のドアに向かって進んだ秒数(0 〜 DOOR_SECONDS) */
  progress: number
  /** レーン移動のクールダウンの残り秒 */
  cooldown: number
  /** 光っているレーン(hintLeft が 0 のときは意味なし) */
  hintLane: number
  hintLeft: number
  /** この回の突破数 */
  cleared: number
  /** ゲームオーバー後、再開までの残り秒 */
  restartLeft: number
}

const randomLane = (rng: Rng): number => Math.min(LANE_COUNT - 1, Math.floor(rng() * LANE_COUNT))

export const createGame = (rng: Rng): GameState => ({
  phase: 'running',
  lane: START_LANE,
  trapLane: randomLane(rng),
  progress: 0,
  cooldown: 0,
  hintLane: START_LANE,
  hintLeft: 0,
  cleared: 0,
  restartLeft: 0,
})

/** 突破できる(ハズレでない)レーン */
export const safeLanes = (trapLane: number): number[] =>
  Array.from({ length: LANE_COUNT }, (_, lane) => lane).filter((lane) => lane !== trapLane)

/**
 * リアクション 1 回ぶん。
 * - 答えの光: 今光っていなければ、突破できる 2 レーンのどちらかを選んで光らせる。光っている間は同じレーンのまま、その時点から HINT_SECONDS に延ばす
 * - レーン移動: クールダウン中でなければ、下へ 1 つ(上→中→下→上)。絵文字の種類は関係ない
 */
export const pressReaction = (game: GameState, rng: Rng, events: GameEvent[]): void => {
  if (game.phase !== 'running') return

  if (game.hintLeft <= 0) {
    const safe = safeLanes(game.trapLane)
    game.hintLane = safe[Math.min(safe.length - 1, Math.floor(rng() * safe.length))]
    events.push({ type: 'hint', lane: game.hintLane })
  }
  game.hintLeft = HINT_SECONDS

  if (game.cooldown <= 0) {
    const from = game.lane
    game.lane = (game.lane + 1) % LANE_COUNT
    game.cooldown = MOVE_COOLDOWN_SECONDS
    events.push({ type: 'laneMove', from, to: game.lane })
  }
}

const EPSILON = 1e-9

/** ドアに着いたときの判定 */
const resolveDoor = (game: GameState, rng: Rng, events: GameEvent[]): void => {
  if (game.lane === game.trapLane) {
    game.phase = 'gameOver'
    game.restartLeft = RESTART_SECONDS
    game.progress = DOOR_SECONDS
    game.hintLeft = 0
    events.push({ type: 'bounce', lane: game.lane, trapLane: game.trapLane })
    events.push({ type: 'gameOver', cleared: game.cleared })
    return
  }

  const lane = game.lane
  const trapLane = game.trapLane
  game.cleared += 1
  events.push({ type: 'break', lane, trapLane, cleared: game.cleared })
  // 次のドア: 真ん中から再開。答えの光は消える。クールダウンはそのまま続く
  game.lane = START_LANE
  game.trapLane = randomLane(rng)
  game.progress = 0
  game.hintLeft = 0
}

/** 時間を dt 秒進める(大きな dt でも、ドアの境目をまたいで正しく進む) */
export const advance = (game: GameState, dt: number, rng: Rng, events: GameEvent[]): void => {
  let remaining = Math.max(0, dt)
  while (remaining > EPSILON) {
    if (game.phase === 'gameOver') {
      const step = Math.min(remaining, game.restartLeft)
      game.restartLeft -= step
      remaining -= step
      if (game.restartLeft <= EPSILON) {
        Object.assign(game, createGame(rng))
        events.push({ type: 'restart' })
      }
      continue
    }

    const step = Math.min(remaining, DOOR_SECONDS - game.progress)
    game.progress += step
    game.cooldown = Math.max(0, game.cooldown - step)
    game.hintLeft = Math.max(0, game.hintLeft - step)
    remaining -= step
    if (game.progress >= DOOR_SECONDS - EPSILON) resolveDoor(game, rng, events)
  }
}

/** ドアが見えている間の進み(0 = 右端に現れた、1 = キャラクターに着いた)。見えていないときは null */
export const doorApproach = (game: GameState): number | null => {
  const start = DOOR_SECONDS - DOOR_VISIBLE_SECONDS
  if (game.progress < start) return null
  return Math.min(1, (game.progress - start) / DOOR_VISIBLE_SECONDS)
}
