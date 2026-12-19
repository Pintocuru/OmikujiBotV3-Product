<!-- products/src/ui/bot/PromptCard/editor/PromptCardMessagePreview.vue -->
<template>
  <HudPreview>
    <PromptCardSelector
      editorPreview
      :settings="settings"
      :lines="lines"
      :messageId="messageId"
      :fontFamily="data.ui.fontFamily"
    />

    <!-- 右下HUD: サンプルを投稿し直す(押すたびにmotion・リールが再生される) -->
    <template #hud>
      <button
        type="button"
        class="btn btn-square btn-xs btn-primary"
        :title="t('uiSettings.promptCard.preview.addComment')"
        :aria-label="t('uiSettings.promptCard.preview.addComment')"
        @click="addDummyPost"
      >
        <MessageSquarePlus class="h-4 w-4" />
      </button>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { MessageSquarePlus } from '@lucide/vue'
  import { PromptCardSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { usePreviewBotMessages } from '@/common/MockBot'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import { buildPromptCardLines } from '../promptCardLines'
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

  // サンプル投稿(押すたびに新しいIDになり、motion・リールが再生される)
  const { current, next: addDummyPost } = usePreviewBotMessages<{ id: string }>(() => [{ id: '' }], {
    seed: () => [{ id: '' }],
  })

  const sampleLines = computed(() => [
    t('uiSettings.promptCard.sampleLine1'),
    t('uiSettings.promptCard.sampleLine2'),
    t('uiSettings.promptCard.sampleLine3'),
  ])

  // 投稿フォームの入力があればそちらを優先し、なければサンプル文言を表示する
  const inputLines = computed(() => buildPromptCardLines(props.slots, props.message))
  const lines = computed(() => (inputLines.value.some((v) => v) ? inputLines.value : sampleLines.value))

  // messageIdを変えてmotionアニメーションを再生する
  const messageId = computed(() => current.value[0]?.id ?? 'preview-0')
</script>
