// products/src/console/game/TagRogue/scripts/tagRogueEngine.ts
import { splitWords } from "../../OshikuraChain/scripts/wordSplit";
import {
  HERO_MOVE_INTERVAL_SECONDS,
  WORD_MAX_PER_COMMENT,
} from "../../OshikuraChain/scripts/oshikuraChainConstants";
import { createCave, SIZE } from "./cave";
import weaponData from "../data/weapon.json";
import recoveryData from "../data/recovery.json";
import hintData from "../data/hint.json";
import dailyData from "../data/daily.json";

/** 全体の遅さ。2 = 速さ半分。試遊で調整する */
export const SLOW = 2;
export const HERO_INTERVAL = HERO_MOVE_INTERVAL_SECONDS * SLOW;
export const MAX_GAUGE = 100;
export const LAST_FLOOR = 10;
/** 耐久モードの制限時間 (秒)。20分 */
export const TIME_LIMIT = 1200;
/** 残りこの秒数からカウントダウンを表示する */
export const COUNTDOWN_SECONDS = 30;
/** 調合に入れられる札の枚数 */
export const POT_MIN = 2;
export const POT_MAX = 5;
/** 所持カード1枚あたりの移動速度低下率。0.02 = 1枚につき2% */
export const CARD_SPEED_REDUCTION_PER_CARD = 0.02;
/** 所持カードによる移動速度の下限。0.6 = 基準速度の60% */
export const MIN_CARD_SPEED_RATIO = 0.6;
/** 所持札がこの枚数まではノーリスク (速度低下もゲージ減少の増加も効かない) */
export const NO_RISK_CARD_COUNT = 50;
/** この枚数以上を「重い」と表示する (ノーリスクを超えたら) */
export const HEAVY_CARD_COUNT = NO_RISK_CARD_COUNT + 1;
/** 所持札に上限はないが、この枚数までは動ける。超えると完全停止する */
export const MAX_MOVABLE_CARDS = 100;
/** ヒントアイテム1個で増える、全部表示のヒントで自動作成できる回数 (初回含む、仮数値) */
export const HINT_CHARGES_PER_ITEM = 3;
/** 停止中であることをログで繰り返す間隔 (秒)。ログは3行で流れて消えるため */
export const OVERLOAD_LOG_INTERVAL = 5;
/** ワードの移動間隔倍率。2 = 現状から50%遅くする */
export const WORD_MOVE_INTERVAL_MULTIPLIER = 2;
/**
 * ワードが自機を見つけられる距離 (マンハッタン距離、仮数値)。
 * 洞窟生成に部屋/通路の区別はないので、周囲の開け具合で近似する:
 * 広い部屋では見つかりやすく、通路では認識しづらい (視界が狭く、曲がり角で視線が切れる)。
 */
export const WORD_SIGHT_RANGE_WIDE = 7;
export const WORD_SIGHT_RANGE_NARROW = 3;
/** 5×5範囲の床マス数がこれ以上なら「広い部屋」とみなす (仮数値) */
export const WIDE_ROOM_FLOOR_COUNT = 12;
/** この距離以内は壁越しでも気づく (仮数値) */
export const WORD_NEAR_RANGE = 2;
/** ワードの接触判定半径 (グリッド単位) */
export const WORD_CONTACT_RANGE = 0.75;
/** 連れ1人あたりの接触範囲の広がり (グリッド単位) */
export const FOLLOWER_CONTACT_RANGE_PER = 0.25;
/** 盤面に出るワードの上限。アイテムが多いと作りやすいので従来 (4+階数) の2倍 */
export const wordLimit = (floor: number) => (4 + floor) * 2;
/** 開始時・降りた直後に最初から置くワード数。出現上限の半分 (仮数値) */
export const initialWordCount = (floor: number) =>
  Math.ceil(wordLimit(floor) / 2);
/** 包丁のクールダウン (秒、仮数値) */
export const KNIFE_COOLDOWN_SECONDS = 60;
/** 冷蔵庫があるときのノーリスク枚数 (仮数値) */
export const FRIDGE_NO_RISK_CARD_COUNT = 75;
/** 冷蔵庫があるときに動ける上限枚数 (仮数値) */
export const FRIDGE_MAX_MOVABLE_CARDS = 125;
/** フライパンのボーナス倍率 (仮数値) */
export const FRYING_PAN_MULTIPLIER = 1.2;
/** 味見スプーンの失敗ペナルティ倍率 (仮数値) */
export const TASTING_SPOON_PENALTY_RATIO = 0.5;
/** 弁当箱に入る料理の数 (仮数値) */
export const BENTO_CAPACITY = 3;
/** 保存容器がないとき、食材カードが腐るまでの秒数 (仮数値) */
export const SPOIL_SECONDS = 300;
/** 出口にこの距離まで近づくと、未救出をログで知らせる */
export const EXIT_LOG_RANGE = 3;
/** 未救出ログを繰り返す間隔 (秒)。ログは3行で流れて消えるため */
export const EXIT_LOG_INTERVAL = 5;

export type Mode = "endurance" | "capture";
export type Pos = { x: number; y: number };
export type Speaker = {
  userId: string;
  userName: string;
  profileImage: string;
};
export type Word = Pos & {
  id: number;
  text: string;
  /** 最後に自機を見た位置。見失ったらまずここへ向かう */
  lastSeen?: Pos;
  /** 見失った後の徘徊先 */
  wanderTarget?: Pos;
};
export type Icon = Pos & Speaker & { id: number };
export type Card = { id: number; text: string; acquiredAt?: number };
/** 調理器具。ワードからは作らず、救出の報酬でもらう */
export type UtensilId =
  | "knife"
  | "kanaFilter"
  | "sortButton"
  | "pot"
  | "fryingPan"
  | "fridge"
  | "tastingSpoon"
  | "bento"
  | "storage"
  | "potLarge";
export const UTENSIL_LABEL: Record<UtensilId, string> = {
  knife: "包丁",
  kanaFilter: "あかさたなフィルター",
  sortButton: "ソートボタン",
  pot: "鍋",
  fryingPan: "フライパン",
  fridge: "冷蔵庫",
  tastingSpoon: "味見スプーン",
  bento: "弁当箱",
  storage: "保存容器",
  potLarge: "大きな鍋",
};
/** 救出累計がこの人数に達したらもらえる器具 (仮数値) */
export const UTENSIL_UNLOCKS: { id: UtensilId; rescued: number }[] = [
  { id: "knife", rescued: 1 },
  { id: "kanaFilter", rescued: 2 },
  { id: "sortButton", rescued: 3 },
  { id: "pot", rescued: 4 },
  { id: "fryingPan", rescued: 6 },
  { id: "fridge", rescued: 8 },
  { id: "tastingSpoon", rescued: 10 },
  { id: "bento", rescued: 12 },
  { id: "storage", rescued: 15 },
  { id: "potLarge", rescued: 20 },
];
export type RecipeKind = "weapon" | "recovery" | "hint";
export type AiCraftResult =
  | { judgement: "normal"; word: string; kind: RecipeKind }
  | { judgement: "iffy" }
  | { judgement: "bad" };
export type Recipe = {
  /** 完成品の表記 (漢字・カタカナ) */
  word: string;
  /** 調合に使う読み (ひらがな) */
  reading: string;
  kind: RecipeKind;
};

export const RECIPE_KIND_LABEL: Record<RecipeKind, string> = {
  weapon: "道具",
  recovery: "料理",
  hint: "レシピ",
};
export type SoundEvent =
  | "land"
  | "remove"
  | "collect"
  | "wordBlast"
  | "heatUp"
  | "gameOver"
  | "timeAttackClear"
  | "bonusStable";

/**
 * 語彙データ (data/weapon.json・recovery.json・hint.json)。
 * 武器350語・回復239語・補助(ヒント)109語。reading の重複は除去済み。
 * JSON形式なのは、生成AIに1カテゴリだけ渡して言葉を増やさせるため。
 * 補助 (hint) は所持カードから作れる候補を表示する。
 */
export const RECIPES: Recipe[] = [weaponData, recoveryData, hintData].flatMap(
  (item) =>
    item.words.map((w) => ({
      word: w.word,
      reading: w.reading,
      kind: item.id as RecipeKind,
    })),
);

/** 回復量は読みの文字数で決まる (仮数値。試遊で調整) */
export const healAmount = (recipe: Recipe) =>
  10 + [...recipe.reading].length * 5;

/**
 * 既製品ワード。レシピ語彙の読みと日常語 (data/daily.json、約120語) を混ぜる。
 * 日常語もJSON形式なのは、生成AIに言葉を増やさせるため。
 */
export const PRESET_WORDS: string[] = [
  ...new Set([
    ...RECIPES.map((r) => r.reading),
    ...dailyData.words.map((w) => w.reading),
  ]),
];

/** 武器の耐久値倍率。使った文字数が多いほど段階的に上がる (仮数値) */
export const durabilityMultiplier = (usedChars: number) =>
  usedChars >= 6 ? 1.8
  : usedChars === 5 ? 1.65
  : usedChars === 4 ? 1.5
  : usedChars === 3 ? 1.35
  : usedChars === 2 ? 1.2
  : 1;
const SMALL = "ぁぃぅぇぉっゃゅょゎ";
const BIG = "あいうえおつやゆよわ";

export const normalize = (text: string) =>
  [...text.normalize("NFD").replace(/[\u3099\u309aー]/g, "")]
    .map((c) => BIG[SMALL.indexOf(c)] ?? c)
    .join("");

/** おしくらチェインと同じ分け方をしたうえで、ひらがなの札だけを残す */
export const pickWords = (comment: string) =>
  splitWords(comment, "ja")
    .filter((w) => /^[ぁ-んー]+$/.test(w))
    .slice(0, WORD_MAX_PER_COMMENT);

const sorted = (text: string) => [...normalize(text)].sort().join("");

/** 並べた文字がレシピと合うか (順番・濁点・小書きは区別しない) */
export const findRecipe = (text: string, made: readonly string[]) =>
  RECIPES.find(
    (r) => !made.includes(r.word) && sorted(r.reading) === sorted(text),
  ) ?? null;

const rand = (n: number) => Math.floor(Math.random() * n);
const distance = (a: Pos, b: Pos) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y;

export class TagRogue {
  floor = 1;
  elapsed = 0;
  gauge = MAX_GAUGE;
  status: "playing" | "clear" | "over" = "playing";
  map: boolean[][] = [];
  hero: Pos = { x: 20, y: 20 };
  exit: Pos = { x: 20, y: 20 };
  words: Word[] = [];
  icons: Icon[] = [];
  followers: Icon[] = [];
  rescuedTotal = 0;
  trail: Pos[] = [];
  cards: Card[] = [];
  /** 武器があるときに「もらって」と迫ってくる札 */
  queue: Card[] = [];
  weapon: { name: string; durability: number } | null = null;
  made: string[] = [];
  madeRecipes: Recipe[] = [];
  events: SoundEvent[] = [];
  message = "WASDで移動。食材に触れると取れる";
  /** 直近3件のプレイログ */
  logs: string[] = ["洞窟に入った"];
  /** 調合失敗後、再調合できるまでの残り秒数 */
  craftPenalty = 0;
  /** 全部表示のヒントで自動作成できる残り回数。秒数制だと時間内に大量に作ろうとするため回数制 */
  hintCharges = 0;
  /** 救出報酬でもらった調理器具 */
  utensils: UtensilId[] = [];
  /** 包丁が使えるまでの残り秒数 */
  knifeCooldown = 0;
  /** 弁当箱に入っている料理 (即時回復せず持ち越す) */
  bento: { name: string; heal: number }[] = [];
  private nextId = 1;
  private spawnWait = 0;
  /** 出現した既製品ワードとチャットワードの累計 (半々に保つため) */
  spawnedPreset = 0;
  spawnedChat = 0;
  private moveWait = 0;
  private exitLogWait = 0;
  private overloadLogWait = 0;

  constructor(
    public mode: Mode = "capture",
    public speakers: Speaker[] = ["あお", "みどり", "こはく"].map((n) => ({
      userId: n,
      userName: n,
      profileImage: "",
    })),
  ) {
    this.setup();
  }

  get goal() {
    return Math.min(this.floor, 10);
  }

  hasUtensil(id: UtensilId) {
    return this.utensils.includes(id);
  }

  /** 同時調理できる品数。最初1品、鍋で2品、大きな鍋で3品 */
  get potLevel() {
    return 1 + (this.hasUtensil("pot") ? 1 : 0) + (this.hasUtensil("potLarge") ? 1 : 0);
  }

  get noRiskCardCount() {
    return this.hasUtensil("fridge") ? FRIDGE_NO_RISK_CARD_COUNT : NO_RISK_CARD_COUNT;
  }

  get maxMovableCards() {
    return this.hasUtensil("fridge") ? FRIDGE_MAX_MOVABLE_CARDS : MAX_MOVABLE_CARDS;
  }

  /** 重い表示にするか (ノーリスクを超えたら) */
  get heavyCards() {
    return this.cards.length > this.noRiskCardCount;
  }

  /** 左欄に出す所持アイテム。即時回復は消費されるので含めない */
  get heldItems(): { name: string; detail: string }[] {
    const items: { name: string; detail: string }[] = [];
    if (this.weapon)
      items.push({ name: this.weapon.name, detail: `耐久 ${this.weapon.durability}` });
    for (const id of this.utensils)
      items.push({
        name: UTENSIL_LABEL[id],
        detail:
          id === "knife" && this.knifeCooldown > 0
            ? `あと${Math.ceil(this.knifeCooldown)}秒`
            : id === "pot" || id === "potLarge"
              ? `同時${this.potLevel}品`
              : "救出報酬",
      });
    if (this.bento.length)
      items.push({
        name: "弁当",
        detail: this.bento.map((b) => b.name).join("、"),
      });
    if (this.hintCharges > 0)
      items.push({ name: "レシピ", detail: `残り ${this.hintCharges}回` });
    return items;
  }

  /** 弁当を1つ食べる */
  eatBento(): boolean {
    const meal = this.bento.shift();
    if (!meal || this.status !== "playing") return false;
    this.gauge = Math.min(MAX_GAUGE, this.gauge + meal.heal);
    this.log(`${meal.name}を食べた（ゲージ＋${meal.heal}）`);
    this.events.push("heatUp");
    return true;
  }

  /** まだ連れていない救出対象の名前 */
  get unrescuedNames(): string[] {
    return this.icons.map((icon) => icon.userName);
  }

  /** 出口付近で、未救出がいることをログで知らせる */
  private logUnrescued() {
    if (this.followers.length >= this.goal) return;
    for (const name of this.unrescuedNames)
      this.log(`${name}がまだ救出されていない！`);
  }

  /** 所持札が100枚を超えて全く動けない状態か。調合して100枚以下に戻れば動ける */
  get overloaded() {
    return this.cards.length > this.maxMovableCards;
  }

  /** ノーリスクの50枚を超えた分。速度低下とゲージ減少の増加はこの分だけに効く */
  get riskCardCount() {
    return Math.max(0, this.cards.length - this.noRiskCardCount);
  }

  /** 所持カード数に応じたプレイヤーの移動間隔 (50枚までは低下しない) */
  get heroMoveInterval() {
    const ratio = Math.max(
      MIN_CARD_SPEED_RATIO,
      1 - this.riskCardCount * CARD_SPEED_REDUCTION_PER_CARD,
    );
    return HERO_INTERVAL / ratio;
  }

  /** 耐久モードの残り秒数。攻略モードでは null */
  get remainingSeconds(): number | null {
    return this.mode === "endurance"
      ? Math.max(0, TIME_LIMIT - this.elapsed)
      : null;
  }

  private log(message: string) {
    this.logs = [...this.logs, message].slice(-3);
  }

  isFloor(p: Pos) {
    return !!this.map[p.y]?.[p.x];
  }

  private freeCell(): Pos | null {
    const free: Pos[] = [];
    this.map.forEach((row, y) =>
      row.forEach((open, x) => {
        const p = { x, y };
        if (!open || distance(p, this.hero) < 3 || same(p, this.exit)) return;
        if (![...this.words, ...this.icons].some((b) => same(b, p)))
          free.push(p);
      }),
    );
    return free.length ? free[rand(free.length)] : null;
  }

  private setup() {
    this.map = createCave();
    this.hero = { x: 20, y: 20 };
    this.exit = { ...this.hero };
    this.words = [];
    this.queue = [];
    this.icons = [];
    this.followers = [];
    this.trail = [];
    this.exit = this.freeCell()!;
    for (let i = 0; i < this.goal; i++)
      this.addIcon(this.speakers[i % this.speakers.length]);
    // 開始時・降りた直後はワードがいないので、既製品ワードを最初から置く。
    // spawnedPreset に数えるので、その後の補充で半々の比率に戻っていく
    for (let i = 0; i < initialWordCount(this.floor); i++)
      this.spawnPreset();
  }

  private addIcon(speaker: Speaker) {
    const cell = this.freeCell();
    if (cell) this.icons.push({ ...speaker, ...cell, id: this.nextId++ });
  }

  spawnWord(text: string, preset = false) {
    const cell = this.freeCell();
    if (
      this.status !== "playing" ||
      this.words.length >= wordLimit(this.floor) ||
      !cell
    )
      return false;
    this.words.push({ ...cell, id: this.nextId++, text });
    if (preset) this.spawnedPreset++;
    else this.spawnedChat++;
    return true;
  }

  /** 既製品ワードを1つ降らせる */
  private spawnPreset() {
    return this.spawnWord(PRESET_WORDS[rand(PRESET_WORDS.length)], true);
  }

  /** コメント1件: アイコン1個と、ことば */
  comment(speaker: Speaker, text: string) {
    if (this.status !== "playing") return;
    if (this.icons.length < 20) this.addIcon(speaker);
    pickWords(text).forEach((w) => this.spawnWord(w));
  }

  move(dx: number, dy: number) {
    // 100枚超は完全停止。持ち物を開いて調合することは止めない (詰み回避)
    if (this.status !== "playing" || (!dx && !dy) || this.overloaded) return;
    const next = { x: this.hero.x + dx, y: this.hero.y + dy };
    if (!this.isFloor(next)) return;
    this.trail = [{ ...this.hero }, ...this.trail].slice(0, 10);
    this.hero = next;
    for (const icon of this.icons.filter((i) => same(i, next))) {
      this.icons = this.icons.filter((i) => i !== icon);
      this.followers.push(icon);
      this.rescuedTotal++;
      this.events.push("bonusStable");
      this.log(`${icon.userName}を救出した！`);
      this.grantRescueReward(icon.userName);
    }
    this.followers.forEach((f, i) =>
      Object.assign(f, this.trail[i] ?? this.hero),
    );
    this.contact();
    if (same(this.hero, this.exit)) {
      if (this.followers.length >= this.goal) this.descend();
      else {
        this.logUnrescued();
        this.exitLogWait = EXIT_LOG_INTERVAL;
      }
    }
  }

  /** 救出報酬: 器具をもらう。器具を全部もらった後は、5人ごとにレシピ回数が増える */
  private grantRescueReward(userName: string) {
    const unlock = UTENSIL_UNLOCKS.find((u) => u.rescued === this.rescuedTotal);
    if (unlock && !this.hasUtensil(unlock.id)) {
      this.utensils.push(unlock.id);
      this.log(`${userName}から${UTENSIL_LABEL[unlock.id]}をもらった！`);
      return;
    }
    if (this.rescuedTotal > 20 && this.rescuedTotal % 5 === 0) {
      this.hintCharges += HINT_CHARGES_PER_ITEM;
      this.log(`${userName}からレシピを教えてもらった（残り${this.hintCharges}回）`);
    }
  }

  /** 連れている人数に応じて広がる接触範囲 */
  get contactRange() {
    return WORD_CONTACT_RANGE + this.followers.length * FOLLOWER_CONTACT_RANGE_PER;
  }

  /** 触れたことばを取る。連れがいると、範囲が広がる */
  private contact() {
    const range = this.contactRange;
    for (const word of this.words.filter(
      (w) => distance(w, this.hero) <= range,
    )) {
      this.words = this.words.filter((w) => w !== word);
      const card = { id: word.id, text: word.text, acquiredAt: this.elapsed };
      if (this.weapon) this.queue.push(card);
      else this.cards.push(card);
      this.events.push("collect");
      this.log(`食材「${word.text}」を手に入れた！`);
    }
  }

  /** 壁で視線が切れていないか (直線上のマスがすべて床か) */
  private hasLineOfSight(from: Pos, to: Pos) {
    let { x, y } = from;
    const dx = Math.abs(to.x - x);
    const dy = Math.abs(to.y - y);
    const stepX = x < to.x ? 1 : -1;
    const stepY = y < to.y ? 1 : -1;
    let error = dx - dy;
    while (x !== to.x || y !== to.y) {
      const twice = error * 2;
      if (twice > -dy) {
        error -= dy;
        x += stepX;
      }
      if (twice < dx) {
        error += dx;
        y += stepY;
      }
      if ((x !== to.x || y !== to.y) && !this.isFloor({ x, y })) return false;
    }
    return true;
  }

  /** 周囲5×5の床マス数。広い部屋ほど多く、通路では少ない */
  private openness(p: Pos) {
    let count = 0;
    for (let y = p.y - 2; y <= p.y + 2; y++)
      for (let x = p.x - 2; x <= p.x + 2; x++)
        if (this.isFloor({ x, y })) count++;
    return count;
  }

  /**
   * ワードが自機を見つけているか。近距離は壁越しでも気づく。
   * 視界は、ワードと自機の両方が広い部屋にいるときだけ広く、通路では狭い。
   */
  private canSeeHero(word: Word) {
    const dist = distance(word, this.hero);
    if (dist <= WORD_NEAR_RANGE) return true;
    const wide =
      this.openness(word) >= WIDE_ROOM_FLOOR_COUNT &&
      this.openness(this.hero) >= WIDE_ROOM_FLOOR_COUNT;
    const range = wide ? WORD_SIGHT_RANGE_WIDE : WORD_SIGHT_RANGE_NARROW;
    return dist <= range && this.hasLineOfSight(word, this.hero);
  }

  private floorCellsCache: { map: boolean[][]; cells: Pos[] } | null = null;

  /** 徘徊先をランダムな床マスから選ぶ */
  private pickWanderTarget(): Pos | undefined {
    if (this.floorCellsCache?.map !== this.map) {
      const cells: Pos[] = [];
      this.map.forEach((row, y) =>
        row.forEach((open, x) => open && cells.push({ x, y })),
      );
      this.floorCellsCache = { map: this.map, cells };
    }
    const { cells } = this.floorCellsCache;
    return cells.length ? cells[rand(cells.length)] : undefined;
  }

  /**
   * ことばが1歩動く。自機が見えれば追跡し、見失ったら最後に見た位置へ向かい、
   * そこでも見つからなければ徘徊する (隠れればすぐには見つからない)。
   * ただし所持札100枚超で動けなくなっている間は、視界に関係なく押し寄せる。
   */
  private chase() {
    const around = ({ x, y }: Pos) => [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ];
    // 目的地ごとの距離マップ (BFS)。同じ目的地のワードで使い回す
    const maps = new Map<string, Map<string, number>>();
    const distanceMap = (target: Pos) => {
      const key = `${target.x},${target.y}`;
      let steps = maps.get(key);
      if (steps) return steps;
      steps = new Map([[key, 0]]);
      const open = [target];
      for (const cell of open)
        for (const n of around(cell)) {
          const nKey = `${n.x},${n.y}`;
          if (!this.isFloor(n) || steps.has(nKey)) continue;
          steps.set(nKey, steps.get(`${cell.x},${cell.y}`)! + 1);
          open.push(n);
        }
      maps.set(key, steps);
      return steps;
    };
    for (const word of this.words) {
      let target: Pos | undefined;
      if (this.overloaded || this.canSeeHero(word)) {
        word.lastSeen = { ...this.hero };
        word.wanderTarget = undefined;
        target = this.hero;
      } else if (word.lastSeen && !same(word, word.lastSeen)) {
        target = word.lastSeen;
      } else {
        // 最後に見た位置でも見つからなかった。徘徊・探索に移る
        word.lastSeen = undefined;
        if (!word.wanderTarget || same(word, word.wanderTarget))
          word.wanderTarget = this.pickWanderTarget();
        target = word.wanderTarget;
      }
      if (!target || same(word, target)) continue;
      const steps = distanceMap(target);
      const here = steps.get(`${word.x},${word.y}`);
      if (here === undefined) continue;
      const next = around(word).find(
        (n) => (steps.get(`${n.x},${n.y}`) ?? here) < here,
      );
      if (next) Object.assign(word, next);
    }
  }

  /** 押し売りへの返事。弾くと札は消え、耐久値が減る */
  answer(accept: boolean) {
    const card = this.queue.shift();
    if (!card) return;
    if (accept || !this.weapon) {
      this.cards.push(card);
      this.log(`食材「${card.text}」を受け取った`);
      return;
    }
    this.events.push("wordBlast");
    if (--this.weapon.durability > 0) return;
    this.message = `${this.weapon.name}が壊れた`;
    this.weapon = null;
    this.cards.push(...this.queue.splice(0));
  }

  private descend() {
    if (this.mode === "capture" && this.floor >= LAST_FLOOR) {
      this.status = "clear";
      this.events.push("timeAttackClear");
      return;
    }
    this.floor++;
    this.events.push("heatUp");
    this.setup();
    this.log(`${this.floor}階に進んだ`);
  }

  /** 調合を確定する。1文字でも使った札は消える。レシピにないときは、入れた札がすべて消える */
  craft(
    potIds: readonly number[],
    picked: readonly { cardId: number; char: string }[],
    aiResult: AiCraftResult | null = null,
  ) {
    if (
      this.status !== "playing" ||
      potIds.length < POT_MIN ||
      potIds.length > POT_MAX ||
      !picked.length ||
      this.craftPenalty > 0
    ) return;
    const selected = picked.map((p) => p.char).join("");
    const knownRecipe = findRecipe(selected, this.made);
    // AIが作成済みの名前を返したら、失敗扱いにせず素材をそのまま戻す
    if (
      !knownRecipe &&
      aiResult?.judgement === "normal" &&
      this.made.includes(aiResult.word)
    ) {
      this.message = `${aiResult.word}は、もう作った`;
      this.log(`${aiResult.word}は、もう作った`);
      return;
    }
    if (!knownRecipe && aiResult?.judgement === "bad") {
      this.message = "調理に失敗した";
      this.log("調理に失敗した");
      return;
    }
    if (!knownRecipe && aiResult?.judgement === "iffy") {
      const used = picked.map((p) => p.cardId);
      this.cards = this.cards.filter((card) => !used.includes(card.id));
      const recovery = Math.round(
        (10 + [...selected].length * 5) * 0.25 *
          (this.hasUtensil("fryingPan") ? FRYING_PAN_MULTIPLIER : 1),
      );
      this.gauge = Math.min(MAX_GAUGE, this.gauge + recovery);
      this.message = `微妙な料理（ゲージ＋${recovery}）`;
      this.log("微妙な料理。少し回復した");
      this.events.push("heatUp");
      return;
    }
    const recipe: Recipe | null = knownRecipe ?? (
      aiResult?.judgement === "normal" && !this.made.includes(aiResult.word)
        ? { word: aiResult.word, reading: selected, kind: aiResult.kind }
        : null
    );
    const used = recipe ? picked.map((p) => p.cardId) : [...potIds];
    const potCharCount = this.cards
      .filter((card) => potIds.includes(card.id))
      .reduce((sum, card) => sum + [...card.text].length, 0);
    this.cards = this.cards.filter((card) => !used.includes(card.id));
    if (!recipe) {
      this.craftPenalty = Math.ceil(
        potCharCount * 3 * (this.hasUtensil("tastingSpoon") ? TASTING_SPOON_PENALTY_RATIO : 1),
      );
      this.message = `調理に失敗した（${this.craftPenalty}秒）`;
      this.log("調理に失敗した");
      return;
    }
    this.made.push(recipe.word);
    this.madeRecipes.push(recipe);
    this.message = `${recipe.word}（${RECIPE_KIND_LABEL[recipe.kind]}）ができた`;
    this.log(`${recipe.word}を調理した`);
    this.events.push("heatUp");
    if (recipe.kind === "recovery") {
      const heal = Math.round(
        healAmount(recipe) * (this.hasUtensil("fryingPan") ? FRYING_PAN_MULTIPLIER : 1),
      );
      if (this.hasUtensil("bento") && this.bento.length < BENTO_CAPACITY) {
        this.bento.push({ name: recipe.word, heal });
        this.log(`${recipe.word}を弁当箱に入れた`);
      } else this.gauge = Math.min(MAX_GAUGE, this.gauge + heal);
    }
    if (recipe.kind === "hint") {
      this.hintCharges += HINT_CHARGES_PER_ITEM;
      this.log(
        `レシピで作れるものが全部見える（残り${this.hintCharges}回）`,
      );
    }
    if (recipe.kind === "weapon") {
      const length = normalize(recipe.reading).length;
      this.weapon = {
        name: recipe.word,
        durability: Math.round(
          length * durabilityMultiplier(picked.length) *
            (this.hasUtensil("fryingPan") ? FRYING_PAN_MULTIPLIER : 1),
        ),
      };
    }
  }
  /**
   * 包丁の下ごしらえ。全カードから選んだ文字を切り集め、
   * 個数に応じて「ああ」「あああ」のような素材にする。元のカードからはその文字が消える。
   */
  cutLetter(rawChar: string): boolean {
    const char = normalize(rawChar);
    if (
      this.status !== "playing" ||
      !this.hasUtensil("knife") ||
      this.knifeCooldown > 0 ||
      [...char].length !== 1
    ) return false;
    let count = 0;
    const nextCards: Card[] = [];
    for (const card of this.cards) {
      const kept = [...card.text].filter((c) => {
        if (normalize(c) !== char) return true;
        count++;
        return false;
      });
      if (kept.length) nextCards.push({ ...card, text: kept.join("") });
    }
    if (!count) return false;
    this.cards = nextCards;
    this.cards.push({
      id: this.nextId++,
      text: char.repeat(count),
      acquiredAt: this.elapsed,
    });
    this.knifeCooldown = KNIFE_COOLDOWN_SECONDS;
    this.log(`下ごしらえで「${char.repeat(count)}」を作った`);
    this.events.push("collect");
    return true;
  }

  /** 鍋で複数品をまとめて調理する。失敗したら残りは作らない (素材は残る) */
  craftDishes(
    dishes: readonly {
      pot: readonly number[];
      picked: readonly { cardId: number; char: string }[];
      aiResult?: AiCraftResult | null;
    }[],
  ): number {
    let madeCount = 0;
    for (const dish of dishes.slice(0, this.potLevel)) {
      if (this.craftPenalty > 0) break;
      const before = this.made.length;
      this.craft(dish.pot, dish.picked, dish.aiResult ?? null);
      if (this.made.length > before) madeCount++;
      else if (this.craftPenalty > 0) break;
    }
    return madeCount;
  }

  private hintCache: { key: string; recipes: Recipe[] } | null = null;

  /**
   * ヒントの表示上限。
   * 回数が残っている間は全部。普段は攻略モード1〜4階と耐久モードで1件だけ見え、
   * 攻略モード5階からは消える。
   */
  get hintLimit(): number {
    if (this.hintCharges > 0) return Number.POSITIVE_INFINITY;
    return this.mode === "endurance" || this.floor < 5 ? 1 : 0;
  }

  /**
   * レシピの読みを、手持ち札2〜5枚でまかなう組み合わせを探す。
   * 見つかれば入れ物に入れる札と、使う文字を返す (自動作成とヒント候補の判定に使う)。
   */
  private coverFor(recipe: Recipe) {
    if (this.cards.length < POT_MIN) return null;
    const remaining = [...normalize(recipe.reading)];
    const chosen: Card[] = [];
    const picked: { cardId: number; char: string }[] = [];
    while (remaining.length && chosen.length < POT_MAX) {
      // 残りの文字を一番多くまかなえる札を選ぶ (同点なら短い札)
      let best: Card | null = null;
      let bestChars: string[] = [];
      for (const card of this.cards) {
        if (chosen.includes(card)) continue;
        const pool = [...remaining];
        const chars: string[] = [];
        for (const char of card.text) {
          const index = pool.indexOf(normalize(char));
          if (index < 0) continue;
          pool.splice(index, 1);
          chars.push(char);
        }
        if (
          chars.length > bestChars.length ||
          (chars.length === bestChars.length &&
            best &&
            card.text.length < best.text.length)
        ) {
          best = card;
          bestChars = chars;
        }
      }
      if (!best || !bestChars.length) return null;
      chosen.push(best);
      for (const char of bestChars) {
        remaining.splice(remaining.indexOf(normalize(char)), 1);
        picked.push({ cardId: best.id, char });
      }
    }
    if (remaining.length) return null;
    // 調合は2枚以上。1枚でまかなえたら、使わない札を1枚添える (消費されない)
    const pot = chosen.map((card) => card.id);
    if (pot.length < POT_MIN) {
      const filler = this.cards.find((card) => !pot.includes(card.id));
      if (!filler) return null;
      pot.push(filler.id);
    }
    return { pot, picked };
  }

  /**
   * ヒント候補。常にゲージを増やす回復アイテムのみ表示する
   * (序盤はワードを倒すメリットがなく、アイテムは抱えるほど有利なため)。
   * クリックで自動作成できるよう、2〜5枚でまかなえるものだけを出す。
   */
  get hintSuggestions(): Recipe[] {
    const limit = this.hintLimit;
    if (limit <= 0) return [];
    const key = [
      limit,
      this.made.join(","),
      this.cards.map((card) => `${card.id}:${card.text}`).join(","),
    ].join("|");
    if (this.hintCache?.key === key) return this.hintCache.recipes;
    const available = [...normalize(this.cards.map((card) => card.text).join(""))];
    const recipes = RECIPES.filter((recipe) => {
      if (recipe.kind !== "recovery" || this.made.includes(recipe.word))
        return false;
      const pool = [...available];
      for (const char of normalize(recipe.reading)) {
        const index = pool.indexOf(char);
        if (index < 0) return false;
        pool.splice(index, 1);
      }
      return !!this.coverFor(recipe);
    }).slice(0, limit);
    this.hintCache = { key, recipes };
    return recipes;
  }

  /**
   * ヒントをクリックして自動作成する。素材は通常どおり消費し、ボーナス計算も通常どおり。
   * ヒントが見えていないとき (攻略5階以降でアイテムなし等) は作れない。
   */
  craftHint(recipe: Recipe): boolean {
    if (this.craftPenalty > 0) return false;
    if (!this.hintSuggestions.some((r) => r.word === recipe.word)) return false;
    const cover = this.coverFor(recipe);
    if (!cover) return false;
    // 全部表示の回数は、自動作成を実行したときに1回消費する (見るだけでは減らない)
    const useCharge = this.hintCharges > 0;
    this.craft(cover.pot, cover.picked);
    const made = this.made.includes(recipe.word);
    if (made && useCharge) this.hintCharges--;
    return made;
  }

  /** 持ち物を開いていても、ことばは動き続ける */
  tick(seconds: number) {
    if (this.status !== "playing") return;
    this.elapsed += seconds;
    this.craftPenalty = Math.max(0, this.craftPenalty - seconds);
    this.knifeCooldown = Math.max(0, this.knifeCooldown - seconds);
    // 保存容器がないと、古い食材は腐って消える
    if (!this.hasUtensil("storage")) {
      const spoiled = this.cards.filter(
        (card) => this.elapsed - (card.acquiredAt ?? this.elapsed) >= SPOIL_SECONDS,
      );
      if (spoiled.length) {
        this.cards = this.cards.filter((card) => !spoiled.includes(card));
        this.log(`食材「${spoiled[0].text}」が腐ってしまった`);
      }
    }
    this.gauge = Math.max(
      0,
      this.gauge - (seconds * (0.4 + this.riskCardCount * 0.1)) / SLOW,
    );
    if (this.gauge <= 0) {
      this.status = "over";
      return void this.events.push("gameOver");
    }
    if (this.mode === "endurance" && this.elapsed >= TIME_LIMIT) {
      this.status = "clear";
      return void this.events.push("timeAttackClear");
    }
    // 出口に近づいたら未救出をログで知らせ、近くにいる間は繰り返す
    this.exitLogWait -= seconds;
    if (
      distance(this.hero, this.exit) <= EXIT_LOG_RANGE &&
      this.followers.length < this.goal &&
      this.exitLogWait <= 0
    ) {
      this.logUnrescued();
      this.exitLogWait = EXIT_LOG_INTERVAL;
    }
    // 100枚超で停止している間は、そのことをログで知らせ続ける
    if (this.overloaded) {
      this.overloadLogWait -= seconds;
      if (this.overloadLogWait <= 0) {
        this.log("重すぎて動けない！調理して食材を減らそう");
        this.overloadLogWait = OVERLOAD_LOG_INTERVAL;
      }
    } else this.overloadLogWait = 0;
    // 既製品とチャットワードを半々に保つ。チャットが先行したら既製品を早めに補い、
    // コメントが無くても6秒ごとに既製品が降る
    this.spawnWait += seconds;
    const behind = this.spawnedChat > this.spawnedPreset;
    if (this.spawnWait >= (behind ? 0.5 * SLOW : 3 * SLOW)) {
      this.spawnWait = 0;
      this.spawnPreset();
    }
    if ((this.moveWait += seconds) < 0.6 * SLOW * WORD_MOVE_INTERVAL_MULTIPLIER) return;
    this.moveWait = 0;
    this.chase();
    this.contact();
  }
}

export { SIZE };
