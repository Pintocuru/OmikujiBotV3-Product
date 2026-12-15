// products/src/ui/game/EternalDoor/composables/useEternalDoor.ts
// ゲームの進行を、時計・リアクション・コメント・音・最高記録につなぐ。
import { onBeforeUnmount, onMounted, ref, shallowRef, type Ref } from 'vue'
import { reactionMap } from '@/maps/OmikujiData'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import type { RecentCommentsManager } from '@/generator/stores/RecentComments/RecentCommentsManager'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { COUNTDOWN_LABELS, DOOR_SECONDS } from '../scripts/eternalDoorConstants'
import { advance, createGame, pressReaction, type GameEvent, type GameState } from '../scripts/eternalDoorEngine'
import { ETERNAL_DOOR_TEXT } from '../scripts/eternalDoorText'
import type { EternalDoorStageSource } from '../render/EternalDoorStage'
import type { EternalDoorRunRecord } from '../scripts/eternalDoorRecord'
import { createEternalDoorSound, type ExtraSounds } from './eternalDoorSound'
import { createRecordKeeper } from './recordKeeper'

export type EternalDoorOptions = {
  record: boolean
  demo: boolean
  /** 成功・失敗のときに、既定音に加えて鳴らす mp3 のパス(空なら鳴らさない)。設定が変わっても追えるよう、関数で受け取る */
  extraSounds?: ExtraSounds
  /** 新着コメントの受け皿。スマホからリアクションを送れない視聴者のため、コメントも押下として扱う */
  commentSource?: Pick<RecentCommentsManager, 'subscribeNew'>
}

/** ドアまでの進捗(0〜1)。毎フレーム変わるので、view とは別にして、バーだけが描き直されるようにする */
export type EternalDoorProgressSource = { progress: Ref<number> }

export type EternalDoorView = {
  phase: GameState['phase']
  lane: number
  cleared: number
  best: number
  runId: number
  countdownLabel: string | null
  passLabel: string | null
  /** 直近のゲームオーバー記録(新しい順。最大 10 件) */
  history: EternalDoorRunRecord[]
  /** 今回のゲームオーバーで自己ベストを更新した */
  newRecord: boolean
}

const MAX_POPUPS_PER_REACTION = 6
const MAX_FRAME_SECONDS = 0.25
const PASS_LABEL_SECONDS = 1.2

/** 画面に関わる値が変わっていないか(変わっていなければ、view を作り直さず、HUD などを描き直させない) */
const sameView = (a: EternalDoorView, b: EternalDoorView): boolean =>
  a.phase === b.phase &&
  a.lane === b.lane &&
  a.cleared === b.cleared &&
  a.best === b.best &&
  a.runId === b.runId &&
  a.countdownLabel === b.countdownLabel &&
  a.passLabel === b.passLabel &&
  a.history === b.history &&
  a.newRecord === b.newRecord

const emojiOf = (label: string): string => (reactionMap.youtube as Record<string, string>)[label] ?? label

export const useEternalDoor = (options: EternalDoorOptions) => {
  const rng = Math.random
  const game = createGame(rng)
  const events: GameEvent[] = []
  const stageEvents: GameEvent[] = []
  const popups: string[] = []
  const sound = createEternalDoorSound(options.extraSounds)
  const record = createRecordKeeper({ enabled: options.record, isDisposed: () => disposed })

  let runId = 0
  let frame = 0
  let lastTime = 0
  let demoTimer: ReturnType<typeof setTimeout> | undefined
  let unsubscribeComments: (() => void) | undefined
  let disposed = false
  /** 画面に出ている間だけ true。出ていないときは、時計・疑似リアクション・音をすべて止める */
  let active = false
  let started = false
  let passLabel: string | null = null
  let newRecord = false
  let passLabelLeft = 0

  const makeView = (): EternalDoorView => ({
    phase: game.phase,
    lane: game.lane,
    cleared: game.cleared,
    best: Math.max(record.best, game.cleared),
    runId,
    countdownLabel: game.phase === 'countdown' ? COUNTDOWN_LABELS[game.countdownStep] : null,
    passLabel,
    history: record.history,
    newRecord,
  })
  const progressOf = () => (game.phase === 'running' || game.phase === 'gameOver' ? game.progress / DOOR_SECONDS : 0)
  const view = shallowRef<EternalDoorView>(makeView())
  const progressSource: EternalDoorProgressSource = { progress: ref(progressOf()) }
  /** 変わったときだけ view を差し替える。進捗は毎フレーム、別に更新する */
  const commitView = () => {
    const next = makeView()
    if (!sameView(view.value, next)) view.value = next
    progressSource.progress.value = progressOf()
  }

  const handleEvents = () => {
    for (const event of events) {
      if (event.type === 'laneMove') sound.laneMove()
      if (event.type === 'break') {
        sound.success()
        passLabel = ETERNAL_DOOR_TEXT.pass(event.cleared)
        passLabelLeft = PASS_LABEL_SECONDS
      }
      if (event.type === 'gameOver') {
        const createdAt = Date.now()
        newRecord = record.note(event.cleared, createdAt)
        runId += 1
        if (newRecord) sound.newRecord()
        else sound.failure()
        void record.save(event.cleared, createdAt)
      }
      if (event.type === 'countdown') sound.countdown(event.step)
      if (event.type === 'restart') {
        passLabel = null
        passLabelLeft = 0
        newRecord = false
        sound.countdown(0)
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
    commitView()
    frame = requestAnimationFrame(tick)
  }

  const react = (labels: readonly string[] = []) => {
    if (!active) return
    pressReaction(game, rng, events)
    for (const label of labels.slice(0, MAX_POPUPS_PER_REACTION)) popups.push(emojiOf(label))
    handleEvents()
    commitView()
  }

  const onReactions = (aggregated: Record<string, number>) => {
    if (!active) return
    const labels: string[] = []
    for (const [label, count] of Object.entries(aggregated)) {
      for (let i = 0; i < count && labels.length < MAX_POPUPS_PER_REACTION; i++) labels.push(label)
    }
    if (labels.length > 0) react(labels)
  }

  const onComments = (comments: OmikenCommentType[]) => {
    if (!active || comments.length === 0) return
    react()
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
      sound.countdown(0)
    }
    if (options.demo) scheduleDemo()
  }

  onMounted(() => {
    if (options.demo) return
    void record.load()
    GetReactions(onReactions).catch((error) => console.error('[EternalDoor] リアクションの購読に失敗しました', error))
    unsubscribeComments = options.commentSource?.subscribeNew(onComments)
  })

  onBeforeUnmount(() => {
    disposed = true
    cancelAnimationFrame(frame)
    clearTimeout(demoTimer)
    unsubscribeComments?.()
    if (!options.demo) unsubscribeReactions()
  })

  const stageSource: EternalDoorStageSource = {
    getState: () => game,
    drainEvents: () => stageEvents.splice(0),
    drainPopups: () => popups.splice(0),
  }

  return { view, progressSource, stageSource, react, setActive }
}
