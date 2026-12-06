// products/src/i18n/console/index.ts
import { consoleViews as jaConsoleViews } from './ja/consoleViews'
import { consoleViews as enConsoleViews } from './en/consoleViews'
import { oshikuraChain as jaOshikuraChain } from './ja/oshikuraChain'
import { oshikuraChain as enOshikuraChain } from './en/oshikuraChain'

export const productConsoleMessages = {
  ja: { consoleViews: jaConsoleViews },
  en: { consoleViews: enConsoleViews },
} as const

export const oshikuraChainConsoleMessages = {
  ja: { oshikuraChain: jaOshikuraChain },
  en: { oshikuraChain: enOshikuraChain },
} as const
