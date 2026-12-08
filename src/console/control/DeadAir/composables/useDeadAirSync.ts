// products/src/console/control/DeadAir/composables/useDeadAirSync.ts
// 共有ステート API (live-state) へ、Console の状態を預ける (書くのは Console だけ。OBS 側の UI は読むだけ)
// - 状態が変わったとき (trigger) にまとめて送る。変化がなくても、ハートビートで定期的に送る
//   (UI は、seq が進まなくなったら、console が閉じたとみなして補間を止める)
// - 残り時間は、毎秒は送らない。UI が、受け取った時点の値から、手元で補間する
import { onBeforeUnmount, ref, watch, type WatchSource } from 'vue'
import { liveStateApi } from '@product/manager/services/liveStateApi'
import { DEAD_AIR_STATE_KEY, type DeadAirStateType } from '@product/types/ui'
import { HEARTBEAT_INTERVAL_MS, SAVE_DEBOUNCE_MS } from '../scripts/deadAirConstants'

export function useDeadAirSync(build: (seq: number) => DeadAirStateType, trigger: WatchSource) {
  /** 直近の保存に失敗したときの知らせ (成功したら空に戻る) */
  const error = ref('')

  let seq = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  let saving = false
  let dirty = false
  let stopped = false

  /**
   * 最新の状態を送る
   * 送信中に状態が変わったときは、終わってからもう一度送る (順序が入れ替わって、古い状態で上書きしないため)
   */
  const flush = async () => {
    if (timer) clearTimeout(timer)
    timer = null
    if (saving) {
      dirty = true
      return
    }
    saving = true
    try {
      do {
        dirty = false
        try {
          await liveStateApi.save(DEAD_AIR_STATE_KEY, build(++seq))
          error.value = ''
        } catch (e) {
          error.value = e instanceof Error ? e.message : String(e)
        }
      } while (dirty && !stopped)
    } finally {
      saving = false
    }
  }

  const schedule = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void flush(), SAVE_DEBOUNCE_MS)
  }

  // 開いた時点の状態も送る (前回の状態が、サーバーに残っていても上書きされる)
  watch(trigger, schedule, { immediate: true })

  const heartbeat = setInterval(() => void flush(), HEARTBEAT_INTERVAL_MS)

  onBeforeUnmount(() => {
    stopped = true
    clearInterval(heartbeat)
    if (timer) clearTimeout(timer)
  })

  return { error, flush }
}
