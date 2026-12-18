<!-- products/src/ui/user/AmidakujiUi/components/RecruitingBoard.vue -->
<!-- 募集中の表示: 参加者の顔ぶれ (名前・アイコン) と人数 -->
<template>
  <div
    class="relative rounded-2xl border-2 p-4"
    :style="{ borderColor: color.accent, background: color.background, color: color.text }"
  >
    <div class="mb-3 text-center">
      <h2 v-if="label" class="text-2xl font-bold" :style="{ color: color.name }">{{ label }}</h2>
      <div class="mt-1 flex items-center justify-center gap-2 text-base font-bold">
        <Users class="h-5 w-5" :style="{ color: color.accent }" />
        <span>{{ $t('uiSettings.amidakujiUi.recruiting.count', { count: participantCount }) }}</span>
      </div>
    </div>

    <p v-if="participantCount === 0" class="py-4 text-center text-sm opacity-60">
      {{ $t('uiSettings.amidakujiUi.recruiting.empty') }}
    </p>
    <ul v-else class="flex flex-wrap justify-center gap-3">
      <li v-for="p in shown" :key="p.userId" class="flex w-16 flex-col items-center gap-1">
        <img
          :src="p.iconUrl || getAvatarUrl(p.name || 'Anonymous')"
          :alt="p.name"
          class="h-12 w-12 rounded-full object-cover ring-2"
          :style="{ '--tw-ring-color': color.accent }"
        />
        <span class="w-full truncate text-center text-xs" :style="{ color: color.name }">{{ p.name }}</span>
      </li>
      <li v-if="hiddenCount > 0" class="flex w-16 items-center justify-center text-sm font-bold">+{{ hiddenCount }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Users } from '@lucide/vue'
  import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'
  import type { CharacterColorType } from '@/types/OmikujiData'
  import type { AmidakujiParticipantType } from '@product/types/ui'

  /** 画面に並べる参加者の最大数 (残りは「+N」) */
  const SHOW_MAX = 24

  const props = defineProps<{
    participants: AmidakujiParticipantType[]
    participantCount: number
    label: string
    color: CharacterColorType
  }>()

  const shown = computed(() => props.participants.slice(0, SHOW_MAX))
  const hiddenCount = computed(() => Math.max(0, props.participantCount - shown.value.length))
</script>
