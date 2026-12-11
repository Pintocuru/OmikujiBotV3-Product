// products/src/console/game/OshikuraChain/scripts/wordSplit.ts
// コメントの本文を「ことば」の札に分ける (純粋関数)
// 機械的に 5 文字で切ると「ー！」のような言葉でない断片が出るため、言葉の切れ目で分ける
import { WORD_CHARS_PER_ITEM } from './oshikuraChainConstants'

/** 札の最大文字数。1 文字札の吸収で、目安 (WORD_CHARS_PER_ITEM) より 1 文字だけ超えることがある */
const MAX_ITEM_CHARS = WORD_CHARS_PER_ITEM + 1

type SegmenterLike = {
  segment: (text: string) => Iterable<{ segment: string; isWordLike?: boolean }>
}

const createSegmenter = (locale: string, granularity: 'word' | 'grapheme'): SegmenterLike | null => {
  try {
    const Segmenter = (Intl as { Segmenter?: new (locale: string, options: { granularity: string }) => SegmenterLike })
      .Segmenter
    return Segmenter ? new Segmenter(locale, { granularity }) : null
  } catch {
    return null
  }
}

/** 表示上の文字数で数えるための分割 (書記素単位。使えない環境ではコードポイント単位) */
const graphemesOf = (text: string, locale: string): string[] => {
  const segmenter = createSegmenter(locale, 'grapheme')
  return segmenter ? [...segmenter.segment(text)].map((s) => s.segment) : Array.from(text)
}

/** 長い分節を、端数の 1 文字札が出ないように均等に割る */
const splitLongSegment = (chars: string[]): string[][] => {
  const pieceCount = Math.ceil(chars.length / WORD_CHARS_PER_ITEM)
  const pieceSize = Math.ceil(chars.length / pieceCount)
  const pieces: string[][] = []
  for (let i = 0; i < chars.length; i += pieceSize) pieces.push(chars.slice(i, i + pieceSize))
  return pieces
}

/** Intl.Segmenter が使えない環境向け: 従来どおり目安の文字数で切り、記号だけの札を捨てる */
const fallbackSegments = (text: string, locale: string): string[][] => {
  const chars = graphemesOf(text, locale)
  const segments: string[][] = []
  for (let i = 0; i < chars.length; i += WORD_CHARS_PER_ITEM) {
    const chunk = chars.slice(i, i + WORD_CHARS_PER_ITEM)
    if (/[\p{L}\p{N}]/u.test(chunk.join(''))) segments.push(chunk)
  }
  return segments
}

const wordSegments = (text: string, locale: string): string[][] => {
  const segmenter = createSegmenter(locale, 'word')
  if (!segmenter) return fallbackSegments(text, locale)
  return [...segmenter.segment(text)]
    .filter((s) => s.isWordLike)
    .map((s) => graphemesOf(s.segment, locale))
}

/**
 * 1 文字だけの札を隣の札に吸収する (コメント全体が 1 文字のときは、そのまま 1 札)
 * 吸収で上限を超えるときは、合わせた分を均等に割り直す
 */
const absorbSingleCharItems = (items: string[][]): string[][] => {
  const result = items.map((item) => [...item])
  for (let i = 0; i < result.length; i++) {
    if (result.length <= 1 || result[i].length !== 1) continue
    const neighborIndex = i > 0 ? i - 1 : i + 1
    const combined = [...result[Math.min(i, neighborIndex)], ...result[Math.max(i, neighborIndex)]]
    const merged =
      combined.length <= MAX_ITEM_CHARS ? [combined] : splitLongSegment(combined)
    result.splice(Math.min(i, neighborIndex), 2, ...merged)
    i = -1 // 割り直しで新たな 1 文字札が出ていないか、最初から確認する
  }
  return result
}

/**
 * コメントの本文を「ことば」の札に分ける
 * - 言葉の切れ目 (Intl.Segmenter) で分節し、記号・空白・絵文字だけの分節は捨てる
 * - 分節を順に詰めて 1 札 WORD_CHARS_PER_ITEM 文字以内にする。長い分節は均等に割る
 * - 1 文字だけの札は隣に吸収する (コメント全体が 1 文字のときを除く)
 * - Intl.Segmenter が使えない環境では、従来どおり目安の文字数で切り、記号だけの札を捨てる
 */
export const splitWords = (text: string, locale: string): string[] => {
  const segments = wordSegments(text, locale)
  const items: string[][] = []
  let current: string[] = []
  const flush = () => {
    if (current.length) items.push(current)
    current = []
  }
  for (const segment of segments) {
    if (current.length && segment.every((ch) => ch === 'ー')) {
      // 長音符だけの分節は、前の札に付ける (「ー」が次の札の頭に付かないように。上限を超えた分は落とす)
      current = [...current, ...segment].slice(0, MAX_ITEM_CHARS)
    } else if (segment.length > WORD_CHARS_PER_ITEM) {
      flush()
      const pieces = splitLongSegment(segment)
      items.push(...pieces.slice(0, -1))
      current = pieces[pieces.length - 1] ?? []
    } else if (current.length + segment.length <= WORD_CHARS_PER_ITEM) {
      current = [...current, ...segment]
    } else {
      flush()
      current = [...segment]
    }
  }
  flush()
  return absorbSingleCharItems(items).map((item) => item.join(''))
}
