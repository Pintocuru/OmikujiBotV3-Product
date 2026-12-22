// products/src/console/control/ContestRank/scripts/contestRankSettings.ts
// ランク・回答の設定の保存(画面だけの設定。localStorage に保存する)
// サーバーには保存しない。ユーザーのタグそのものは、サーバーが持つ
import {
  ANSWER_CONDITIONS,
  CONTEST_RULES,
  defaultContestRankSettings,
  RANK_NAME_MAX_LENGTH,
  validateTagKey,
  normalizeSteps,
  type AnswerCondition,
  type ContestRankSettings,
  type MigrationDirection,
  type RankDefinition,
} from './contestRank'
import { applyPreset, findPreset, DEFAULT_PRESET_ID } from '../presets/contestRankPresets'

/** localStorage のキー (UsersConsole の liveConsole.usersConsoleView と同じ命名) */
export const CONTEST_RANK_STORAGE_KEY = 'liveConsole.contestRank'
/** 手動移行の選択(方向・段数・対象ランク・回答条件)の保存キー。タブ切替・再起動で消えないようにする */
export const MIGRATION_OPTIONS_STORAGE_KEY = 'liveConsole.contestRank.migrationOptions'

export type StoredMigrationOptions = {
  direction: MigrationDirection
  steps: number
  selectedRanks: string[]
  answerConditions: AnswerCondition[]
}

export const defaultMigrationOptions = (): StoredMigrationOptions => ({
  direction: 'right',
  steps: 1,
  selectedRanks: [],
  answerConditions: [],
})

/** 保存済みの手動移行の選択を読む。読めない項目は既定値に戻す */
export function parseMigrationOptions(raw: string | null): StoredMigrationOptions {
  const defaults = defaultMigrationOptions()
  if (!raw) return defaults
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaults
  }
  if (!isRecord(parsed)) return defaults
  const strings = (value: unknown): string[] =>
    Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === 'string'))] : []
  return {
    direction: parsed.direction === 'left' ? 'left' : 'right',
    steps: normalizeSteps(typeof parsed.steps === 'number' ? parsed.steps : 1),
    selectedRanks: strings(parsed.selectedRanks),
    answerConditions: Array.isArray(parsed.answerConditions)
      ? [...new Set(parsed.answerConditions)].filter((v): v is AnswerCondition =>
          (ANSWER_CONDITIONS as readonly unknown[]).includes(v)
        )
      : [],
  }
}

export const serializeMigrationOptions = (options: StoredMigrationOptions): string => JSON.stringify(options)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** 保存されたランク一覧を読む。名前が読めない・空・長すぎる・重複するものは捨てる */
function ranksOf(value: unknown): RankDefinition[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const ranks: RankDefinition[] = []
  for (const item of value) {
    if (!isRecord(item) || typeof item.name !== 'string') continue
    const name = item.name
    if (name.trim() === '' || name.length > RANK_NAME_MAX_LENGTH || seen.has(name)) continue
    seen.add(name)
    ranks.push({ name, answerable: item.answerable === true })
  }
  return ranks
}

/**
 * 保存済みの設定を読む。項目ごとに検証し、読めない項目は既定値に戻す
 * (壊れた保存値で画面が開けなくならないようにする)
 */
export function parseContestRankSettings(raw: string | null): ContestRankSettings {
  const defaults = defaultContestRankSettings()
  if (!raw) return defaults

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaults
  }
  if (!isRecord(parsed)) return defaults

  const rankKey =
    typeof parsed.rankKey === 'string' && validateTagKey(parsed.rankKey, '') === null
      ? parsed.rankKey
      : defaults.rankKey
  const answerKey =
    typeof parsed.answerKey === 'string' && validateTagKey(parsed.answerKey, rankKey) === null
      ? parsed.answerKey
      : defaults.answerKey

  const rule = CONTEST_RULES.find((value) => value === parsed.rule) ?? null

  // 2 つの Key が重なったときは、両方を既定値に戻す
  const showUnanswerable = parsed.showUnanswerable === true
  if (rankKey === answerKey) return { ...defaults, rule, ranks: ranksOf(parsed.ranks), showUnanswerable }
  return { rule, rankKey, answerKey, ranks: ranksOf(parsed.ranks), showUnanswerable }
}

export const serializeContestRankSettings = (settings: ContestRankSettings): string => JSON.stringify(settings)

/**
 * 起動したときの設定。保存された設定がなければ(最初の起動)、既定のプリセットのランクを入れる
 * 一度保存されたあとは、ランクを全部消しても、プリセットを入れ直さない
 */
export function initialContestRankSettings(raw: string | null, locale = 'ja'): ContestRankSettings {
  if (raw !== null) return parseContestRankSettings(raw)
  const preset = findPreset(DEFAULT_PRESET_ID, locale)
  const defaults = defaultContestRankSettings()
  return preset ? applyPreset(defaults, preset) : defaults
}
