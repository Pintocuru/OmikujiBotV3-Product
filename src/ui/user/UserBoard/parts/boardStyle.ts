// products/src/ui/user/UserBoard/parts/boardStyle.ts
import type { DaisyUIColorType } from '@/types/core'
import type { UserBoardType } from '@product/types/ui'

/**
 * CharacterColorSchema の4色 (name / text / background / accent) を CSS 変数として流し込む (GameRanking と同じ)
 */
export const boardRootStyle = (settings: UserBoardType) => ({
  '--rk-name': settings.color.name,
  '--rk-text': settings.color.text,
  '--rk-bg': settings.color.background,
  '--rk-accent': settings.color.accent,
  backgroundColor: 'var(--rk-bg)',
  color: 'var(--rk-text)',
})

export const mix = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

/** チーム色 (DaisyUI のテーマ色) */
export const teamColor = (team: DaisyUIColorType) => `var(--color-${team})`
export const teamContentColor = (team: DaisyUIColorType) => `var(--color-${team}-content)`

/** 優勝の強調 (金色のリングと影。優勝でない側は、通常表示のまま) */
export const winnerRingStyle = () => ({
  boxShadow: '0 0 0 3px rgba(250, 204, 21, 0.9), 0 0 18px rgba(250, 204, 21, 0.45)',
})

/** 優勝の強調 (行ごと。リングに加えて、うっすら金色の背景を重ねる) */
export const winnerRowStyle = () => ({
  ...winnerRingStyle(),
  backgroundColor: 'rgba(250, 204, 21, 0.12)',
})

/** 上位3位の背景 (accent の濃淡で表現。1位が最も濃い) */
export const RANK_ROW_ALPHA = [70, 45, 25] as const

export const rankRowStyle = (rank: number) => {
  const alpha = RANK_ROW_ALPHA[rank - 1]
  return alpha ? { backgroundColor: mix('var(--rk-accent)', alpha) } : {}
}

export const rankBadgeStyle = (rank: number) =>
  rank <= RANK_ROW_ALPHA.length
    ? { backgroundColor: 'var(--rk-accent)', color: 'var(--rk-bg)' }
    : { backgroundColor: mix('var(--rk-text)', 15), color: 'var(--rk-text)' }

export const scoreBadgeStyle = () => ({ backgroundColor: mix('var(--rk-accent)', 25), color: 'var(--rk-text)' })
