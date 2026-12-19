<!-- products/src/ui/bot/PromptCard/components/standard/Standard.vue -->
<!-- カンペ: slots の line1 / line2 を2行で大きく表示する発表用パネル。
     1回目の投稿は line1 だけ、2回目で line2 が加わる想定(時間差発表)。
     line2 が空の間も高さを維持し、パネルが跳ねないようにする -->
<template>
  <div class="absolute inset-0 flex items-end justify-center p-8">
    <MotionWrapper v-if="line1 || line2" :key="messageId" :motion="settings.motion" :leave-motion="settings.motion">
      <section class="prompt-panel" :style="panelStyle">
        <Snowflake class="prompt-snow prompt-snow-left" aria-hidden="true" />
        <Snowflake class="prompt-snow prompt-snow-right" aria-hidden="true" />
        <div class="prompt-line prompt-line1" v-html="line1 || '&nbsp;'" />
        <div class="prompt-line prompt-line2" :class="{ 'prompt-line-empty': !line2 }" v-html="line2 || '&nbsp;'" />
        <div class="text-sm" :class="{ 'prompt-line-empty': !line3 }" v-html="line3 || '&nbsp;'" />
      </section>
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Snowflake } from '@lucide/vue'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import type { PromptCardComponentProps } from '../../PromptCardRegistry'

  const props = defineProps<PromptCardComponentProps>()
  const line1 = computed(() => props.lines[0] ?? '')
  const line2 = computed(() => props.lines[1] ?? '')
  const line3 = computed(() => props.lines[2] ?? '')

  // 自前の配色をCSS変数で反映(装飾はクリスマス調のまま、色は設定追随)
  const panelStyle = computed(() => ({
    '--pc-name': props.settings.color.name,
    '--pc-text': props.settings.color.text,
    '--pc-bg': props.settings.color.background,
    '--pc-accent': props.settings.color.accent,
  }))
</script>

<style scoped>
  /* SantaHands と同じ装飾言語: 雪の粒 + 上端のキャンディケイン柄 + 白枠パネル。
     色は汎用寄りの深緑〜赤のグラデーション */
  .prompt-panel {
    --tone: var(--pc-accent);
    position: relative;
    overflow: hidden;
    min-width: 28rem;
    max-width: 80%;
    padding: 1.6rem 2.5rem 1.4rem;
    border-radius: 1.5rem;
    color: var(--pc-text);
    text-align: center;
    text-shadow: 0 2px 3px rgb(0 0 0 / 0.55);
    border: 3px solid rgb(255 255 255 / 0.85);
    background:
      radial-gradient(rgb(255 255 255 / 0.5) 1.5px, transparent 2px) 0 0 / 28px 28px,
      radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px) 14px 14px / 28px 28px,
      linear-gradient(
        160deg,
        color-mix(in srgb, var(--pc-bg) 94%, transparent),
        color-mix(in srgb, var(--pc-name) 90%, transparent) 55%,
        color-mix(in srgb, var(--pc-accent) 92%, transparent)
      );
    box-shadow:
      0 12px 28px rgb(0 0 0 / 0.4),
      inset 0 0 32px rgb(255 255 255 / 0.14);
  }
  .prompt-panel::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: 10px;
    background: repeating-linear-gradient(-45deg, #fff 0 10px, rgb(var(--tone)) 10px 20px);
  }
  .prompt-snow {
    position: absolute;
    top: 1rem;
    width: 1.4rem;
    height: 1.4rem;
    opacity: 0.85;
  }
  .prompt-snow-left {
    left: 1rem;
  }
  .prompt-snow-right {
    right: 1rem;
  }
  .prompt-line {
    font-weight: 800;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  .prompt-line1 {
    font-size: 2rem;
  }
  .prompt-line2 {
    font-size: 2.6rem;
    transition: opacity 0.4s ease-out;
  }
  .prompt-line-empty {
    opacity: 0;
  }
</style>
