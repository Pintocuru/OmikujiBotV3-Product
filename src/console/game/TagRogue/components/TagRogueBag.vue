<!-- products/src/console/game/TagRogue/components/TagRogueBag.vue -->
<!-- 持ち物: 札を2〜5枚入れ物へ放り込み、次に文字を1つずつドラッグして並べる (調合) -->
<template>
  <div
    ref="root"
    class="absolute inset-0 z-10 bg-black/80 text-[#e8eef7]"
    @click.self="closeOnClick"
  >
    <div
      v-if="hintLimit > 0"
      class="pointer-events-none absolute right-2 top-12 z-10 max-w-64 rounded bg-indigo-950/90 p-2 text-xs shadow-lg"
    >
      <p class="font-bold">
        レシピ（クリックで自動調理）<template v-if="hintCharges > 0"> 残り{{ hintCharges }}回</template>
      </p>
      <button
        v-for="recipe in hintSuggestions"
        :key="recipe.word"
        class="pointer-events-auto block w-full rounded px-1 text-left hover:bg-indigo-800 disabled:opacity-50"
        :disabled="craftPenalty > 0 || crafting"
        @click="emit('craftHint', recipe)"
      >
        {{ recipe.word }}（{{ recipe.reading }}）
      </button>
      <p v-if="hintSuggestions.length === 0">作れるものはまだない</p>
    </div>
    <button
      class="btn btn-sm absolute right-2 top-2 z-20"
      @click="emit('close')"
    >
      閉じる
    </button>

    <div v-if="!mixing" class="absolute left-2 top-2 z-20 flex max-w-[70%] flex-wrap items-center gap-1 text-xs">
      <template v-if="utensils.includes('kanaFilter')">
        <button
          v-for="row in KANA_ROWS"
          :key="row.label"
          class="btn btn-xs"
          :class="{ 'btn-warning': filterRow === row.label }"
          @click="filterRow = filterRow === row.label ? null : row.label"
        >
          {{ row.label }}
        </button>
      </template>
      <button
        v-if="utensils.includes('sortButton')"
        class="btn btn-xs"
        :class="{ 'btn-warning': sorted }"
        @click="sorted = !sorted"
      >
        文字数が少ない順
      </button>
      <template v-if="utensils.includes('knife')">
        <span class="rounded bg-black/60 px-1">包丁で下ごしらえ{{ knifeCooldown > 0 ? `（あと${Math.ceil(knifeCooldown)}秒）` : "" }}</span>
        <button
          v-for="char in knifeChars"
          :key="char"
          class="btn btn-xs"
          :disabled="knifeCooldown > 0"
          @click="emit('cutLetter', char)"
        >
          {{ char }}
        </button>
      </template>
      <span v-if="dishes.length" class="rounded bg-warning px-1 text-black">{{ dishes.length }}品を鍋に入れた</span>
    </div>

    <template v-if="!mixing">
      <p class="pointer-events-none absolute inset-x-0 top-2 text-center">
        食材を{{ POT_MIN }}〜{{ POT_MAX }}枚、鍋へドラッグ（同時{{ potLevel }}品まで）
      </p>
      <div
        data-drop="pot"
        class="absolute inset-x-[30%] inset-y-[28%] flex flex-col items-center justify-center gap-1 rounded-b-full border-4 border-warning"
      >
        <span
          v-for="card in potCards"
          :key="card.id"
          class="cursor-pointer rounded bg-warning px-2 text-black"
          @click="toggle(card.id)"
        >
          {{ card.text }}
        </span>
        <button
          v-if="pot.length >= POT_MIN"
          class="btn btn-sm btn-warning"
          @click="mixing = true"
        >
          調理する
        </button>
        <button
          v-if="dishes.length"
          class="btn btn-sm btn-success"
          @click="emit('craftDishes', dishes)"
        >
          {{ dishes.length }}品をまとめて調理
        </button>
      </div>
      <div
        v-for="card in looseCards"
        :key="card.id"
        class="absolute cursor-grab touch-none rounded bg-[#e8eef7] px-3 py-2 text-black shadow"
        :class="{ invisible: draggingCardId === card.id }"
        :style="placeOf(card)"
        @pointerdown="grabCard(card, $event)"
      >
        {{ card.text }}
      </div>
    </template>

    <div v-else class="flex h-full flex-col items-center justify-center gap-6">
      <p>文字を1つずつ下の枠へドラッグして、ことばを作る</p>
      <p v-if="craftPenalty > 0" class="text-error">あと{{ Math.ceil(craftPenalty) }}秒、調理できません</p>
      <div class="flex max-w-[80%] flex-wrap justify-center gap-2">
        <span
          v-for="tile in restTiles"
          :key="tile.key"
          class="grid size-11 cursor-grab touch-none place-items-center rounded bg-[#e8eef7] text-xl text-black"
          :class="{ invisible: draggingTileKey === tile.key }"
          @pointerdown="grabTile(tile, $event)"
        >
          {{ tile.char }}
        </span>
      </div>
      <div
        data-drop="word"
        class="flex min-h-16 min-w-72 items-center justify-center gap-1 rounded border-4 border-dashed border-warning p-2"
      >
        <span
          v-for="(tile, i) in picked"
          :key="tile.key"
          class="grid size-11 cursor-pointer place-items-center rounded bg-warning text-xl text-black"
          @click="picked.splice(i, 1)"
        >
          {{ tile.char }}
        </span>
      </div>
      <div class="flex gap-2">
        <button
          class="btn btn-warning btn-sm"
          :disabled="!picked.length || craftPenalty > 0 || crafting"
          @click="confirmDish(true)"
        >
          {{ crafting ? "判定中…" : dishes.length ? "まとめて調理" : "確定" }}
        </button>
        <button
          v-if="dishes.length + 1 < potLevel"
          class="btn btn-sm"
          :disabled="!picked.length || craftPenalty > 0 || crafting"
          @click="confirmDish(false)"
        >
          この品を鍋に入れて次へ
        </button>
        <button class="btn btn-sm" @click="reset">食材を選び直す</button>
      </div>
    </div>

    <span
      v-if="ghost"
      class="pointer-events-none fixed z-30 rounded bg-white px-3 py-2 text-black"
      :style="ghost.style"
    >
      {{ ghost.text }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import { normalize, POT_MAX, POT_MIN, type Card, type Recipe, type UtensilId } from "../scripts/tagRogueEngine";

const props = defineProps<{
  cards: Card[];
  craftPenalty: number;
  crafting?: boolean;
  hintLimit: number;
  hintCharges: number;
  hintSuggestions: Recipe[];
  utensils: UtensilId[];
  potLevel: number;
  knifeCooldown: number;
}>();
const emit = defineEmits<{
  close: [];
  craft: [pot: number[], picked: { cardId: number; char: string }[]];
  craftHint: [recipe: Recipe];
  craftDishes: [dishes: { pot: number[]; picked: { cardId: number; char: string }[] }[]];
  cutLetter: [char: string];
}>();

type Tile = { key: string; cardId: number; char: string };
const pot = ref<number[]>([]);
const mixing = ref(false);
const picked = ref<Tile[]>([]);
const ghost = ref<{ text: string; style: Record<string, string> } | null>(null);
/** ドラッグ中の札・文字。元の位置の表示を消して二重に見えないようにする */
const draggingCardId = ref<number | null>(null);
const draggingTileKey = ref<string | null>(null);
const root = ref<HTMLElement>();
/** ドラッグ直後のクリックでダイアログを閉じないための旗 */
let suppressClose = false;
const armSuppressClose = () => {
  suppressClose = true;
  // クリックが来なかった場合に、次の本物のクリックまで潰さない
  setTimeout(() => (suppressClose = false), 0);
};
const closeOnClick = () => {
  if (suppressClose) return void (suppressClose = false);
  emit("close");
};

/** 鍋で同時に作る品。確定した品の食材は予約され、次へ進める */
const dishes = ref<{ pot: number[]; picked: { cardId: number; char: string }[] }[]>([]);
const reservedIds = computed(() => dishes.value.flatMap((d) => d.pot));
const KANA_ROWS = [
  { label: "あ", chars: "あいうえお" },
  { label: "か", chars: "かきくけこ" },
  { label: "さ", chars: "さしすせそ" },
  { label: "た", chars: "たちつてと" },
  { label: "な", chars: "なにぬねの" },
  { label: "は", chars: "はひふへほ" },
  { label: "ま", chars: "まみむめも" },
  { label: "や", chars: "やゆよ" },
  { label: "ら", chars: "らりるれろ" },
  { label: "わ", chars: "わをん" },
];
const filterRow = ref<string | null>(null);
const sorted = ref(false);
const knifeChars = computed(() =>
  [...new Set(props.cards.flatMap((c) => [...normalize(c.text)]))].sort(),
);
const potCards = computed(() =>
  props.cards.filter((c) => pot.value.includes(c.id)),
);
const looseCards = computed(() => {
  const row = KANA_ROWS.find((r) => r.label === filterRow.value);
  const cards = props.cards.filter(
    (c) =>
      !pot.value.includes(c.id) &&
      !reservedIds.value.includes(c.id) &&
      (!row || [...normalize(c.text)].some((char) => row.chars.includes(char))),
  );
  return sorted.value
    ? [...cards].sort((a, b) => a.text.length - b.text.length || a.text.localeCompare(b.text))
    : cards;
});
const confirmDish = (finish: boolean) => {
  const dish = { pot: [...pot.value], picked: picked.value.map(({ cardId, char }) => ({ cardId, char })) };
  if (finish) return emit("craftDishes", [...dishes.value, dish]);
  dishes.value = [...dishes.value, dish];
  mixing.value = false;
  picked.value = [];
  pot.value = [];
};
const restTiles = computed(() =>
  potCards.value
    .flatMap((card) =>
      [...card.text].map((char, i) => ({
        key: `${card.id}-${i}`,
        cardId: card.id,
        char,
      })),
    )
    .filter((tile) => !picked.value.some((p) => p.key === tile.key)),
);

/** 角を持って回した角度 (未操作の札は id から決まる初期角度) */
const rotations = ref<Record<number, number>>({});

/** ドラッグでずらした札の位置 (コンテナに対する%) */
const positions = ref<Record<number, { left: number; top: number }>>({});

/** 札は入れ物の左右に、重なりながら散らばる (id で位置が決まる。ずらしたらその位置) */
const placeOf = (card: Card) => {
  const id = card.id;
  if (sorted.value) {
    const index = looseCards.value.indexOf(card);
    return {
      left: `${3 + (index % 6) * 16}%`,
      top: `${16 + Math.floor(index / 6) * 13}%`,
      rotate: "0deg",
    };
  }
  return {
    left: `${positions.value[id]?.left ?? (id % 2 ? 72 : 4) + ((id * 7) % 16)}%`,
    top: `${positions.value[id]?.top ?? 12 + ((id * 29) % 74)}%`,
    rotate: `${rotations.value[id] ?? ((id * 37) % 61) - 30}deg`,
  };
};

/** カードの縁を持って回転させる (おまけ機能。アイコンは出さない) */
const rotateCard = (id: number, down: PointerEvent) => {
  const cardEl = down.currentTarget as HTMLElement;
  if (!cardEl) return;
  const rect = cardEl.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const angleOf = (e: PointerEvent) =>
    (Math.atan2(e.clientY - centerY, e.clientX - centerX) * 180) / Math.PI;
  const startAngle = angleOf(down);
  const startRotation = rotations.value[id] ?? ((id * 37) % 61) - 30;
  const move = (e: PointerEvent) =>
    (rotations.value = {
      ...rotations.value,
      [id]: startRotation + angleOf(e) - startAngle,
    });
  const up = () => {
    armSuppressClose();
    stop();
  };
  stop = () => {
    ghost.value = null;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
};

const toggle = (id: number) => {
  if (pot.value.includes(id)) pot.value = pot.value.filter((p) => p !== id);
  else if (pot.value.length < POT_MAX) pot.value.push(id);
};
const reset = () => {
  mixing.value = false;
  picked.value = [];
  pot.value = [];
};

let stop = () => {};
const grab = (
  text: string,
  down: PointerEvent,
  drop: () => void,
  miss?: (e: PointerEvent) => void,
) => {
  const move = (e: PointerEvent) =>
    (ghost.value = {
      text,
      style: { left: `${e.clientX - 16}px`, top: `${e.clientY - 16}px` },
    });
  const up = (e: PointerEvent) => {
    stop();
    // ドラッグ終了直後のクリックでダイアログが閉じないようにする
    armSuppressClose();
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (target?.closest(`[data-drop="${mixing.value ? "word" : "pot"}"]`))
      drop();
    else miss?.(e);
  };
  stop = () => {
    ghost.value = null;
    draggingCardId.value = null;
    draggingTileKey.value = null;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
  move(down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
};
const grabTile = (tile: Tile, down: PointerEvent) => {
  draggingTileKey.value = tile.key;
  grab(tile.char, down, () => picked.value.push(tile));
};
/**
 * 札をつかむ。縁 (8px以内) を持ったら回転、それ以外はドラッグ。
 * 入れ物の外で離したら、その位置へずらすだけ (ダイアログは閉じない)。
 */
const grabCard = (card: Card, down: PointerEvent) => {
  const rect = (down.currentTarget as HTMLElement).getBoundingClientRect();
  const edge = 8;
  const nearEdge =
    down.clientX - rect.left < edge ||
    rect.right - down.clientX < edge ||
    down.clientY - rect.top < edge ||
    rect.bottom - down.clientY < edge;
  if (nearEdge) {
    armSuppressClose();
    return rotateCard(card.id, down);
  }
  draggingCardId.value = card.id;
  grab(
    card.text,
    down,
    () => toggle(card.id),
    (e) => {
      const box = root.value?.getBoundingClientRect();
      if (!box) return;
      positions.value = {
        ...positions.value,
        [card.id]: {
          left: Math.min(92, Math.max(0, ((e.clientX - box.left) / box.width) * 100)),
          top: Math.min(92, Math.max(0, ((e.clientY - box.top) / box.height) * 100)),
        },
      };
    },
  );
};
onUnmounted(() => stop());
</script>
