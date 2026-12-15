// products/src/ui/game/EternalDoor/scripts/eternalDoorBackground.ts
// 背景の切り替え(純粋な TypeScript)。ゲームオーバー後の再開で、いまの背景以外からランダムに選ぶ。

/** いまの背景以外から 1 つ選ぶ(同じ背景が連続しない)。選べるのが 1 種類以下なら、いまのまま */
export const pickNextBackground = <T extends string>(current: T, keys: readonly T[], rng: () => number): T => {
  const others = keys.filter((key) => key !== current)
  if (others.length === 0) return current
  return others[Math.min(others.length - 1, Math.floor(rng() * others.length))]
}
