// products/src/console/game/ReactionRescue/composables/useReactionRescue.ts
// 画面の進行: 開始・中断・結果、ゲームの時計 (requestAnimationFrame)、キー入力 (A / D / S)、
// リアクションの購読 (OneSDK)、記録 (GameLog)。ゲームのルールは scripts/reactionRescueEngine.ts にある
import { onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { createStreamId } from '@/common/StreamId'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import { autoReactionCounts } from '../scripts/autoReaction'
import { JUDGE_SECONDS, MAX_HP } from '../scripts/reactionRescueConstants'
import {
  addReactions,
  createGame,
  drainEvents as drainGameEvents,
  setFilterBoost,
  setMoveInput,
  stepGame,
  type GameEvent,
  type GameState,
} from '../scripts/reactionRescueEngine'
import { SCORE_EVENT_KEY, buildScoreLog } from '../scripts/reactionRescueRecord'
import { createRng, type Rng } from '../../common/rng'
import { resumeAudio } from '../render/ReactionRescueAudio'
import type { ReactionRescueStageSource } from '../render/ReactionRescueStage'

export type Phase = 'idle' | 'running' | 'over'
/** live: 配信のリアクションで遊ぶ (記録する) / auto: 疑似リアクションで遊ぶ (記録しない) */
export type PlayMode = 'live' | 'auto'
export type ConnectionStatus = 'connecting' | 'ready' | 'error'
export type RecordStatus = 'idle' | 'saving' | 'saved' | 'error'

/** 1 フレームで進める時間の上限 (秒)。ウィンドウが止まっていたあとに、一気に進まないように */
const MAX_FRAME_SECONDS = 0.1

const isTyping = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

export function useReactionRescue() {
  const { t } = useI18n()
  const phase = ref<Phase>('idle')
  const mode = ref<PlayMode>('live')
  /** 画面の表示用 (ゲームの状態そのものは state。毎フレームここへ写す) */
  const hud = reactive({ hp: MAX_HP, score: 0, elapsed: 0 })
  const state = shallowRef<GameState | null>(null)
  const reactionStatus = ref<ConnectionStatus>('connecting')
  const recordStatus = ref<RecordStatus>('idle')
  const recordError = ref('')
  const streamId = createStreamId()

  let runId = ''
  let autoRng: Rng = createRng(1)
  let autoAcc = 0
  let frameId = 0
  let lastFrameAt = 0
  const heldCodes: string[] = []

  /** 盤面 (Excalibur) が毎フレーム読み取る窓口。読み取り専用で、ゲームには何も返さない */
  const stageSource: ReactionRescueStageSource = {
    getState: () => state.value,
    drainEvents: (): GameEvent[] => (state.value ? drainGameEvents(state.value) : []),
  }

  // ---- 進行 ----

  const applyInput = (game: GameState) => {
    const left = heldCodes.lastIndexOf('KeyA')
    const right = heldCodes.lastIndexOf('KeyD')
    setMoveInput(game, left === right ? 0 : left > right ? -1 : 1)
    setFilterBoost(game, heldCodes.includes('KeyS'))
  }

  const loop = (now: number) => {
    const game = state.value
    if (phase.value !== 'running' || !game) return
    const dt = Math.min(MAX_FRAME_SECONDS, Math.max(0, (now - lastFrameAt) / 1000))
    lastFrameAt = now
    applyInput(game)
    if (mode.value === 'auto') {
      autoAcc += dt
      while (autoAcc >= JUDGE_SECONDS) {
        autoAcc -= JUDGE_SECONDS
        addReactions(game, autoReactionCounts(autoRng, game.elapsed))
      }
    }
    stepGame(game, dt)
    hud.hp = game.hp
    hud.score = game.score
    hud.elapsed = game.elapsed
    if (game.over) {
      phase.value = 'over'
      if (mode.value === 'live') void record()
      return
    }
    frameId = requestAnimationFrame(loop)
  }

  const start = (playMode: PlayMode) => {
    resumeAudio() // 開始の操作で、ブラウザの音の自動再生制限を解く
    cancelAnimationFrame(frameId)
    const seed = Date.now() % 0x7fffffff
    mode.value = playMode
    autoRng = createRng(seed ^ 0x5bd1e995)
    autoAcc = 0
    runId = `run-${Date.now().toString(36)}-${(seed & 0xffff).toString(36)}`
    state.value = createGame({ seed })
    hud.hp = MAX_HP
    hud.score = 0
    hud.elapsed = 0
    recordStatus.value = 'idle'
    recordError.value = ''
    heldCodes.length = 0
    phase.value = 'running'
    lastFrameAt = performance.now()
    frameId = requestAnimationFrame(loop)
  }

  const abort = () => {
    cancelAnimationFrame(frameId)
    phase.value = 'idle'
    state.value = null
  }

  const toMenu = () => {
    phase.value = 'idle'
    state.value = null
  }

  // ---- 記録 (live のゲームオーバー時だけ) ----

  const record = async () => {
    const finished = state.value
    if (!finished?.over || !runId || recordStatus.value === 'saving' || recordStatus.value === 'saved') return
    const id = runId
    recordStatus.value = 'saving'
    recordError.value = ''
    try {
      await gameStateApi.appendGameLogs(streamId, SCORE_EVENT_KEY, [
        buildScoreLog(finished, id, t('reactionRescue.playerName')),
      ])
      if (id === runId) recordStatus.value = 'saved'
    } catch (error) {
      if (id !== runId) return // 保存中に、次のゲームが始まっていた
      recordStatus.value = 'error'
      recordError.value =
        error instanceof ConnectionError ? t('reactionRescue.record.connectionError') : messageOf(error)
    }
  }

  // ---- リアクション (OneSDK の購読) ----

  const onReactions = (aggregated: Record<string, number>) => {
    const game = state.value
    // 届くのは、ゲーム中の live のときだけ (非表示の間は、ゲームが止まっているので無視する)
    if (phase.value !== 'running' || mode.value !== 'live' || document.hidden || !game) return
    addReactions(game, aggregated) // 5 種以外のキーは、addReactions が無視する
  }

  /** 購読は、画面を開いている間 1 回だけ行う (ゲーム中かどうかは phase で切り替える) */
  const connectReactions = async () => {
    reactionStatus.value = 'connecting'
    try {
      reactionStatus.value = (await GetReactions(onReactions)) ? 'ready' : 'error'
    } catch (error) {
      console.error('[ReactionRescue] リアクションの購読に失敗しました:', error)
      reactionStatus.value = 'error'
    }
  }

  // ---- キー入力 (A / D / S) ----

  const GAME_KEYS = ['KeyA', 'KeyD', 'KeyS']
  const onKeydown = (event: KeyboardEvent) => {
    if (!GAME_KEYS.includes(event.code) || isTyping(event.target)) return
    if (phase.value === 'running') event.preventDefault()
    if (!heldCodes.includes(event.code)) heldCodes.push(event.code)
  }
  const onKeyup = (event: KeyboardEvent) => {
    const index = heldCodes.indexOf(event.code)
    if (index >= 0) heldCodes.splice(index, 1)
  }
  /** ウィンドウが外れたとき、キーを離したことが伝わらず、押しっぱなしになるのを防ぐ */
  const clearKeys = () => {
    heldCodes.length = 0
  }

  onMounted(() => {
    void connectReactions()
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('keyup', onKeyup)
    window.addEventListener('blur', clearKeys)
  })

  onBeforeUnmount(() => {
    cancelAnimationFrame(frameId)
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('keyup', onKeyup)
    window.removeEventListener('blur', clearKeys)
    unsubscribeReactions()
  })

  return {
    phase,
    mode,
    hud,
    state,
    reactionStatus,
    recordStatus,
    recordError,
    stageSource,
    start,
    abort,
    toMenu,
    record,
    connectReactions,
  }
}
