// products/src/console/game/OshikuraChain/scripts/gameLanguage.ts
// ゲーム内言語 (コンソール全体の言語とは独立。裏メニューで切り替える)

/** ゲームで選べる言語 */
export const GAME_LANGUAGES = [
  'ja',
  'en',
  'ko',
  'zh-TW',
  'zh-CN',
  'th',
  'id',
  'vi',
  'es',
  'pt',
  'fil',
  'ms',
  'ar',
  'hi',
  'tr',
  'ru',
  'de',
  'fr',
  'uk',
  'bn',
  'ur',
  'it',
  'pl',
] as const
export type GameLanguage = (typeof GAME_LANGUAGES)[number]

/** 秘密のダイアログに出す言語名 (その言語自身の表記) */
export const GAME_LANGUAGE_LABELS: Record<GameLanguage, string> = {
  ja: '日本語',
  en: 'English',
  ko: '한국어',
  'zh-TW': '繁體中文',
  'zh-CN': '简体中文',
  th: 'ไทย',
  id: 'Bahasa Indonesia',
  vi: 'Tiếng Việt',
  es: 'Español',
  pt: 'Português',
  fil: 'Filipino',
  ms: 'Bahasa Melayu',
  ar: 'العربية',
  hi: 'हिन्दी',
  tr: 'Türkçe',
  ru: 'Русский',
  de: 'Deutsch',
  fr: 'Français',
  uk: 'Українська',
  bn: 'বাংলা',
  ur: 'اردو',
  it: 'Italiano',
  pl: 'Polski',
}

/** 秘密のダイアログに出す国旗絵文字 */
export const GAME_LANGUAGE_FLAGS: Record<GameLanguage, string> = {
  ja: '🇯🇵',
  en: '🇺🇸',
  ko: '🇰🇷',
  'zh-TW': '🇹🇼',
  'zh-CN': '🇨🇳',
  th: '🇹🇭',
  id: '🇮🇩',
  vi: '🇻🇳',
  es: '🇪🇸',
  pt: '🇧🇷',
  fil: '🇵🇭',
  ms: '🇲🇾',
  ar: '🇸🇦',
  hi: '🇮🇳',
  tr: '🇹🇷',
  ru: '🇷🇺',
  de: '🇩🇪',
  fr: '🇫🇷',
  uk: '🇺🇦',
  bn: '🇧🇩',
  ur: '🇵🇰',
  it: '🇮🇹',
  pl: '🇵🇱',
}

const ALIASES: Record<string, GameLanguage> = {
  'zh-hant': 'zh-TW',
  'zh-tw': 'zh-TW',
  'zh-hk': 'zh-TW',
  'zh-hans': 'zh-CN',
  'zh-cn': 'zh-CN',
  zh: 'zh-CN',
  tl: 'fil',
}

/** 任意の locale 文字列をゲーム内言語に寄せる。対応外は null */
export const normalizeGameLanguage = (value: unknown): GameLanguage | null => {
  if (typeof value !== 'string') return null
  const lower = value.toLowerCase()
  if ((GAME_LANGUAGES as readonly string[]).includes(lower)) return lower as GameLanguage
  const exact = GAME_LANGUAGES.find((lang) => lang.toLowerCase() === lower)
  if (exact) return exact
  return ALIASES[lower] ?? ALIASES[lower.split('-')[0]] ?? null
}

/** 超ランダム: UI 文言は直前の言語のまま、落ちてくる言葉だけ全言語からランダムに選ぶ */
export const RANDOM_LANGUAGE = 'random' as const

/** カスタム: UI 文言は直前の言語のまま、言葉は読み込んだ語録集から選ぶ */
export const CUSTOM_LANGUAGE = 'custom' as const

/** 裏メニューで選べるもの (言語 + 超ランダム + カスタム) */
export const GAME_LANGUAGE_SELECTIONS = [...GAME_LANGUAGES, RANDOM_LANGUAGE, CUSTOM_LANGUAGE] as const
export type GameLanguageSelection = (typeof GAME_LANGUAGE_SELECTIONS)[number]

/** 任意の値を言語選択に寄せる。対応外は null */
export const normalizeGameLanguageSelection = (value: unknown): GameLanguageSelection | null =>
  value === RANDOM_LANGUAGE || value === CUSTOM_LANGUAGE ? value : normalizeGameLanguage(value)
