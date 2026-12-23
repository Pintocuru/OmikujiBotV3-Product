<!-- products/src/ui/user/CampFesta/components/season/RatingCheck.vue -->
<!-- 格付けチェック: 1つ目は豪華、最後(2つ以上のとき)はボロボロ。グループ数に応じて階級を割り当てる。見出しはOBS側で付け足す -->
<template>
  <div class="flex h-full items-stretch justify-between gap-6 p-4">
    <section
      v-for="(value, i) in settings.values"
      :key="i"
      class="rate-panel flex min-w-0 flex-1 flex-col"
      :class="`rate-${tiers[i]}`"
    >
      <div class="flex items-center justify-between px-3 pt-3">
        <component :is="tierIcon[tiers[i]]" class="rate-mark h-6 w-6" aria-hidden="true" />
        <span class="rate-count">{{ lists[i]?.length ?? 0 }}</span>
      </div>

      <TransitionGroup
        tag="ul"
        name="rate-list"
        class="relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-3"
      >
        <li v-for="entry in lists[i]" :key="entry.key" class="rate-row flex items-center gap-2">
          <img
            v-if="entry.profileImage"
            :src="entry.profileImage"
            alt=""
            class="rate-icon h-8 w-8 shrink-0 rounded-full"
          />
          <div class="min-w-0 flex-1">
            <div class="truncate font-bold">{{ displayName(entry, tiers[i]) }}</div>
            <div v-if="entry.comment" class="truncate text-sm opacity-85">{{ entry.comment }}</div>
          </div>
        </li>
      </TransitionGroup>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Crown, Meh, Skull, Star } from '@lucide/vue'
  import type { CampEntry } from '../../scripts/campLists'
  import { getRatingTier, type RatingTier } from '../../scripts/ratingTiers'
  import type { CampFestaType } from '@product/types/ui'

  const props = defineProps<{ lists: CampEntry[][]; settings: CampFestaType }>()

  const tiers = computed(() => props.settings.values.map((_, i) => getRatingTier(i, props.settings.values.length)))
  const tierIcon = { luxury: Crown, fine: Star, shabby: Meh, ruined: Skull } satisfies Record<RatingTier, unknown>
  const suffix = { luxury: '様', fine: 'さん', shabby: 'ちゃん', ruined: '' } satisfies Record<RatingTier, string>
  function displayName(entry: CampEntry, tier: RatingTier) {
    if (tier === 'ruined' && entry.zakoshiName) return entry.zakoshiName
    return `${entry.userName}${suffix[tier]}`
  }
</script>

<style scoped>
  .rate-panel {
    position: relative;
    overflow: hidden;
    border-radius: 1rem;
  }
  .rate-count {
    border-radius: 9999px;
    padding: 0 0.7rem;
    font-weight: 700;
    line-height: 1.6rem;
  }
  .rate-row {
    padding: 0.25rem 0.6rem;
    border-radius: 9999px;
  }

  /* 豪華: 金のグラデーション + 光が流れる + 金縁のアイコン */
  .rate-luxury {
    color: #3b2800;
    border: 3px solid #fde68a;
    background: linear-gradient(145deg, #fff3b0 0%, #f5c542 35%, #b8860b 70%, #f9e27d 100%);
    box-shadow:
      0 0 28px rgb(250 204 21 / 0.85),
      0 10px 24px rgb(0 0 0 / 0.4),
      inset 0 0 22px rgb(255 255 255 / 0.55);
  }
  .rate-luxury::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.65) 50%, transparent 65%);
    background-size: 250% 100%;
    animation: rate-shine 3.5s linear infinite;
  }
  .rate-luxury .rate-mark {
    color: #7a4b00;
    filter: drop-shadow(0 0 4px #fff7c2);
  }
  .rate-luxury .rate-count {
    color: #fff7c2;
    background: linear-gradient(#b8860b, #7a4b00);
  }
  .rate-luxury .rate-row {
    background: linear-gradient(90deg, rgb(255 255 255 / 0.7), rgb(255 255 255 / 0.3));
    box-shadow: 0 1px 4px rgb(122 75 0 / 0.4);
  }
  .rate-luxury .rate-icon {
    box-shadow:
      0 0 0 2px #fde047,
      0 0 8px #facc15;
  }

  /* 普通: 落ち着いた上品な紺 */
  .rate-fine {
    color: #fff;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.5);
    border: 2px solid rgb(203 213 225);
    background: linear-gradient(160deg, #475569, #1e293b);
    box-shadow: 0 8px 18px rgb(0 0 0 / 0.35);
  }
  .rate-fine .rate-mark {
    color: #cbd5e1;
  }
  .rate-fine .rate-count {
    color: #1e293b;
    background: #e2e8f0;
  }
  .rate-fine .rate-row {
    background: rgb(255 255 255 / 0.12);
  }
  .rate-fine .rate-icon {
    box-shadow: 0 0 0 2px #cbd5e1;
  }

  /* 質素: くすんだ茶色。飾りなし */
  .rate-shabby {
    color: #e7dcc8;
    border: 2px dashed #8a7a5c;
    background: linear-gradient(160deg, #6b5d45, #4a3f2e);
    box-shadow: 0 4px 10px rgb(0 0 0 / 0.35);
  }
  .rate-shabby .rate-mark {
    color: #a8977a;
  }
  .rate-shabby .rate-count {
    color: #4a3f2e;
    background: #b5a58a;
  }
  .rate-shabby .rate-row {
    background: rgb(0 0 0 / 0.2);
  }
  .rate-shabby .rate-icon {
    filter: sepia(0.6) saturate(0.7);
  }

  /* ボロボロ: 灰色の染み・ひび割れ・破れた下端・傾いた行・色あせたアイコン */
  .rate-ruined {
    color: #b8b2a7;
    border: 2px dotted #5b564d;
    background:
      linear-gradient(115deg, transparent 48%, rgb(0 0 0 / 0.55) 49%, transparent 50.5%) 30% 0 / 60% 40% no-repeat,
      linear-gradient(70deg, transparent 52%, rgb(0 0 0 / 0.45) 53%, transparent 54.5%) 80% 60% / 50% 40% no-repeat,
      radial-gradient(circle at 20% 80%, rgb(0 0 0 / 0.35), transparent 40%),
      linear-gradient(160deg, #57534e, #292524);
    clip-path: polygon(
      0 0,
      100% 2%,
      100% 90%,
      92% 97%,
      84% 92%,
      74% 99%,
      62% 93%,
      52% 100%,
      40% 94%,
      28% 99%,
      16% 93%,
      7% 98%,
      0 92%
    );
    filter: saturate(0.5) brightness(0.85);
  }
  .rate-ruined .rate-mark {
    color: #78716c;
  }
  .rate-ruined .rate-count {
    color: #292524;
    background: #a8a29e;
  }
  .rate-ruined .rate-row {
    background: rgb(0 0 0 / 0.35);
    border: 1px solid rgb(120 113 108 / 0.4);
  }
  .rate-ruined .rate-row:nth-child(odd) {
    rotate: -1.5deg;
  }
  .rate-ruined .rate-row:nth-child(even) {
    rotate: 1.2deg;
    margin-left: 0.4rem;
  }
  .rate-ruined .rate-row:nth-child(3n) {
    margin-right: 0.5rem;
  }
  .rate-ruined .rate-icon {
    filter: grayscale(1) contrast(0.8) brightness(0.8);
  }

  @keyframes rate-shine {
    from {
      background-position: 150% 0;
    }
    to {
      background-position: -100% 0;
    }
  }

  /* 豪華は上から華やかに、ボロボロは力なく落ちる */
  .rate-list-enter-active {
    transition:
      transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
      opacity 0.3s ease-out;
  }
  .rate-list-leave-active {
    position: absolute;
    left: 0.75rem;
    right: 0.75rem;
    transition: opacity 0.25s ease-in;
  }
  .rate-list-move {
    transition: transform 0.4s ease;
  }
  .rate-list-enter-from {
    opacity: 0;
    transform: translateY(-20px) scale(0.9);
  }
  .rate-list-leave-to {
    opacity: 0;
  }
  .rate-ruined .rate-list-enter-from {
    transform: translateY(-6px);
  }

  @media (prefers-reduced-motion: reduce) {
    .rate-luxury::after {
      animation: none;
    }
  }
</style>
