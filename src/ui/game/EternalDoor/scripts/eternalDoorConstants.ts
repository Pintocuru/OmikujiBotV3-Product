// products/src/ui/game/EternalDoor/scripts/eternalDoorConstants.ts
// ルールの固定値。設定にはしない(仕様: 突破数が増えても速くならない)

/** GameLog の eventKey */
export const GAME_KEY = 'eternalDoor'

export const LANE_COUNT = 3
/** 初回・再開時のレーン(真ん中) */
export const START_LANE = 1

/** ドア 1 組に着くまでの秒数 */
export const DOOR_SECONDS = 20
/** ドアが画面に見えている秒数(DOOR_SECONDS の最後) */
export const DOOR_VISIBLE_SECONDS = 1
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

/** 設定 size から、内部解像度での実サイズを求める */
export const scaledSize = (size: number) => {
  const s = Math.max(16, Math.min(96, size || CHARACTER_SIZE))
  const ratio = s / CHARACTER_SIZE
  return {
    character: s,
    doorWidth: Math.round(DOOR_WIDTH * ratio),
    doorHeight: Math.round(DOOR_HEIGHT * ratio),
    ratio,
  }
}
