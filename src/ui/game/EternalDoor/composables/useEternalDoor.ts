// products/src/ui/game/EternalDoor/composables/useEternalDoor.ts
// ゲームの進行を、時計・リアクション・音・最高記録につなぐ。
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { reactionMap } from '@/maps/OmikujiData'
import { playSoundResolved } from '@/common/sounds'
import { playJump } from '@product/common/sounds/game/playJump'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
import { createStreamId } from '@/common/StreamId'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { COUNTDOWN_LABELS, DOOR_SECONDS, GAME_KEY } from '../scripts/eternalDoorConstants'
import { advance, createGame, pressReaction, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'
import { bestScoreOf, buildRunLog } from '../scripts/eternalDoorRecord'
import { ETERNAL_DOOR_TEXT } from '../scripts/eternalDoorText'
import type { EternalDoorStageSource } from '../render/EternalDoorStage'

export type EternalDoorOptions = {
  record: boolean
  demo: boolean
  /** 成功・失敗のときに、既定音に加えて鳴らす mp3 のパス(空なら鳴らさない)。設定が変わっても追えるよう、関数で受け取る */
  extraSounds?: () => { success: string; failure: string }
}

export type EternalDoorView = {
  phase: GameState['phase']
  lane: number
  progress: number
  cleared: number
  best: number
  runId: number
  countdownLabel: string | null
  passLabel: string | null
}

const MAX_POPUPS_PER_REACTION = 6
const MAX_FRAME_SECONDS = 0.25
const PASS_LABEL_SECONDS = 1.2

const emojiOf = (label: string): string => (reactionMap.youtube as Record<string, string>)[label] ?? label

export const useEternalDoor = (options: EternalDoorOptions) => {
  const rng = Math.random
  const game = createGame(rng)
  const events: GameEvent[] = []
  const stageEvents: GameEvent[] = []
  const popups: string[] = []
  const streamId = createStreamId()

  let bestRecord = 0
  let runId = 0
  let frame = 0
  let lastTime = 0
  let demoTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  /** 画面に出ている間だけ true。出ていないときは、時計・疑似リアクション・音をすべて止める */
  let active = false
  let started = false
  let passLabel: string | null = null
  let passLabelLeft = 0

  const makeView = (): EternalDoorView => ({
    phase: game.phase,
    lane: game.lane,
    progress: game.phase === 'running' || game.phase === 'gameOver' ? game.progress / DOOR_SECONDS : 0,
    cleared: game.cleared,
    best: Math.max(bestRecord, game.cleared),
    runId,
    countdownLabel: game.phase === 'countdown' ? COUNTDOWN_LABELS[game.countdownStep] : null,
    passLabel,
  })
  const view = shallowRef<EternalDoorView>(makeView())

  let warnedConnection = false
  const saveRun = async (cleared: number) => {
    if (!options.record || cleared <= 0) return
    try {
      await gameStateApi.appendGameLog(streamId, GAME_KEY, buildRunLog(cleared))
    } catch (error) {
      if (error instanceof ConnectionError) {
        if (!warnedConnection) console.warn('[EternalDoor] サーバーに接続できないため、記録を保存できません')
        warnedConnection = true
        return
      }
      console.error('[EternalDoor] 記録の保存に失敗しました', error)
    }
  }

  const loadBest = async () => {
    if (!options.record) return
    try {
      const streams = await gameStateApi.listGameStates()
      for (const { streamId: id } of streams) {
        if (disposed) return
        const best = bestScoreOf(await gameStateApi.loadGameState(id, GAME_KEY))
        if (best > bestRecord) bestRecord = best
      }
    } catch (error) {
      if (!(error instanceof ConnectionError)) console.error('[EternalDoor] 最高記録の読み込みに失敗しました', error)
    }
  }

  /** 既定音に加えて、指定された mp3 を鳴らす。読み込み・再生に失敗しても、ゲームは止めない */
  const playExtra = (path: string | undefined) => {
    const trimmed = path?.trim()
    if (!trimmed) return
    try {
      playSoundResolved('', trimmed)
    } catch (error) {
      console.warn('[EternalDoor] 追加の効果音を鳴らせませんでした', error)
    }
  }

  const playCountdownSound = (label: string) => {
    if (label === 'GO!') playCountdownGo()
    else playCountdownBeep()
  }

  const handleEvents = () => {
    for (const event of events) {
      if (event.type === 'laneMove') playJump()
      if (event.type === 'break') {
        playSoundResolved('explosion')
        playExtra(options.extraSounds?.().success)
        passLabel = ETERNAL_DOOR_TEXT.pass(event.cleared)
        passLabelLeft = PASS_LABEL_SECONDS
      }
      if (event.type === 'gameOver') {
        bestRecord = Math.max(bestRecord, event.cleared)
        runId += 1
        playSoundResolved('fail')
        playExtra(options.extraSounds?.().failure)
        void saveRun(event.cleared)
      }
      if (event.type === 'countdown') playCountdownSound(event.label)
      if (event.type === 'restart') {
        passLabel = null
        passLabelLeft = 0
        playCountdownSound(COUNTDOWN_LABELS[0])
      }
    }
    stageEvents.push(...events)
    events.length = 0
  }

  const tick = (time: number) => {
    if (disposed || !active) return
    const dt = lastTime ? Math.min(MAX_FRAME_SECONDS, (time - lastTime) / 1000) : 0
    lastTime = time
    advance(game, dt, rng, events)
    if (passLabelLeft > 0) {
      passLabelLeft -= dt
      if (passLabelLeft <= 0) passLabel = null
    }
    handleEvents()
    view.value = makeView()
    frame = requestAnimationFrame(tick)
  }

  const react = (labels: readonly string[] = []) => {
    if (!active) return
    pressReaction(game, rng, events)
    for (const label of labels.slice(0, MAX_POPUPS_PER_REACTION)) popups.push(emojiOf(label))
    handleEvents()
    view.value = makeView()
  }

  const onReactions = (aggregated: Record<string, number>) => {
    if (!active) return
    const labels: string[] = []
    for (const [label, count] of Object.entries(aggregated)) {
      for (let i = 0; i < count && labels.length < MAX_POPUPS_PER_REACTION; i++) labels.push(label)
    }
    if (labels.length > 0) react(labels)
  }

  const DEMO_EMOJIS = ['heart', 'smile', 'celebrate', 'surprise', 'praise']
  const scheduleDemo = () => {
    demoTimer = setTimeout(
      () => {
        if (disposed || !active) return
        react([DEMO_EMOJIS[Math.floor(rng() * DEMO_EMOJIS.length)]])
        scheduleDemo()
      },
      1500 + rng() * 3000
    )
  }

  /** 画面に出たら始める・続ける / 出なくなったら止める(止めている間は音も鳴らない)。最初に出たときに「3」の音を鳴らす */
  const setActive = (value: boolean) => {
    if (disposed || value === active) return
    active = value
    if (!active) {
      cancelAnimationFrame(frame)
      clearTimeout(demoTimer)
      lastTime = 0 // 再開したとき、止めていた時間ぶんを一度に進めない
      return
    }
    frame = requestAnimationFrame(tick)
    if (!started) {
      started = true
      playCountdownSound(COUNTDOWN_LABELS[0])
    }
    if (options.demo) scheduleDemo()
  }

  onMounted(() => {
    if (options.demo) return
    void loadBest()
    GetReactions(onReactions).catch((error) => console.error('[EternalDoor] リアクションの購読に失敗しました', error))
  })

  onBeforeUnmount(() => {
    disposed = true
    cancelAnimationFrame(frame)
    clearTimeout(demoTimer)
    if (!options.demo) unsubscribeReactions()
  })

  const stageSource: EternalDoorStageSource = {
    getState: () => game,
    drainEvents: () => stageEvents.splice(0),
    drainPopups: () => popups.splice(0),
  }

  return { view, stageSource, react, setActive }
}
