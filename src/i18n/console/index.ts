// products/src/i18n/console/index.ts
export { productConsoleMessages } from './ConsoleMessages'
import { oshikuraChain as jaOshikuraChain } from './ja/oshikuraChain'
import { oshikuraChain as enOshikuraChain } from './en/oshikuraChain'

export const oshikuraChainConsoleMessages = {
  ja: { oshikuraChain: jaOshikuraChain },
  en: { oshikuraChain: enOshikuraChain },
} as const
