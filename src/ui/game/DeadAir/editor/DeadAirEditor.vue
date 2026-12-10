<!-- products/src/ui/game/DeadAir/editor/DeadAirEditor.vue -->
<template>
  <!-- プレビュー (ゲームは進めず、操作した値をそのまま表示する) -->
  <HudPreview>
    <DeadAirSelector
      :settings="deadAir"
      :phase="view.phase"
      :formatted-time="view.formattedTime"
      :is-warning="view.isWarning"
      :is-critical="view.isCritical"
      :current-lives="view.currentLives"
      :bonus-enabled="view.bonusEnabled"
      :bonus-fraction="view.bonusFraction"
      :life-fraction="view.lifeFraction"
      :optional-value="view.optionalValue"
      :optional-label="view.optionalLabel"
      :font-family="fontFamily"
      editorPreview
    />
    <template #hud>
      <DeadAirPreviewControls
        v-model:remain-seconds="remainSeconds"
        v-model:lives="lives"
        v-model:bonus-enabled="bonusEnabled"
        v-model:bonus-percent="bonusPercent"
        v-model:counter-visible="counterVisible"
        @reset="reset"
      />
    </template>
  </HudPreview>

  <!-- 表示コンポーネントの選択 -->
  <DisplayStyleSelector
    :modelValue="deadAir.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <!-- 背景色 -->
  <SettingItem labelKey="uiSettings.deadAir.obstacle.label">
    <select
      class="select select-bordered select-sm"
      :value="deadAir.obstacle"
      @change="
        (e) =>
          update(
            'obstacle',
            (e.target as HTMLSelectElement).value as DeadAirType['obstacle'],
          )
      "
    >
      <option value="black">
        {{ $t("uiSettings.deadAir.obstacle.black") }}
      </option>
      <option value="white">
        {{ $t("uiSettings.deadAir.obstacle.white") }}
      </option>
    </select>
  </SettingItem>

  <!-- ゲームのルールと操作は、コンソールで行う -->
  <p class="text-xs opacity-70">{{ $t("uiSettings.deadAir.consoleNote") }}</p>
</template>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { useOmikujiStore } from "@/editor/stores/useOmikujiStore";
import { DeadAirSchema, type DeadAirType } from "@product/types/ui";
import SettingItem from "@/editor/parts/SettingItem.vue";
import HudPreview from "@/editor/parts/HudPreview.vue";
import DisplayStyleSelector from "@/ui/common/DisplayStyleSelector.vue";
import DeadAirSelector from "@product/ui/game/DeadAir/DeadAirSelector.vue";
import DeadAirPreviewControls from "./DeadAirPreviewControls.vue";
import { useDeadAirPreview } from "./useDeadAirPreview";
import {
  getDeadAirComponent,
  getDeadAirComponentSets,
} from "../DeadAirRegistry";

const { t } = useI18n();

const omikujiStore = useOmikujiStore();
const { data } = storeToRefs(omikujiStore);
const { updateItemSettings } = omikujiStore;
const fontFamily = computed(() => data.value.ui.fontFamily);

const deadAir = computed(() =>
  DeadAirSchema.parse(data.value.ui.settings.deadAir ?? {}),
);

// プレビュー(ゲームは進めず、操作した値をそのまま表示する)
const {
  remainSeconds,
  lives,
  bonusEnabled,
  bonusPercent,
  counterVisible,
  view,
  reset,
} = useDeadAirPreview();

// 登録済みコンポーネントの選択肢(選択中の ID が未登録なら、その旨を先頭に出す)
const componentOptions = computed(() => {
  const options: Record<string, { label: string; invalid?: boolean }> = {};
  const currentId = deadAir.value.component;
  if (!getDeadAirComponent(currentId))
    options[currentId] = {
      label: t("uiSettings.common.unregistered", { id: currentId }),
      invalid: true,
    };
  for (const set of Object.values(getDeadAirComponentSets())) {
    for (const [id, definition] of Object.entries(set))
      options[id] = { label: t(definition.labelKey) };
  }
  return options;
});

// 更新関数
const update = <K extends keyof DeadAirType>(
  field: K,
  value: DeadAirType[K],
) => {
  updateItemSettings("deadAir", { [field]: value });
};
</script>
