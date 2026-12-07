// products/packages/index.ts
// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る
/* eslint-disable @typescript-eslint/no-unused-vars */
import LifeHourglass from './2026-Q4/LifeHourglass/build'
import MaidenOmikuji from './2026-Q4/MaidenOmikuji/build'
import LiverBingo from './2026-Q4/LiverBingo/build'
import BigBangFortune from './2026-Q4/BigBangFortune/build'
import OshikuraChain from './wip/OshikuraChain/build'
import WordAlchemy from './wip/WordAlchemy/build'
import RollPlay from './wip/RollPlay/build'
import GreedyChocolate from './common/GreedyChocolate/build'
import CookieCounterPetit from './common/CookieCounterPetit/build'
import UserBoardRanking from './common/UserBoardRanking/build'

export default [
  /**
   * 2026-Q4
   */
  // LifeHourglass,
  //  MaidenOmikuji

  /**
   * Common
   */
  GreedyChocolate,
  // CookieCounterPetit,
  // UserBoardRanking,

  /**
   * WIP
   */
  // LiverBingo,
  // BigBangFortune,

  // Console 専用パッケージ (withGenerator: false)
  // OshikuraChain,
  // WordAlchemy,
  // RollPlay,
]
