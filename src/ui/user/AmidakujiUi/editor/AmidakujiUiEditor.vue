<!-- products/src/ui/user/AmidakujiUi/editor/AmidakujiUiEditor.vue -->
<template>
  <!-- プレビュー(サンプルの結果を、配信画面と同じ演出で発表する) -->
  <HudPreview>
    <AmidakujiUiSelector
      :settings="amidakujiUi"
      :view="view"
      :fontFamily="fontFamily"
      editorPreview
    />
    <template #hudLeft>
      <div class="text-xs text-white bg-black/50 px-1 rounded">
        {{ t("uiSettings.amidakujiUi.previewHint") }}
      </div>
    </template>
    <template #hud>
      <button
        type="button"
        class="btn btn-xs btn-secondary"
        @click="playSample"
      >
        {{ t("uiSettings.amidakujiUi.preview.replay") }}
      </button>
      <button
        type="button"
        class="btn btn-xs btn-secondary"
        @click="showRecruitingSample"
      >
        {{ t("uiSettings.amidakujiUi.preview.recruiting") }}
      </button>
    </template>
  </HudPreview>

  <!-- プレビューする表示コンポーネント(プレビュー専用。保存しない) -->
  <SettingItem
    labelKey="uiSettings.amidakujiUi.preview.component"
    descriptionKey="uiSettings.amidakujiUi.preview.componentDescription"
  >
    <DisplayStyleSelector
      :modelValue="previewComponent"
      :options="componentOptions"
      @update:modelValue="selectPreview"
    />
  </SettingItem>

  <!-- カラー設定 -->
  <SettingItem labelKey="uiSettings.common.color.label">
    <ColorPicker
      :modelValue="amidakujiUi.color"
      @update:modelValue="(val) => update('color', val)"
    />
  </SettingItem>

  <!-- アニメーション -->
  <SettingItem labelKey="uiSettings.amidakujiUi.animation.label">
    <select
      class="select select-bordered select-sm w-full max-w-xs"
      :value="amidakujiUi.animation"
      @change="
        (e) =>
          update(
            'animation',
            (e.target as HTMLSelectElement)
              .value as AmidakujiUiType['animation'],
          )
      "
    >
      <option v-for="key in enterMotions" :key="key" :value="key">
        {{ t(`mapText.enterMotion.${key}.label`) }}
      </option>
    </select>
  </SettingItem>

  <!-- 見出し -->
  <SettingItem
    labelKey="uiSettings.amidakujiUi.label.label"
    descriptionKey="uiSettings.amidakujiUi.label.description"
  >
    <input
      type="text"
      class="input input-bordered input-sm w-full max-w-xs"
      :value="amidakujiUi.label"
      @change="(e) => update('label', (e.target as HTMLInputElement).value)"
    />
  </SettingItem>

  <!-- 発表の間隔 -->
  <SettingItem labelKey="uiSettings.amidakujiUi.revealInterval.label">
    <div class="flex items-center gap-2">
      <input
        type="number"
        class="input input-bordered input-sm w-24"
        :min="AMIDAKUJI_REVEAL_INTERVAL.min"
        :max="AMIDAKUJI_REVEAL_INTERVAL.max"
        step="0.1"
        :value="amidakujiUi.revealIntervalSec"
        @change="
          (e) =>
            update(
              'revealIntervalSec',
              Number((e.target as HTMLInputElement).value),
            )
        "
      />
      <span class="text-sm opacity-70">{{
        t("uiSettings.amidakujiUi.revealInterval.unit")
      }}</span>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { storeToRefs } from "pinia";
import { useOmikujiStore } from "@/editor/stores/useOmikujiStore";
import {
  AMIDAKUJI_REVEAL_INTERVAL,
  AMIDAKUJI_STATE_VERSION,
  AmidakujiUiSchema,
  getAmidakujiRequirement,
  type AmidakujiStateType,
  type AmidakujiUiType,
} from "@product/types/ui";
import { enterMotions } from "@/types/OmikujiData";
import SettingItem from "@/editor/parts/SettingItem.vue";
import HudPreview from "@/editor/parts/HudPreview.vue";
import ColorPicker from "@/editor/parts/ColorPicker/ColorPicker.vue";
import DisplayStyleSelector from "@/ui/common/DisplayStyleSelector.vue";
import AmidakujiUiSelector from "../AmidakujiUiSelector.vue";
import { useAmidakujiReveal } from "../composables/useAmidakujiReveal";
import { getAmidakujiUiComponentSets } from "../AmidakujiUiRegistry";

const { t } = useI18n();

const omikujiStore = useOmikujiStore();
const { data } = storeToRefs(omikujiStore);
const { updateItemSettings } = omikujiStore;
const fontFamily = computed(() => data.value.ui.fontFamily);

const amidakujiUi = computed(() =>
  AmidakujiUiSchema.parse(data.value.ui.settings.amidakujiUi ?? {}),
);

// --- プレビュー用のサンプル (配信では、Console が共有ステートで渡す) ---
const previewComponent = ref("topStars");
const SAMPLE_PRIZES = ["Prize A", "Prize B", "Prize C", "Prize D"];
let drawSeq = 0;

const buildDrawn = (): AmidakujiStateType => {
  // コンポーネントが求める人数に合わせる (上限がなければ 3 名)
  const { min, max } = getAmidakujiRequirement(previewComponent.value).hitCount;
  const count = max ?? Math.max(min, 3);
  drawSeq++;
  return {
    v: AMIDAKUJI_STATE_VERSION,
    sessionId: "preview",
    status: "drawn",
    componentId: previewComponent.value,
    participantCount: 10,
    participants: [],
    result: {
      drawId: `preview-${drawSeq}`,
      winners: Array.from({ length: count }, (_, i) => ({
        userId: `preview-${i}`,
        name: `User${i + 1}`,
        prize: SAMPLE_PRIZES[i % SAMPLE_PRIZES.length],
      })),
    },
  };
};

const buildRecruiting = (): AmidakujiStateType => ({
  v: AMIDAKUJI_STATE_VERSION,
  sessionId: "preview",
  status: "recruiting",
  componentId: previewComponent.value,
  participantCount: 8,
  participants: Array.from({ length: 8 }, (_, i) => ({
    userId: `preview-${i}`,
    name: `User${i + 1}`,
  })),
});

const sample = ref<AmidakujiStateType | null>(buildDrawn());
const { view } = useAmidakujiReveal(
  sample,
  computed(() => amidakujiUi.value.revealIntervalSec),
);

const playSample = () => {
  sample.value = buildDrawn();
};
const showRecruitingSample = () => {
  sample.value = buildRecruiting();
};
const selectPreview = (id: string) => {
  previewComponent.value = id;
  playSample();
};

// 登録済みコンポーネントの選択肢
const componentOptions = computed(() => {
  const options: Record<string, { label: string; invalid?: boolean }> = {};
  for (const set of Object.values(getAmidakujiUiComponentSets())) {
    for (const [id, definition] of Object.entries(set))
      options[id] = { label: t(definition.labelKey) };
  }
  return options;
});

// 更新関数
const update = <K extends keyof AmidakujiUiType>(
  field: K,
  value: AmidakujiUiType[K],
) => {
  updateItemSettings("amidakujiUi", { [field]: value });
};
</script>
