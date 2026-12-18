<!-- products/src/ui/bot/PromptCard/editor/PromptCardMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="relative h-64">
      <PromptCardSelector
        editorPreview
        :settings="settings"
        :line1="line1"
        :line2="line2"
        messageId="preview"
        :fontFamily="data.ui.fontFamily"
      />
    </div>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { PromptCardSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import PromptCardSelector from '../PromptCardSelector.vue'

  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const settings = computed(() => PromptCardSchema.parse(data.value.ui.settings.promptCard ?? {}))

  const slotText = (key: string): string => {
    const value = props.slots?.[key]
    return typeof value === 'string' ? value : ''
  }
  const line2 = computed(() => slotText('line2'))
  const line1 = computed(
    () => slotText('line1') || props.message || (line2.value ? '' : t('uiSettings.promptCard.sampleLine1'))
  )
</script>
