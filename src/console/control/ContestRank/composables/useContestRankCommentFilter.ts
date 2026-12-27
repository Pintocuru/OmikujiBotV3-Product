// products/src/console/control/ContestRank/composables/useContestRankCommentFilter.ts
// 格付けのコメント表示ルールを、画面で「ON」にしている間だけ有効化する。
// 企画の外でコメントが消えないことを最優先にする:
// - 既定は ON。ON/OFF は保存しない (画面を開き直すと ON に戻る)
// - 格付けルール以外に切り替えたら OFF に戻す
// - OFF・画面を閉じる・ページを離れるときは解除を送る。届かなくても、サーバー側の有効期間切れで失効する
// - OFF の画面は何も送らない (別のウィンドウで有効にしたルールを解除しない)
import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { commentFilterApi } from '@/manager/services/commentFilterApi'
import { buildContestRankCommentFilterRules, CONTEST_RANK_FILTER_OWNER } from '../scripts/commentFilterRules'
import type { ContestRankSettings } from '../scripts/contestRank'
import { startHeartbeat } from '../scripts/heartbeat'

/** ハートビート間隔。サーバー側の有効期間 (15秒) より十分短く取る */
export const COMMENT_FILTER_HEARTBEAT_MS = 5_000

export function useContestRankCommentFilter(settings: Ref<ContestRankSettings>) {
  /** 直近の送信に失敗したときの知らせ (成功したら空に戻る) */
  const error = ref('')
  const enabled = ref(true)
  /** ON にしたときに効くルール (画面の表示にも使う) */
  const rules = computed(() => buildContestRankCommentFilterRules(settings.value))

  /** サーバーにルールが残っている可能性がある */
  let registered = false
  let stopped = false
  let sending = false
  let dirty = false

  const release = () => commentFilterApi.setRules(CONTEST_RANK_FILTER_OWNER, [])

  const flush = async () => {
    if (sending) {
      dirty = true
      return
    }
    sending = true
    try {
      do {
        dirty = false
        const next = enabled.value && !stopped ? rules.value : []
        if (next.length === 0 && !registered) continue
        try {
          // 送信に失敗しても届いている可能性があるので、送る前に記録する
          if (next.length > 0) registered = true
          await commentFilterApi.setRules(CONTEST_RANK_FILTER_OWNER, next)
          if (next.length === 0) registered = false
          error.value = ''
        } catch (e) {
          error.value = e instanceof Error ? e.message : String(e)
        }
      } while (dirty)
    } finally {
      sending = false
    }
  }

  watch(
    () => settings.value.rule,
    (rule) => {
      if (rule !== 'kakuzuke') enabled.value = false
    }
  )
  watch([enabled, rules], () => void flush(), { immediate: true })
  const stopHeartbeat = startHeartbeat(() => void flush(), COMMENT_FILTER_HEARTBEAT_MS)

  /** ウィンドウを直接閉じたときは onBeforeUnmount が呼ばれないため、ここでも解除を送る */
  const onPageHide = () => {
    if (!registered) return
    enabled.value = false
    void release().catch(() => undefined)
  }
  globalThis.addEventListener?.('pagehide', onPageHide)

  onBeforeUnmount(() => {
    stopped = true
    stopHeartbeat()
    globalThis.removeEventListener?.('pagehide', onPageHide)
    // 送信中なら、その送信が終わったあとに解除を送る (順番が入れ替わらないように)
    void flush()
  })

  return { enabled, rules, error }
}
