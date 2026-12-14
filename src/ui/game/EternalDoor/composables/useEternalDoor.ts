// products/src/ui/game/EternalDoor/composables/useEternalDoor.ts
// ゲームの進行(scripts/eternalDoorEngine.ts)を、時計・リアクション(OneSDK)・音・最高記録(GameLog)につなぐ。
// 描画は EternalDoorStage が、getState / drainEvents / drainPopups で読み取るだけ
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { reactionMap } from '@/maps/OmikujiData'
import { playSoundResolved } from '@/common/sounds'
import { createStreamId } from '@/common/StreamId'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { DOOR_SECONDS, GAME_KEY } from '../scripts/eternalDoorConstants'
import { advance, createGame, pressReaction, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'
import { bestScoreOf, buildRunLog } from '../scripts/eternalDoorRecord'
import type { EternalDoorStageSource } from '../render/EternalDoorStage'

export type EternalDoorOptions = {
  /** true のとき、最高記録を GameLog に保存・読み込みする(配信画面)。エディターのプレビューは false */
  record: boolean
  /** true のとき、リアクションの代わりに疑似リアクションを送る(エディターのプレビュー) */
  demo: boolean
}

/** 画面(DOM)が使う表示用の値 */
export type EternalDoorView = {
  phase: GameState['phase']
  lane: number
  /** ドアまでの進み(0〜1) */
  progress: number
  cleared: number
  best: number
  /** ゲームオーバーのたびに増える。キャラクターの跳ね返り演出の切り替えに使う */
  runId: number
}

/** 1 回のリアクションで浮かべる絵文字の上限 */
const MAX_POPUPS_PER_REACTION = 6
/** タブが止まっていたあとの、1 フレームで進める時間の上限(秒) */
const MAX_FRAME_SECONDS = 0.25

const emojiOf = (label: string): string => (reactionMap.youtube as Record<string, string>)[label] ?? label

export const useEternalDoor = (options: EternalDoorOptions) => {
  const rng = Math.random
  const game = createGame(rng)
  const events: GameEvent[] = []
  const stageEvents: GameEvent[] = []
  const popups: string[] = []
  const streamId = createStreamId()

  /** これまでの最高記録(今の回は含まない) */
  let bestRecord = 0
  let runId = 0
  let frame = 0
  let lastTime = 0
  let demoTimer: ReturnType<typeof setTimeout> | undefined
  let disposed = false

  const makeView = (): EternalDoorView => ({
    phase: game.phase,
    lane: game.lane,
    progress: game.progress / DOOR_SECONDS,
    cleared: game.cleared,
    best: Math.max(bestRecord, game.cleared),
    runId,
  })
  const view = shallowRef<EternalDoorView>(makeView())

  // ---- 記録(プラグインが無くても、ゲームは止めない。最高記録は起動中だけ持つ) ----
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

  /** 過去の配信すべての記録から、最高の突破数を探す(新しい配信から順に 1 つずつ) */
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

  // ---- 時間 ----
  const handleEvents = () => {
    for (const event of events) {
      if (event.type === 'break') playSoundResolved('explosion') // 音は、ドアを突破したときだけ
      if (event.type === 'gameOver') {
        bestRecord = Math.max(bestRecord, event.cleared)
        runId += 1
        void saveRun(event.cleared)
      }
    }
    stageEvents.push(...events)
    events.length = 0
  }

  const tick = (time: number) => {
    if (disposed) return
    const dt = lastTime ? Math.min(MAX_FRAME_SECONDS, (time - lastTime) / 1000) : 0
    lastTime = time
    advance(game, dt, rng, events)
    handleEvents()
    view.value = makeView()
    frame = requestAnimationFrame(tick)
  }

  // ---- リアクション ----
  /** リアクション 1 回ぶん(絵文字の種類は関係なく、どれでも同じ) */
  const react = (labels: readonly string[] = []) => {
    pressReaction(game, rng, events)
    for (const label of labels.slice(0, MAX_POPUPS_PER_REACTION)) popups.push(emojiOf(label))
    handleEvents()
    view.value = makeView()
  }

  /** OneSDK のリアクション(種類 → 件数)。同時に何件来ても、1 回の操作にまとめる(移動は 1 秒に 1 回までなので) */
  const onReactions = (aggregated: Record<string, number>) => {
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
        react([DEMO_EMOJIS[Math.floor(rng() * DEMO_EMOJIS.length)]])
        scheduleDemo()
      },
      1500 + rng() * 3000
    )
  }

  onMounted(() => {
    frame = requestAnimationFrame(tick)
    if (options.demo) {
      scheduleDemo()
      return
    }
    void loadBest()
    // 繋がらなくても(プラグインが無くても)ゲームは動く。リアクションが来ないだけ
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

  return { view, stageSource, react }
}
