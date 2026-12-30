// products/src/console/game/TagRogue/scripts/tagRogueEngine.test.ts
import { describe, expect, it } from "vitest";
import { createCave, SIZE } from "./cave";
import {
  durabilityMultiplier,
  findRecipe,
  healAmount,
  HERO_INTERVAL,
  initialWordCount,
  pickWords,
  PRESET_WORDS,
  RECIPES,
  TagRogue,
  wordLimit,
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
    game.words = [{ id: 99, text: "ねこ", x: 4, y: 1 }];
    game.tick(2.5);
    expect(game.words[0].x).toBe(3);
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
  it("耐久モードは制限時間20分でクリアし、残り30秒からカウントダウンする", () => {
    const game = new TagRogue("endurance");
    game.gauge = 100000;
    expect(game.remainingSeconds).toBe(1200);
    game.tick(600);
    expect(game.status).toBe("playing");
    game.elapsed = 1200 - 30;
    expect(game.remainingSeconds).toBe(30);
    game.tick(30);
    expect(game.status).toBe("clear");
    expect(new TagRogue("capture").remainingSeconds).toBeNull();
  });
  it("ゲージが0になるとゲームオーバーになる", () => {
    const game = new TagRogue();
    game.gauge = 0.1;
    game.tick(1);
    expect(game.status).toBe("over");
  });
  it("持ち物を開いていてもワードが移動する", () => {
    const game = openRoom();
    game.words = [{ id: 99, text: "ねこ", x: 4, y: 1 }];
    game.tick(2.5);
    expect(game.words[0].x).toBe(3);
  });
  it("広い部屋では遠くから見つかり、通路では認識しづらい", () => {
    // 広い部屋: 距離6でも見つけて追ってくる
    const room = new TagRogue();
    room.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from({ length: SIZE }, (_, x) => x >= 1 && x <= 11 && y >= 1 && y <= 11),
    );
    room.hero = { x: 1, y: 5 };
    room.exit = { x: 1, y: 5 };
    room.icons = [];
    room.words = [{ id: 99, text: "ねこ", x: 7, y: 5 }];
    room.tick(2.5);
    expect(room.words[0].x).toBe(6);
    expect(room.words[0].lastSeen).toEqual({ x: 1, y: 5 });
    // 通路: 視線が通っていても距離5では認識できない
    const corridor = new TagRogue();
    corridor.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from({ length: SIZE }, (_, x) => y === 1 && x >= 1 && x <= 10),
    );
    corridor.hero = { x: 1, y: 1 };
    corridor.exit = { x: 1, y: 1 };
    corridor.icons = [];
    corridor.words = [{ id: 99, text: "ねこ", x: 6, y: 1 }];
    corridor.tick(2.5);
    expect(corridor.words[0].lastSeen).toBeUndefined();
  });
  it("壁で視線が切れるとワードは自機を見つけられない", () => {
    const game = new TagRogue();
    // L字の通路: 自機 (1,1)、ワード (6,5)。距離9で視線も通らない
    game.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from(
        { length: SIZE },
        (_, x) => (y === 1 && x >= 1 && x <= 6) || (x === 6 && y >= 1 && y <= 5),
      ),
    );
    game.hero = { x: 1, y: 1 };
    game.exit = { x: 1, y: 1 };
    game.icons = [];
    game.words = [{ id: 99, text: "ねこ", x: 6, y: 5 }];
    game.tick(2.5);
    // 追跡ではなく徘徊なので、最後に見た位置は記録されない
    expect(game.words[0].lastSeen).toBeUndefined();
  });
  it("見失ったら最後に見た位置へ向かい、そこでも見つからなければ徘徊する", () => {
    const game = new TagRogue();
    // 横通路 y=1 (x1〜6) と、自機の隠れ場所 (1,2)(1,3)
    game.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from(
        { length: SIZE },
        (_, x) => (y === 1 && x >= 1 && x <= 6) || (x === 1 && y >= 2 && y <= 3),
      ),
    );
    game.hero = { x: 1, y: 1 };
    game.exit = { x: 6, y: 1 };
    game.icons = [];
    game.words = [{ id: 99, text: "ねこ", x: 4, y: 1 }];
    game.tick(2.5);
    expect(game.words[0].x).toBe(3);
    expect(game.words[0].lastSeen).toEqual({ x: 1, y: 1 });
    // 自機が壁の向こうへ隠れる。ワードは最後に見た位置 (1,1) へ向かう
    game.hero = { x: 1, y: 3 };
    game.tick(2.5);
    expect(game.words[0]).toMatchObject({ x: 2, y: 1 });
    game.tick(2.5);
    expect(game.words[0]).toMatchObject({ x: 1, y: 1 });
  });
  it("最後に見た位置でも見つからなければ、忘れて徘徊に移る", () => {
    const game = new TagRogue();
    game.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from(
        { length: SIZE },
        (_, x) => (y === 1 && x >= 1 && x <= 6) || (x === 6 && y >= 2 && y <= 4),
      ),
    );
    game.hero = { x: 6, y: 4 };
    game.exit = { x: 6, y: 4 };
    game.icons = [];
    game.words = [
      { id: 99, text: "ねこ", x: 2, y: 1, lastSeen: { x: 2, y: 1 } },
    ];
    game.tick(2.5);
    expect(game.words[0].lastSeen).toBeUndefined();
    expect(game.words[0].wanderTarget).toBeDefined();
  });
  it("100枚超で動けない間は、視界に関係なくワードが押し寄せる", () => {
    const game = new TagRogue();
    game.map = Array.from({ length: SIZE }, (_, y) =>
      Array.from(
        { length: SIZE },
        (_, x) => (y === 1 && x >= 1 && x <= 6) || (x === 6 && y >= 1 && y <= 5),
      ),
    );
    game.hero = { x: 1, y: 1 };
    game.exit = { x: 1, y: 1 };
    game.icons = [];
    game.cards = Array.from({ length: 101 }, (_, id) => ({ id, text: "あ" }));
    game.words = [{ id: 99, text: "ねこ", x: 6, y: 5 }];
    game.tick(2.5);
    // 壁の向こう・視界外でも、自機へ向かって通路を進んでくる
    expect(game.words[0]).toMatchObject({ x: 6, y: 4 });
    expect(game.words[0].lastSeen).toEqual({ x: 1, y: 1 });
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
  it("所持札50枚まではノーリスクで、51枚から速度低下とゲージ減少が効く", () => {
    const game = new TagRogue();
    for (const [count, ratio] of [[50, 1], [55, 0.9], [60, 0.8], [65, 0.7], [70, 0.6]] as const) {
      game.cards = Array.from({ length: count }, (_, id) => ({ id, text: "あ" }));
      expect(game.heroMoveInterval / HERO_INTERVAL).toBeCloseTo(1 / ratio);
    }
    // ゲージ減少: 50枚までは基礎分のみ、超えた分だけ増える
    const drain = (count: number) => {
      const g = new TagRogue();
      g.cards = Array.from({ length: count }, (_, id) => ({ id, text: "あ" }));
      g.gauge = 100;
      g.tick(1);
      return 100 - g.gauge;
    };
    expect(drain(0)).toBeCloseTo(drain(50));
    expect(drain(60)).toBeGreaterThan(drain(50));
  });
  it("所持札100枚ちょうどは動けて、101枚で完全停止する", () => {
    const game = openRoom();
    game.words = [];
    game.cards = Array.from({ length: 100 }, (_, id) => ({ id, text: "あ" }));
    expect(game.overloaded).toBe(false);
    game.move(1, 0);
    expect(game.hero.x).toBe(2);
    game.cards.push({ id: 100, text: "あ" });
    expect(game.overloaded).toBe(true);
    game.move(1, 0);
    expect(game.hero.x).toBe(2);
    game.tick(0.1);
    expect(game.logs.some((line) => line.includes("重すぎて動けない"))).toBe(true);
    // 停止中でも調合でき、100枚以下に戻れば動ける
    game.cards[0] = { id: 0, text: "はん" };
    game.craft([0, 1], [
      { cardId: 0, char: "は" },
      { cardId: 0, char: "ん" },
    ]);
    expect(game.cards.length).toBeLessThanOrEqual(100);
    expect(game.overloaded).toBe(false);
    game.move(1, 0);
    expect(game.hero.x).toBe(3);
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
  it("ヒントは最初から回復だけ1件見え、アイテムで3回分全部見える", () => {
    const game = new TagRogue();
    game.cards = [
      { id: 1, text: "ほん" },
      { id: 2, text: "はん" },
      { id: 3, text: "かたな" },
    ];
    expect(game.hintLimit).toBe(1);
    expect(game.hintSuggestions).toHaveLength(1);
    expect(game.hintSuggestions[0].kind).toBe("recovery");
    game.craft([1, 2, 3], [
      { cardId: 1, char: "ほ" },
      { cardId: 1, char: "ん" },
    ]);
    expect(game.hintCharges).toBe(3);
    expect(game.hintLimit).toBe(Number.POSITIVE_INFINITY);
    game.cards = [
      { id: 4, text: "はん" },
      { id: 5, text: "すし" },
      { id: 6, text: "そば" },
      { id: 7, text: "かたな" },
    ];
    expect(game.hintSuggestions.length).toBeGreaterThan(1);
    expect(game.hintSuggestions.every((r) => r.kind === "recovery")).toBe(true);
  });
  it("ヒントクリックで自動作成でき、素材は通常どおり消費される", () => {
    const game = new TagRogue();
    game.gauge = 50;
    game.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
      { id: 3, text: "そら" },
    ];
    const [suggestion] = game.hintSuggestions;
    expect(suggestion.word).toBe("パン");
    expect(game.craftHint(suggestion)).toBe(true);
    expect(game.made).toEqual(["パン"]);
    expect(game.gauge).toBe(70);
    // 使った札だけ消え、添えた札は残る
    expect(game.cards.map((c) => c.text)).toEqual(["ねこ", "そら"]);
    // 攻略5階でヒントが見えていないときは自動作成できない
    const deep = new TagRogue("capture");
    deep.floor = 5;
    deep.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
    ];
    const pan = findRecipe("ぱん", [])!;
    expect(deep.craftHint(pan)).toBe(false);
    expect(deep.cards).toHaveLength(2);
    // ヒントアイテム使用中は5階でも自動作成できる
    deep.hintCharges = 3;
    expect(deep.craftHint(deep.hintSuggestions[0])).toBe(true);
  });
  it("全部表示のヒントは自動作成の実行時に1回消費し、見るだけでは減らない", () => {
    const game = new TagRogue();
    game.floor = 5;
    game.hintCharges = 1;
    game.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
      { id: 3, text: "すし" },
      { id: 4, text: "そら" },
    ];
    expect(game.hintSuggestions.length).toBeGreaterThan(1);
    expect(game.hintCharges).toBe(1);
    expect(game.craftHint(game.hintSuggestions[0])).toBe(true);
    expect(game.hintCharges).toBe(0);
    // 回数が尽きたら5階ではヒントが見えなくなる
    expect(game.hintLimit).toBe(0);
    expect(game.hintSuggestions).toEqual([]);
  });
  it("降りた直後も既製品ワードが最初から置かれる", () => {
    const game = openRoom();
    game.exit = { x: 2, y: 1 };
    game.words = [];
    game.followers = [
      { id: 1, userId: "a", userName: "a", profileImage: "", x: 1, y: 1 },
    ];
    game.move(1, 0);
    expect(game.floor).toBe(2);
    expect(game.words).toHaveLength(initialWordCount(2));
  });
  it("攻略モード5階から常時ヒントは消え、耐久モードはずっと1件見える", () => {
    const capture = new TagRogue("capture");
    capture.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
    ];
    capture.floor = 4;
    expect(capture.hintSuggestions).toHaveLength(1);
    capture.floor = 5;
    expect(capture.hintLimit).toBe(0);
    expect(capture.hintSuggestions).toEqual([]);
    capture.hintCharges = 3;
    expect(capture.hintSuggestions.length).toBeGreaterThan(0);
    const endurance = new TagRogue("endurance");
    endurance.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
    ];
    endurance.floor = 9;
    expect(endurance.hintLimit).toBe(1);
    expect(endurance.hintSuggestions).toHaveLength(1);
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
    game.hintCharges = 3;
    game.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
    ];
    const first = game.hintSuggestions;
    expect(game.hintSuggestions).toBe(first);
    game.cards = [
      { id: 3, text: "すし" },
      { id: 4, text: "ねこ" },
    ];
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
  it("既製品ワードはレシピ語彙と日常語を含む", () => {
    expect(PRESET_WORDS).toContain("とりにく");
    expect(PRESET_WORDS).toContain("こんにちは");
    expect(PRESET_WORDS).toContain("かたな");
    expect(new Set(PRESET_WORDS).size).toBe(PRESET_WORDS.length);
  });
  it("開始時は既製品ワードが出現上限の半分だけ最初から置かれる", () => {
    const game = new TagRogue();
    expect(game.words).toHaveLength(initialWordCount(1));
    expect(game.spawnedPreset).toBe(initialWordCount(1));
    expect(game.spawnedChat).toBe(0);
  });
  it("チャットワードが先行したら既製品ワードで補う", () => {
    const game = new TagRogue();
    game.words = [];
    game.spawnedPreset = 0;
    game.spawnWord("ねこ");
    game.spawnWord("いぬ");
    expect(game.spawnedChat).toBe(2);
    game.tick(1.1);
    expect(game.spawnedPreset).toBe(1);
    game.tick(1.1);
    expect(game.spawnedPreset).toBe(2);
  });
  it("調合は2〜5枚で可能で、範囲外は受け付けない", () => {
    const two = new TagRogue();
    two.cards = [{ id: 1, text: "はん" }, { id: 2, text: "ねこ" }];
    two.craft([1, 2], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(two.made).toEqual(["パン"]);
    const five = new TagRogue();
    five.cards = [
      { id: 1, text: "はん" },
      { id: 2, text: "ねこ" },
      { id: 3, text: "そら" },
      { id: 4, text: "うみ" },
      { id: 5, text: "やま" },
    ];
    five.craft([1, 2, 3, 4, 5], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(five.made).toEqual(["パン"]);
    const one = new TagRogue();
    one.cards = [{ id: 1, text: "はん" }];
    one.craft([1], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(one.made).toEqual([]);
    expect(one.cards).toHaveLength(1);
    const six = new TagRogue();
    six.cards = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, text: "はん" }));
    six.craft([1, 2, 3, 4, 5, 6], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(six.made).toEqual([]);
    expect(six.cards).toHaveLength(6);
  });
  it("ワードの出現上限は従来の2倍", () => {
    expect(wordLimit(1)).toBe(10);
    expect(wordLimit(10)).toBe(28);
    const game = new TagRogue();
    game.floor = 1;
    let spawned = 0;
    for (let i = 0; i < 30; i++) if (game.spawnWord("ねこ", true)) spawned++;
    // 初期設置分と合わせて出現上限まで
    expect(spawned + initialWordCount(1)).toBe(wordLimit(1));
  });
  it("出口に近づくと未救出がログに出て、繰り返される", () => {
    const game = openRoom();
    game.exit = { x: 4, y: 1 };
    game.words = [];
    game.icons = [
      { id: 1, userId: "a", userName: "あお", profileImage: "", x: 5, y: 1 },
    ];
    game.tick(0.1);
    expect(game.logs).toContain("あおがまだ救出されていない！");
    const count = game.logs.filter((l) => l.includes("まだ救出")).length;
    game.tick(0.1);
    expect(game.logs.filter((l) => l.includes("まだ救出"))).toHaveLength(count);
    game.tick(5.1);
    expect(
      game.logs.filter((l) => l.includes("まだ救出")).length,
    ).toBeGreaterThanOrEqual(count);
    expect(game.logs.at(-1)).toBe("あおがまだ救出されていない！");
  });
  it("出口に入っても未救出なら進まずログに出る", () => {
    const game = openRoom();
    game.exit = { x: 2, y: 1 };
    game.words = [];
    game.icons = [
      { id: 1, userId: "a", userName: "あお", profileImage: "", x: 5, y: 1 },
    ];
    game.move(1, 0);
    expect(game.floor).toBe(1);
    expect(game.logs).toContain("あおがまだ救出されていない！");
  });
  it("所持アイテムは即時回復以外が左欄用に並ぶ", () => {
    const game = new TagRogue();
    expect(game.heldItems).toEqual([]);
    game.weapon = { name: "刀", durability: 3 };
    game.hintCharges = 2;
    expect(game.heldItems.map((i) => i.name)).toEqual(["刀", "レシピ"]);
    game.cards = [{ id: 1, text: "はん" }, { id: 2, text: "ねこ" }];
    game.gauge = 50;
    game.craft([1, 2], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(game.heldItems.map((i) => i.name)).toEqual(["刀", "レシピ"]);
  });
  it("耐久値倍率は使った文字数で段階的に上がる", () => {
    expect(durabilityMultiplier(1)).toBe(1);
    expect(durabilityMultiplier(2)).toBe(1.2);
    expect(durabilityMultiplier(3)).toBe(1.35);
    expect(durabilityMultiplier(4)).toBe(1.5);
    expect(durabilityMultiplier(5)).toBe(1.65);
    expect(durabilityMultiplier(6)).toBe(1.8);
    expect(durabilityMultiplier(10)).toBe(1.8);
    const game = new TagRogue();
    game.cards = [{ id: 1, text: "かたな" }, { id: 2, text: "ねこ" }];
    game.craft([1, 2], [
      { cardId: 1, char: "か" },
      { cardId: 1, char: "た" },
      { cardId: 1, char: "な" },
    ]);
    expect(game.weapon?.durability).toBe(Math.round(3 * 1.35));
  });
  it("救出報酬で器具が増え、鍋で同時調理数が増える", () => {
    const game = openRoom();
    game.words = [];
    game.icons = [{ id: 1, userId: "a", userName: "あお", profileImage: "", x: 2, y: 1 }];
    game.move(1, 0);
    expect(game.utensils).toEqual(["knife"]);
    game.rescuedTotal = 3;
    game.icons = [{ id: 2, userId: "b", userName: "みどり", profileImage: "", x: 3, y: 1 }];
    game.move(1, 0);
    expect(game.utensils).toContain("pot");
    expect(game.potLevel).toBe(2);
  });
  it("包丁は全カードから文字を切り集めて素材にし、1分使えない", () => {
    const game = new TagRogue();
    game.utensils = ["knife"];
    game.cards = [{ id: 1, text: "あか" }, { id: 2, text: "あお" }, { id: 3, text: "あ" }];
    expect(game.cutLetter("あ")).toBe(true);
    expect(game.cards.map((c) => c.text)).toEqual(["か", "お", "あああ"]);
    expect(game.cutLetter("か")).toBe(false);
    game.tick(61);
    expect(game.knifeCooldown).toBe(0);
  });
  it("鍋があると複数品をまとめて調理できる", () => {
    const game = new TagRogue();
    game.utensils = ["pot"];
    game.cards = [
      { id: 1, text: "はん" }, { id: 2, text: "ねこ" },
      { id: 3, text: "かたな" }, { id: 4, text: "いぬ" },
    ];
    const made = game.craftDishes([
      { pot: [1, 2], picked: [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }] },
      { pot: [3, 4], picked: [{ cardId: 3, char: "か" }, { cardId: 3, char: "た" }, { cardId: 3, char: "な" }] },
    ]);
    expect(made).toBe(2);
    expect(game.made.length).toBe(2);
  });
  it("器具効果: 冷蔵庫・味見・フライパン・弁当箱・保存容器", () => {
    const game = new TagRogue();
    game.utensils = ["fridge", "tastingSpoon", "fryingPan", "bento"];
    expect(game.noRiskCardCount).toBe(75);
    expect(game.maxMovableCards).toBe(125);
    game.cards = [{ id: 1, text: "はん" }, { id: 2, text: "ねこ" }];
    game.gauge = 50;
    game.craft([1, 2], [{ cardId: 1, char: "は" }, { cardId: 1, char: "ん" }]);
    expect(game.gauge).toBe(50);
    expect(game.bento.length).toBe(1);
    expect(game.eatBento()).toBe(true);
    expect(game.gauge).toBeGreaterThan(50);
    game.cards = [{ id: 3, text: "あいう" }, { id: 4, text: "ねこ" }];
    game.craft([3, 4], [{ cardId: 3, char: "あ" }]);
    expect(game.craftPenalty).toBe(8);
    const spoiled = new TagRogue();
    spoiled.words = []; spoiled.icons = [];
    spoiled.cards = [{ id: 1, text: "ねこ", acquiredAt: 0 }];
    spoiled.elapsed = 301;
    spoiled.tick(0.1);
    expect(spoiled.cards).toEqual([]);
    const kept = new TagRogue();
    kept.utensils = ["storage"];
    kept.words = []; kept.icons = [];
    kept.cards = [{ id: 1, text: "ねこ", acquiredAt: 0 }];
    kept.elapsed = 301;
    kept.tick(0.1);
    expect(kept.cards.length).toBe(1);
  });
});
