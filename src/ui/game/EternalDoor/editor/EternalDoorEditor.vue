<!-- products/src/ui/game/EternalDoor/editor/EternalDoorEditor.vue -->
<template>
  <HudPreview>
    <div class="mx-auto" :style="{ width: '640px', height: '480px' }">
      <EternalDoorBoard
        :characterLayers="layers.characterLayers"
        :doorLayers="layers.doorLayers"
        :size="eternalDoor.size"
        demo
      />
    </div>
  </HudPreview>

  <!-- 1 枠目 = 走るキャラクター、2〜4 枠目 = ドアの画像(上のレーンから順) -->
  <CharacterSlotsDialog
    class="mt-4"
    :title="t('uiSettings.eternalDoor.slots.title')"
    :characters="slots"
    :slot-label="slotLabel"
    @select="setCharacter"
  />

  <SettingItem
    labelKey="uiSettings.eternalDoor.size.label"
    descriptionKey="uiSettings.eternalDoor.size.description"
  >
    <input
      type="range"
      class="range range-sm"
      min="16"
      max="96"
      step="1"
      :value="eternalDoor.size"
      @input="onSizeInput"
    />
    <span class="ml-2 text-sm tabular-nums">{{ eternalDoor.size }}</span>
  </SettingItem>

  <p class="text-sm opacity-70">{{ t('uiSettings.eternalDoor.previewHint') }}</p>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useCharacters } from '@/common/characters/useCharacters'
  import { CharacterReferenceSchema } from '@/types/OmikujiData/assets/CharacterSchema'
  import { EternalDoorSchema, type EternalDoorType } from '@product/types/ui'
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
  const slotLabel = (n: number) =>
    n === 1 ? t('uiSettings.eternalDoor.slots.player') : t('uiSettings.eternalDoor.slots.door', { n: n - 1 })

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
