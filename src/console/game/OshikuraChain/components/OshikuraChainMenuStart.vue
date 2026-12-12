<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenuStart.vue -->
<!-- メニューのスタート。配信モードでコメントを受信できていないときは、押したときに警告して、オートでの開始を案内する -->
<template>
  <div v-if="showLiveWarning" class="alert alert-warning mt-5 shrink-0 flex-col items-stretch gap-3 py-3">
    <p class="text-sm font-semibold">
      {{
        commentStatus === 'connecting'
          ? t('oshikuraChain.menu.liveWarningConnecting')
          : t('oshikuraChain.menu.liveWarningError')
      }}
    </p>
    <div class="flex flex-wrap justify-center gap-2">
      <button type="button" class="btn btn-primary btn-sm" @click="emit('startWithAuto')">
        {{ t('oshikuraChain.menu.startWithAuto') }}
      </button>
      <button type="button" class="btn btn-outline btn-sm" @click="emit('start')">
        {{ t('oshikuraChain.menu.startAnyway') }}
      </button>
      <button type="button" class="btn btn-ghost btn-sm" @click="liveWarningRequested = false">
        {{ t('oshikuraChain.menu.cancelStart') }}
      </button>
    </div>
  </div>

  <div v-else class="mt-5 flex shrink-0 flex-wrap items-center justify-center gap-2">
    <button type="button" class="btn btn-primary" @click="onStart">{{ startLabel }}</button>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useGameI18n } from '../i18n'
  import type { CommentStatus } from '../composables/useOshikuraChain'
  import {
    DIFFICULTY_PROFILES,
    type CommentSource,
    type DifficultyLevel,
    type GameMode,
  } from '../scripts/oshikuraChainConfig'

  const props = defineProps<{
    gameMode: GameMode
    difficulty: DifficultyLevel
    commentSource: CommentSource
    commentStatus: CommentStatus
  }>()
  const emit = defineEmits<{
    start: []
    startWithAuto: []
  }>()
  const { t } = useGameI18n()

  const startLabel = computed(() => {
    const style = t(`oshikuraChain.menu.styles.${props.difficulty}`)
    return props.gameMode === 'timeAttack'
      ? t('oshikuraChain.menu.startTimeAttack', { style })
      : t('oshikuraChain.menu.start', { style, minutes: DIFFICULTY_PROFILES[props.difficulty].estimatedMinutes })
  })

  // 配信モードでコメントを受信できていない (接続中を含む) まま始めると、ことばが降らない。開始時に警告して、オートを案内する
  const liveWarningRequested = ref(false)
  const needsLiveWarning = computed(() => props.commentSource === 'live' && props.commentStatus !== 'ready')
  const showLiveWarning = computed(() => liveWarningRequested.value && needsLiveWarning.value)
  // 受信できる状態になったら、押した記録を消す (残すと、あとで切断されたときに、押していないのに警告が出る)
  watch(needsLiveWarning, (needs) => {
    if (!needs) liveWarningRequested.value = false
  })

  const onStart = () => {
    if (needsLiveWarning.value) liveWarningRequested.value = true
    else emit('start')
  }
</script>
