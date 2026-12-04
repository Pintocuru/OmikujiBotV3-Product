// products/src/types/ui/user/AmidakujiUiState.ts
// Amidakuji (Console) と AmidakujiUi (OBS 側の UI) が、共有ステート API (live-state) で受け渡す値と、
// 表示コンポーネントが結果に求める条件。Console が書き、UI は読むだけ。
import { z } from 'zod'
import type { AmidakujiUiComponent } from './AmidakujiUiSchema'

/** 共有ステートのキー */
export const AMIDAKUJI_STATE_KEY = 'amidakuji'

/** 値のバージョン。形を変えるときは上げる (UI は、知らない版を静かに無視する) */
export const AMIDAKUJI_STATE_VERSION = 1

/** 共有ステート 1 件の保存上限 (64KB) に、100 人でも収まるよう、各項目に上限を置く (state.test.ts で確認) */
const ParticipantSchema = z.object({
  userId: z.string().min(1).max(100),
  name: z.string().max(40),
  iconUrl: z.string().max(200).optional(),
})
export type AmidakujiParticipantType = z.infer<typeof ParticipantSchema>

const WinnerSchema = ParticipantSchema.extend({
  /** 当たりの景品名 */
  prize: z.string().max(40).optional(),
})
export type AmidakujiWinnerType = z.infer<typeof WinnerSchema>

/**
 * Console が共有ステートへ預ける値
 * - status: 'recruiting' = 募集中 / 'drawn' = 抽選を確定した後
 * - participants: 募集中の顔ぶれ。'drawn' のときは空 (サイズを抑えるため。人数は participantCount)
 * - result: 'drawn' のときだけ。drawId は確定のたびに新しくなり、UI はこれが未見のとき、発表の演出を始める
 * - result.winners: 当たりを引いた人 (順位順)。順位は、当選者の中でランダムに決まる
 */
export const AmidakujiStateSchema = z.object({
  v: z.literal(AMIDAKUJI_STATE_VERSION),
  sessionId: z.string().min(1).max(100),
  status: z.enum(['recruiting', 'drawn']),
  componentId: z.string().min(1).max(100),
  participantCount: z.number().int().min(0).max(1000),
  participants: z.array(ParticipantSchema).max(100),
  result: z
    .object({
      drawId: z.string().min(1).max(100),
      winners: z.array(WinnerSchema).max(100),
    })
    .optional(),
})
export type AmidakujiStateType = z.infer<typeof AmidakujiStateSchema>

/**
 * 表示コンポーネントが、結果に求める条件
 * - hitCount: 当たり (当選者) の人数の範囲。min に満たない間は、UI は発表待ち (waiting) のまま
 * Console は、抽選を確定する前にこの条件を検証する
 */
export type AmidakujiRequirement = {
  hitCount: { min: number; max?: number }
}

export const amidakujiUiRequirements = {
  valentineCoupling: { hitCount: { min: 2, max: 2 } },
  topStars: { hitCount: { min: 1 } },
  shrineOmikuji: { hitCount: { min: 1 } },
} satisfies Record<AmidakujiUiComponent, AmidakujiRequirement>

/** 条件の登録がないコンポーネント (将来の追加分など) に使う、最低限の条件 */
export const DEFAULT_AMIDAKUJI_REQUIREMENT: AmidakujiRequirement = { hitCount: { min: 1 } }

/** コンポーネント ID から、結果への要求を引く (登録がなければ、最低限の条件) */
export const getAmidakujiRequirement = (componentId: string): AmidakujiRequirement =>
  (amidakujiUiRequirements as Record<string, AmidakujiRequirement | undefined>)[componentId] ??
  DEFAULT_AMIDAKUJI_REQUIREMENT
