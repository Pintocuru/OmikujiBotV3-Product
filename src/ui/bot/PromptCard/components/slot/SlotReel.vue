<!-- products/src/ui/bot/PromptCard/components/slot/SlotReel.vue -->
<template>
  <MotionWrapper v-if="result" :key="messageId" :motion="settings.motion" :leave-motion="settings.motion">
    <section
      class="reel-panel relative px-10 py-2 rounded-2xl border-2 border-white/85 text-center text-(--pc-text)"
      :style="panelStyle"
    >
      <div class="reel-window h-(--reel-row-height) overflow-hidden">
        <div :key="messageId" class="reel-strip" :style="{ '--steps': strip.length - 1 }">
          <div
            v-for="(item, i) in strip"
            :key="i"
            class="flex h-(--reel-row-height) items-center justify-center text-3xl leading-tight wrap-anywhere"
            v-html="item"
          />
        </div>
      </div>
    </section>
  </MotionWrapper>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import type { PromptCardComponentProps } from '../../PromptCardRegistry'

  const props = defineProps<PromptCardComponentProps>()

  const MIN_STRIP = 24

  // Fisher–Yates シャッフル
  const shuffle = <T,>(items: T[]): T[] => {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }

  const visibleLines = computed(() => props.lines.filter((line) => line))

  const result = computed(() => props.lines[0] || visibleLines.value[0] || '')

  const pool = computed(() => {
    const others = visibleLines.value.filter((line) => line !== result.value)

    return others.length ? others : [result.value]
  })

  const strip = computed(() => {
    if (!result.value) return []

    const items: string[] = []
    let prev = ''

    while (items.length < MIN_STRIP) {
      const shuffled = shuffle(pool.value)

      if (shuffled.length > 1 && shuffled[0] === prev) {
        shuffled.push(shuffled.shift()!)
      }

      items.push(...shuffled)
      prev = items[items.length - 1] ?? ''
    }

    items.push(result.value)

    return items
  })

  const panelStyle = computed(() => {
    const { name, text, background, accent } = props.settings.color

    return {
      '--pc-name': name,
      '--pc-text': text,
      '--pc-bg': background,
      '--pc-accent': accent,
    }
  })
</script>

<style scoped>
  .reel-panel {
    --reel-row-height: 5rem; /* 長文は2行まで折り返せる高さ */

    background: linear-gradient(
      160deg,
      color-mix(in srgb, var(--pc-bg) 94%, transparent),
      color-mix(in srgb, var(--pc-name) 90%, transparent) 55%,
      color-mix(in srgb, var(--pc-accent) 92%, transparent)
    );
    box-shadow:
      0 12px 28px rgb(0 0 0 / 0.4),
      inset 0 0 32px rgb(255 255 255 / 0.14);
    text-shadow: 0 2px 3px rgb(0 0 0 / 0.55);
  }

  /* 1行分だけ見せ、上下をフェードさせる */
  .reel-window {
    mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);
  }

  .reel-strip {
    animation: reel-spin 2.6s cubic-bezier(0.12, 0.7, 0.15, 1) forwards;
  }

  @keyframes reel-spin {
    0% {
      transform: translateY(0);
      filter: blur(3px);
    }

    70% {
      filter: blur(2px);
    }

    100% {
      transform: translateY(calc(var(--steps) * var(--reel-row-height) * -1));
      filter: blur(0);
    }
  }
</style>
