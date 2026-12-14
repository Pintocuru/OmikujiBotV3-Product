<!-- products/src/ui/game/EternalDoor/editor/EternalDoorEditor.vue -->
<template>
  <!-- プレビュー(疑似リアクションで動く。クリックでもリアクションになる) -->
  <HudPreview>
    <div class="mx-auto" :style="{ width: '640px', height: '480px' }">
      <EternalDoorBoard :characterLayers="characterLayers" demo />
    </div>
  </HudPreview>

  <SettingItem
    labelKey="uiSettings.eternalDoor.character.label"
    descriptionKey="uiSettings.eternalDoor.character.description"
    layout="vertical"
  >
    <CharacterIconPicker
      :characterKey="eternalDoor.characterKey"
      :isIconKey="false"
      @select="(payload) => update('characterKey', payload.characterKey)"
    />
    <button
      v-if="eternalDoor.characterKey"
      type="button"
      class="btn btn-ghost btn-sm mt-2"
      @click="update('characterKey', '')"
    >
      {{ t('uiSettings.eternalDoor.character.clear') }}
    </button>
  </SettingItem>

  <p class="text-sm opacity-70">{{ t('uiSettings.eternalDoor.previewHint') }}</p>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useCharacters } from '@/common/characters/useCharacters'
  import { EternalDoorSchema, type EternalDoorType } from '@product/types/ui'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import EternalDoorBoard from '../components/EternalDoorBoard.vue'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const { iconSrc } = useCharacters(() => data.value.assets.characters)

  const eternalDoor = computed(() => EternalDoorSchema.parse(data.value.ui.settings.eternalDoor ?? {}))
  const characterLayers = computed(() =>
    eternalDoor.value.characterKey ? iconSrc(eternalDoor.value.characterKey) : []
  )

  const update = <K extends keyof EternalDoorType>(field: K, value: EternalDoorType[K]) => {
    updateItemSettings('eternalDoor', { [field]: value })
  }
</script>
