// products/packages/index.ts
// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る
/* eslint-disable @typescript-eslint/no-unused-vars */
import LifeHourglass from './2026-Q4/LifeHourglass/build'
import MaidenOmikuji from './2026-Q4/MaidenOmikuji/build'
import LiverBingo from './2026-Q4/LiverBingo/build'
import BigBangFortune from './2026-Q4/BigBangFortune/build'
import OshikuraChain from './wip/OshikuraChain/build'
import WordAlchemy from './wip/WordAlchemy/build'

export default [
  // LifeHourglass,
  //  MaidenOmikuji
  LiverBingo,
  // BigBangFortune,
  // Console 専用パッケージ (main.ts 必須の課題が直るまで有効化できない)
  // OshikuraChain,
  // WordAlchemy,
]
