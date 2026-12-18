<!-- products/src/ui/user/CampFesta/components/standard/SantaHands.vue -->
<!-- サンタの両手: 右にいい子(values[0])・左に悪い子(values[1])。見出しはOBS側で付け足す -->
<template>
  <div class="flex items-start justify-between gap-6 p-4">
    <div
      v-for="side in sides"
      :key="side.id"
      class="flex w-64 flex-col gap-2"
      :class="side.right ? 'items-start' : 'items-start'"
    >
      <section class="santa-panel w-full" :class="`santa-${side.id}`">
        <div class="flex items-center justify-between" :class="{ 'flex-row-reverse': side.right }">
          <Snowflake class="h-5 w-5 opacity-80" aria-hidden="true" />
          <span class="santa-count">{{ lists[side.index]?.length ?? 0 }}</span>
        </div>

        <TransitionGroup
          tag="ul"
          name="santa-list"
          class="relative mt-2 flex max-h-[60vh] flex-col gap-1 overflow-hidden"
        >
          <li
            v-for="entry in lists[side.index]"
            :key="entry.key"
            class="santa-row flex items-center gap-2"
            :class="{ 'flex-row-reverse': side.right }"
          >
            <img
              v-if="entry.profileImage"
              :src="entry.profileImage"
              alt=""
              class="h-7 w-7 shrink-0 rounded-full ring-2 ring-white/80"
            />
            <div class="min-w-0 flex-1" :class="{ 'text-right': side.right }">
              <div class="truncate font-bold">{{ entry.userName }}</div>
              <div v-if="entry.comment" class="truncate text-sm opacity-85">{{ entry.comment }}</div>
            </div>
          </li>
        </TransitionGroup>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { Snowflake } from '@lucide/vue'
  import { getImagePath } from '@/common/AppEnv'
  import type { CampEntry } from '../../scripts/campLists'
  import type { CampFestaType } from '@product/types/ui'

  defineProps<{ lists: CampEntry[][]; settings: CampFestaType }>()

  // 実ファイル: packages/2026-Q4/SantaHands/images/hand-left.webp, hand-right.webp
  // 実行時 URL: images/SantaHands/ (四半期名は URL に含めない)
  const sides = [
    { id: 'bad', index: 1, right: false, emoji: '🫲', image: getImagePath('SantaHands/hand-left.webp') },
    { id: 'good', index: 0, right: true, emoji: '🫱', image: getImagePath('SantaHands/hand-right.webp') },
  ]
  const imageFailed = ref<Record<string, boolean>>({})
</script>

<style scoped>
  /* クリスマスのパネル: 雪の粒 + 上端のキャンディケイン柄。悪い子=赤、いい子=緑 */
  .santa-panel {
    --tone: 21 128 61;
    position: relative;
    overflow: hidden;
    padding: 1.1rem 0.75rem 0.75rem;
    border-radius: 1.25rem;
    color: #fff;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
    border: 2px solid rgb(255 255 255 / 0.75);
    box-shadow:
      0 8px 20px rgb(0 0 0 / 0.35),
      inset 0 0 24px rgb(255 255 255 / 0.12);
  }
  .santa-good {
    --tone: 21 128 61;
    background:
      radial-gradient(rgb(255 255 255 / 0.5) 1.5px, transparent 2px) 0 0 / 28px 28px,
      radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px) 14px 14px / 28px 28px,
      linear-gradient(160deg, rgb(22 101 52 / 0.92), rgb(21 128 61 / 0.88));
  }
  .santa-bad {
    --tone: 185 28 28;
    background:
      radial-gradient(rgb(255 255 255 / 0.5) 1.5px, transparent 2px) 0 0 / 28px 28px,
      radial-gradient(rgb(255 255 255 / 0.35) 1px, transparent 1.5px) 14px 14px / 28px 28px,
      linear-gradient(160deg, rgb(127 29 29 / 0.92), rgb(185 28 28 / 0.88));
  }
  .santa-panel::before {
    content: '';
    position: absolute;
    inset: 0 0 auto 0;
    height: 8px;
    background: repeating-linear-gradient(-45deg, #fff 0 8px, rgb(var(--tone)) 8px 16px);
  }
  .santa-count {
    border-radius: 9999px;
    padding: 0 0.7rem;
    font-weight: 700;
    line-height: 1.6rem;
    color: rgb(var(--tone));
    text-shadow: none;
    background: #fff;
  }
  .santa-row {
    padding: 0.2rem 0.5rem;
    border-radius: 9999px;
    background: rgb(255 255 255 / 0.15);
  }

  /* 新しい人は上からぽんと弾んで入る。他の行はすっと下がる */
  .santa-list-enter-active {
    transition:
      transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
      opacity 0.3s ease-out;
  }
  .santa-list-leave-active {
    position: absolute;
    left: 0;
    right: 0;
    transition:
      transform 0.25s ease-in,
      opacity 0.25s ease-in;
  }
  .santa-list-move {
    transition: transform 0.4s ease;
  }
  .santa-list-enter-from {
    opacity: 0;
    transform: translateY(-20px) scale(0.85);
  }
  .santa-list-leave-to {
    opacity: 0;
    transform: scale(0.9);
  }
</style>
