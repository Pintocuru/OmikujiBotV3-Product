// products/src/console/game/TagRogue/scripts/cave.ts
// 洞窟の生成。掘り進む点を何度も歩かせるので、床は必ずひとつながりになる

export const SIZE = 41;

export const createCave = (rng: () => number = Math.random): boolean[][] => {
  const floor = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false),
  );
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const carved: [number, number][] = [[20, 20]];
  floor[20][20] = true;
  const goal = Math.floor(SIZE * SIZE * 0.38);
  while (carved.length < goal) {
    // すでに掘った場所から枝を伸ばす。直進しやすくして、細い通路と小部屋にする
    let [x, y] = carved[Math.floor(rng() * carved.length)];
    let dir = dirs[Math.floor(rng() * 4)];
    for (let step = 0; step < 14 && carved.length < goal; step++) {
      if (rng() < 0.3) dir = dirs[Math.floor(rng() * 4)];
      x = Math.max(1, Math.min(SIZE - 2, x + dir[0]));
      y = Math.max(1, Math.min(SIZE - 2, y + dir[1]));
      if (floor[y][x]) continue;
      floor[y][x] = true;
      carved.push([x, y]);
    }
  }
  return floor;
};
