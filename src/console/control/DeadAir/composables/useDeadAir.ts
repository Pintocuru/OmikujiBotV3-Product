// products/src/console/control/DeadAir/composables/useDeadAir.ts
// DeadAir の進行 (開始 → 進行 → ゲームオーバー → 復活)・操作・自動ルール。状態を共有ステートへ預ける (表示は、OBS 側の UI が持つ)
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formatDeadAirTime, isDeadAirCritical, isDeadAirWarning, type DeadAirPhase } from '@product/types/ui'
import { DEAD_AIR_COUNTER_LABELS, TICK_INTERVAL_MS } from '../scripts/deadAirConstants'
import { sanitizeConfig, type DeadAirConfig } from '../scripts/deadAirConfig'
import { createTracker, observeCounters, type CounterTracker } from '../scripts/counterRules'
import {
  addLife,
  addTime,
  applyRule,
  bonusFraction,
  createInitialState,
  loseLife,
  pause,
  resume,
  revive,
  setSpeed,
  start,
  subtractTime,
  tick,
  toEngineConfig,
  type DeadAirEngineState,
} from '../scripts/deadAirEngine'
import { MANUAL_TIME_STEP_SECONDS } from '../scripts/deadAirConstants'
import { buildDeadAirState } from '../scripts/state'
import { useDeadAirConfig } from './useDeadAirConfig'
import { useDeadAirCounters } from './useDeadAirCounters'
import { useDeadAirSync } from './useDeadAirSync'

/** 「最初から」のたびに新しくする ID (UI が、新しい回を見分けるため) */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function useDeadAir() {
  const config = useDeadAirConfig()
  const counterSource = useDeadAirCounters()
  const { counters } = counterSource

  /** ゲームで使っている設定 (開始したときに、保存した値で確定する。開始前は、編集中の値に追従する) */
  const active = ref<DeadAirConfig>(sanitizeConfig(config.draft))
  const engineConfig = computed(() => toEngineConfig(active.value))

  const engine = ref<DeadAirEngineState>(createInitialState(engineConfig.value))
  const sessionId = ref(newId())
  /** 残り時間が連続的でなく変わった (ミス・時間加算・復活など) ときに増やす。共有ステートへ送るきっかけ */
  const revision = ref(0)

  let tracker: CounterTracker = createTracker({})

  const phase = computed<DeadAirPhase>(() => engine.value.phase)
  const isReady = computed(() => phase.value === 'ready')

  /** 状態を差し替える。discrete のときは、共有ステートへすぐ送る */
  const commit = (next: DeadAirEngineState, discrete = true) => {
    if (next === engine.value) return
    engine.value = next
    if (discrete) revision.value++
  }

  // --- 開始前は、編集中の設定を、そのまま表示に反映する ---
  watch(
    () => JSON.stringify(config.draft),
    () => {
      if (!isReady.value) return
      active.value = sanitizeConfig(config.draft)
      engine.value = createInitialState(engineConfig.value)
      revision.value++
    }
  )

  // --- 進行 (実時間で測る。間引かれても、ずれない) ---
  let lastTickAt = performance.now()
  let timerId: ReturnType<typeof setInterval> | null = null

  const onTick = () => {
    const now = performance.now()
    const dt = (now - lastTickAt) / 1000
    lastTickAt = now
    const before = engine.value
    const next = tick(before, engineConfig.value, dt)
    if (next === before) return
    // ミス・ゲームオーバーは、すぐ送る。普通に時間が減っただけなら、送らない (UI が補間する)
    commit(next, next.lives !== before.lives || next.phase !== before.phase)
  }

  onMounted(() => {
    void config.load() // 保存済みの設定を読む (開始前の表示には、読み込んだ値が反映される)
    lastTickAt = performance.now()
    timerId = setInterval(onTick, TICK_INTERVAL_MS)
  })
  onBeforeUnmount(() => {
    if (timerId) clearInterval(timerId)
  })

  // --- 自動ルール (カウンターが増えたとき) ---
  watch(counters, (snapshot) => {
    const result = observeCounters(tracker, snapshot, active.value.rules, phase.value === 'running')
    tracker = result.tracker
    if (result.fired.length === 0) return
    let next = engine.value
    for (const rule of result.fired) next = applyRule(next, engineConfig.value, rule)
    commit(next)
  })

  // --- 操作 ---
  const startGame = async () => {
    if (!isReady.value) return
    // 設定は、開始したときに保存する (保存に失敗しても、ゲームは始められる)
    const saved = await config.commit()
    if (!isReady.value) return
    active.value = saved
    tracker = createTracker(counters.value)
    lastTickAt = performance.now()
    commit(start(createInitialState(toEngineConfig(saved))))
  }

  const togglePause = () => {
    lastTickAt = performance.now()
    commit(phase.value === 'running' ? pause(engine.value) : resume(engine.value))
  }

  const reviveGame = (lives?: number) => {
    lastTickAt = performance.now()
    commit(revive(engine.value, engineConfig.value, lives))
  }

  /** ミス (残り時間が 0 になったときと同じ処理) */
  const missLife = () => commit(loseLife(engine.value, engineConfig.value))
  const gainLife = () => commit(addLife(engine.value, engineConfig.value))
  const gainTime = () => commit(addTime(engine.value, engineConfig.value, MANUAL_TIME_STEP_SECONDS))
  const loseTime = () => commit(subtractTime(engine.value, MANUAL_TIME_STEP_SECONDS))
  const changeSpeed = (speed: number) => commit(setSpeed(engine.value, speed))

  /** 最初から (設定はそのまま。開始前に戻る) */
  const restart = () => {
    active.value = sanitizeConfig(config.draft)
    engine.value = createInitialState(engineConfig.value)
    sessionId.value = newId()
    tracker = createTracker({})
    counterSource.resetReactions()
    revision.value++
  }

  // --- 画面に出す値 ---
  const formattedTime = computed(() => formatDeadAirTime(engine.value.remainSeconds))
  // 一時停止中も、警告の見た目を保つ (OBS 側の表示と同じ)
  const counting = computed(() => phase.value === 'running' || phase.value === 'paused')
  const isWarning = computed(() => counting.value && isDeadAirWarning(engine.value.remainSeconds))
  const isCritical = computed(() => counting.value && isDeadAirCritical(engine.value.remainSeconds))
  const timeFraction = computed(() =>
    engineConfig.value.maxSeconds > 0 ? Math.min(engine.value.remainSeconds / engineConfig.value.maxSeconds, 1) : 0
  )
  const bonus = computed(() => bonusFraction(engine.value, engineConfig.value))

  // --- 共有ステート (OBS 側の UI へ) ---
  const optionalKey = computed(() => active.value.optionalCounterKey)
  const optionalValue = computed(() => (optionalKey.value ? counters.value[optionalKey.value] : undefined))

  const { error: syncError } = useDeadAirSync(
    (seq) =>
      buildDeadAirState({
        sessionId: sessionId.value,
        seq,
        engine: engine.value,
        config: engineConfig.value,
        optional: optionalKey.value
          ? { label: DEAD_AIR_COUNTER_LABELS[optionalKey.value], value: optionalValue.value }
          : null,
      }),
    () => `${revision.value}|${sessionId.value}|${optionalKey.value ?? ''}|${optionalValue.value ?? ''}`
  )

  return {
    // 状態
    engine,
    phase,
    isReady,
    active,
    formattedTime,
    isWarning,
    isCritical,
    timeFraction,
    bonus,
    // 設定とカウンター
    config,
    counters,
    metaStatus: counterSource.metaStatus,
    reactionStatus: counterSource.reactionStatus,
    reconnectCounters: counterSource.connect,
    syncError,
    // 操作
    startGame,
    togglePause,
    reviveGame,
    missLife,
    gainLife,
    gainTime,
    loseTime,
    changeSpeed,
    restart,
  }
}
