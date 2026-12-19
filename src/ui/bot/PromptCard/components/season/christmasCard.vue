<!-- products/src/ui/bot/PromptCard/components/season/christmasCard.vue -->
<template>
  <MotionWrapper
    v-if="lines[0] || lines[1] || lines[2]"
    :key="messageId"
    :motion="settings.motion"
    :leave-motion="settings.motion"
  >
    <section
      class="prompt-panel relative rounded-3xl border-3 border-white/85 px-10 pt-6 pb-5 text-center wrap-anywhere shadow-2xl"
      :style="panelStyle"
    >
      <Snowflake class="absolute top-4 left-4 size-5 opacity-85" aria-hidden="true" />
      <Snowflake class="absolute top-4 right-4 size-5 opacity-85" aria-hidden="true" />

      <div class="text-2xl" v-html="lines[0] || '&nbsp;'" />
      <div
        class="text-4xl transition-opacity duration-400"
        :class="{ 'opacity-0': !lines[1] }"
        v-html="lines[1] || '&nbsp;'"
      />
      <div class="text-lg" :class="{ 'opacity-0': !lines[2] }" v-html="lines[2] || '&nbsp;'" />
    </section>
  </MotionWrapper>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Snowflake } from '@lucide/vue'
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
    text-shadow: 0 2px 3px rgb(0 0 0 / 0.55);
    background:
      radial-gradient(rgb(255 255 255 / 0.5) 1.5px, transparent 2px) 0 0 / 28px 28px,
      radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px) 14px 14px / 28px 28px,
      linear-gradient(
        160deg,
        color-mix(in srgb, var(--pc-bg) 94%, transparent),
        color-mix(in srgb, var(--pc-name) 90%, transparent) 55%,
        color-mix(in srgb, var(--pc-accent) 92%, transparent)
      );
  }
</style>
