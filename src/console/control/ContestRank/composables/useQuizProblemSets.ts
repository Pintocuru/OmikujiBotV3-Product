// products/src/console/control/ContestRank/composables/useQuizProblemSets.ts
// 問題セットの一覧・編集中の下書き・現在の問題。タブを切り替えても消えないよう、画面の本体で 1 つ持つ
import { computed, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import { QuizProblemSetSchema, type QuizProblem, type QuizProblemSet } from '@product/types/api'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'
import { cloneData, createProblemSet, parseProblemSetFile, resolveImportIds } from '../scripts/quizProblemSet'

/** GameConfig API では、ContestRank の問題セットを 1 つの設定として保存する */
const GAME_CONFIG_KEY = 'contestRank'

const sortProblemSets = (sets: QuizProblemSet[]) => sets.sort((a, b) => a.name.localeCompare(b.name, 'ja'))

/** 保存済みデータを読み込む。形式が壊れている場合は空扱いにせず、エラーにする */
const readProblemSets = async (): Promise<QuizProblemSet[]> => {
  const config = await gameConfigApi.loadConfig(GAME_CONFIG_KEY)
  if (!config || config.problemSets === undefined) return []

  const parsed = QuizProblemSetSchema.array().safeParse(config.problemSets)
  if (!parsed.success) throw new Error('保存済みの問題セットの形式が正しくありません')
  return sortProblemSets(parsed.data)
}

/** 一覧全体を GameConfig API で保存する */
const writeProblemSets = async (sets: QuizProblemSet[]) => {
  const problemSets = sortProblemSets(sets)
  await gameConfigApi.saveConfig(GAME_CONFIG_KEY, { problemSets })
  return problemSets
}

export function useQuizProblemSets() {
  const problemSets = ref<QuizProblemSet[]>([])
  const draft = ref<QuizProblemSet | null>(null)
  /** 下書きを開いた(保存した)時点の内容。新規で未保存なら空 */
  const savedDraft = ref('')
  /** 下書きの中で、編集欄に出している問題。タブを切り替えても保つ */
  const selectedProblemId = ref('')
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
    problemSets.value = await readProblemSets()
  }
  const refresh = () => run(fetchList)

  const open = (set: QuizProblemSet) => {
    draft.value = cloneData(set)
    savedDraft.value = JSON.stringify(set)
    selectedProblemId.value = set.problems[0]?.id ?? ''
  }
  const create = () => {
    draft.value = createProblemSet()
    savedDraft.value = ''
    selectedProblemId.value = ''
  }
  const close = () => {
    draft.value = null
  }

  const save = () =>
    run(async () => {
      if (!draft.value) return
      const snapshot = cloneData(draft.value)
      // 直前に最新一覧を取得し、別セットへの更新をできるだけ保持する
      const latest = await readProblemSets()
      const next = await writeProblemSets([...latest.filter((set) => set.id !== snapshot.id), snapshot])
      problemSets.value = next
      savedDraft.value = JSON.stringify(snapshot)
      message.value = '保存しました'
    })

  const remove = (id: string) =>
    run(async () => {
      const latest = await readProblemSets()
      problemSets.value = await writeProblemSets(latest.filter((set) => set.id !== id))
      if (draft.value?.id === id) close()
    })

  const importText = (text: string) =>
    run(async () => {
      const parsed = parseProblemSetFile(text)
      if (!parsed.ok) throw new Error(parsed.error)

      const latest = await readProblemSets()
      const sets = resolveImportIds(parsed.problemSets, [
        ...latest.map((set) => set.id),
        ...(draft.value ? [draft.value.id] : []),
      ])
      problemSets.value = await writeProblemSets([...latest, ...sets])
      message.value = `${sets.length} 件を追加しました`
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
    selectedProblemId,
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
