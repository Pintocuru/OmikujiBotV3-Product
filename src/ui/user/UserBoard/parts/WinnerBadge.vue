<!-- products/src/ui/user/UserBoard/parts/WinnerBadge.vue -->
<!-- 優勝のバッジ (金色のグラデーションと、緩やかな脈動。縮小表示でも目立つ大きさにしない) -->
<template>
  <span class="winner-badge inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-bold">
    <Trophy class="h-3 w-3" aria-hidden="true" />
    <span class="whitespace-nowrap">{{ t('uiComponents.userBoard.winner') }}</span>
  </span>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Trophy } from 'lucide-vue-next'

  const { t } = useI18n()
</script>

<style scoped>
  .winner-badge {
    background: linear-gradient(135deg, #f6d365, #fda085);
    color: #3f2d00;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.4);
  }

  /* 緩やかな脈動 (優勝を光らせる) */
  @media (prefers-reduced-motion: no-preference) {
    .winner-badge {
      animation: winner-pulse 2.4s ease-in-out infinite;
    }
  }

  @keyframes winner-pulse {
    0%,
    100% {
      box-shadow: 0 0 4px rgba(250, 204, 21, 0.5);
    }
    50% {
      box-shadow: 0 0 14px rgba(250, 204, 21, 0.9);
    }
  }
</style>
