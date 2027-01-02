// products/src/ui/common/cards/cards.ts
// トランプの汎用定義。ゲーム固有のルールは持たない。0〜51 = スート×13 + 数字、52 = ジョーカー

export type Card = number

export const JOKER: Card = 52
export const SUITS = ['♠', '♥', '♦', '♣'] as const
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const

export const createDeck = (jokers: 0 | 1 = 1): Card[] => Array.from({ length: 52 + jokers }, (_, i) => i)
export const rankOf = (card: Card): number => (card === JOKER ? -1 : card % 13)
export const suitOf = (card: Card) => (card === JOKER ? null : SUITS[Math.floor(card / 13)])
export const labelOf = (card: Card): string => (card === JOKER ? 'JOKER' : RANKS[card % 13])

export const shuffle = <T>(items: readonly T[], rng: () => number = Math.random): T[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
