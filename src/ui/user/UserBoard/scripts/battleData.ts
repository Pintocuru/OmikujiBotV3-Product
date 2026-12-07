// products/src/ui/user/UserBoard/scripts/battleData.ts
// battle セット (1 vs 1 のチーム戦) の表示データを作る (純粋関数)
import { TEAM_COLOR_ORDER, type TeamScoresType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'

/** 対戦する 2 チーム: TEAM_COLOR_ORDER の先頭 2 色。左 = 1 色目、右 = 2 色目で固定 (得点の順では入れ替えない) */
export const BATTLE_TEAMS: readonly [DaisyUIColorType, DaisyUIColorType] = [TEAM_COLOR_ORDER[0], TEAM_COLOR_ORDER[1]]

/** 差の誇張の強さ。大きいほど、わずかな差でも端に寄る */
const EXAGGERATION = 2.5
/** 境界線が端に張り付かないための余白 (%)。押し込まれた側のキャラクターが、少し見える */
const EDGE_MARGIN_PERCENT = 6

export interface BattleState {
  leftScore: number // 表示用の得点 (マイナスもそのまま)
  rightScore: number
  lead: number // -1 〜 1。正なら左が優勢、負なら右が優勢、0 なら互角
  boundary: number // 境界線の位置 (左端からの %)。互角なら 50
}

/**
 * チーム自体の得点 (teamScores) から、境界線の位置を決める
 * 割合 (左 ÷ 合計) を tanh で誇張するので、差が大きいほど極端に端へ寄る
 * 両方 0 点・同点・マイナスのみのときは、中央
 */
export function buildBattle(teamScores: TeamScoresType = {}): BattleState {
  const [leftTeam, rightTeam] = BATTLE_TEAMS
  const leftScore = teamScores[leftTeam] ?? 0
  const rightScore = teamScores[rightTeam] ?? 0

  // 割合の計算では、マイナスは 0 点として扱う
  const left = Math.max(leftScore, 0)
  const right = Math.max(rightScore, 0)
  const total = left + right
  const balance = total > 0 ? (left - right) / total : 0 // -1 〜 1 の素の差

  // balance が ±1 のとき、ちょうど ±1 になるよう正規化する
  const lead = Math.tanh(EXAGGERATION * balance) / Math.tanh(EXAGGERATION)
  const boundary = 50 + lead * (50 - EDGE_MARGIN_PERCENT)
  return { leftScore, rightScore, lead, boundary }
}

/** 設定画面のプレビュー用の得点 (実際の配信では使わない): 左がやや優勢 */
export function buildPreviewTeamScores(): TeamScoresType {
  const [leftTeam, rightTeam] = BATTLE_TEAMS
  return { [leftTeam]: 300, [rightTeam]: 120 }
}
