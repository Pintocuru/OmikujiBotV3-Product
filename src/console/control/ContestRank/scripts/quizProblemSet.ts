// products/src/console/control/ContestRank/scripts/quizProblemSet.ts
// 問題セットの組み立てと、JSON の入出力(通信を持たない)
import { nanoid } from 'nanoid'
import { z } from 'zod'
import { QUIZ_CHOICE_MAX, QuizProblemSetSchema, type QuizProblem, type QuizProblemSet } from '@product/types/api'
import type { QuizChoiceData } from '@product/types/ui'

export const QUIZ_FILE_TYPE = 'contestRank.quizProblemSets'
export const QUIZ_FILE_VERSION = 1

export const createQuizId = () => nanoid(12)
export const createProblem = (): QuizProblem => ({ id: createQuizId(), question: '', choices: [] })
export const createProblemSet = (name: string): QuizProblemSet => ({ id: createQuizId(), name, problems: [] })

export const cloneData = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T

/** 選択肢を 1 つ書き換える。末尾の空欄は落とし、途中の空欄は番号を保つため残す */
export const setChoice = (choices: readonly string[], index: number, value: string): string[] => {
  const next = Array.from({ length: QUIZ_CHOICE_MAX }, (_, i) => (i === index ? value : (choices[i] ?? '')))
  while (next.length && next[next.length - 1] === '') next.pop()
  return next
}

export const serializeProblemSets = (problemSets: readonly QuizProblemSet[]): string =>
  JSON.stringify({ type: QUIZ_FILE_TYPE, version: QUIZ_FILE_VERSION, problemSets }, null, 2)

const FileSchema = z.object({
  type: z.literal(QUIZ_FILE_TYPE),
  version: z.literal(QUIZ_FILE_VERSION),
  problemSets: z.array(QuizProblemSetSchema).min(1),
})

/** 貼り付け用の最小形式 (生成AI に書かせやすい形。ID は取り込み時に振る) */
const PastedProblemSchema = z.object({
  question: z.string().trim().min(1),
  choices: z.array(z.string()).max(QUIZ_CHOICE_MAX).default([]),
  note: z.string().optional(),
})
const PastedSetSchema = z.object({
  name: z.string().trim().min(1),
  problems: z.array(PastedProblemSchema).min(1),
})

export type ParseResult =
  | { ok: true; problemSets: QuizProblemSet[] }
  | { ok: false; error: 'invalidJson' | 'invalidFormat'; path?: string; message?: string }

/** 1 件でも形式が違えば、全体を取り込まない */
export const parseProblemSetFile = (text: string): ParseResult => {
  let raw: unknown
  try {
    // 生成AI の回答に付くコードフェンスは外して読む
    raw = JSON.parse(
      text
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
    )
  } catch {
    return { ok: false, error: 'invalidJson' }
  }
  const parsed = FileSchema.safeParse(raw)
  if (parsed.success) return { ok: true, problemSets: parsed.data.problemSets }

  // 貼り付け用の最小形式: 1セット、またはセットの配列
  const pasted = z
    .array(PastedSetSchema)
    .min(1)
    .safeParse(Array.isArray(raw) ? raw : [raw])
  if (pasted.success) {
    const problemSets = pasted.data.map((set) => ({
      id: createQuizId(),
      name: set.name,
      problems: set.problems.map((problem) => ({ ...problem, id: createQuizId() })),
    }))
    const validated = z.array(QuizProblemSetSchema).safeParse(problemSets)
    if (validated.success) return { ok: true, problemSets: validated.data }
    const issue = validated.error.issues[0]
    return { ok: false, error: 'invalidFormat', path: issue?.path.join('.'), message: issue?.message }
  }
  const issue = pasted.error.issues[0]
  return { ok: false, error: 'invalidFormat', path: issue?.path.join('.'), message: issue?.message }
}

/**
 * 取り込む前に ID の重複を解消する(保存済みのデータは上書きしない)
 * 保存済み・同じファイル内と重なる ID は、新しい ID にする
 */
export const resolveImportIds = (
  incoming: readonly QuizProblemSet[],
  existingIds: Iterable<string>,
  createId: () => string = createQuizId
): QuizProblemSet[] => {
  const setIds = new Set(existingIds)
  return incoming.map((set) => {
    const id = setIds.has(set.id) ? createId() : set.id
    setIds.add(id)
    const problemIds = new Set<string>()
    const problems = set.problems.map((problem) => {
      const problemId = problemIds.has(problem.id) ? createId() : problem.id
      problemIds.add(problemId)
      return { ...problem, id: problemId }
    })
    return { ...set, id, problems }
  })
}

/** 公開する内容(前後の空白と、末尾の空の選択肢を落とす。強調はなし) */
export const toQuizChoiceData = (problem: QuizProblem): QuizChoiceData => {
  const choices = problem.choices.map((choice) => choice.trim())
  while (choices.length && !choices[choices.length - 1]) choices.pop()
  return { question: problem.question.trim(), choices, highlight: null }
}

/** 保存直前の競合。開いた時点(savedDraft: 新規は空)と最新一覧が食い違う場合は、他 Console の変更を上書きしない */
export const problemSetSaveConflict = (
  latest: readonly QuizProblemSet[],
  id: string,
  savedDraft: string
): 'changed' | 'deleted' | null => {
  const current = latest.find((set) => set.id === id)
  if (!savedDraft) return current ? 'changed' : null
  if (!current) return 'deleted'
  return JSON.stringify(current) === savedDraft ? null : 'changed'
}

/** index の問題を消したあとに選ぶ ID(次、なければ前。残らなければ空) */
export const selectionAfterRemove = (problems: readonly Pick<QuizProblem, 'id'>[], index: number): string =>
  (problems[index + 1] ?? problems[index - 1])?.id ?? ''
