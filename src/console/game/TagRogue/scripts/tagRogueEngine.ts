// products/src/console/game/TagRogue/scripts/tagRogueEngine.ts
import { splitWords } from "../../OshikuraChain/scripts/wordSplit";
import {
  HERO_MOVE_INTERVAL_SECONDS,
  WORD_MAX_PER_COMMENT,
} from "../../OshikuraChain/scripts/oshikuraChainConstants";
import { createFridge, SIZE } from "./fridge";
import roomData from "../data/rooms.json";
import japanDishes from "../data/dishes/japan.json";
import asiaDishes from "../data/dishes/asia.json";
import europeDishes from "../data/dishes/europe.json";
import americasDishes from "../data/dishes/americas.json";
import worldDishes from "../data/dishes/world.json";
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
/** 食材カードがこの枚数で埋まってゲームオーバー (仮数値) */
export const BURIED_CARD_COUNT = 150;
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
/** 盤面に出るワードの上限。アイテムが多いと作りやすいので従来 (4+階数) の2倍 */
export const wordLimit = (floor: number) => (4 + floor) * 2;
/** 開始時・降りた直後に最初から置くワード数。出現上限の半分 (仮数値) */
export const initialWordCount = (floor: number) =>
  Math.ceil(wordLimit(floor) / 2);
/** 下ごしらえのクールダウン (秒、仮数値) */
export const KNIFE_COOLDOWN_SECONDS = 60;
/** 冷蔵庫があるときのノーリスク枚数 (仮数値) */
export const FRIDGE_NO_RISK_CARD_COUNT = 75;
/** 冷蔵庫があるときに動ける上限枚数 (仮数値)。埋没の上限は変えない (仮) */
export const FRIDGE_MAX_MOVABLE_CARDS = 125;
/** 料理効果の倍率 (仮数値) */
export const FRYING_PAN_MULTIPLIER = 1.2;
/** 保存容器がないとき、食材カードが腐るまでの秒数 (仮数値) */
export const SPOIL_SECONDS = 300;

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
/** 調理を助けるUI機能。客に出した累計数でもらう */
export type UtensilId =
  | "knife"
  | "kanaFilter"
  | "sortButton"
  | "pot"
  | "fryingPan"
  | "fridge"
  | "bento"
  | "storage"
  | "potLarge";
export const UTENSIL_LABEL: Record<UtensilId, string> = {
  knife: "下ごしらえ",
  kanaFilter: "あかさたなフィルター",
  sortButton: "ソート",
  pot: "同時調理2品",
  fryingPan: "料理効果1.2倍",
  fridge: "冷蔵庫",
  bento: "弁当箱",
  storage: "保存容器",
  potLarge: "同時調理3品",
};
export type Recipe = {
  /** 料理名 (漢字・カタカナ) */
  word: string;
  /** 調合に使う読み (ひらがな) */
  reading: string;
  genre: string;
  region: string;
  /** 1〜2文の説明。未投入は空文字 */
  description: string;
};

export type Customer = Pos & Speaker & {
  id: number;
  /** 好みのジャンル */
  genre: string;
  /** 食べたそうな料理 (ヒント。ほかの料理を出してもよい) */
  order: Recipe | null;
  /** プレイヤーが注文客に初めて近づいた時刻。4段階ヒントの進行に使う */
  hintStartedAt?: number;
  /** 満足して消えるまでの秒数。undefined なら料理を待っている */
  leaveIn?: number;
};

/** 次の階へ進むのに料理を出す客の人数 (仮数値) */
export const CUSTOMERS_PER_FLOOR = 3;
/** 同時に現れる客の上限 (仮数値) */
export const MAX_CUSTOMERS = 5;
/** 最初の客と、次の客が現れるまでの秒数 (仮数値) */
export const FIRST_CUSTOMER_SECONDS = 2;
export const CUSTOMER_INTERVAL_SECONDS = 6;
/** 満足してから消えるまでの秒数 (仮数値) */
export const CUSTOMER_LEAVE_SECONDS = 3;
/** 料理を出せる距離 (仮数値) */
/** 客に接触したと判定する距離 (マンハッタン距離)。 */
export const CUSTOMER_CONTACT_RANGE = 1;
export const SERVE_RANGE = CUSTOMER_CONTACT_RANGE;
/** 弁当箱で増える料理の持ち数 */
export const BENTO_CAPACITY = 3;
/** 客に出した累計がこの数に達したらもらえる機能 (仮数値) */
export const UTENSIL_UNLOCKS: { id: UtensilId; served: number }[] = (
  [
    ["knife", 1], ["kanaFilter", 2], ["sortButton", 3], ["pot", 4], ["fryingPan", 6],
    ["fridge", 8], ["bento", 12], ["storage", 15], ["potLarge", 20],
  ] as const
).map(([id, served]) => ({ id, served }));

export type SoundEvent =
  | "land"
  | "remove"
  | "collect"
  | "wordBlast"
  | "heatUp"
  | "gameOver"
  | "timeAttackClear"
  | "bonusStable";

/** 料理の辞書。判定はこのライブラリだけで行う */
export const RECIPES: Recipe[] = [
  japanDishes, asiaDishes, europeDishes, americasDishes, worldDishes,
].flatMap((data) => data.words.map((w) => ({ ...w, region: data.region })));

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

const SMALL = "ぁぃぅぇぉっゃゅょゎ";
const BIG = "あいうえおつやゆよわ";

export type Room = (typeof roomData.rooms)[number];
/** 部屋の食材が出る割合 (仮数値)。残りは既製品全体から */
export const ROOM_WORD_RATIO = 0.6;
/** 階ごとの部屋。冷蔵室→チルド室→冷凍室→野菜室の繰り返しで、底 (10階) は野菜室 (仮) */
export const roomOf = (floor: number): Room => {
  const { rooms } = roomData;
  return floor === LAST_FLOOR ? rooms[rooms.length - 1] : rooms[(floor - 1) % rooms.length];
};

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

/** 同じレシピかを見分けるキー。並び順・濁点・小書きの違いは同じレシピ */
export const recipeKey = (recipe: Pick<Recipe, "reading">) => sorted(recipe.reading);

/** 並べた文字がレシピと合うか。作成済みは除く (同じ料理は1ゲームに1回) */
export const findRecipe = (text: string, made: readonly string[]) =>
  RECIPES.find(
    (r) => recipeKey(r) === sorted(text) && !made.includes(recipeKey(r)),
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
  hero: Pos = { x: 15, y: 15 };
  words: Word[] = [];
  cards: Card[] = [];
  /** ゲームオーバーの原因 */
  overReason: "hunger" | "buried" | null = null;
  /** 胃袋の大きさ (空腹ゲージの最大値)。食べるたびに読みの文字数ぶん増える */
  maxGauge = MAX_GAUGE;
  /** 作成済みレシピのキー */
  made: string[] = [];
  madeRecipes: Recipe[] = [];
  events: SoundEvent[] = [];
  message = "WASDで移動。食材に触れると取れる";
  /** 直近3件のプレイログ */
  logs: string[] = ["冷蔵室に入った"];
  utensils: UtensilId[] = [];
  /** まだ使っていない料理 */
  dishes: Recipe[] = [];
  customers: Customer[] = [];
  /** 客に出した料理の数 (= スコア) */
  served = 0;
  floorServed = 0;
  eaten = 0;
  private customerWait = FIRST_CUSTOMER_SECONDS;
  /** 下ごしらえが使えるまでの残り秒数 */
  knifeCooldown = 0;
  private nextId = 1;
  private spawnWait = 0;
  /** 出現した既製品ワードとチャットワードの累計 (半々に保つため) */
  spawnedPreset = 0;
  spawnedChat = 0;
  private moveWait = 0;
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

  /** 持てる料理の数 */
  get dishCapacity() {
    return this.potLevel + (this.hasUtensil("bento") ? BENTO_CAPACITY : 0);
  }

  /**
   * 客の注文ヒント。料理名を先に見せず、時間経過で4段階に開示する。
   * 客から離れている間はヒントを表示しない。
   */
  customerHint(customer: Customer): string | null {
    if (
      customer.leaveIn !== undefined ||
      !customer.order ||
      customer.hintStartedAt === undefined
    ) return null;

    const order = customer.order;
    const age = Math.max(0, this.elapsed - customer.hintStartedAt);
    if (age >= 20) return `「${order.word}」が食べたい！`;
    if (age >= 12) return `「${[...order.reading][0]}」から始まる${[...order.reading].length}文字の料理`;
    if (age >= 5) return order.description || `${order.genre}の料理。詳しい説明はまだ登録されていない`;
    return `${order.region}の${order.genre}料理`;
  }

  /** 接近状態をゲーム更新側で同期する。描画・表示から状態を変更しない。 */
  private updateCustomerConversations() {
    for (const customer of this.customers) {
      if (customer.leaveIn !== undefined || !customer.order) {
        customer.hintStartedAt = undefined;
      } else if (distance(customer, this.hero) <= CUSTOMER_CONTACT_RANGE) {
        customer.hintStartedAt ??= this.elapsed;
      } else {
        customer.hintStartedAt = undefined;
      }
    }
  }

  /** 料理を出せる距離にいる、いちばん近い客 */
  get nearCustomer(): Customer | null {
    return (
      this.customers
        .filter((c) => c.leaveIn === undefined && distance(c, this.hero) <= SERVE_RANGE)
        .sort((a, b) => distance(a, this.hero) - distance(b, this.hero))[0] ?? null
    );
  }

  /** 持っている料理を食べる */
  eatDish(index: number): boolean {
    const dish = this.dishes[index];
    if (!dish || this.status !== "playing") return false;
    this.dishes.splice(index, 1);
    this.eat(dish);
    this.eaten++;
    this.events.push("heatUp");
    return true;
  }

  /** 持っている料理を近くの客に出す */
  serve(index: number): boolean {
    const dish = this.dishes[index];
    const customer = this.nearCustomer;
    if (!dish || !customer || this.status !== "playing") return false;
    this.dishes.splice(index, 1);
    customer.leaveIn = CUSTOMER_LEAVE_SECONDS;
    customer.order = null;
    this.served++;
    this.floorServed++;
    this.events.push("bonusStable");
    this.log(`${customer.userName}は${dish.word}に満足した`);
    const unlock = UTENSIL_UNLOCKS.find((u) => u.served === this.served);
    if (unlock) {
      this.utensils.push(unlock.id);
      this.log(`${customer.userName}から「${UTENSIL_LABEL[unlock.id]}」を教わった！`);
    }
    if (this.floorServed >= CUSTOMERS_PER_FLOOR) this.descend();
    return true;
  }

  /**
   * 所持カードの文字だけで作れる料理を返す。
   * 調合には最低2枚のカードが必要なため、カード枚数も確認する。
   */
  private craftableRecipes(): Recipe[] {
    if (this.cards.length < POT_MIN) return [];

    const available = new Map<string, number>();
    for (const card of this.cards) {
      for (const char of normalize(card.text)) {
        available.set(char, (available.get(char) ?? 0) + 1);
      }
    }

    return RECIPES.filter((recipe) => {
      if (this.made.includes(recipeKey(recipe))) return false;
      const required = new Map<string, number>();
      for (const char of normalize(recipe.reading)) {
        required.set(char, (required.get(char) ?? 0) + 1);
      }
      for (const [char, count] of required) {
        if ((available.get(char) ?? 0) < count) return false;
      }
      return true;
    });
  }

  /** 食材を新たに拾ったとき、注文未定の客に作れる料理を割り当てる */
  private refreshCustomerOrders() {
    const pending = new Set(
      this.customers
        .map((customer) => customer.order)
        .filter((recipe): recipe is Recipe => recipe !== null)
        .map((recipe) => recipeKey(recipe)),
    );

    for (const customer of this.customers) {
      if (customer.leaveIn !== undefined || customer.order) continue;
      const rest = this.craftableRecipes().filter(
        (recipe) => !pending.has(recipeKey(recipe)),
      );
      if (!rest.length) continue;

      const genres = [...new Set(rest.map((recipe) => recipe.genre))];
      const genre = genres[rand(genres.length)] ?? "";
      const liked = rest.filter((recipe) => recipe.genre === genre);
      const easy = liked.filter(
        (recipe) => [...recipe.reading].length <= 3 + this.floor,
      );
      const pool = easy.length ? easy : liked;
      const order = pool[rand(pool.length)] ?? null;
      if (!order) continue;

      customer.genre = genre;
      customer.order = order;
      pending.add(recipeKey(order));
    }
  }

  private addCustomer() {
    const cell = this.freeCell();
    if (!cell || !this.speakers.length) return;
    const speaker = this.speakers[rand(this.speakers.length)];
    const rest = this.craftableRecipes().filter(
      (recipe) => !this.customers.some((customer) => customer.order === recipe),
    );
    const genres = [...new Set(rest.map((recipe) => recipe.genre))];
    const genre = genres[rand(genres.length)] ?? "";
    const liked = rest.filter((recipe) => recipe.genre === genre);
    // 浅い階は短い読みの料理を選ぶ (仮)
    const easy = liked.filter((recipe) => [...recipe.reading].length <= 3 + this.floor);
    const pool = easy.length ? easy : liked;
    const order = pool[rand(pool.length)] ?? null;
    this.customers.push({
      ...speaker,
      ...cell,
      id: this.nextId++,
      genre,
      order,
    });
    // 注文名は段階ヒントの最終段階までログにも出さない
    this.log(`${speaker.userName}が現れた`);
  }

  /** 客は適当に歩く */
  private wanderCustomers() {
    for (const customer of this.customers) {
      // 会話中は客が動かない。プレイヤーが離れたら customerHint が状態を解除する。
      if (customer.hintStartedAt !== undefined) continue;
      const steps = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .map(([x, y]) => ({ x: customer.x + x, y: customer.y + y }))
        .filter(
          (p) =>
            this.isFloor(p) &&
            !same(p, this.hero) &&
            !this.customers.some((other) => other !== customer && same(other, p)),
        );
      if (steps.length && Math.random() < 0.5)
        Object.assign(customer, steps[rand(steps.length)]);
    }
  }

  private tickCustomers(seconds: number) {
    for (const customer of this.customers)
      if (customer.leaveIn !== undefined) customer.leaveIn -= seconds;
    this.customers = this.customers.filter(
      (c) => c.leaveIn === undefined || c.leaveIn > 0,
    );
    if (this.customers.length >= MAX_CUSTOMERS) return;
    if ((this.customerWait -= seconds) > 0) return;
    this.customerWait = CUSTOMER_INTERVAL_SECONDS;
    this.addCustomer();
  }

  private descend() {
    if (this.mode === "capture" && this.floor >= LAST_FLOOR) {
      this.status = "clear";
      this.events.push("timeAttackClear");
      return;
    }
    this.floor++;
    this.floorServed = 0;
    this.events.push("heatUp");
    this.setup();
    this.log(`${this.floor}階 ${roomOf(this.floor).label}に進んだ`);
  }

  /** 左欄に出すもらったUI機能 */
  get heldItems(): { name: string; detail: string }[] {
    return this.utensils.map((id) => ({
      name: UTENSIL_LABEL[id],
      detail:
        id === "knife" && this.knifeCooldown > 0
          ? `あと${Math.ceil(this.knifeCooldown)}秒`
          : "使える",
    }));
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
        if (!open || distance(p, this.hero) < 3) return;
        if (this.words.some((b) => same(b, p))) return;
        if (this.customers.some((customer) => same(customer, p))) return;
        free.push(p);
      }),
    );
    return free.length ? free[rand(free.length)] : null;
  }

  private setup() {
    this.map = createFridge();
    this.hero = { x: 15, y: 15 };
    this.words = [];
    this.customers = [];
    this.customerWait = FIRST_CUSTOMER_SECONDS;
    // 開始時・降りた直後はワードがいないので、既製品ワードを最初から置く。
    // spawnedPreset に数えるので、その後の補充で半々の比率に戻っていく
    for (let i = 0; i < initialWordCount(this.floor); i++)
      this.spawnPreset();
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
    const pool = Math.random() < ROOM_WORD_RATIO ? roomOf(this.floor).words : PRESET_WORDS;
    return this.spawnWord(pool[rand(pool.length)], true);
  }

  /** コメント1件: ことばが食材になる */
  comment(text: string) {
    if (this.status !== "playing") return;
    pickWords(text).forEach((w) => this.spawnWord(w));
  }

  move(dx: number, dy: number) {
    // 100枚超は完全停止。持ち物を開いて調合することは止めない (詰み回避)
    if (this.status !== "playing" || (!dx && !dy) || this.overloaded) return;
    const next = { x: this.hero.x + dx, y: this.hero.y + dy };
    if (!this.isFloor(next)) return;
    // 客のいるマスには進めない。隣接した時点で接触扱いにする。
    if (this.customers.some((customer) => customer.leaveIn === undefined && same(customer, next))) return;
    this.hero = next;
    this.updateCustomerConversations();
    this.contact();
  }

  /** 触れた食材は自動でカードになる。捨てられない */
  private contact() {
    for (const word of this.words.filter(
      (w) => distance(w, this.hero) <= WORD_CONTACT_RANGE,
    )) {
      if (this.status !== "playing") return;
      this.words = this.words.filter((w) => w !== word);
      this.cards.push({ id: word.id, text: word.text, acquiredAt: this.elapsed });
      this.events.push("collect");
      this.log(`食材「${word.text}」を手に入れた！`);
      if (this.cards.length >= BURIED_CARD_COUNT) this.gameOver("buried");
    }
    this.refreshCustomerOrders();
  }

  private gameOver(reason: "hunger" | "buried") {
    this.status = "over";
    this.overReason = reason;
    this.events.push("gameOver");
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

  /** 調合を確定する。1文字でも使った札は消える。辞書にないときは全部戻る */
  craft(
    potIds: readonly number[],
    picked: readonly { cardId: number; char: string }[],
  ): Recipe | null {
    if (
      this.status !== "playing" ||
      potIds.length < POT_MIN ||
      potIds.length > POT_MAX ||
      new Set(potIds).size !== potIds.length ||
      !picked.length
    ) return null;

    if (this.dishes.length >= this.dishCapacity) {
      this.message = "料理を持てる数がいっぱいです";
      this.log(this.message);
      return null;
    }

    const potCards = potIds.map((id) => this.cards.find((card) => card.id === id));
    if (potCards.some((card) => !card)) {
      this.message = "鍋に入れた食材が見つかりません";
      this.log(this.message);
      return null;
    }

    const available = new Map<string, number>();
    for (const card of potCards) {
      for (const char of card!.text) {
        const key = normalize(char);
        available.set(key, (available.get(key) ?? 0) + 1);
      }
    }
    const usedTiles = new Set<string>();
    const validPicks = picked.every((item) => {
      const card = potCards.find((candidate) => candidate?.id === item.cardId);
      const key = normalize(item.char);
      const tileKey = `${item.cardId}:${item.char}`;
      if (!card || usedTiles.has(tileKey) || ![...card.text].some((char) => char === item.char)) return false;
      usedTiles.add(tileKey);
      const count = available.get(key) ?? 0;
      if (count <= 0) return false;
      available.set(key, count - 1);
      return true;
    });
    if (!validPicks) {
      this.message = "選んだ文字と食材が一致しません";
      this.log(this.message);
      return null;
    }

    const recipe = findRecipe(picked.map((p) => p.char).join(""), this.made);
    if (!recipe) {
      this.message = "料理にならなかった（食材は戻った）";
      this.log(this.message);
      return null;
    }
    const used = picked.map((p) => p.cardId);
    this.cards = this.cards.filter((card) => !used.includes(card.id));
    this.made.push(recipeKey(recipe));
    this.madeRecipes.push(recipe);
    this.message = `${recipe.word}ができた`;
    this.log(`${recipe.word}を調理した`);
    this.events.push("heatUp");
    this.dishes.push(recipe);
    return recipe;
  }

  /** 料理を食べる: 空腹が回復し、胃袋が大きくなる */
  private eat(recipe: Recipe) {
    const heal = Math.round(
      healAmount(recipe) * (this.hasUtensil("fryingPan") ? FRYING_PAN_MULTIPLIER : 1),
    );
    this.maxGauge += [...recipe.reading].length;
    this.gauge = Math.min(this.maxGauge, this.gauge + heal);
    this.log(`${recipe.word}を食べた（回復＋${heal}）`);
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

  /** まとめて調理する。失敗したら残りは作らない (素材は残る) */
  craftDishes(
    dishes: readonly {
      pot: readonly number[];
      picked: readonly { cardId: number; char: string }[];
    }[],
  ): number {
    let count = 0;
    for (const dish of dishes.slice(0, this.potLevel)) {
      if (!this.craft(dish.pot, dish.picked)) break;
      count++;
    }
    return count;
  }

  /** 持ち物を開いていても、ことばは動き続ける */
  tick(seconds: number) {
    if (this.status !== "playing") return;
    this.elapsed += seconds;
    this.knifeCooldown = Math.max(0, this.knifeCooldown - seconds);
    // 保存容器がないと、古い食材は腐って消える
    if (!this.hasUtensil("storage")) {
      const spoiled = this.cards.filter(
        (card) => this.elapsed - (card.acquiredAt ?? this.elapsed) >= SPOIL_SECONDS,
      );
      if (spoiled.length) {
        this.cards = this.cards.filter((card) => !spoiled.includes(card));
        const names = spoiled.map((card) => `「${card.text}」`).join("、");
        this.log(`食材${names}が腐ってしまった`);
      }
    }
    this.gauge = Math.max(
      0,
      this.gauge - (seconds * (0.4 + this.riskCardCount * 0.1)) / SLOW,
    );
    if (this.gauge <= 0) return this.gameOver("hunger");
    if (this.mode === "endurance" && this.elapsed >= TIME_LIMIT) {
      this.status = "clear";
      return void this.events.push("timeAttackClear");
    }
    this.tickCustomers(seconds);
    this.updateCustomerConversations();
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
    this.wanderCustomers();
    this.contact();
  }
}

export { SIZE };
