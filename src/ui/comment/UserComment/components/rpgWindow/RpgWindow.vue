<!-- products/src/ui/comment/UserComment/components/rpgWindow/RpgWindow.vue -->
<!-- 全コメントを、青いRPGウィンドウに新しい順で表示する -->
<template>
  <div class="absolute inset-0 p-1">
    <div class="rpg-window h-full w-full overflow-hidden px-4 py-3">
      <TransitionGroup name="rpg-comment" tag="div" class="flex flex-col gap-3">
        <div v-for="(entry, index) in entries" :key="entry.id" class="rpg-line relative">
          <div class="flex items-center gap-2">
            <img
              v-if="entry.profileImage"
              :src="entry.profileImage"
              alt=""
              class="h-8 w-8 shrink-0 rounded-full border border-white/70 object-cover"
            />
            <div
              v-else
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/70 bg-black/30 text-sm text-white"
            >
              ◆
            </div>
            <div class="rpg-name min-w-0 text-base font-bold text-sky-200">
              ◆{{ entry.name }}<span v-if="entry.tags.length > 0">（{{ entry.tags.join('・') }}）</span>
            </div>
          </div>
          <div class="rpg-text wrap-break-word pl-10 text-lg leading-snug">{{ entry.comment }}</div>
          <span v-if="index === 0" class="rpg-cursor">▼</span>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { UserCommentEntry } from '@/ui/comment/UserComment/scripts/userCommentEntries'

  defineProps<{ entries: UserCommentEntry[] }>()
</script>

<style scoped>
  /* 青のグラデーション + 白い縁 + 内側の細線(定番のウィンドウ) */
  .rpg-window {
    background: linear-gradient(180deg, #1c2c9a 0%, #0a1350 100%);
    border: 3px solid #f4f4f4;
    border-radius: 10px;
    box-shadow:
      0 0 0 3px #15153a,
      inset 0 0 0 2px #7f8fd8,
      0 8px 16px rgba(0, 0, 0, 0.5);
  }

  .rpg-text,
  .rpg-name {
    text-shadow: 1px 1px 0 #000;
  }
  .rpg-text {
    color: #fff;
    letter-spacing: 0.06em;
  }

  /* 最新コメントの「次へ」マーク */
  .rpg-cursor {
    position: absolute;
    right: 2px;
    bottom: 2px;
    color: #fff;
    font-size: 0.85rem;
    text-shadow: 1px 1px 0 #000;
    animation: rpg-blink 1s steps(1, end) infinite;
  }
  @keyframes rpg-blink {
    50% {
      opacity: 0;
    }
  }

  .rpg-comment-enter-active,
  .rpg-comment-leave-active,
  .rpg-comment-move {
    transition:
      opacity 0.25s ease,
      transform 0.25s ease;
  }
  .rpg-comment-enter-from {
    opacity: 0;
    transform: translateY(-8px);
  }
  .rpg-comment-leave-to {
    opacity: 0;
  }
</style>
