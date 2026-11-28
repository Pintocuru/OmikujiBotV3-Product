<!-- products/src/ui/bot/ToastWidgets/editor/ToastWidgetsMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="flex flex-col">
      <div>
        <ToastBubbleSelector
          :settings="settings"
          :fontFamily="data.ui.fontFamily"
          editorPreview
          :message="message || $t('uiSettings.common.emptyMessage')"
          :color="getCharacterColor(shownKey)"
          :iconLayers="
            settings.showToastsCharacter ? toastIconLayers(getCharacter(shownKey), iconKey || 'default') : []
          "
        />
      </div>
    </div>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { ToastWidgetsSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useCharacterLookup } from '@/editor/helpers/CharacterChanger/composables/useCharacterLookup'
  import { resolveToastCharacterKey, toastIconLayers } from '../toastCharacter'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import ToastBubbleSelector from '@product/ui/bot/ToastWidgets/ToastBubbleSelector.vue'

  // UI プレビュー共通の props。toastWidgets は slots を使わない
  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  // 編集中のデータ(omikujiStore)のキャラクターを参照する(配信側の appStore ではない)
  const { characterArray, getCharacter, getCharacterColor } = useCharacterLookup()
  const settings = computed(() => ToastWidgetsSchema.parse(data.value.ui.settings.toastWidgets ?? {}))

  // メッセージに指定された登録済みキャラクターのみ表示する
  const shownKey = computed(() => resolveToastCharacterKey(props.characterKey, characterArray.value))
</script>
