// products/src/ui/comment/UserComment/scripts/userCommentSide.ts
import type { UserCommentSide } from '@product/types/ui'

/** 「A, B」「A、B」「改行」で区切った値を配列にする(前後の空白と空の要素は除く) */
export function parseTagValues(text: string): string[] {
  return text
    .split(/[,、\n]/)
    .map((value) => value.trim())
    .filter(Boolean)
}

/** 振り分けを使うか(tag の key が設定されているか) */
export function isSplitEnabled(sideTagKey: string): boolean {
  return sideTagKey.trim() !== ''
}

/**
 * コメントを置く側を決める
 * - key が空: 振り分けなし(すべて left)
 * - その key の tag がない(または空): right
 * - leftValues が空: tag がある人は left
 * - leftValues がある: tag の値が一覧にあれば left、なければ right
 */
export function resolveCommentSide(
  tags: Record<string, string> | undefined,
  sideTagKey: string,
  leftTagValues: string
): UserCommentSide {
  const key = sideTagKey.trim()
  if (!key) return 'left'
  const value = tags?.[key]?.trim()
  if (!value) return 'right'
  const leftValues = parseTagValues(leftTagValues)
  return leftValues.length === 0 || leftValues.includes(value) ? 'left' : 'right'
}

/**
 * 表示中のコメントの側を、最初に表示した時点の値で固定する。
 * tag は後から届く(ポーリング)ことがあるが、表示済みのコメントは動かさない。表示から外れたコメントの記録は捨てる。
 */
export interface SideLocker {
  get(id: string, decide: () => UserCommentSide): UserCommentSide
  keep(ids: Iterable<string>): void
}

export function createSideLocker(): SideLocker {
  const sides = new Map<string, UserCommentSide>()
  return {
    get(id, decide) {
      let side = sides.get(id)
      if (!side) {
        side = decide()
        sides.set(id, side)
      }
      return side
    },
    keep(ids) {
      const alive = new Set(ids)
      for (const id of sides.keys()) if (!alive.has(id)) sides.delete(id)
    },
  }
}
