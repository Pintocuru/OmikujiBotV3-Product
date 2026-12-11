// products/src/i18n/index.ts
import * as mapsJa from './editor/ja/maps'
import * as mapsEn from './editor/en/maps'
import * as uiJa from './ui/ja'
import * as uiEn from './ui/en'
import * as consoleMessages from './console'
import { mergeMessageModules, type LocaleMessages } from '@/i18n/mergeLocaleMessages'

export const privateMessages: LocaleMessages[] = [
  { ja: mergeMessageModules([mapsJa]), en: mergeMessageModules([mapsEn]) },
  { ja: mergeMessageModules([uiJa]), en: mergeMessageModules([uiEn]) },
]
export const privateConsoleMessages = { productConsole: consoleMessages }
