// products/src/games/scripts/game/HugEmAll/logic/game.ts
import type { GameParams } from '../params'
import {
  MAX_WIN,
  ATTACKS_PER_TURN,
  MODE_ATTACK_PROBABILITIES,
  MODE_ATTACK_EFFECTS,
  MODE_INITIAL_LIFE,
  MODE_LIFE_COST,
  ENEMY_PATTERNS,
  STAGE_REWARDS,
  type EnemyPattern,
  type AttackType,
  type BattleResult,
  type GameResult,
} from './config'

type GameMode = GameParams['mode']

/** 敵のパターンを選択 */
function selectEnemyPattern(): EnemyPattern {
  const totalWeight = ENEMY_PATTERNS.reduce((sum, pattern) => sum + pattern.weight, 0)
  const randomValue = Math.random() * totalWeight
  let accumulatedWeight = 0

  for (const pattern of ENEMY_PATTERNS) {
    accumulatedWeight += pattern.weight
    if (randomValue <= accumulatedWeight) return pattern
  }
  return ENEMY_PATTERNS[0]
}

/** ランダムな報酬を取得 */
function getRandomReward(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** 攻撃タイプを決定 */
function determineAttackType(mode: GameMode): AttackType {
  const probabilities = MODE_ATTACK_PROBABILITIES[mode]
  const roll = Math.random() * probabilities.DENOMINATOR

  if (roll < probabilities.CRITICAL) return 'CRITICAL'
  if (roll < probabilities.CRITICAL + probabilities.NORMAL) return 'NORMAL'
  return 'MISS'
}

/** 戦闘を実行 */
function executeBattle(playerLife: number, enemyLife: number, mode: GameMode): BattleResult {
  let currentPlayerLife = playerLife
  let currentEnemyLife = enemyLife
  const lifeCost = MODE_LIFE_COST[mode]

  while (currentPlayerLife > 0 && currentEnemyLife > 0) {
    // 3回攻撃のターン
    for (let attack = 0; attack < ATTACKS_PER_TURN; attack++) {
      const effect = MODE_ATTACK_EFFECTS[mode][determineAttackType(mode)]

      currentEnemyLife -= effect.damage
      currentPlayerLife += effect.heal

      if (currentEnemyLife <= 0) break
    }

    // ターン終了後に体力消費
    currentPlayerLife -= lifeCost
  }

  return { playerLife: currentPlayerLife, enemyLife: currentEnemyLife }
}

/** ステージ報酬を計算(オーバーキルすると報酬が増える) */
function calculateStageReward(stage: number, overkillDamage: number, baseReward: number): number {
  const maxReward = STAGE_REWARDS[Math.min(stage - 1, STAGE_REWARDS.length - 1)]

  if (overkillDamage < 0) {
    const bonusReward = Math.min(maxReward, baseReward * 2 ** Math.abs(overkillDamage))
    return getRandomReward(baseReward, bonusReward)
  }
  return getRandomReward(baseReward, maxReward)
}

/** ダンジョン攻略を実行 */
function executeAdventure(enemyPattern: EnemyPattern, mode: GameMode): GameResult {
  let playerLife = MODE_INITIAL_LIFE[mode]
  let totalPayout = 0
  let baseReward = 1
  let currentStage = 0

  // 初期報酬
  const initialReward = getRandomReward(1, 10)
  totalPayout += initialReward
  const ways: number[] = [initialReward]

  // 各ステージの戦闘
  for (const enemyLife of enemyPattern.enemyLife) {
    if (playerLife <= 0) break

    const battleResult = executeBattle(playerLife, enemyLife, mode)
    playerLife = battleResult.playerLife

    if (playerLife <= 0) break

    if (battleResult.enemyLife <= 0) {
      currentStage++

      // 最終ステージクリア時は MAX WIN
      if (currentStage >= enemyPattern.enemyLife.length) {
        totalPayout = MAX_WIN
        ways.push(MAX_WIN)
        break
      }

      const stageReward = calculateStageReward(currentStage, battleResult.enemyLife, baseReward)
      totalPayout += stageReward
      ways.push(stageReward)
      baseReward = totalPayout
    }
  }

  return { stage: currentStage, ways, payout: totalPayout }
}

/** ゲームを実行する */
export function playGame(mode: GameMode = ''): GameResult {
  return executeAdventure(selectEnemyPattern(), mode)
}
