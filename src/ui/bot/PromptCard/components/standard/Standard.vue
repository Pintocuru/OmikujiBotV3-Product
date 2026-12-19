<!-- products/src/ui/bot/PromptCard/components/standard/Standard.vue -->
<template>
  <MotionWrapper
    v-if="lines[0] || lines[1] || lines[2]"
    :key="messageId"
    :motion="settings.motion"
    :leave-motion="settings.motion"
  >
    <section
      class="prompt-panel rounded-2xl border-4 px-10 pt-5 pb-4 text-center wrap-anywhere shadow-xl"
      :style="panelStyle"
    >
      <div class="prompt-label text-2xl font-bold" v-html="lines[0] || '&nbsp;'" />
      <div
        class="text-4xl transition-opacity duration-400"
        :class="{ 'opacity-0': !lines[1] }"
        v-html="lines[1] || '&nbsp;'"
      />
      <div class="text-lg" :class="lines[2] ? 'opacity-80' : 'opacity-0'" v-html="lines[2] || '&nbsp;'" />
    </section>
  </MotionWrapper>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import type { PromptCardComponentProps } from '../../PromptCardRegistry'

  const props = defineProps<PromptCardComponentProps>()

  const panelStyle = computed(() => {
    const { name, text, background, accent } = props.settings.color
    return { '--pc-name': name, '--pc-text': text, '--pc-bg': background, '--pc-accent': accent }
  })
</script>

<style scoped>
  .prompt-panel {
    color: var(--pc-text);
    background: color-mix(in srgb, var(--pc-bg) 94%, transparent);
    border-color: var(--pc-accent);
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.35);
  }

  .prompt-label {
    color: var(--pc-name);
  }
</style>
