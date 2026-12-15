<!-- products/src/ui/game/EternalDoor/editor/EternalDoorEditor.vue -->
<template>
  <HudPreview>
    <div class="mx-auto" :style="{ width: '640px', height: '480px' }">
      <EternalDoorBoard
        :characterLayers="layers.characterLayers"
        :doorLayers="layers.doorLayers"
        :size="eternalDoor.size"
        :revealByDesign="eternalDoor.revealByDesign"
        :background="eternalDoor.background"
        :changeBackgroundOnGameOver="eternalDoor.changeBackgroundOnGameOver"
        :successSoundPath="eternalDoor.successSoundPath"
        :failureSoundPath="eternalDoor.failureSoundPath"
        :fontFamily="data.ui.fontFamily"
        demo
      />
    </div>
    <template #hudLeft>
      <div class="badge badge-xs">クリックでリアクションが発動します</div>
    </template>
  </HudPreview>

  <!-- 背景 -->
  <SettingItem
    labelKey="uiSettings.eternalDoor.background.label"
    descriptionKey="uiSettings.eternalDoor.background.description"
  >
    <select
      class="select select-bordered w-full max-w-xs"
      :value="eternalDoor.background"
      @change="(e) => update('background', (e.target as HTMLSelectElement).value as EternalDoorBackgroundType)"
    >
      <option v-for="key in ETERNAL_DOOR_BACKGROUNDS" :key="key" :value="key">
        {{ t(`uiSettings.eternalDoor.backgrounds.${key}`) }}
      </option>
    </select>
  </SettingItem>

  <!-- 1 枠目 = 走るキャラクター、2〜4 枠目 = ドアの画像(上のレーンから順) -->
  <CharacterSlotsDialog
    class="mt-4"
    :title="t('uiSettings.eternalDoor.slots.title')"
    :characters="slots"
    :slot-label="slotLabel"
    @select="setCharacter"
  />

  <SettingItem labelKey="uiSettings.eternalDoor.size.label" descriptionKey="uiSettings.eternalDoor.size.description">
    <input
      type="range"
      class="range range-sm"
      :min="ETERNAL_DOOR_SIZE_MIN"
      :max="ETERNAL_DOOR_SIZE_MAX"
      step="4"
      :value="eternalDoor.size"
      @input="onSizeInput"
    />
    <span class="ml-2 text-sm tabular-nums">{{ eternalDoor.size }}</span>
  </SettingItem>

  <!-- ドアの見た目で当落を見分けられるか(OFF: 全部同じ見た目 / ON: 安全な 2 枚とハズレ 1 枚でデザインが違う) -->
  <SettingItem
    labelKey="uiSettings.eternalDoor.revealByDesign.label"
    descriptionKey="uiSettings.eternalDoor.revealByDesign.description"
  >
    <input
      type="checkbox"
      class="toggle toggle-primary"
      :checked="eternalDoor.revealByDesign"
      @change="(e) => update('revealByDesign', (e.target as HTMLInputElement).checked)"
    />
  </SettingItem>

  <!-- 成功・失敗のときに、既定音に加えて鳴らす mp3(空なら既定音だけ) -->
  <SettingItem
    labelKey="uiSettings.eternalDoor.successSound.label"
    descriptionKey="uiSettings.eternalDoor.successSound.description"
  >
    <input
      type="text"
      class="input input-bordered w-full max-w-md"
      :placeholder="t('uiSettings.eternalDoor.soundPlaceholder')"
      :value="eternalDoor.successSoundPath"
      @change="(e) => update('successSoundPath', (e.target as HTMLInputElement).value.trim())"
    />
  </SettingItem>
  <SettingItem
    labelKey="uiSettings.eternalDoor.failureSound.label"
    descriptionKey="uiSettings.eternalDoor.failureSound.description"
  >
    <input
      type="text"
      class="input input-bordered w-full max-w-md"
      :placeholder="t('uiSettings.eternalDoor.soundPlaceholder')"
      :value="eternalDoor.failureSoundPath"
      @change="(e) => update('failureSoundPath', (e.target as HTMLInputElement).value.trim())"
    />
  </SettingItem>

  <SettingItem
    labelKey="uiSettings.eternalDoor.changeBackground.label"
    descriptionKey="uiSettings.eternalDoor.changeBackground.description"
  >
    <input
      type="checkbox"
      class="toggle toggle-primary"
      :checked="eternalDoor.changeBackgroundOnGameOver"
      @change="(e) => update('changeBackgroundOnGameOver', (e.target as HTMLInputElement).checked)"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useCharacters } from '@/common/characters/useCharacters'
  import { CharacterReferenceSchema } from '@/types/OmikujiData/assets/CharacterSchema'
  import {
    ETERNAL_DOOR_BACKGROUNDS,
    ETERNAL_DOOR_SIZE_MAX,
    ETERNAL_DOOR_SIZE_MIN,
    EternalDoorSchema,
    type EternalDoorBackgroundType,
    type EternalDoorType,
  } from '@product/types/ui'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import CharacterSlotsDialog from '@/ui/common/CharacterSlotsDialog.vue'
  import type { SelectPayload } from '@/editor/parts/CharacterPicker/types'
  import EternalDoorBoard from '../components/EternalDoorBoard.vue'
  import { resolveEternalDoorLayers } from '../scripts/eternalDoorCharacters'

  const SLOT_COUNT = 4

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const appCharacters = useCharacters(() => data.value.assets.characters)

  const eternalDoor = computed(() => EternalDoorSchema.parse(data.value.ui.settings.eternalDoor ?? {}))
  const layers = computed(() => resolveEternalDoorLayers(eternalDoor.value.characters, appCharacters))

  // 4 枠ぶん並べる(未設定の枠は空の設定)
  const slots = computed(() =>
    Array.from({ length: SLOT_COUNT }, (_, i) => eternalDoor.value.characters[i] ?? CharacterReferenceSchema.parse({}))
  )
  // 当落の見分けが ON のとき、2・3 枠目は安全なドア、4 枠目はハズレ専用(枠の数え方は 1 始まり)
  const slotLabel = (n: number) => {
    if (n === 1) return t('uiSettings.eternalDoor.slots.player')
    if (!eternalDoor.value.revealByDesign) return t('uiSettings.eternalDoor.slots.door', { n: n - 1 })
    return n === 4
      ? t('uiSettings.eternalDoor.slots.doorTrap')
      : t('uiSettings.eternalDoor.slots.doorSafe', { n: n - 1 })
  }

  const update = <K extends keyof EternalDoorType>(field: K, value: EternalDoorType[K]) => {
    updateItemSettings('eternalDoor', { ...eternalDoor.value, [field]: value })
  }

  // 指定の番号まで空で埋めて、その番号だけ差し替える
  const setCharacter = (index: number, payload: SelectPayload) => {
    const next = [...eternalDoor.value.characters]
    while (next.length <= index) next.push(CharacterReferenceSchema.parse({}))
    next[index] = CharacterReferenceSchema.parse(payload)
    update('characters', next)
  }

  const onSizeInput = (event: Event) => {
    update('size', Number((event.target as HTMLInputElement).value))
  }
</script>
