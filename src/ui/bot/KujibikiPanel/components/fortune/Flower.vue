<!-- products/src/ui/bot/KujibikiPanel/components/fortune/Flower.vue -->
<template>
  <div class="relative flex items-center justify-center">
    <!-- レターカード -->
    <div class="relative w-xs bg-white rounded-lg shadow-lg border border-[#e8d5c4] overflow-hidden">
      <!-- コンテンツ -->
      <div class="relative p-4 flex flex-col gap-4">
        <!-- ヘッダー(文字は使わず、花の飾り) -->
        <div class="flex items-center justify-center border-b border-[#e8d5c4] pb-3" aria-hidden="true">
          <Flower2 class="text-[#8b6b55]" :size="22" />
        </div>

        <!-- 運勢タイトル（result） -->
        <div v-if="currentResult" class="text-center py-1">
          <span class="font-serif text-4xl font-bold text-[#5d3a28]">
            {{ currentResult }}
          </span>
        </div>

        <!-- メインメッセージ -->
        <div class="flex items-center justify-center">
          <p class="text-lg leading-relaxed text-[#4a3525] text-center wrap-break-word">
            {{ currentDetail || '--' }}
          </p>
        </div>

        <!-- サブ(subResult: 見出し / subDetail: 本文) -->
        <div
          v-if="currentSubResult || currentSubDetail"
          class="flex flex-col items-center gap-1 border-t border-dashed border-[#e8d5c4] pt-3"
        >
          <span v-if="currentSubResult" class="font-serif text-xl font-medium tracking-wide text-[#8b6b55]">
            {{ currentSubResult }}
          </span>
          <p v-if="currentSubDetail" class="text-base leading-relaxed text-[#4a3525] text-center wrap-break-word">
            {{ currentSubDetail }}
          </p>
        </div>

        <!-- ユーザー名 -->
        <div v-if="currentName" class="text-right border-t border-dashed border-[#e8d5c4] pt-2">
          <span class="text-[#8b6b55]">{{ currentName }} 様</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { Flower2 } from '@lucide/vue'
  import { BotMessageBubbleType } from '@/types/generator'

  const props = defineProps<{
    messages: BotMessageBubbleType[]
  }>()

  const current = computed(() => props.messages[0])
  const currentName = computed(() => current.value?.user?.userName ?? null)
  const currentResult = computed(() => current.value?.slots?.result ?? null)
  const currentDetail = computed(() => current.value?.slots?.detail ?? null)
  const currentSubResult = computed(() => current.value?.slots?.subResult ?? null)
  const currentSubDetail = computed(() => current.value?.slots?.subDetail ?? null)
</script>
