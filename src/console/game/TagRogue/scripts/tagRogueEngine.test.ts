// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from "vitest";
import { createCave, SIZE } from "./cave";
import {
  findRecipe,
  healAmount,
  pickWords,
  RECIPES,
  TagRogue,
} from "./tagRogueEngine";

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
    expect(game.made).toEqual(["パン"]);
    expect(game.cards.map((c) => c.id)).toEqual([2, 3]);
  });
  it("並び順は問わず、漢字の札は出ない", () => {
    expect(findRecipe("んは", [])?.word).toBe("パン");
    expect(
      pickWords("お弁当 すいか").every((w) => /^[ぁ-んー]+$/.test(w)),
    ).toBe(true);
  });
  it("語彙は武器・回復・補助の3種で、読みが重複しない", () => {
    expect(new Set(RECIPES.map((r) => r.kind))).toEqual(
      new Set(["weapon", "recovery", "hint"]),
    );
    expect(RECIPES.filter((r) => r.kind === "weapon")).toHaveLength(350);
    expect(RECIPES.filter((r) => r.kind === "recovery")).toHaveLength(239);
    expect(RECIPES.filter((r) => r.kind === "hint")).toHaveLength(109);
    expect(new Set(RECIPES.map((r) => r.reading)).size).toBe(RECIPES.length);
  });
  it("読みはひらがなのみで2〜10文字", () => {
    for (const r of RECIPES) {
      expect(r.reading).toMatch(/^[ぁ-ん]+$/);
      expect([...r.reading].length).toBeGreaterThanOrEqual(2);
      expect([...r.reading].length).toBeLessThanOrEqual(10);
    }
  });
  it("回復量は文字数で決まる", () => {
    const pan = findRecipe("ぱん", [])!;
    expect(pan.kind).toBe("recovery");
    expect(healAmount(pan)).toBe(20);
    const longer = RECIPES.find(
      (r) => r.kind === "recovery" && [...r.reading].length === 6,
    )!;
    expect(healAmount(longer)).toBe(40);
  });
});
