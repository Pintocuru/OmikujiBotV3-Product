// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from "vitest";
import { createCave, SIZE } from "./cave";
import { findRecipe, pickWords, TagRogue } from "./tagRogueEngine";

const openRoom = () => {
  const game = new TagRogue();
  game.map = Array.from({ length: SIZE }, (_, y) =>
    Array.from({ length: SIZE }, (_, x) => x > 0 && x < 6 && y === 1),
  );
  game.hero = { x: 1, y: 1 };
  game.exit = { x: 1, y: 0 };
  game.icons = [];
  game.words = [{ id: 99, text: "ねこ", x: 2, y: 1 }];
  return game;
};

describe("TagRogue", () => {
  it("洞窟の床は、ひとつながりになる", () => {
    const map = createCave();
    const seen = new Set(["20,20"]);
    for (const key of seen) {
      const [x, y] = key.split(",").map(Number);
      for (const [a, b] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ])
        if (map[b]?.[a]) seen.add(`${a},${b}`);
    }
    expect(seen.size).toBe(map.flat().filter(Boolean).length);
  });
  it("ことばに触れると取れる", () => {
    const game = openRoom();
    game.move(1, 0);
    expect(game.cards.map((c) => c.text)).toEqual(["ねこ"]);
  });
  it("ことばは道をたどって追ってくる", () => {
    const game = openRoom();
    game.words = [{ id: 99, text: "ねこ", x: 5, y: 1 }];
    game.tick(1.3);
    expect(game.words[0].x).toBe(4);
  });
  it("使った札だけが消える", () => {
    const game = new TagRogue();
    game.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
      { id: 3, text: "そら" },
    ];
    game.craft(
      [1, 2, 3],
      [
        { cardId: 1, char: "は" },
        { cardId: 1, char: "ん" },
      ],
    );
    expect(game.made).toEqual(["ぱん"]);
    expect(game.cards.map((c) => c.id)).toEqual([2, 3]);
  });
  it("並び順は問わず、漢字の札は出ない", () => {
    expect(findRecipe("んは", [])?.word).toBe("ぱん");
    expect(
      pickWords("お弁当 すいか").every((w) => /^[ぁ-んー]+$/.test(w)),
    ).toBe(true);
  });
});
