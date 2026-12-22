// products/server/core/handlers/quizProblemSetHandler.ts
// ContestRank の問題セット (1 セット = 1 ファイル: quiz-problem-sets/<id>.json)
import { ApiResult } from '@server/types'
import * as fileSystem from '@server/core/services/fileSystemService'
import { ok, badRequest, guard } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { withLock } from '@server/core/utils/mutex'
import {
  QuizIdSchema,
  QuizProblemSetSchema,
  SaveQuizProblemSetRequestSchema,
  type QuizProblemSet,
} from '@product/types/api'

/** 保存先 (server 配下) */
const QUIZ_PROBLEM_SETS_DIR = 'data/quiz-problem-sets'

const toFileName = (id: string) => `${id}.json`

/** 保存済みの一覧(名前順)。読めない・形式が違うファイルは一覧に出さない(ファイルは残す) */
export async function listQuizProblemSets(): Promise<ApiResult> {
  return guard('List quiz problem sets', 'Failed to list quiz problem sets', async () => {
    const files = await fileSystem.getFileList(QUIZ_PROBLEM_SETS_DIR, { withMeta: false, recursive: false })

    const sets: QuizProblemSet[] = []
    for (const file of files) {
      if (file.name.includes('/') || !file.name.endsWith('.json')) continue
      if (!QuizIdSchema.safeParse(file.name.replace(/\.json$/, '')).success) continue
      try {
        sets.push(QuizProblemSetSchema.parse(await fileSystem.loadFile(QUIZ_PROBLEM_SETS_DIR, file.name)))
      } catch (error) {
        console.warn(`Skipped invalid quiz problem set: ${file.name}`, error)
      }
    }

    return ok(sets.sort((a, b) => a.name.localeCompare(b.name, 'ja')))
  })
}

/** 保存 (同じ id なら上書き) */
export async function saveQuizProblemSet(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveQuizProblemSetRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  const { problemSet } = parsed.data
  return withLock(`quiz-problem-set:${problemSet.id}`, () =>
    guard('Save quiz problem set', 'Failed to save quiz problem set', async () => {
      await fileSystem.saveFile(QUIZ_PROBLEM_SETS_DIR, toFileName(problemSet.id), JSON.stringify(problemSet))
      return ok({ id: problemSet.id })
    })
  )
}

/** 削除 */
export async function deleteQuizProblemSet(id: string | undefined): Promise<ApiResult> {
  const parsedId = QuizIdSchema.safeParse(id)
  if (!parsedId.success) return badRequest('Invalid id')

  return withLock(`quiz-problem-set:${parsedId.data}`, () =>
    guard(
      'Delete quiz problem set',
      'Failed to delete quiz problem set',
      async () => {
        await fileSystem.deleteFile(QUIZ_PROBLEM_SETS_DIR, toFileName(parsedId.data))
        return ok({ message: 'Quiz problem set deleted successfully' })
      },
      { notFound: 'Quiz problem set not found' }
    )
  )
}
