// products/src/types/ui/user/AmidakujiUiSchema.ts
import { z } from 'zod'
import { normalizedObject } from '@/types/core'
import { CharacterColorSchema } from '@/types/OmikujiData/assets/CharacterSchema'
import { enterMotions } from '@/types/OmikujiData/assets/EnterMotionSchema'

// AmidakujiUi のコンポーネントセット
export const amidakujiUiComponentSets = {
  standard: ['valentineCoupling', 'topStars', 'shrineOmikuji'],
} as const

export type AmidakujiUiComponentSets = typeof amidakujiUiComponentSets
export type AmidakujiUiComponentSet = keyof AmidakujiUiComponentSets

// セット別の ID 型
export type AmidakujiUiComponentOf<S extends AmidakujiUiComponentSet> = AmidakujiUiComponentSets[S][number]

// 全 ID
export type AmidakujiUiComponent = AmidakujiUiComponentOf<AmidakujiUiComponentSet>

/** 発表の間隔(秒)の範囲。当選者を一人ずつ発表する間隔 */
export const AMIDAKUJI_REVEAL_INTERVAL = { min: 0.3, max: 10, default: 1.5 } as const

/**
 * AmidakujiUi(OBS 側の表示専用。旧 WinnerGroup)
 * 参加者・抽選・表示コンポーネントの選択は Console(Amidakuji)が持ち、共有ステートで受け取る(AmidakujiUiState)。
 * ここには、見た目の設定だけを持つ。
 * - color: 配色 (name / text / background / accent)
 * - animation: 登場・退場のアニメーション
 * - label: 見出し(空なら見出しなし)
 * - revealIntervalSec: 当選者を一人ずつ発表する間隔(秒)
 */
export const AmidakujiUiSchema = z.object({
  color: normalizedObject(CharacterColorSchema, 'ui.AmidakujiUi.color'),
  animation: z.enum(enterMotions).default('fade').catch('fade'),
  label: z.string().default('').catch(''),
  revealIntervalSec: z
    .number()
    .min(AMIDAKUJI_REVEAL_INTERVAL.min)
    .max(AMIDAKUJI_REVEAL_INTERVAL.max)
    .default(AMIDAKUJI_REVEAL_INTERVAL.default)
    .catch(AMIDAKUJI_REVEAL_INTERVAL.default),
})
export type AmidakujiUiType = z.infer<typeof AmidakujiUiSchema>
