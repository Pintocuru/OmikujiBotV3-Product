// products/src/console/game/OshikuraChain/i18n/index.ts
// ゲーム専用の i18n インスタンス。コンソール全体の言語とは独立に、裏メニューで切り替える
// (コンソールの locale を書き換えると他の画面まで変わってしまうため、ゲーム内で閉じる)
import { ref, type Ref } from 'vue'
import { createI18n } from 'vue-i18n'
import {
  normalizeGameLanguage,
  normalizeGameLanguageSelection,
  CUSTOM_LANGUAGE,
  RANDOM_LANGUAGE,
  type GameLanguage,
  type GameLanguageSelection,
} from '../scripts/gameLanguage'
import { oshikuraChain as ja } from './ja'
import { oshikuraChain as en } from './en'
import { oshikuraChain as ko } from './ko'
import { oshikuraChain as zhTW } from './zh-TW'
import { oshikuraChain as zhCN } from './zh-CN'
import { oshikuraChain as th } from './th'
import { oshikuraChain as id } from './id'
import { oshikuraChain as vi } from './vi'
import { oshikuraChain as es } from './es'
import { oshikuraChain as pt } from './pt'
import { oshikuraChain as fil } from './fil'
import { oshikuraChain as ms } from './ms'
import { oshikuraChain as ar } from './ar'
import { oshikuraChain as hi } from './hi'
import { oshikuraChain as tr } from './tr'
import { oshikuraChain as ru } from './ru'
import { oshikuraChain as de } from './de'
import { oshikuraChain as fr } from './fr'
import { oshikuraChain as uk } from './uk'
import { oshikuraChain as bn } from './bn'
import { oshikuraChain as ur } from './ur'
import { oshikuraChain as it } from './it'
import { oshikuraChain as pl } from './pl'

export const gameMessages = {
  ja: { oshikuraChain: ja },
  en: { oshikuraChain: en },
  ko: { oshikuraChain: ko },
  'zh-TW': { oshikuraChain: zhTW },
  'zh-CN': { oshikuraChain: zhCN },
  th: { oshikuraChain: th },
  id: { oshikuraChain: id },
  vi: { oshikuraChain: vi },
  es: { oshikuraChain: es },
  pt: { oshikuraChain: pt },
  fil: { oshikuraChain: fil },
  ms: { oshikuraChain: ms },
  ar: { oshikuraChain: ar },
  hi: { oshikuraChain: hi },
  tr: { oshikuraChain: tr },
  ru: { oshikuraChain: ru },
  de: { oshikuraChain: de },
  fr: { oshikuraChain: fr },
  uk: { oshikuraChain: uk },
  bn: { oshikuraChain: bn },
  ur: { oshikuraChain: ur },
  it: { oshikuraChain: it },
  pl: { oshikuraChain: pl },
} as const

const i18n = createI18n<false>({
  locale: 'ja',
  fallbackLocale: 'ja',
  legacy: false,
  messages: gameMessages,
})

/** 現在のゲーム内言語 (UI 文言用)。t() の再描画トリガーも兼ねる */
export const gameLocale: Ref<GameLanguage> = ref('ja')

/** 現在の言語選択 (超ランダムを含む)。落ちてくる言葉のプール選択に使う */
export const gameLanguageSelection: Ref<GameLanguageSelection> = ref('ja')

export const setGameLanguage = (selection: GameLanguageSelection) => {
  gameLanguageSelection.value = selection
  // 超ランダム・カスタムでは UI 文言は直前の言語のままにする
  if (selection !== RANDOM_LANGUAGE && selection !== CUSTOM_LANGUAGE) {
    gameLocale.value = selection
    i18n.global.locale.value = selection
  }
}

/** 初期言語を決める。保存済みの選択があればそれ、なければコンソール locale、それも対応外なら ja */
export const resolveInitialGameLanguage = (saved: unknown, consoleLocale: unknown): GameLanguageSelection =>
  normalizeGameLanguageSelection(saved) ?? normalizeGameLanguage(consoleLocale) ?? 'ja'

type NamedValues = Record<string, string | number>

/**
 * ゲーム画面用の翻訳関数。キーは従来どおり 'oshikuraChain.xxx' 形式。
 * locale の ref を読むことで、言語切替時にテンプレートが再描画される
 */
export const useGameI18n = () => {
  const t = (key: string, named?: NamedValues): string => {
    void gameLocale.value
    return named ? i18n.global.t(key, named) : i18n.global.t(key)
  }
  return { t, locale: gameLocale, selection: gameLanguageSelection }
}
