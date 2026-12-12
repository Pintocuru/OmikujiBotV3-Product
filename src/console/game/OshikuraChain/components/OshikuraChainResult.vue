<!-- products/src/console/game/OshikuraChain/components/OshikuraChainResult.vue -->
<!-- ゲームオーバーの結果: 生存時間・最大連鎖・押し出した数・時間を生んだ人。ユーザーの得点は変えない (結果は、ゲームログに記録する) -->
<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/55 p-4">
    <div class="rounded-box w-full max-w-md bg-base-100 p-6 text-base-content shadow-2xl">
      <h2 class="text-center text-2xl font-black">{{ title }}</h2>

      <p class="mt-3 text-center">
        <span class="text-xs opacity-70">{{ timeLabel }}</span>
        <span class="ml-2 text-3xl font-black">{{ formatClock(survivalSeconds) }}</span>
      </p>
      <p class="mt-1 text-center text-xs opacity-70">
        {{ t('oshikuraChain.result.bestChain', { count: state.bestChain }) }} /
        {{ t('oshikuraChain.result.removed', { icons: state.removedCount, words: state.removedWordCount }) }}
      </p>

      <p v-if="isTimeAttack && !state.cleared" class="mt-2 text-center text-xs opacity-60">
        {{ t('oshikuraChain.result.timeAttack.notRecorded') }}
      </p>

      <h3 class="mt-4 text-sm font-bold">{{ t('oshikuraChain.result.ranking') }}</h3>
      <ol v-if="top.length" class="mt-2 flex flex-col gap-1.5">
        <li v-for="(c, i) in top" :key="c.userId" class="flex items-center gap-2">
          <span class="w-6 text-center text-lg">{{ MEDALS[i] ?? i + 1 }}</span>
          <UserIcon :src="c.profileImage" :userName="c.userName" />
          <span class="grow truncate font-bold">{{ c.userName }}</span>
          <span class="font-mono text-sm">{{
            t('oshikuraChain.result.seconds', { seconds: Math.round(c.seconds) })
          }}</span>
        </li>
      </ol>
      <p v-else class="mt-2 text-xs opacity-60">{{ t('oshikuraChain.result.none') }}</p>

      <!-- ゲームログへの記録 (自動。失敗したときだけ、再試行できる) -->
      <p v-if="recordStatus === 'saving'" class="mt-3 text-center text-xs opacity-60">
        {{ t('oshikuraChain.record.saving') }}
      </p>
      <p v-else-if="recordStatus === 'saved'" class="mt-3 text-center text-xs opacity-60">
        {{ t('oshikuraChain.record.saved', { streamId }) }}
      </p>
      <p v-else-if="recordStatus === 'error'" class="text-error mt-3 flex items-center justify-center gap-2 text-xs">
        <span class="break-all">{{ t('oshikuraChain.record.error', { message: recordError }) }}</span>
        <button type="button" class="btn btn-xs" @click="emit('retryRecord')">
          {{ t('oshikuraChain.record.retry') }}
        </button>
      </p>

      <div class="mt-5 flex justify-center gap-3">
        <button type="button" class="btn btn-primary" @click="emit('again')">
          {{ t('oshikuraChain.result.again') }}
        </button>
        <button type="button" class="btn btn-ghost" @click="emit('toMenu')">
          {{ t('oshikuraChain.result.toMenu') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useGameI18n } from '../i18n'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import type { Contribution, GameState } from '../scripts/oshikuraChainEngine'
  import { formatClock } from '../scripts/oshikuraChainRecord'
  import type { RecordStatus } from '../composables/useOshikuraChain'

  const props = defineProps<{
    state: GameState
    ranking: Contribution[]
    recordStatus: RecordStatus
    recordError: string
    streamId: string
  }>()
  const emit = defineEmits<{ again: []; toMenu: []; retryRecord: [] }>()
  const { t } = useGameI18n()

  const MEDALS = ['🥇', '🥈', '🥉']
  const TOP_COUNT = 5
  const isTimeAttack = computed(() => props.state.gameMode === 'timeAttack')
  // 耐久: ゲームオーバー / 生存時間。タイムアタック: クリア / クリアタイム (目標に届かずやめたときは、ゲーム終了 / プレイ時間)
  const title = computed(() =>
    !isTimeAttack.value
      ? t('oshikuraChain.result.title')
      : props.state.cleared
        ? t('oshikuraChain.result.timeAttack.cleared')
        : t('oshikuraChain.result.timeAttack.aborted')
  )
  const timeLabel = computed(() =>
    !isTimeAttack.value
      ? t('oshikuraChain.result.survived')
      : props.state.cleared
        ? t('oshikuraChain.result.timeAttack.time')
        : t('oshikuraChain.result.timeAttack.playTime')
  )
  const survivalSeconds = computed(() => props.state.endedAt ?? props.state.elapsed)
  const top = computed(() => props.ranking.filter((c) => Math.round(c.seconds) > 0).slice(0, TOP_COUNT))
</script>
