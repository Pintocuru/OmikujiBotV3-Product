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
import Omikuji261216 from './2026-Q4/Omikuji261216/build'
import TweetSpiki from './2026-Q4/TweetSpiki/build'
import SesupinSpiki from './2026-Q4/SesupinSpiki/build'
import SantaHands from './2026-Q4/SantaHands/build'
import RatingCheck from './2026-Q4/RatingCheck/build'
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
  // MaidenOmikuji
  //  ShokenEncounter,
  // Omikuji261216,
  // TweetSpiki,
  // SesupinSpiki,
  // SantaHands,
  RatingCheck,
  // EternalDoor,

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
  // OshikuraChain,
  // WordAlchemy,
  // RollPlay,
  // ReactionRescue,
]
