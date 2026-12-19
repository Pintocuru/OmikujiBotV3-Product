<!-- products/src/ui/bot/PromptCard/components/slot/SlotReel.vue -->
<!-- スロットリール: slots line1〜line8 を縦に積むシンプルな縦リスト。
     空のlineは詰める。シナリオ側で短い間隔の投稿を繰り返すと回転演出になる -->
<template>
  <div class="absolute inset-0 flex items-center justify-center p-8">
    <MotionWrapper v-if="visibleLines.length" :key="messageId" :motion="settings.motion" :leave-motion="settings.motion">
      <section class="reel-panel" :style="panelStyle">
        <div v-for="(line, index) in visibleLines" :key="index" class="reel-row" v-html="line" />
      </section>
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import type { PromptCardComponentProps } from '../../PromptCardRegistry'

  const props = defineProps<PromptCardComponentProps>()

  // 空のlineは詰める
  const visibleLines = computed(() => props.lines.filter((line) => line))

  // 自前の配色をCSS変数で反映(standardと同じ色の持ち方)
  const panelStyle = computed(() => ({
    '--pc-name': props.settings.color.name,
    '--pc-text': props.settings.color.text,
    '--pc-bg': props.settings.color.background,
    '--pc-accent': props.settings.color.accent,
  }))
</script>

<style scoped>
  .reel-panel {
    position: relative;
    overflow: hidden;
    min-width: 16rem;
    max-width: 80%;
    padding: 0.8rem 1.6rem;
    border-radius: 1.25rem;
    color: var(--pc-text);
    text-align: center;
    text-shadow: 0 2px 3px rgb(0 0 0 / 0.55);
    border: 3px solid rgb(255 255 255 / 0.85);
    background: linear-gradient(
      160deg,
      color-mix(in srgb, var(--pc-bg) 94%, transparent),
      color-mix(in srgb, var(--pc-name) 90%, transparent) 55%,
      color-mix(in srgb, var(--pc-accent) 92%, transparent)
    );
    box-shadow:
      0 12px 28px rgb(0 0 0 / 0.4),
      inset 0 0 32px rgb(255 255 255 / 0.14);
  }
  .reel-row {
    padding: 0.35rem 0;
    font-size: 2.2rem;
    font-weight: 800;
    line-height: 1.3;
    overflow-wrap: anywhere;
  }
  .reel-row + .reel-row {
    border-top: 1px solid rgb(255 255 255 / 0.35);
  }
</style>
