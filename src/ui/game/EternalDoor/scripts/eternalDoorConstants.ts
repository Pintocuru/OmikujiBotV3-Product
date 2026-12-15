// products/src/ui/game/EternalDoor/scripts/eternalDoorConstants.ts
// ルールの固定値。設定にはしない(仕様: 突破数が増えても速くならない)
import { ETERNAL_DOOR_SIZE_MAX } from '@product/types/ui'

/** GameLog の eventKey */
export const GAME_KEY = 'eternalDoor'

export const LANE_COUNT = 3
/** 初回・再開時のレーン(真ん中) */
export const START_LANE = 1

/** ドア 1 組に着くまでの秒数 */
export const DOOR_SECONDS = 20
/** ドアが画面に見えている秒数(DOOR_SECONDS の最後) */
export const DOOR_VISIBLE_SECONDS = 0.5
/** レーン移動のクールダウン(全体で共通) */
export const MOVE_COOLDOWN_SECONDS = 1
/** 答え(光るレーン)の表示秒数 */
export const HINT_SECONDS = 3
/** ゲームオーバーから自動で再開するまでの秒数 */
export const RESTART_SECONDS = 5
/** カウントダウン 1 ステップの秒数(3 / 2 / 1 / GO!) */
export const COUNTDOWN_STEP_SECONDS = 0.5
/** カウントダウン表示(最後が GO!) */
export const COUNTDOWN_LABELS = ['3', '2', '1', 'GO!'] as const

/**
 * 背景・地面が流れる速さ(内部解像度 px/秒)。ゲームオーバーで止まる。
 * 遠い背景(観客席)ほどゆっくり、手前の地面(芝・トラック)ほど速い
 */
export const BACKGROUND_SCROLL_SPEED = 15
export const GROUND_SCROLL_SPEED = 240

/** 内部解像度(4:3)。ドット絵は、この小さい解像度で描いて拡大する */
export const STAGE_WIDTH = 320
export const STAGE_HEIGHT = 240

/** キャラクターの横位置(左から) */
export const CHARACTER_X = 64
/** キャラクターの表示の高さ(デフォルト。設定の size で上書き) */
export const CHARACTER_SIZE = 44
/** ドアに当たる位置(ドアの中心。キャラクターの右側) */
export const HIT_X = CHARACTER_X + 24
/** ドアの大きさ(デフォルト。size に比例) */
export const DOOR_WIDTH = 28
export const DOOR_HEIGHT = 36

/** レーンの並び(上から)。トラックの上端と、1 レーンの高さ */
export const LANE_TOP = 112
export const LANE_HEIGHT = 40
export const laneCenterY = (lane: number): number => LANE_TOP + LANE_HEIGHT * lane + LANE_HEIGHT / 2
/** キャラクター・ドアの足元(下揃え)。レーンの下の線から、少し上に立たせる */
export const LANE_FOOT_MARGIN = 6
export const laneFootY = (lane: number): number => LANE_TOP + LANE_HEIGHT * (lane + 1) - LANE_FOOT_MARGIN
/** 下のレーンほど右へずらす量(キャラクターとドアで共通。ドアが縦一直線に並ばないように) */
export const LANE_SHIFT_X = 12
export const laneShiftX = (lane: number): number => LANE_SHIFT_X * lane

/** ドアの当たり位置までの、プレイヤー・ドア共通のサイズ(size)から決まるドアの箱。画像ドアは size 四方、ドット絵ドアは比例 */
export const doorBox = (size: number, hasImage: boolean): { width: number; height: number } => {
  const s = scaledSize(size)
  return hasImage ? { width: s.character, height: s.character } : { width: s.doorWidth, height: s.doorHeight }
}

/** 設定 size から、内部解像度での実サイズを求める(範囲は設定スキーマと同じ) */
export const scaledSize = (size: number) => {
  const s = Math.max(16, Math.min(ETERNAL_DOOR_SIZE_MAX, size || CHARACTER_SIZE))
  const ratio = s / CHARACTER_SIZE
  return {
    character: s,
    doorWidth: Math.round(DOOR_WIDTH * ratio),
    doorHeight: Math.round(DOOR_HEIGHT * ratio),
    ratio,
  }
}

/**
 * ドアのデザインの割り当て(1 か所にまとめる。差し替えるときは、ここだけ直す)
 * - 当落の見分けが OFF: 全部のドアが NEUTRAL
 * - 当落の見分けが ON: 安全な 2 枚が SAFE、ハズレ 1 枚が TRAP(毎回変えない)
 * デザインの中身(色・模様)は render/EternalDoorStage.ts の DOOR_DESIGNS
 */
/** 当落の見分けが ON のとき、ハズレのドアに使う画像の枠(ドアの画像は 3 枠 = 設定の 2〜4 枚目。最後の枠) */
export const TRAP_DOOR_SLOT = 2

export type DoorDesignKey = 'blue' | 'red'
export const DOOR_DESIGN_NEUTRAL: DoorDesignKey = 'blue'
export const DOOR_DESIGN_SAFE: DoorDesignKey = 'blue'
export const DOOR_DESIGN_TRAP: DoorDesignKey = 'red'
