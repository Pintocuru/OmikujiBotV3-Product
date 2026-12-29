// products/src/console/control/ContestRank/composables/useQuizPublish.ts
// 現在の問題を、QuizChoice へ公開する(共有ステートに書くのは Console だけ)
// サーバー上の公開状態を唯一の正とし、複数 Console はポーリングと expectedRev で同期する
import { useI18n } from 'vue-i18n'
import { onScopeDispose, ref } from 'vue'
import { liveStateApi, LiveStateConflictError } from '@product/manager/services/liveStateApi'
import {
  QUIZ_CHOICE_STATE_KEY,
  QuizChoiceStateSchema,
  type QuizChoiceData,
  type QuizChoiceStateType,
} from '@product/types/ui'
import type { QuizProblem } from '@product/types/api'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'
import { toQuizChoiceData } from '../scripts/quizProblemSet'
import { startHeartbeat } from '../scripts/heartbeat'

const POLL_MS = 1500
/** 回答人数を読み直して送る間隔。QuizChoice 側の期限より十分に短くする */
export const COUNT_SEND_MS = 3000

function applyServerData(data: QuizChoiceData | null | undefined): QuizChoiceData | null {
  if (!data) return null
  return data.question ? data : null
}

export function useQuizPublish(loadCounts?: () => Promise<number[]>) {
  const { t } = useI18n()
  /** サーバー上の公開内容。null は非公開。ローカル想定値ではない */
  const published = ref<QuizChoiceData | null>(null)
  /** 初期 restore 完了。完了前は公開・非公開・強調を禁止する */
  const ready = ref(false)
  const busy = ref(false)
  const error = ref('')
  /** 最後に確定したサーバー rev (楽観的ロック・ポーリング用) */
  let lastRev = 0
  let pollTimer: ReturnType<typeof setTimeout> | null = null
  let stopped = false
  /** 操作中に届いた古いポーリング結果で上書きしない */
  let inFlight = false

  const applyFromValue = (value: unknown, rev: number) => {
    if (rev < lastRev) return
    lastRev = rev
    if (value == null) {
      published.value = null
      return
    }
    const parsed = QuizChoiceStateSchema.safeParse(value)
    if (!parsed.success) {
      // 古い表示を固定化せず、非公開として扱って知らせる(rev は進んでいるので再取得では直らない)
      published.value = null
      error.value = t('contestRank.currentProblem.invalidPublished')
      return
    }
    published.value = applyServerData(parsed.data.data)
  }

  const schedulePoll = () => {
    if (stopped) return
    if (pollTimer) clearTimeout(pollTimer)
    pollTimer = setTimeout(() => void poll(), POLL_MS)
  }

  const poll = async () => {
    if (stopped || inFlight) {
      schedulePoll()
      return
    }
    try {
      const result = await liveStateApi.load(QUIZ_CHOICE_STATE_KEY, lastRev)
      if (stopped || inFlight) return
      if (result.changed) applyFromValue(result.value, result.rev)
    } catch {
      // サーバー未接続時は無視
    } finally {
      schedulePoll()
    }
  }

  const restore = async () => {
    try {
      const result = await liveStateApi.load(QUIZ_CHOICE_STATE_KEY)
      if (!inFlight) applyFromValue(result.value, result.rev)
    } catch (e) {
      error.value = errorMessageOf(e)
    }
    ready.value = true
    // 起動時に公開中が残っていたら自動で非公開にする。
    // 回答集計はローカル状態で前回分が残らないため、問題だけ復元されると幽霊表示になる。
    // ここ（起動直後の restore）だけに限定し、ポーリングでは他 Console の公開を消さない。
    // 失敗時は send が error を立て、公開中表示のまま残る（無言で失敗しない）。
    if (published.value) await unpublish()
    schedulePoll()
  }

  /** 公開する値。人数を読めないときは人数を付けない */
  const stateOf = async (data: QuizChoiceData): Promise<QuizChoiceStateType> => {
    if (!data.question || !loadCounts) return { v: 1, data }
    try {
      return { v: 1, data, counts: await loadCounts(), sentAt: Date.now() }
    } catch {
      return { v: 1, data }
    }
  }

  /** 実行中の人数の送り直し。操作はこれを待ってから保存し、rev の衝突を避ける */
  let refreshing: Promise<void> | null = null

  const sendCounts = async () => {
    const data = published.value
    if (!data) return
    const state = await stateOf(data)
    // 読んでいる間に操作が始まった・内容が変わったときは送らない
    if (stopped || inFlight || published.value !== data || !state.counts) return
    try {
      const saved = await liveStateApi.save(QUIZ_CHOICE_STATE_KEY, state, lastRev)
      lastRev = saved.rev
    } catch (e) {
      // 通信エラーは次の回で送り直す
      if (e instanceof LiveStateConflictError) applyFromValue(e.conflict.value, e.conflict.rev)
    }
  }

  // 隠れたウィンドウでも止まらないように、Web Worker で刻む
  const stopHeartbeat = loadCounts
    ? startHeartbeat(() => {
        if (stopped || inFlight || refreshing || !published.value) return
        refreshing = sendCounts().finally(() => (refreshing = null))
      }, COUNT_SEND_MS)
    : undefined

  onScopeDispose(() => {
    stopHeartbeat?.()
    stopped = true
    if (pollTimer) clearTimeout(pollTimer)
    pollTimer = null
  })

  const send = async (data: QuizChoiceData) => {
    if (!ready.value || busy.value) return
    busy.value = true
    inFlight = true
    error.value = ''
    try {
      await refreshing
      const state = await stateOf(data)
      const saved = await liveStateApi.save(QUIZ_CHOICE_STATE_KEY, state, lastRev)
      lastRev = saved.rev
      published.value = applyServerData(data)
    } catch (e) {
      if (e instanceof LiveStateConflictError) {
        applyFromValue(e.conflict.value, e.conflict.rev)
        error.value = t('contestRank.currentProblem.conflict')
      } else {
        error.value = errorMessageOf(e)
      }
    } finally {
      inFlight = false
      busy.value = false
    }
  }

  const publish = (problem: QuizProblem) => send(toQuizChoiceData(problem))
  const unpublish = () => send({ question: '', choices: [], highlight: null })
  /** 公開中の内容の強調を切り替える(同じ番号なら解除)。サーバー公開内容のみ対象 */
  const highlight = (number: number) => {
    const data = published.value
    if (!data) return
    return send({ ...data, highlight: data.highlight === number ? null : number })
  }

  void restore()

  return { published, ready, busy, error, publish, unpublish, highlight }
}
