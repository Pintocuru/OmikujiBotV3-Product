<!-- products/src/ui/user/CampFesta/components/standard/FesComments.vue -->
<!-- 陣営(タグ値)ごとのグループ表示: アイコン横1列 + 最新コメントのガラス調フリップ(10秒で消える) -->
<template>
  <div class="flex items-start gap-4 p-4">
    <div v-for="(value, i) in settings.values" :key="i" class="min-w-0 flex-1" :style="{ '--camp': getCampColor(i) }">
      <!-- 陣営のユーザーのアイコン(横1列、はみ出す分は表示しない) -->
      <div class="flex flex-nowrap items-center gap-1 overflow-hidden p-1">
        <img
          v-for="entry in userLists?.[i] ?? []"
          :key="entry.key"
          :src="entry.profileImage"
          :alt="entry.userName"
          :title="entry.userName"
          class="fes-icon h-8 w-8 shrink-0 rounded-full"
        />
        <span class="fes-count shrink-0">{{ userLists?.[i]?.length ?? 0 }}</span>
      </div>

      <!-- 陣営ごとの最新コメント: 中央を軸に回って出て、回って消える -->
      <div class="fes-stage mt-2">
        <Transition name="fes-flip" mode="out-in">
          <div v-if="visible[i]" :key="visible[i]!.key" class="fes-card">
            <div class="relative">
              <div class="flex items-center gap-2">
                <img
                  v-if="visible[i]!.profileImage"
                  :src="visible[i]!.profileImage"
                  alt=""
                  class="h-6 w-6 shrink-0 rounded-full ring-2 ring-white/70"
                />
                <span class="truncate text-sm font-bold">{{ visible[i]!.userName }}</span>
              </div>
              <p v-if="visible[i]!.item" class="mt-1 text-sm opacity-85">{{ visible[i]!.item }}</p>
              <p class="mt-1 wrap-break-word">{{ visible[i]!.comment }}</p>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onUnmounted, ref, watch } from 'vue'
  import type { CampEntry } from '../../scripts/campLists'
  import { getCampColor } from '../../scripts/campColors'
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
  .fes-icon {
    box-shadow:
      0 0 0 2px rgb(var(--camp)),
      0 0 8px rgb(var(--camp) / 0.7);
  }
  .fes-count {
    border-radius: 9999px;
    padding: 0 0.6rem;
    font-size: 0.875rem;
    font-weight: 700;
    line-height: 1.5rem;
    color: #fff;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.55);
    background: rgb(var(--camp));
    box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.5);
  }

  /* 回転の奥行き。カードは中央を軸に回る */
  .fes-stage {
    perspective: 800px;
  }

  /* 透明感のあるガラス調: 陣営色の半透明 + ぼかし + 上面のハイライト */
  .fes-card {
    position: relative;
    padding: 0.75rem 0.9rem;
    border-radius: 1.1rem;
    color: #fff;
    text-shadow: 0 1px 2px rgb(0 0 0 / 0.55);
    background: linear-gradient(
      145deg,
      rgb(255 255 255 / 0.38) 0%,
      rgb(var(--camp) / 0.5) 38%,
      rgb(var(--camp) / 0.34) 100%
    );
    border: 1px solid rgb(255 255 255 / 0.6);
    backdrop-filter: blur(14px) saturate(1.6);
    box-shadow:
      0 10px 28px rgb(var(--camp) / 0.45),
      inset 0 1.5px 0 rgb(255 255 255 / 0.8),
      inset 0 -10px 18px rgb(var(--camp) / 0.35);
  }
  .fes-card::before {
    content: '';
    position: absolute;
    inset: 3px 6px auto 6px;
    height: 42%;
    border-radius: 1rem 1rem 60% 60% / 1rem 1rem 30% 30%;
    background: linear-gradient(to bottom, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0));
    pointer-events: none;
  }

  /* 出るときも消えるときも、中央から回る */
  .fes-flip-enter-active {
    transition:
      transform 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2),
      opacity 0.35s ease-out;
  }
  .fes-flip-leave-active {
    transition:
      transform 0.4s ease-in,
      opacity 0.4s ease-in;
  }
  .fes-flip-enter-from {
    transform: rotateX(-90deg);
    opacity: 0;
  }
  .fes-flip-leave-to {
    transform: rotateX(90deg);
    opacity: 0;
  }
</style>
