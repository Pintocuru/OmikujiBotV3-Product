<!-- products/src/ui/user/AmidakujiUi/components/standard/ShrineOmikuji.vue -->
<!-- 神社・おみくじをモチーフに、当たりを引いた人全員を、景品名を主役にして発表する -->
<template>
  <div
    class="relative rounded-xl border-4 px-4 pb-4 pt-6"
    :style="{ borderColor: color.accent, background: color.background, color: color.text }"
  >
    <!-- 鳥居の笠木のような、朱色の帯 -->
    <div
      class="pointer-events-none absolute -top-3 left-2 right-2 h-3 rounded-sm"
      :style="{ background: color.accent }"
    />

    <!-- 見出し -->
    <div v-if="label" class="mb-4 text-center">
      <div class="flex items-center justify-center gap-2">
        <Bell class="h-5 w-5" :style="{ color: color.accent }" />
        <h2 class="text-2xl font-bold" :style="{ color: color.name }">{{ label }}</h2>
        <Bell class="h-5 w-5" :style="{ color: color.accent }" />
      </div>
      <!-- しめ縄のような区切り -->
      <div
        class="mx-auto mt-2 h-1 w-40 rounded-full"
        :style="{ background: `repeating-linear-gradient(90deg, ${color.accent} 0 8px, transparent 8px 12px)` }"
      />
    </div>

    <!-- 発表前 -->
    <div v-if="waiting" class="flex min-h-[160px] items-center justify-center">
      <div class="text-center opacity-60">
        <Bell class="mx-auto mb-3 h-14 w-14 animate-pulse" :style="{ color: color.accent }" />
        <p class="text-sm">{{ $t('uiSettings.amidakujiUi.waiting') }}</p>
      </div>
    </div>

    <!-- 当選者なし -->
    <div v-else-if="users.length === 0" class="py-8 text-center opacity-60">
      <Users class="mx-auto mb-3 h-12 w-12" />
      <p class="text-base">{{ $t('uiSettings.amidakujiUi.shrineOmikuji.noUsers') }}</p>
    </div>

    <!-- おみくじの札: 景品名を大きく、当選者はその下に -->
    <ul v-else :key="drawKey" class="flex flex-wrap items-stretch justify-center gap-4">
      <li
        v-for="(user, index) in users"
        :key="user.userId || user.userName"
        v-motion
        :initial="{ opacity: 0, y: -40, scaleY: 0.6 }"
        :enter="{ opacity: 1, y: 0, scaleY: 1, transition: { duration: 700, type: 'spring', stiffness: 90 } }"
        class="w-44"
      >
        <div
          class="flex h-full flex-col items-center rounded-md border-2 px-3 pb-3 pt-2 shadow-lg"
          :style="{ borderColor: color.accent, background: color.background }"
        >
          <div class="flex items-center gap-1 text-[10px] tracking-[0.3em]" :style="{ color: color.accent }">
            <Sparkles class="h-3 w-3" />
            {{ $t('uiSettings.amidakujiUi.shrineOmikuji.winner') }}
            <Sparkles class="h-3 w-3" />
          </div>
          <div
            class="my-2 flex min-h-[3.5rem] w-full items-center justify-center break-words text-center text-2xl font-black leading-tight"
            :style="{ color: color.name }"
          >
            {{ prizes?.[index] || $t('uiSettings.amidakujiUi.shrineOmikuji.noPrize') }}
          </div>
          <div class="h-px w-full" :style="{ background: color.accent, opacity: 0.5 }" />
          <img
            :src="user.profileImage || getAvatarUrl(user.userName || 'Anonymous')"
            :alt="user.userName"
            class="mt-2 h-12 w-12 rounded-full object-cover ring-2"
            :style="{ '--tw-ring-color': color.accent }"
          />
          <div class="mt-1 w-full truncate text-center text-sm font-bold">{{ user.userName }}</div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { Bell, Sparkles, Users } from '@lucide/vue'
  import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'
  import type { UserNameType } from '@/types/OmikenComment'
  import type { CharacterColorType } from '@/types/OmikujiData'

  defineProps<{
    users: UserNameType[]
    /** users と同じ並びの景品名 (なければ「当選」のみ) */
    prizes?: (string | undefined)[]
    label: string
    color: CharacterColorType
    drawKey: number
    waiting: boolean
  }>()
</script>
