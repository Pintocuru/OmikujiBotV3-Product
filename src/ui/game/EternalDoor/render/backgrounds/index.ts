// products/src/ui/game/EternalDoor/render/backgrounds/index.ts
// 背景(ステージ)6 種の一覧。新しいステージは、1 ファイル作ってここに足す(Record なので、足し忘れは型エラーになる)。
import type { EternalDoorBackgroundType } from '@product/types/ui'
import { STAND_BOTTOM, TILE_W, type BackgroundDefinition, type BackgroundTheme } from './backgroundTypes'
import { schoolSportsDayBackground } from './schoolSportsDay'
import { shoppingStreetBackground } from './shoppingStreet'
import { shrineApproachBackground } from './shrineApproach'
import { spaceStationBackground } from './spaceStation'
import { stadiumBackground } from './stadium'
import { stationConcourseBackground } from './stationConcourse'

export { STAND_BOTTOM, TILE_W, type BackgroundTheme }

const BACKGROUNDS: Record<EternalDoorBackgroundType, BackgroundDefinition> = {
  stadium: stadiumBackground,
  schoolSportsDay: schoolSportsDayBackground,
  shoppingStreet: shoppingStreetBackground,
  stationConcourse: stationConcourseBackground,
  shrineApproach: shrineApproachBackground,
  spaceStation: spaceStationBackground,
}

/** 背景 1 種ぶんのタイルと色を作る(作るのは使うときだけ。Stage が覚えておく) */
export const buildBackgroundTheme = (key: EternalDoorBackgroundType): BackgroundTheme => {
  const { paint, ground } = BACKGROUNDS[key]
  const tile = document.createElement('canvas')
  tile.width = TILE_W
  tile.height = STAND_BOTTOM
  const ctx = tile.getContext('2d')
  if (ctx) paint(ctx)
  return { tile, ...ground }
}
