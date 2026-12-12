// products/src/console/game/OshikuraChain/scripts/oshikuraChainConfig.ts
// おしくらチェインの配信スタイル (難易度) 設定 (サーバーに保存する。ゲーム内の調整値は段階から導出する)
import { z } from 'zod'
import { TIME_ATTACK_TARGET_SECONDS } from './oshikuraChainConstants'

export const DIFFICULTY_LEVELS = [1, 2, 3] as const
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number]

/** 配信スタイルの呼び名 (暫定。表示は i18n の oshikuraChain.menu.styles がここを参照し、記録の item にも使う) */
export const DIFFICULTY_NAMES: Record<DifficultyLevel, string> = {
  1: 'まったり配信',
  2: '通常配信',
  3: 'ガチ配信',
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
  1: { initialSeconds: 1200, iconSeconds: 5, wordSeconds: 1, multiplierRisePerMinute: 0.2, maxSeconds: 1800, estimatedMinutes: 20 },
  2: { initialSeconds: 600, iconSeconds: 2, wordSeconds: 0.4, multiplierRisePerMinute: 0.35, maxSeconds: 1200, estimatedMinutes: 10 },
  3: { initialSeconds: 300, iconSeconds: 2, wordSeconds: 0.4, multiplierRisePerMinute: 0.5, maxSeconds: 600, estimatedMinutes: 5 },
}

/** 全段階共通の設定 */
export const COMMON_CONFIG = {
  /** 倍率の上限 (×)。残り時間が減る速さは、これ以上は速くならない */
  multiplierMax: 5,
  /** 同時に存在できるアイコンの上限 */
  maxIcons: 30,
} as const

const DifficultySchema = z.union([z.literal(1), z.literal(2), z.literal(3)])

export const OshikuraChainConfigSchema = z.object({
  difficulty: DifficultySchema.default(2),
  /** 初見コメントによる倍率リセット。既定で有効 */
  resetMultiplierOnFirst: z.boolean().default(true),
  gameMode: z.enum(GAME_MODES).default('endurance'),
  commentSource: z.enum(COMMENT_SOURCES).default('live'),
})

export type OshikuraChainConfig = {
  difficulty: DifficultyLevel
  resetMultiplierOnFirst: boolean
  gameMode: GameMode
  commentSource: CommentSource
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
  resetMultiplierOnFirst = true,
  gameMode: GameMode = 'endurance',
  commentSource: CommentSource = 'live'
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
    resetMultiplierOnFirst,
    gameMode,
    commentSource,
    targetSeconds: TIME_ATTACK_TARGET_SECONDS,
  }
}

export const createDefaultConfig = (): OshikuraChainConfig => createConfigForDifficulty(2)

/**
 * 記録の表示用に、配信スタイルの呼び名を返す (例: 'ガチ配信')
 * プリセットから導出される値がプリセットと食い違うときは 'カスタム' とする
 * (現行の UI・保存形式ではカスタム設定は作れないが、導出値を直接変えた設定でも記録が嘘にならないようにする)
 */
export const formatDifficultyLabel = (config: OshikuraChainConfig): string => {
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
  return isPreset ? DIFFICULTY_NAMES[config.difficulty] : 'カスタム'
}

/** 保存済みの設定の、古いキー名 (係数 → 倍率に変えた) を、新しいキー名に読み替える */
const migrateLegacyKeys = (raw: unknown): unknown => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return raw
  const { resetCoefficientOnFirst, ...rest } = raw as Record<string, unknown>
  const migrated =
    resetCoefficientOnFirst !== undefined && !('resetMultiplierOnFirst' in rest)
      ? { ...rest, resetMultiplierOnFirst: resetCoefficientOnFirst }
      : rest
  // 旧 5 段階の保存値 (4・5) は、エラーにせず 3 (ガチ配信) に丸めて読む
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
  const { difficulty, resetMultiplierOnFirst, gameMode, commentSource } = result.data
  return {
    config: createConfigForDifficulty(difficulty, resetMultiplierOnFirst, gameMode, commentSource),
    error: null,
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
    typeof draft.resetMultiplierOnFirst === 'boolean' ? draft.resetMultiplierOnFirst : true,
    GAME_MODES.includes(draft.gameMode as GameMode) ? (draft.gameMode as GameMode) : 'endurance',
    COMMENT_SOURCES.includes(draft.commentSource as CommentSource) ? (draft.commentSource as CommentSource) : 'live'
  )
}
