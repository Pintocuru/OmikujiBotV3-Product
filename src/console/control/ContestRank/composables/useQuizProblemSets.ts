// products/src/console/control/ContestRank/composables/useQuizProblemSets.ts
// 問題セットの一覧・編集中の下書き・現在の問題。タブを切り替えても消えないよう、画面の本体で 1 つ持つ
import { computed, ref } from 'vue'
import { quizProblemSetApi } from '@product/manager/services/quizProblemSetApi'
import type { QuizProblem, QuizProblemSet } from '@product/types/api'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'
import { cloneData, createProblemSet, parseProblemSetFile, resolveImportIds } from '../scripts/quizProblemSet'

export function useQuizProblemSets() {
  const problemSets = ref<QuizProblemSet[]>([])
  const draft = ref<QuizProblemSet | null>(null)
  /** 下書きを開いた(保存した)時点の内容。新規で未保存なら空 */
  const savedDraft = ref('')
  const current = ref<QuizProblem | null>(null)
  const loadedCurrent = ref('')
  const busy = ref(false)
  const error = ref('')
  const message = ref('')

  const dirty = computed(() => draft.value !== null && JSON.stringify(draft.value) !== savedDraft.value)
  const currentEdited = computed(() => current.value !== null && JSON.stringify(current.value) !== loadedCurrent.value)

  /** 通信を伴う操作。失敗は error に出して false */
  const run = async (task: () => Promise<void>): Promise<boolean> => {
    busy.value = true
    error.value = ''
    message.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessageOf(e)
      return false
    } finally {
      busy.value = false
    }
  }

  const fetchList = async () => {
    problemSets.value = await quizProblemSetApi.list()
  }
  const refresh = () => run(fetchList)

  const open = (set: QuizProblemSet) => {
    draft.value = cloneData(set)
    savedDraft.value = JSON.stringify(set)
  }
  const create = () => {
    draft.value = createProblemSet()
    savedDraft.value = ''
  }
  const close = () => {
    draft.value = null
  }

  const save = () =>
    run(async () => {
      if (!draft.value) return
      const snapshot = cloneData(draft.value)
      await quizProblemSetApi.save(snapshot)
      savedDraft.value = JSON.stringify(snapshot)
      await fetchList()
      message.value = '保存しました'
    })

  const remove = (id: string) =>
    run(async () => {
      await quizProblemSetApi.remove(id)
      if (draft.value?.id === id) close()
      await fetchList()
    })

  const importText = (text: string) =>
    run(async () => {
      const parsed = parseProblemSetFile(text)
      if (!parsed.ok) throw new Error(parsed.error)
      await fetchList() // 最新の ID と重ならないようにする
      const sets = resolveImportIds(parsed.problemSets, [
        ...problemSets.value.map((set) => set.id),
        ...(draft.value ? [draft.value.id] : []),
      ])
      let saved = 0
      try {
        for (const set of sets) {
          await quizProblemSetApi.save(set)
          saved += 1
        }
      } catch (e) {
        await fetchList()
        throw new Error(`${sets.length} 件中 ${saved} 件を取り込んだところで失敗しました: ${errorMessageOf(e)}`)
      }
      await fetchList()
      message.value = `${saved} 件を追加しました`
    })

  /** 現在の問題にする(コピーなので、編集しても問題セットは変わらない) */
  const loadCurrent = (problem: QuizProblem) => {
    current.value = cloneData(problem)
    loadedCurrent.value = JSON.stringify(problem)
  }

  return {
    problemSets,
    draft,
    dirty,
    current,
    currentEdited,
    busy,
    error,
    message,
    refresh,
    open,
    create,
    close,
    save,
    remove,
    importText,
    loadCurrent,
  }
}
