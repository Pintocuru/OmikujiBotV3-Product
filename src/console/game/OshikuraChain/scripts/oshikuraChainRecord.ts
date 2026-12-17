// products/src/console/game/OshikuraChain/scripts/oshikuraChainRecord.ts
// 結果の表示用の整形と、ゲームログ (GameLog) に残す記録の組み立て (純粋関数)
import type { GameDisplayType, GameLogType } from '@/types/api'
import {
  DIFFICULTY_NAMES,
  formatDifficultyLabel,
  type DifficultyLabels,
  type OshikuraChainConfig,
} from './oshikuraChainConfig'
import { PLAYER_USER_ID, PLAYER_USER_NAME } from './oshikuraChainConstants'
import { getContributionRanking, type GameState } from './oshikuraChainEngine'

/** 'mm:ss' (1時間を超えても、分を増やして表示する) */
export const formatClock = (seconds: number): string => {
  const total = Math.max(0, Math.floor(seconds))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

/** 得た秒数の表示 (例: 2.5 → '2.5' / 5 → '5' / 12.4 → '12')。10 秒未満は小数 1 桁まで、それ以上は整数 */
export const formatGain = (seconds: number): string => {
  const value = Math.max(0, seconds)
  return value >= 10 ? String(Math.round(value)) : String(Math.round(value * 10) / 10)
}

/** console の GameLog での表示名と見出し (eventKey ごと。記録のたびに渡すと、最新のもので上書きされる) */
export const OSHIKURA_CHAIN_GAME_LOG_DISPLAY = {
  contribution: { label: 'おしくらチェイン 貢献度', scoreLabel: '貢献秒数', itemLabel: '内訳' },
  survival: { label: 'おしくらチェイン 生存時間', scoreLabel: '生存秒数', itemLabel: '時間 / スタイル' },
  timeAttack: { label: 'おしくらチェイン タイムアタック', scoreLabel: 'クリア秒数', itemLabel: '時間 / スタイル' },
} as const satisfies Record<string, GameDisplayType>

/**
 * 記録 (GameLog の userName・item) に入れる文言。言語ごとに差し替えられるよう、呼び出し側 (i18n) から渡す
 * 時間は言語に依存しない 'mm:ss' で書くので、ここには含めない
 */
export interface RecordTexts {
  /** プレイヤー (配信者) の表示名 */
  playerName: string
  /** 配信スタイルの呼び名と、カスタムの呼び名 */
  difficulty: DifficultyLabels
  /** ユーザーごとの貢献度の item (例: '38秒 / 3体') */
  contributionItem: (seconds: number, spawned: number) => string
}

/** 日本語の既定の文言 (テストと、文言を渡さなかったときの代わり) */
export const JA_RECORD_TEXTS: RecordTexts = {
  playerName: PLAYER_USER_NAME,
  difficulty: { names: DIFFICULTY_NAMES, custom: 'カスタム' },
  contributionItem: (seconds, spawned) => `${seconds}秒 / ${spawned}体`,
}

/**
 * ユーザーごとの貢献度のログ。アイコンまたはことばが得点につながったユーザー全員ぶんを 1 件ずつ作る
 * - score: その人のアイコン・ことばが生んだ秒数 (四捨五入)
 * - item: 表示用 (例: '38秒 / 3体'。文言は texts で差し替える)
 * - id: ゲームごとの ID + userId。同じゲームを再送しても、サーバーが二重に保存しない
 */
export const buildContributionLogs = (
  state: GameState,
  runId: string,
  createdAt: number = Date.now(),
  texts: RecordTexts = JA_RECORD_TEXTS
): GameLogType[] =>
  getContributionRanking(state)
    .filter((c) => Math.round(c.seconds) > 0)
    .map((c) => ({
      id: `${runId}:${c.userId}`,
      userId: c.userId,
      userName: c.userName,
      score: Math.round(c.seconds),
      item: texts.contributionItem(Math.round(c.seconds), c.spawned),
      createdAt,
    }))

/**
 * タイムアタックのクリアタイムのログ (1 件。クリアしたときだけ記録する)。プレイヤー (配信者) の記録なので、固定の ID で残す
 * - score: クリアまでの秒 (小数第1位まで)。小さいほど良い記録
 * - item: 表示用 (例: '12:34 / 炎上')。配信スタイルの違う記録が同じランキングで混ざらないよう、呼び名を添える
 */
export const buildTimeAttackLog = (
  state: GameState,
  runId: string,
  config: OshikuraChainConfig,
  createdAt: number = Date.now(),
  texts: RecordTexts = JA_RECORD_TEXTS
): GameLogType => {
  const seconds = state.endedAt ?? state.elapsed
  return {
    id: `${runId}:${PLAYER_USER_ID}`,
    userId: PLAYER_USER_ID,
    userName: texts.playerName,
    score: Math.round(seconds * 10) / 10,
    item: `${formatClock(seconds)} / ${formatDifficultyLabel(config, texts.difficulty)}`,
    createdAt,
  }
}

/**
 * ゲーム全体の生存時間のログ (1 件)。プレイヤー (配信者) は、ユーザーリストにいないので固定の ID で残す
 * - score: 生存秒 (小数第1位まで)。自己ベストが、そのまま最長記録になる
 * - item: 表示用 (例: '12:34 / 炎上')。配信スタイルの違う記録が同じランキングで混ざらないよう、呼び名を添える
 */
export const buildSurvivalLog = (
  state: GameState,
  runId: string,
  config: OshikuraChainConfig,
  createdAt: number = Date.now(),
  texts: RecordTexts = JA_RECORD_TEXTS
): GameLogType => {
  const seconds = state.endedAt ?? state.elapsed
  return {
    id: `${runId}:${PLAYER_USER_ID}`,
    userId: PLAYER_USER_ID,
    userName: texts.playerName,
    score: Math.round(seconds * 10) / 10,
    item: `${formatClock(seconds)} / ${formatDifficultyLabel(config, texts.difficulty)}`,
    createdAt,
  }
}
