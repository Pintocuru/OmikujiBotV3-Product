// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from "vitest";
import { createCave, SIZE } from "./cave";
import {
  findRecipe,
  healAmount,
  HERO_INTERVAL,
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
    game.tick(2.5);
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
  it("弾いて武器が壊れると、待ち札がすべてインベントリへ流れる", () => {
    const game = new TagRogue();
    game.weapon = { name: "剣", durability: 1 };
    game.queue = [
      { id: 1, text: "ねこ" },
      { id: 2, text: "いぬ" },
      { id: 3, text: "そら" },
    ];
    game.answer(false);
    expect(game.weapon).toBeNull();
    expect(game.queue).toHaveLength(0);
    expect(game.cards.map((card) => card.text)).toEqual(["いぬ", "そら"]);
  });
  it("耐久モードは制限時間でクリアする", () => {
    const game = new TagRogue("endurance");
    game.gauge = 1000;
    game.tick(600);
    expect(game.status).toBe("clear");
  });
  it("ゲージが0になるとゲームオーバーになる", () => {
    const game = new TagRogue();
    game.gauge = 0.1;
    game.tick(1);
    expect(game.status).toBe("over");
  });
  it("持ち物を開いていてもワードが移動する", () => {
    const game = openRoom();
    game.words = [{ id: 99, text: "ねこ", x: 5, y: 1 }];
    game.tick(2.5);
    expect(game.words[0].x).toBe(4);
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
  it("所持カード数に応じて移動速度が低下する", () => {
    const game = new TagRogue();
    for (const [count, ratio] of [[5, 0.9], [10, 0.8], [15, 0.7], [20, 0.6]] as const) {
      game.cards = Array.from({ length: count }, (_, id) => ({ id, text: "あ" }));
      expect(game.heroMoveInterval / HERO_INTERVAL).toBeCloseTo(1 / ratio);
    }
  });
  it("AIの微妙判定は通常回復量の25%を回復する", () => {
    const game = new TagRogue();
    game.gauge = 50;
    game.cards = [{ id: 1, text: "あ" }, { id: 2, text: "い" }, { id: 3, text: "う" }];
    game.craft([1, 2, 3], [{ cardId: 1, char: "あ" }], { judgement: "iffy" });
    expect(game.gauge).toBe(54);
    expect(game.cards.map((card) => card.id)).toEqual([2, 3]);
  });
  it("AIのダメ判定では素材を消費しない", () => {
    const game = new TagRogue();
    game.cards = [{ id: 1, text: "あ" }, { id: 2, text: "い" }, { id: 3, text: "う" }];
    game.craft([1, 2, 3], [{ cardId: 1, char: "あ" }], { judgement: "bad" });
    expect(game.cards).toHaveLength(3);
    expect(game.craftPenalty).toBe(0);
  });
  it("ヒントは60秒間有効で、複数回の調合で候補数が増える", () => {
    const game = new TagRogue();
    game.cards = [
      { id: 1, text: "ほん" },
      { id: 2, text: "ねこ" },
      { id: 3, text: "そら" },
    ];
    game.craft([1, 2, 3], [
      { cardId: 1, char: "ほ" },
      { cardId: 1, char: "ん" },
    ]);
    expect(game.hintLevel).toBe(1);
    expect(game.hintRemaining).toBe(60);
    expect(game.hintSuggestions.length).toBeLessThanOrEqual(3);
    game.cards = [
      { id: 4, text: "てがみ" },
      { id: 5, text: "あ" },
      { id: 6, text: "い" },
    ];
    game.craft([4, 5, 6], [
      { cardId: 4, char: "て" },
      { cardId: 4, char: "が" },
      { cardId: 4, char: "み" },
    ]);
    expect(game.hintLevel).toBe(2);
    expect(game.hintSuggestions.length).toBeLessThanOrEqual(6);
  });
  it("レシピ不一致時は素材文字数×3秒の調合ペナルティ", () => {
    const game = new TagRogue();
    game.cards = [
      { id: 1, text: "あ" },
      { id: 2, text: "い" },
      { id: 3, text: "う" },
    ];
    game.craft([1, 2, 3], [{ cardId: 1, char: "あ" }]);
    expect(game.craftPenalty).toBe(9);
    expect(game.cards).toHaveLength(0);
  });
  it("連れがいると接触範囲が広がる", () => {
    const alone = openRoom();
    alone.words = [{ id: 99, text: "ねこ", x: 3, y: 1 }];
    alone.move(1, 0);
    expect(alone.cards).toHaveLength(0);
    const withFollower = openRoom();
    withFollower.words = [{ id: 99, text: "ねこ", x: 3, y: 1 }];
    withFollower.followers = [
      { id: 1, userId: "a", userName: "a", profileImage: "", x: 1, y: 1 },
    ];
    expect(withFollower.contactRange).toBeGreaterThan(alone.contactRange);
    withFollower.move(1, 0);
    expect(withFollower.cards.map((c) => c.text)).toEqual(["ねこ"]);
  });
  it("AIが作成済みの名前を返しても素材は消えずペナルティもない", () => {
    const game = new TagRogue();
    game.made = ["パン"];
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
      { judgement: "normal", word: "パン", kind: "recovery" },
    );
    expect(game.cards).toHaveLength(3);
    expect(game.craftPenalty).toBe(0);
    expect(game.made).toEqual(["パン"]);
  });
  it("ヒント候補は札が変わるまで再計算しない", () => {
    const game = new TagRogue();
    game.hintLevel = 1;
    game.hintRemaining = 60;
    game.cards = [{ id: 1, text: "かたな" }];
    const first = game.hintSuggestions;
    expect(game.hintSuggestions).toBe(first);
    game.cards = [{ id: 2, text: "ほん" }];
    expect(game.hintSuggestions).not.toBe(first);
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
