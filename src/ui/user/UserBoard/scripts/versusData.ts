// products/src/ui/user/UserBoard/scripts/versusData.ts
// battleVersus (格闘ゲーム風の体力ゲージ) の表示データを作る (純粋関数)
import type { TeamScoresType } from '@/types/api'
import { BATTLE_TEAMS } from '@/ui/user/UserBoard/scripts/battleData'

/** 残量がこの割合を下回ると、ピンチ (ゲージの点滅) にする */
export const PINCH_RATIO = 0.25

export interface VersusSide {
  score: number // 表示用の得点 (マイナスもそのまま)
  ratio: number // ゲージの残量 0〜1。リードしている側が満タン、相手は「得点 ÷ リード側の得点」
  pinch: boolean // 追う側で、残量が PINCH_RATIO 未満
}

export interface VersusState {
  left: VersusSide
  right: VersusSide
  leader: 'left' | 'right' | null // 同点は null
  diff: number // 得点差 (0 以上)
}

/**
 * チーム自体の得点 (teamScores) から、2 チームのゲージを作る
 * 得点の高い側を満タンとし、低い側はその割合だけ残る (追う側が「削られている」見せ方)
 * 最大の得点が 0 以下のとき (得点なし・同点 0) は、両方満タン
 */
export function buildVersus(teamScores: TeamScoresType = {}): VersusState {
  const [leftTeam, rightTeam] = BATTLE_TEAMS
  const leftScore = teamScores[leftTeam] ?? 0
  const rightScore = teamScores[rightTeam] ?? 0

  const top = Math.max(leftScore, rightScore)
  const ratioOf = (score: number) => (top > 0 ? Math.min(Math.max(score, 0) / top, 1) : 1)
  const leader = leftScore === rightScore ? null : leftScore > rightScore ? 'left' : 'right'

  const side = (score: number, key: 'left' | 'right'): VersusSide => {
    const ratio = ratioOf(score)
    return { score, ratio, pinch: top > 0 && leader !== null && leader !== key && ratio < PINCH_RATIO }
  }
  return {
    left: side(leftScore, 'left'),
    right: side(rightScore, 'right'),
    leader,
    diff: Math.abs(leftScore - rightScore),
  }
}
