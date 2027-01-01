// products/src/console/game/OshikuraChain/scripts/oshikuraChainConfig.ts
// おしくらチェインの配信スタイル (難易度) 設定 (サーバーに保存する。ゲーム内の調整値は段階から導出する)
import { z } from 'zod'
import { TIME_ATTACK_TARGET_SECONDS } from './oshikuraChainConstants'
import { CUSTOM_LANGUAGE, GAME_LANGUAGE_SELECTIONS, type GameLanguageSelection } from './gameLanguage'
import { CUSTOM_BOSS_WORDS_MAX, CUSTOM_WORDS_MAX, type CustomWordSet } from './customWords'

export const DIFFICULTY_LEVELS = [1, 2, 3] as const
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number]

/** 配信スタイルの呼び名 (暫定。表示は i18n の oshikuraChain.menu.styles がここを参照し、記録の item にも使う) */
export const DIFFICULTY_NAMES: Record<DifficultyLevel, string> = {
  1: 'まったり',
  2: '人気',
  3: '炎上',
}

/** ゲームモード: endurance = 耐久 (残り時間が 0 になるまで) / timeAttack = 目標の獲得秒数に届くまでのタイムを競う */
export const GAME_MODES = ['endurance', 'timeAttack'] as const
export type GameMode = (typeof GAME_MODES)[number]

/** コメントの源: live = 配信のコメント (わんコメ) / auto = 一定間隔で架空のコメントを入れる (実コメントは無視する) */
export const COMMENT_SOURCES = ['live', 'auto'] as const
export type CommentSource = (typeof COMMENT_SOURCES)[number]

export const DIFFICULTY_PROFILES: Record<
  DifficultyLevel,
  {
    /** ゲーム開始時の残り時間 (秒) */
    initialSeconds: number
    /** アイコンを押し出したときの基本獲得秒数 */
    iconSeconds: number
    /** ことばを押し出したときの基本獲得秒数 */
    wordSeconds: number
    /** 倍率 (残り時間が減る速さ) が 1 分ごとに上がる量 */
    multiplierRisePerMinute: number
    /** 残り時間の上限 (秒)。獲得した時間はこの値を超えない (貯めすぎ防止に、段階が上がるほど短い) */
    maxSeconds: number
    /** 表示用の所要時間目安 (分)。初見コメントによる倍率リセットを含まない */
    estimatedMinutes: number
  }
> = {
  // 暫定: 旧 5 段階の 3 / 4 / 5 を移したもの。数値の本調整は、試算してから別途行う
  1: {
    initialSeconds: 1200,
    iconSeconds: 5,
    wordSeconds: 1,
    multiplierRisePerMinute: 0.2,
    maxSeconds: 1800,
    estimatedMinutes: 20,
  },
  2: {
    initialSeconds: 600,
    iconSeconds: 2,
    wordSeconds: 0.4,
    multiplierRisePerMinute: 0.35,
    maxSeconds: 1200,
    estimatedMinutes: 10,
  },
  3: {
    initialSeconds: 300,
    iconSeconds: 2,
    wordSeconds: 0.4,
    multiplierRisePerMinute: 0.5,
    maxSeconds: 600,
    estimatedMinutes: 5,
  },
}

/** 全段階共通の設定 */
export const COMMON_CONFIG = {
  /** 倍率の上限 (×)。残り時間が減る速さは、これ以上は速くならない */
  multiplierMax: 5,
  /** 同時に存在できるアイコンの上限 */
  maxIcons: 30,
} as const

const DifficultySchema = z.union([z.literal(1), z.literal(2), z.literal(3)])

const CustomWordSetSchema = z.object({
  name: z.string().nullable(),
  words: z.array(z.string().min(1)).min(1).max(CUSTOM_WORDS_MAX),
  bossWords: z.array(z.string().min(1)).min(1).max(CUSTOM_BOSS_WORDS_MAX).nullable(),
})

export const OshikuraChainConfigSchema = z.object({
  difficulty: DifficultySchema.default(2),
  // 初見コメントによる倍率リセットは常時 ON (設定項目なし。保存済みの旧項目は読み捨てる)
  gameMode: z.enum(GAME_MODES).default('endurance'),
  commentSource: z.enum(COMMENT_SOURCES).default('live'),
  // ゲーム内言語 (裏メニューで切り替える)。未保存 (null) のときはコンソールの言語に従う
  language: z.enum(GAME_LANGUAGE_SELECTIONS).nullable().optional(),
  customWords: CustomWordSetSchema.nullable().optional(),
})

export type OshikuraChainConfig = {
  difficulty: DifficultyLevel
  gameMode: GameMode
  commentSource: CommentSource
  /** ゲーム内言語。null のときはコンソールの言語に従う */
  language: GameLanguageSelection | null
  /** 読み込んだ語録集 (language が custom のときに使う) */
  customWords: CustomWordSet | null
  /** タイムアタックの目標 (獲得秒数の合計) */
  targetSeconds: number
  initialSeconds: number
  maxSeconds: number
  iconSeconds: number
  wordSeconds: number
  multiplierRisePerMinute: number
  multiplierMax: number
  maxIcons: number
}

export const createConfigForDifficulty = (
  difficulty: DifficultyLevel,
  gameMode: GameMode = 'endurance',
  commentSource: CommentSource = 'live',
  language: GameLanguageSelection | null = null,
  customWords: CustomWordSet | null = null
): OshikuraChainConfig => {
  const profile = DIFFICULTY_PROFILES[difficulty]
  return {
    difficulty,
    initialSeconds: profile.initialSeconds,
    iconSeconds: profile.iconSeconds,
    wordSeconds: profile.wordSeconds,
    multiplierRisePerMinute: profile.multiplierRisePerMinute,
    maxSeconds: profile.maxSeconds,
    ...COMMON_CONFIG,
    gameMode,
    commentSource,
    language,
    customWords,
    targetSeconds: TIME_ATTACK_TARGET_SECONDS,
  }
}

export const createDefaultConfig = (): OshikuraChainConfig => createConfigForDifficulty(2)

/**
 * 記録の表示用に、配信スタイルの呼び名を返す (例: '炎上')。呼び名は labels で差し替えられる
 * プリセットから導出される値がプリセットと食い違うときは、カスタムの呼び名にする
 * (現行の UI・保存形式ではカスタム設定は作れないが、導出値を直接変えた設定でも記録が嘘にならないようにする)
 */
export interface DifficultyLabels {
  names: Record<DifficultyLevel, string>
  custom: string
}

/** 日本語の既定の呼び名 (呼び名を渡さなかったときの代わり) */
const JA_DIFFICULTY_LABELS: DifficultyLabels = { names: DIFFICULTY_NAMES, custom: 'カスタム' }

export const formatDifficultyLabel = (
  config: OshikuraChainConfig,
  labels: DifficultyLabels = JA_DIFFICULTY_LABELS
): string => {
  const profile = DIFFICULTY_PROFILES[config.difficulty]
  const isPreset =
    config.initialSeconds === profile.initialSeconds &&
    config.iconSeconds === profile.iconSeconds &&
    config.wordSeconds === profile.wordSeconds &&
    config.multiplierRisePerMinute === profile.multiplierRisePerMinute &&
    config.maxSeconds === profile.maxSeconds &&
    config.multiplierMax === COMMON_CONFIG.multiplierMax &&
    config.maxIcons === COMMON_CONFIG.maxIcons &&
    config.targetSeconds === TIME_ATTACK_TARGET_SECONDS
  return isPreset ? labels.names[config.difficulty] : labels.custom
}

/** 保存済みの設定の、古いキー名 (係数 → 倍率に変えた) を、新しいキー名に読み替える */
const migrateLegacyKeys = (raw: unknown): unknown => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return raw
  const { resetCoefficientOnFirst: _old, resetMultiplierOnFirst: _removed, ...rest } = raw as Record<string, unknown>
  const migrated = rest
  // 旧 5 段階の保存値 (4・5) は、エラーにせず 3 (炎上) に丸めて読む
  if (typeof migrated.difficulty === 'number') {
    migrated.difficulty = Math.min(3, Math.max(1, Math.round(migrated.difficulty)))
  }
  return migrated
}

export const parseConfig = (raw: unknown): { config: OshikuraChainConfig; error: string | null } => {
  const result = OshikuraChainConfigSchema.safeParse(migrateLegacyKeys(raw))
  if (!result.success) {
    const issue = result.error.issues[0]
    const path = issue.path.join('.')
    return { config: createDefaultConfig(), error: path ? `${path}: ${issue.message}` : issue.message }
  }
  const { difficulty, gameMode, commentSource, language, customWords = null } = result.data
  const missingWords = language === CUSTOM_LANGUAGE && !customWords
  return {
    config: createConfigForDifficulty(
      difficulty,
      gameMode,
      commentSource,
      missingWords ? null : (language ?? null),
      customWords
    ),
    error: missingWords ? 'カスタムの語録集がありません。読み込み直してください' : null,
  }
}

/** UI から受け取った配信スタイルを安全な範囲に収める */
export const sanitizeConfig = (draft: Partial<OshikuraChainConfig>): OshikuraChainConfig => {
  const difficulty =
    typeof draft.difficulty === 'number'
      ? (Math.min(3, Math.max(1, Math.round(draft.difficulty))) as DifficultyLevel)
      : 2
  return createConfigForDifficulty(
    difficulty,
    GAME_MODES.includes(draft.gameMode as GameMode) ? (draft.gameMode as GameMode) : 'endurance',
    COMMENT_SOURCES.includes(draft.commentSource as CommentSource) ? (draft.commentSource as CommentSource) : 'live',
    GAME_LANGUAGE_SELECTIONS.includes(draft.language as GameLanguageSelection)
      ? (draft.language as GameLanguageSelection)
      : null,
    draft.customWords ?? null
  )
}
