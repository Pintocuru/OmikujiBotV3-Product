// products/src/ui/game/EternalDoor/render/backgrounds/backgroundTypes.ts
// 背景(ステージ)の共通の型と、タイルの大きさ。
export const TILE_W = 64
/** 背景タイルの高さ(ここから下が、地面) */
export const STAND_BOTTOM = 100

/** 地面・トラックの色(背景ごとに違う) */
export type BackgroundGround = {
  /** 背景と最初のレーンの間の地面(縞) */
  groundA: string
  groundB: string
  /** トラック(レーン)・目印・区切り線・下の縁 */
  track: string
  trackMark: string
  lane: string
  border: string
}

/** 背景 1 種の定義(1 ステージ = 1 ファイルで、これを export する) */
export type BackgroundDefinition = {
  ground: BackgroundGround
  /** 流れる背景のタイル 1 枚(TILE_W × STAND_BOTTOM。左右がつながるように描く)を、ctx に描く */
  paint: (ctx: CanvasRenderingContext2D) => void
}

/** 描画に使う、背景 1 種ぶんの結果(タイルの絵 + 色) */
export type BackgroundTheme = BackgroundGround & {
  /** 流れる背景(0〜STAND_BOTTOM) */
  tile: HTMLCanvasElement
}
