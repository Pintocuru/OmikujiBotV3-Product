// products/src/i18n/index.ts
import * as maps from './editor/ja/maps'
import * as ui from './ui/ja'
import * as consoleMessages from './console'
import { mergeMessageModules, type LocaleMessages } from '@/i18n/mergeLocaleMessages'

export const privateMessages: LocaleMessages[] = [
  { ja: mergeMessageModules([maps]) },
  { ja: mergeMessageModules([ui]) },
]
export const privateConsoleMessages = { productConsole: consoleMessages }
