// products/src/ui/game/BabaCard/scripts/babaGame.ts
// 参加・配札・手番・次戦編成。時計と通信は持たない(step() が次に呼ぶまでの時間を返す)
import { createDeck, rankOf, shuffle, type Card } from '@product/ui/common/cards/cards'

export const MIN_PLAYERS = 4
export const MAX_PLAYERS = 8
export const COUNTDOWN_SECONDS = 30
const FULL_COUNTDOWN_SECONDS = 3
export const PICK_MS = 1200
export const MOVE_MS = 1300
export const RESULT_MS = 10000

export type Member = { userId: string; userName: string; profileImage: string }
export type Player = Member & { hand: Card[]; finished: number | null }
export type Phase = 'waiting' | 'countdown' | 'playing' | 'result'

/** 同じ数字を2枚ずつ捨てる */
export const discardPairs = (hand: readonly Card[]) => {
  const rest: Card[] = []
  const pairs: [Card, Card][] = []
  for (const card of hand) {
    const i = rest.findIndex((other) => rankOf(other) === rankOf(card))
    if (i < 0) rest.push(card)
    else pairs.push([rest.splice(i, 1)[0], card])
  }
  return { rest, pairs }
}

export class BabaGame {
  phase: Phase = 'waiting'
  players: Player[] = []
  /** 次戦以降の待ち行列(コメント順) */
  queue: Member[] = []
  countdown = 0
  /** 引く人の席番号 */
  turn = 0
  /** これから引くカードの位置(渡す人の手札内)。選択中でなければ null */
  picked: number | null = null
  lastPair: [Card, Card] | null = null
  loser: Player | null = null
  private finishedCount = 0

  constructor(private readonly rng: () => number = Math.random) {}

  /** コメントした人を受け付ける */
  join(member: Member): void {
    if (!member.userId) return
    const seated = this.players.find((p) => p.userId === member.userId)
    // 結果表示中の席は、敗者以外は空く扱い(次戦の待ち行列に入れる)
    if (seated && (this.phase !== 'result' || seated.userId === this.loser?.userId)) {
      Object.assign(seated, member)
      return
    }
    const queued = this.queue.find((m) => m.userId === member.userId)
    if (queued) Object.assign(queued, member)
    else this.queue.push({ ...member })
    if (this.phase === 'waiting' || this.phase === 'countdown') this.seatFromQueue()
  }

  /** 渡す人の席番号(引く人の次の、手札がある人) */
  get target(): number {
    return this.nextActive(this.turn)
  }

  /** 状態を1つ進め、次に呼ぶまでのミリ秒を返す。null は参加待ち */
  step(): number | null {
    if (this.phase === 'waiting') return null
    if (this.phase === 'countdown') {
      if (this.countdown > 0) {
        this.countdown -= 1
        return 1000
      }
      this.deal()
      return MOVE_MS * 2
    }
    if (this.phase === 'result') {
      this.nextRound()
      // nextRound() が phase を変えるので、型の絞り込みを外して読む
      return (this.phase as Phase) === 'waiting' ? null : 1000
    }
    if (this.picked === null) {
      this.lastPair = null
      this.picked = Math.floor(this.rng() * this.players[this.target].hand.length)
      return PICK_MS
    }
    this.draw(this.picked)
    return (this.phase as Phase) === 'result' ? RESULT_MS : MOVE_MS
  }

  private seatFromQueue(): void {
    while (this.players.length < MAX_PLAYERS && this.queue.length > 0) {
      this.players.push({ ...this.queue.shift()!, hand: [], finished: null })
    }
    if (this.players.length < MIN_PLAYERS) return
    if (this.phase === 'waiting') {
      this.phase = 'countdown'
      this.countdown = COUNTDOWN_SECONDS
    }
    if (this.players.length === MAX_PLAYERS) this.countdown = Math.min(this.countdown, FULL_COUNTDOWN_SECONDS)
  }

  private deal(): void {
    shuffle(createDeck(), this.rng).forEach((card, i) => this.players[i % this.players.length].hand.push(card))
    this.phase = 'playing'
    for (const player of this.players) {
      player.hand = shuffle(discardPairs(player.hand).rest, this.rng)
      this.checkFinished(player)
    }
    this.turn = this.players[0].hand.length ? 0 : this.nextActive(0)
    this.checkEnd()
  }

  private draw(index: number): void {
    const from = this.target
    const drawer = this.players[this.turn]
    const giver = this.players[from]
    const [card] = giver.hand.splice(index, 1)
    const { rest, pairs } = discardPairs([...drawer.hand, card])
    // 引いた位置が偏らないよう、手札は毎回混ぜる
    drawer.hand = shuffle(rest, this.rng)
    this.lastPair = pairs[0] ?? null
    this.picked = null
    this.checkFinished(giver)
    this.checkFinished(drawer)
    if (this.checkEnd()) return
    this.turn = giver.hand.length ? from : this.nextActive(from)
  }

  private checkFinished(player: Player): void {
    if (player.hand.length === 0 && player.finished === null) player.finished = ++this.finishedCount
  }

  private checkEnd(): boolean {
    const active = this.players.filter((p) => p.hand.length > 0)
    if (active.length > 1) return false
    this.loser = active[0]
    this.phase = 'result'
    return true
  }

  private nextActive(from: number): number {
    for (let offset = 1; offset <= this.players.length; offset++) {
      const index = (from + offset) % this.players.length
      if (this.players[index].hand.length > 0) return index
    }
    return from
  }

  private nextRound(): void {
    const loser = this.loser
    this.players = loser ? [{ ...loser, hand: [], finished: null }] : []
    this.phase = 'waiting'
    this.loser = null
    this.lastPair = null
    this.picked = null
    this.finishedCount = 0
    this.turn = 0
    this.seatFromQueue()
  }
}
