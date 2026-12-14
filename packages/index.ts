// products/packages/index.ts
// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る
/* eslint-disable @typescript-eslint/no-unused-vars */
import LifeHourglass from './2026-Q4/LifeHourglass/build'
import MaidenOmikuji from './common/MaidenOmikuji/build'
import LiverBingo from './2026-Q4/LiverBingo/build'
import BigBangFortune from './2026-Q4/BigBangFortune/build'
import OshikuraChain from './2026-Q4/OshikuraChain/build'
import ShokenEncounter from './2026-Q4/ShokenEncounter/build'
import EternalDoor from './2026-Q4/EternalDoor/build'
import WordAlchemy from './wip/WordAlchemy/build'
import RollPlay from './wip/RollPlay/build'
import ReactionRescue from './wip/ReactionRescue/build'
import GreedyChocolate from './common/GreedyChocolate/build'
import CookieCounterPetit from './common/CookieCounterPetit/build'

export default [
  /**
   * 2026-Q4
   */
  // LifeHourglass,
  //  MaidenOmikuji
  ShokenEncounter,
  // EternalDoor, // 非売品。server/presets/2026-Q4/EternalDoor.json を用意してから有効化する

  /**
   * Common
   */
  // GreedyChocolate,
  // CookieCounterPetit,

  /**
   * WIP
   */
  // LiverBingo,
  // BigBangFortune,

  // Console 専用パッケージ (withGenerator: false)
  OshikuraChain,
  // WordAlchemy,
  // RollPlay,
  // ReactionRescue,
]
