// products/src/i18n/console/index.ts
import { consoleViews as jaConsoleViews } from './ja/consoleViews'
import { consoleViews as enConsoleViews } from './en/consoleViews'
import { oshikuraChain as jaOshikuraChain } from './ja/oshikuraChain'
import { oshikuraChain as enOshikuraChain } from './en/oshikuraChain'
import { reactionRescue as jaReactionRescue } from './ja/reactionRescue'
import { reactionRescue as enReactionRescue } from './en/reactionRescue'
import { deadAir as jaDeadAir } from './ja/deadAir'
import { deadAir as enDeadAir } from './en/deadAir'
import { contestRank as jaContestRank } from './ja/contestRank'
import { contestRank as enContestRank } from './en/contestRank'

export const productConsoleMessages = {
  ja: { consoleViews: jaConsoleViews, oshikuraChain: jaOshikuraChain, reactionRescue: jaReactionRescue },
  en: { consoleViews: enConsoleViews, oshikuraChain: enOshikuraChain, reactionRescue: enReactionRescue },
} as const

export const deadAirConsoleMessages = {
  ja: { deadAir: jaDeadAir },
  en: { deadAir: enDeadAir },
} as const

export const contestRankConsoleMessages = {
  ja: { contestRank: jaContestRank },
  en: { contestRank: enContestRank },
} as const
