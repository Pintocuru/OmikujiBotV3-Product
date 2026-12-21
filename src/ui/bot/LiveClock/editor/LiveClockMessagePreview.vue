<!-- products/src/ui/bot/LiveClock/editor/LiveClockMessagePreview.vue -->
<template>
  <HudPreview maxHeightClass="">
    <div class="flex justify-center" :style="fontFamilyStyle">
      <LiveClockSelector
        editorPreview
        :settings="settings"
        :slot-message="String(slots?.caption ?? '')"
        :is-mounted="isMounted"
        :is-flipped="true"
        :current-msg="String(slots?.message ?? '')"
      />
    </div>
  </HudPreview>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted } from 'vue'
  import { storeToRefs } from 'pinia'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import { LiveClockSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import LiveClockSelector from '@product/ui/bot/LiveClock/LiveClockSelector.vue'

  // UI プレビュー共通の props。liveClock は slots.caption と slots.message を使う
  defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const fontFamilyStyle = computed(() => resolveFontFamilyStyle(data.value.ui.fontFamily ?? 'default'))
  const settings = computed(() => LiveClockSchema.parse(data.value.ui.settings.liveClock ?? {}))

  // 投稿されたメッセージが出ている状態(コメント表示)で見せる
  const isMounted = ref(false)
  onMounted(() => {
    requestAnimationFrame(() => {
      isMounted.value = true
    })
  })
</script>
