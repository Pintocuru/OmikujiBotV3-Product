// products/src/types/ui/game/DeadAirSchema.ts
import { z } from 'zod'

// DeadAir のコンポーネントセット
export const deadAirComponentSets = {
  standard: ['bomb'],
} as const

export type DeadAirComponentSets = typeof deadAirComponentSets
export type DeadAirComponentSet = keyof DeadAirComponentSets

// セット別の ID 型
export type DeadAirComponentOf<S extends DeadAirComponentSet> = DeadAirComponentSets[S][number]

// 全 ID
export type DeadAirComponent = DeadAirComponentOf<DeadAirComponentSet>

/** 既定の表示コンポーネント ID(スキーマ・検証・エディターで共有する 1か所の定数) */
export const DEAD_AIR_DEFAULT_COMPONENT = 'bomb'

/**
 * デッドエア DeadAir(実験枠)の、generator(OBS 側)で表示するための設定
 * - component: 表示コンポーネント ID(保存データは文字列。未同梱の ID も保持する)
 * - obstacle: 背景色を決める「妨害するもの」。将来 'black' | 'white' | (characterKey) を受け入れる想定
 * ゲームのルール(残り時間・ライフ・ボーナス・回復ルール・表示するカウンター)と進行は、
 * LiveConsole の DeadAir 画面が持つ(src/console/control/DeadAir/SPEC.md)。
 */
export const DeadAirSchema = z.object({
  component: z.string().min(1).default(DEAD_AIR_DEFAULT_COMPONENT).catch(DEAD_AIR_DEFAULT_COMPONENT),
  obstacle: z.enum(['black', 'white']).default('black').catch('black'),
})
export type DeadAirType = z.infer<typeof DeadAirSchema>
