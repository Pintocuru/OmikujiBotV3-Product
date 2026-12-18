<!-- products/src/ui/user/CampFesta/components/standard/FesComments.vue -->
<!-- 属性(タグ値)ごとのグループ表示: アイコン横1列 + 最新コメントのフリップ(10秒で消える) -->
<template>
  <div class="flex items-start gap-4 p-4">
    <div v-for="(value, i) in settings.values" :key="i" class="min-w-0 flex-1">
      <!-- 属性が付いたユーザーのアイコン(横1列、はみ出す分は表示しない) -->
      <div class="flex flex-nowrap items-center gap-1 overflow-hidden">
        <img
          v-for="entry in userLists?.[i] ?? []"
          :key="entry.key"
          :src="entry.profileImage"
          :alt="entry.userName"
          :title="entry.userName"
          class="h-8 w-8 shrink-0 rounded-full"
        />
        <span class="badge badge-neutral shrink-0">{{ userLists?.[i]?.length ?? 0 }}</span>
      </div>

      <!-- 属性ごとの最新コメント(フリップ表示、10秒で消える) -->
      <div v-if="visible[i]" :key="visible[i]!.key" class="fes-flip mt-2 rounded-box bg-base-200 p-3 shadow">
        <div class="flex items-center gap-2">
          <img
            v-if="visible[i]!.profileImage"
            :src="visible[i]!.profileImage"
            alt=""
            class="h-6 w-6 shrink-0 rounded-full"
          />
          <span class="truncate text-sm font-bold">{{ visible[i]!.userName }}</span>
        </div>
        <p class="mt-1 wrap-break-word">{{ visible[i]!.comment }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onUnmounted, ref, watch } from 'vue'
  import type { CampEntry } from '../../scripts/campLists'
  import type { CampFestaType } from '@product/types/ui'

  const props = defineProps<{
    lists: CampEntry[][]
    userLists?: CampEntry[][]
    commentLists?: CampEntry[][]
    settings: CampFestaType
  }>()

  /** コメントの表示時間 */
  const COMMENT_SHOW_MS = 10_000

  // グループごとに表示中のコメント。新しいコメントが来たら即差し替え、タイマーは差し替え時点から
  const visible = ref<(CampEntry | null)[]>([])
  const timers: (ReturnType<typeof setTimeout> | null)[] = []

  function showLatest(index: number) {
    const latest = props.commentLists?.[index]?.[0] ?? null
    if (!latest) return
    if (visible.value[index]?.key === latest.key) return
    // 起動時点で既に10秒以上前のコメントは出さない
    if (latest.timestamp !== undefined && Date.now() - latest.timestamp > COMMENT_SHOW_MS) return
    visible.value[index] = latest
    if (timers[index]) clearTimeout(timers[index]!)
    timers[index] = setTimeout(() => {
      visible.value[index] = null
      timers[index] = null
    }, COMMENT_SHOW_MS)
  }

  watch(
    () => props.commentLists?.map((list) => list[0]?.key),
    () => {
      visible.value.length = props.settings.values.length
      props.settings.values.forEach((_, i) => showLatest(i))
    },
    { immediate: true }
  )

  onUnmounted(() => timers.forEach((timer) => timer && clearTimeout(timer)))
</script>

<style scoped>
  .fes-flip {
    animation: fes-flip-in 0.45s ease-out;
    transform-origin: top center;
  }
  @keyframes fes-flip-in {
    from {
      transform: perspective(600px) rotateX(-90deg);
      opacity: 0;
    }
    to {
      transform: perspective(600px) rotateX(0deg);
      opacity: 1;
    }
  }
</style>
