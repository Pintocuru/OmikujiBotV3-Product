// products/src/games/scripts/game/SodorunBattle/game.ts

export interface BattleParticipant {
  userId: string
  userName: string
  job: JobDefinition
  momentum: number
  defeatedCount: number
  active: boolean
}

export interface JobDefinition {
  name: string
  attackLines: readonly string[]
  hitLines: readonly string[]
  defeatLines: readonly string[]
}

export interface BattleTickResult {
  message: string
  winner?: BattleParticipant
}

const JOBS: readonly JobDefinition[] = [
  {
    name: '格闘家',
    attackLines: ['「うおおおっ！」', '「くらえっ！」'],
    hitLines: ['「ぐっ……！」', '「まだだ……！」'],
    defeatLines: ['「ここまでか……！」', '「無念……！」'],
  },
  {
    name: '剣士',
    attackLines: ['「せいやっ！」', '「斬り込む！」'],
    hitLines: ['「ぐはっ！」', '「この一撃……！」'],
    defeatLines: ['「見事……！」', '「悔いはない……！」'],
  },
  {
    name: '魔法使い',
    attackLines: ['「吹き飛べ！」', '「我が一撃を受けよ！」'],
    hitLines: ['「詠唱が……！」', '「うわああっ！」'],
    defeatLines: ['「魔力が尽きた……！」', '「そんな……！」'],
  },
]

const MAX_MOMENTUM = 100
const COMMENT_MOMENTUM = 1
const BASE_DEFEAT_RATE = 0.5
const MOMENTUM_DEFENSE_RATE = 0.003
const MOMENTUM_LOSS_ON_SURVIVE = 10

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export class SodorunBattle {
  private readonly participants = new Map<string, BattleParticipant>()

  join(userId: string, userName: string): void {
    if (!userId) return
    const existing = this.participants.get(userId)
    if (existing) {
      if (existing.active) {
        existing.momentum = Math.min(MAX_MOMENTUM, existing.momentum + COMMENT_MOMENTUM)
      }
      return
    }

    this.participants.set(userId, {
      userId,
      userName,
      job: pick(JOBS),
      momentum: COMMENT_MOMENTUM,
      defeatedCount: 0,
      active: true,
    })
  }

  tick(): BattleTickResult | null {
    const active = [...this.participants.values()].filter((participant) => participant.active)
    if (active.length < 2) return null

    const attacker = pick(active)
    const targets = active.filter((participant) => participant.userId !== attacker.userId)
    const target = pick(targets)
    const attackLine = pick(attacker.job.attackLines)
    const defeatRate = Math.max(0, BASE_DEFEAT_RATE - target.momentum * MOMENTUM_DEFENSE_RATE)

    if (Math.random() < defeatRate) {
      target.active = false
      attacker.defeatedCount += 1
      const defeatLine = pick(target.job.defeatLines)
      const winner = [...this.participants.values()].filter((participant) => participant.active)
      const winnerParticipant = winner.length === 1 ? winner[0] : undefined
      return {
        message: `${attacker.userName}（${attacker.job.name}）${attackLine} ${target.userName}（${target.job.name}）「${defeatLine}」脱落！撃破数：${target.defeatedCount}人。${winnerParticipant ? ` ${winnerParticipant.userName}の勝利！` : ''}`,
        winner: winnerParticipant,
      }
    }

    target.momentum = Math.max(0, target.momentum - MOMENTUM_LOSS_ON_SURVIVE)
    const hitLine = pick(target.job.hitLines)
    return {
      message: `${attacker.userName}（${attacker.job.name}）${attackLine} ${target.userName}（${target.job.name}）${hitLine} 攻撃を耐えた！`,
    }
  }
}
