// products/src/console/game/OshikuraChain/scripts/customWords.ts
// カスタムワード (語録集 JSON) の解析・正規化・選択 (純粋関数)
import type { Rng } from '../../common/rng'

export type CustomWordSet = {
  name: string | null
  words: string[]
  /** null は省略 (ボスラッシュにも words を使う) */
  bossWords: string[] | null
}

export const CUSTOM_WORD_MAX_CHARS = 6
export const CUSTOM_WORDS_MAX = 200
export const CUSTOM_BOSS_WORDS_MAX = 100
export const CUSTOM_NAME_MAX_CHARS = 50
export const CUSTOM_FILE_MAX_BYTES = 256 * 1024
export const CUSTOM_FILE_TOO_LARGE = 'ファイルが大きすぎます (256KB まで)'

export type CustomWordsResult =
  { ok: true; set: CustomWordSet; truncated: number; removed: number } | { ok: false; error: string }

/** 書記素単位の分割 (使えない環境ではコードポイント単位) */
const graphemesOf = (text: string): string[] =>
  typeof Intl.Segmenter === 'function'
    ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment)
    : Array.from(text)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

const normalizeList = (list: readonly string[], max: number) => {
  const words = new Set<string>()
  let truncated = 0
  let removed = 0
  for (const raw of list) {
    const chars = graphemesOf(raw.replace(/\s+/g, ''))
    const word = chars.slice(0, CUSTOM_WORD_MAX_CHARS).join('')
    // 記号・絵文字だけの語は札にならない
    if (!/[\p{L}\p{N}]/u.test(word) || words.has(word) || words.size >= max) {
      removed++
      continue
    }
    if (chars.length > CUSTOM_WORD_MAX_CHARS) truncated++
    words.add(word)
  }
  return { words: [...words], truncated, removed }
}

const fail = (error: string): CustomWordsResult => ({ ok: false, error })

export const parseCustomWords = (text: string): CustomWordsResult => {
  if (new TextEncoder().encode(text).length > CUSTOM_FILE_MAX_BYTES) return fail(CUSTOM_FILE_TOO_LARGE)
  let data: unknown
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch {
    return fail('JSON の書き方が壊れています')
  }
  if (Array.isArray(data)) data = { words: data }
  if (typeof data !== 'object' || data === null) return fail('オブジェクトか配列にしてください')

  const { name, words, bossWords } = data as Record<string, unknown>
  if (name !== undefined && typeof name !== 'string') return fail('`name` は文字列にしてください')
  if (!isStringArray(words)) return fail('`words` は文字列の配列にしてください')
  if (bossWords !== undefined && !isStringArray(bossWords)) return fail('`bossWords` は文字列の配列にしてください')

  const normal = normalizeList(words, CUSTOM_WORDS_MAX)
  if (!normal.words.length) return fail('`words` に使える単語がありません')
  const boss = bossWords?.length ? normalizeList(bossWords, CUSTOM_BOSS_WORDS_MAX) : null
  if (boss && !boss.words.length) return fail('`bossWords` に使える単語がありません')

  return {
    ok: true,
    set: {
      name:
        graphemesOf(name?.trim() ?? '')
          .slice(0, CUSTOM_NAME_MAX_CHARS)
          .join('') || null,
      words: normal.words,
      bossWords: boss?.words ?? null,
    },
    truncated: normal.truncated + (boss?.truncated ?? 0),
    removed: normal.removed + (boss?.removed ?? 0),
  }
}

export const pickCustomWord = (set: CustomWordSet, kind: 'normal' | 'boss', rng: Rng): string => {
  const pool = kind === 'boss' ? (set.bossWords ?? set.words) : set.words
  return pool[Math.floor(rng() * pool.length)]
}

export const CUSTOM_WORDS_EXAMPLE = `{
  "name": "○○配信 語録集",
  "words": ["草", "それは無理", "押し出そう", "あと一歩"],
  "bossWords": ["名言きた", "語録の洪水"]
}`

export const CUSTOM_WORDS_AI_GUIDE = `次のテーマに合う短い単語の語録集を、JSON で作ってください。
テーマ: (ここにテーマを書く)

・形式は下の例と同じ { "name", "words", "bossWords" } のオブジェクトです
・JSON だけを出力してください
・各単語は ${CUSTOM_WORD_MAX_CHARS} 文字以内で、重複させないでください
・words は 50 語程度、bossWords は 20 語程度です
・bossWords はボスラッシュ用なので、勢いのある言葉にしてください

例:
${CUSTOM_WORDS_EXAMPLE}`
