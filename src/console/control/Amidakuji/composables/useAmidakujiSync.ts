// products/src/console/control/Amidakuji/composables/useAmidakujiSync.ts
// 共有ステート API (live-state) へ、Console の状態を預ける (書くのは Console だけ。OBS 側の UI は読むだけ)
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { liveStateApi } from '@product/manager/services/liveStateApi'
import { AMIDAKUJI_STATE_KEY, type AmidakujiStateType } from '@product/types/ui'

/** 変化のあと、まとめて送るまでの待ち(ミリ秒)。コメント募集で参加者が続けて増えても、送信をまとめる */
const SAVE_DEBOUNCE_MS = 200

export function useAmidakujiSync(state: Ref<AmidakujiStateType>) {
  /** 直近の保存に失敗したときの知らせ (成功したら空に戻る) */
  const error = ref('')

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
          await liveStateApi.save(AMIDAKUJI_STATE_KEY, state.value)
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
  watch(state, schedule, { deep: true, immediate: true })

  onBeforeUnmount(() => {
    stopped = true
    if (timer) clearTimeout(timer)
  })

  return { error, flush }
}
