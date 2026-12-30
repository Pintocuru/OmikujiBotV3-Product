// products/src/console/game/TagRogue/scripts/fridge.ts
// 冷蔵庫の部屋の生成。棚板で4×4の区画に分け、仕切りごとに必ず通り口を開ける (全床がつながる)

export const SIZE = 41;
const BLOCK = 10;

export const createFridge = (rng: () => number = Math.random): boolean[][] => {
  const floor = Array.from({ length: SIZE }, (_, y) =>
    Array.from({ length: SIZE }, (_, x) => x % BLOCK !== 0 && y % BLOCK !== 0),
  );
  const rand = (n: number) => Math.floor(rng() * n);
  for (let by = 0; by < 4; by++)
    for (let bx = 0; bx < 4; bx++) {
      const left = bx * BLOCK;
      const top = by * BLOCK;
      // 右と下の仕切りに幅3の通り口
      if (bx < 3) {
        const y = top + 1 + rand(7);
        for (let i = 0; i < 3; i++) floor[y + i][left + BLOCK] = true;
      }
      if (by < 3) {
        const x = left + 1 + rand(7);
        for (let i = 0; i < 3; i++) floor[top + BLOCK][x + i] = true;
      }
      // 区画の中の短い棚 (壁際は空けるので、道はふさがらない)
      const x = left + 2 + rand(4);
      const y = top + (rand(2) ? 2 : 7) + rand(2); // 開始位置の行は避ける
      for (let i = 0; i < 3; i++) floor[y][x + i] = false;
    }
  return floor;
};
