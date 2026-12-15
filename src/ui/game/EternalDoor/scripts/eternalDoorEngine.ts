// products/src/ui/game/EternalDoor/scripts/eternalDoorEngine.ts
// ゲーム進行(純粋な TypeScript)。描画・音・保存は知らない。時間は advance(dt) で進め、リアクションは pressReaction で渡す。
import {
  COUNTDOWN_LABELS,
  COUNTDOWN_STEP_SECONDS,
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
  | { type: 'break'; lane: number; trapLane: number; cleared: number }
  | { type: 'bounce'; lane: number; trapLane: number }
  | { type: 'gameOver'; cleared: number }
  | { type: 'restart' }
  | { type: 'countdown'; label: string; step: number }
  | { type: 'countdownDone' }

export type GameState = {
  phase: 'countdown' | 'running' | 'gameOver'
  countdownStep: number
  countdownLeft: number
  lane: number
  trapLane: number
  progress: number
  cooldown: number
  hintLane: number
  hintLeft: number
  cleared: number
  restartLeft: number
}

export const safeLanes = (trapLane: number): number[] =>
  Array.from({ length: LANE_COUNT }, (_, lane) => lane).filter((lane) => lane !== trapLane)

/**
 * ドア 1 組ぶんの、ハズレとヒントのレーンを決める(乱数 1 回)。
 * ヒントは「そのドア組で光るレーン」を最初から 1 つに決めておく。光が消えたあとに押しても同じレーンが光る
 * (もう 1 つの安全レーンは、絶対に光らない)
 */
const pickDoor = (rng: Rng): { trapLane: number; hintLane: number } => {
  const r = Math.min(0.999999999, Math.max(0, rng())) * LANE_COUNT
  const trapLane = Math.floor(r)
  const safe = safeLanes(trapLane)
  const hintLane = safe[Math.min(safe.length - 1, Math.floor((r - trapLane) * safe.length))]
  return { trapLane, hintLane }
}

const startCountdown = (): Pick<GameState, 'phase' | 'countdownStep' | 'countdownLeft'> => ({
  phase: 'countdown',
  countdownStep: 0,
  countdownLeft: COUNTDOWN_STEP_SECONDS,
})

export const createGame = (rng: Rng): GameState => ({
  ...startCountdown(),
  lane: START_LANE,
  ...pickDoor(rng),
  progress: 0,
  cooldown: 0,
  hintLeft: 0,
  cleared: 0,
  restartLeft: 0,
})

/**
 * リアクション 1 回ぶん。
 * - 答えの光: ドア 1 組につき光るレーンは 1 つだけ(pickDoor で決定済み)。消えたあとに押されても同じレーンを光らせる
 * - レーン移動: クールダウン中でなければ、下へ 1 つ
 */
export const pressReaction = (game: GameState, _rng: Rng, events: GameEvent[]): void => {
  if (game.phase !== 'running') return

  if (game.hintLeft <= 0) events.push({ type: 'hint', lane: game.hintLane })
  game.hintLeft = HINT_SECONDS

  if (game.cooldown <= 0) {
    const from = game.lane
    game.lane = (game.lane + 1) % LANE_COUNT
    game.cooldown = MOVE_COOLDOWN_SECONDS
    events.push({ type: 'laneMove', from, to: game.lane })
  }
}

const EPSILON = 1e-9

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
  // 前回いたレーンのまま次のドアへ
  Object.assign(game, pickDoor(rng))
  game.progress = 0
  game.hintLeft = 0
}

export const advance = (game: GameState, dt: number, rng: Rng, events: GameEvent[]): void => {
  let remaining = Math.max(0, dt)
  while (remaining > EPSILON) {
    if (game.phase === 'countdown') {
      const step = Math.min(remaining, game.countdownLeft)
      game.countdownLeft -= step
      remaining -= step
      if (game.countdownLeft <= EPSILON) {
        if (game.countdownStep >= COUNTDOWN_LABELS.length - 1) {
          game.phase = 'running'
          game.countdownLeft = 0
          events.push({ type: 'countdownDone' })
        } else {
          game.countdownStep += 1
          game.countdownLeft = COUNTDOWN_STEP_SECONDS
          const label = COUNTDOWN_LABELS[game.countdownStep]
          events.push({ type: 'countdown', label, step: game.countdownStep })
        }
      }
      continue
    }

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

export const doorApproach = (game: GameState): number | null => {
  if (game.phase === 'countdown') return null
  const start = DOOR_SECONDS - DOOR_VISIBLE_SECONDS
  if (game.progress < start) return null
  return Math.min(1, (game.progress - start) / DOOR_VISIBLE_SECONDS)
}
