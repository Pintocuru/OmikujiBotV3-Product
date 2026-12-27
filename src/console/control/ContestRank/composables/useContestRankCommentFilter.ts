// products/src/console/control/ContestRank/composables/useContestRankCommentFilter.ts
// 格付けのコメント表示ルールを、この画面が開いている間だけ有効化する。
// - 設定が変わったら送り直す。変化がなくてもハートビートで定期的に送る
//   (サーバー側の有効期間が切れると失効するため)
// - 画面を閉じたら解除を送る。送れなくても、失効で自動的に消える
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { commentFilterApi } from '@/manager/services/commentFilterApi'
import { buildContestRankCommentFilterRules, CONTEST_RANK_FILTER_OWNER } from '../scripts/commentFilterRules'
import type { ContestRankSettings } from '../scripts/contestRank'

/** ハートビート間隔。サーバー側の有効期間 (15秒) より十分短く取る */
export const COMMENT_FILTER_HEARTBEAT_MS = 5_000

export function useContestRankCommentFilter(settings: Ref<ContestRankSettings>) {
  /** 直近の送信に失敗したときの知らせ (成功したら空に戻る) */
  const error = ref('')

  let stopped = false
  let sending = false
  let dirty = false

  const flush = async () => {
    if (sending) {
      dirty = true
      return
    }
    sending = true
    try {
      do {
        dirty = false
        try {
          const rules = buildContestRankCommentFilterRules(settings.value)
          await commentFilterApi.setRules(CONTEST_RANK_FILTER_OWNER, rules)
          error.value = ''
        } catch (e) {
          error.value = e instanceof Error ? e.message : String(e)
        }
      } while (dirty && !stopped)
    } finally {
      sending = false
    }
  }

  // 開いた時点の設定も送る (前回のルールがサーバーに残っていても上書きされる)
  watch(settings, () => void flush(), { deep: true, immediate: true })
  const heartbeat = setInterval(() => void flush(), COMMENT_FILTER_HEARTBEAT_MS)

  onBeforeUnmount(() => {
    stopped = true
    clearInterval(heartbeat)
    // 解除を送る。届かなくても有効期間切れで失効する
    void commentFilterApi.setRules(CONTEST_RANK_FILTER_OWNER, []).catch(() => undefined)
  })

  return { error }
}
