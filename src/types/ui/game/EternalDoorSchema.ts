// products/src/types/ui/game/EternalDoorSchema.ts
import { z } from 'zod'
import { CharacterReferenceSchema } from '@/types/OmikujiData/assets/CharacterSchema'

/** 背景の種類(先頭が初期値) */
export const ETERNAL_DOOR_BACKGROUNDS = [
  'stadium', // 競技場
  'schoolSportsDay', // 学校の運動会
  'shoppingStreet', // 商店街
  'stationConcourse', // 駅のコンコース
  'shrineApproach', // 神社の参道
  'spaceStation', // 宇宙ステーション
] as const
export type EternalDoorBackgroundType = (typeof ETERNAL_DOOR_BACKGROUNDS)[number]

/** size の範囲と初期値(エディターのスライダー・表示サイズの範囲と共通。サイズの正は、このスキーマ) */
export const ETERNAL_DOOR_SIZE_MIN = 48
export const ETERNAL_DOOR_SIZE_MAX = 128
export const ETERNAL_DOOR_SIZE_DEFAULT = 64

/** characters の枠の数(1 枠目 = 走るキャラクター + 残りがドア = レーンの数) */
export const ETERNAL_DOOR_SLOT_COUNT = 4

/**
 * エターナルドアダッシュ(EternalDoor)
 * - characters: 1 枚目 = 走るキャラクター / 2〜4 枚目 = ドアの画像
 *   revealByDesign が OFF: 上のレーンから順に 1 枚ずつ / ON: 2・3 枚目 = 安全なドア、4 枚目 = ハズレのドア専用
 *   未選択の枠・画像のない枠は、代わりの絵(キャラクター)・ドット絵のドアになる
 * - size: プレイヤーとドアの共通サイズ(内部解像度ベース)
 * - revealByDesign: true のとき、安全なドア 2 枚とハズレ 1 枚を、ドアのデザインで見分けられる(固定デザイン)
 * - successSoundPath / failureSoundPath: 成功・失敗のときに、既定音に加えて鳴らす mp3 のパス(空なら既定音だけ)
 * - background: 開始時の背景
 * - changeBackgroundOnGameOver: true のとき、ゲームオーバーからの再開ごとに、別の背景へ変える(実行中だけの状態。background は書き換えない)
 * 秒数などのルールは固定で、設定にはしない
 */
export const EternalDoorSchema = z.object({
  characters: z.array(CharacterReferenceSchema).max(ETERNAL_DOOR_SLOT_COUNT).default([]),
  size: z
    .number()
    .min(ETERNAL_DOOR_SIZE_MIN)
    .max(ETERNAL_DOOR_SIZE_MAX)
    .default(ETERNAL_DOOR_SIZE_DEFAULT)
    .catch(ETERNAL_DOOR_SIZE_DEFAULT),
  revealByDesign: z.boolean().default(false).catch(false),
  successSoundPath: z.string().default('').catch(''),
  failureSoundPath: z.string().default('').catch(''),
  background: z.enum(ETERNAL_DOOR_BACKGROUNDS).default('stadium').catch('stadium'),
  changeBackgroundOnGameOver: z.boolean().default(false).catch(false),
})
export type EternalDoorType = z.infer<typeof EternalDoorSchema>
