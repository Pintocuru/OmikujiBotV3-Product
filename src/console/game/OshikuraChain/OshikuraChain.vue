<!-- products/src/console/game/OshikuraChain/OshikuraChain.vue -->
<!-- おしくらチェイン: コメントのアイコンや文字を WASD で盤面の外へ押し出し、連鎖で残り時間を増やす -->
<template>
  <div class="flex h-screen flex-col bg-neutral text-neutral-content" :class="{ 'low-time-frame': lowTimeWarning }">
    <OshikuraChainTopBar
      :phase="phase"
      :state="state"
      :config="activeConfig"
      :commentStatus="commentStatus"
      :getClock="getClock"
      @toggle="toggleMenu"
      @abort="abort"
      @reconnect="connectComments"
    />

    <main class="relative min-h-0 grow">
      <OshikuraChainField :source="stageSource" />

      <div v-if="showLowTimeBanner" class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        <span class="text-5xl font-black text-error drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          {{ t('oshikuraChain.lowTimeWarning') }}
        </span>
      </div>

      <div v-if="countdown !== null" class="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
        <span class="text-8xl font-black text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)]">
          {{ countdown === 0 ? t('oshikuraChain.go') : countdown }}
        </span>
      </div>

      <div v-if="showBossRushBanner" class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
        <span class="text-5xl font-black text-warning drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          {{ t('oshikuraChain.bossRush') }}
        </span>
      </div>

      <!-- タイトル画面 -->
      <OshikuraChainTitle v-if="phase === 'idle' && !showMenu" @openMenu="showMenu = true" />

      <!-- メニュー -->
      <OshikuraChainMenu
        v-if="phase === 'idle' && showMenu"
        :draft="configStore.draft"
        :online="configStore.online.value"
        :commentStatus="commentStatus"
        :loadError="configStore.loadError.value"
        :saveError="configStore.saveError.value"
        @start="start"
        @startWithAuto="startWithAuto"
        @close="showMenu = false"
        @difficulty="configStore.setDifficulty"
        @gameMode="configStore.setGameMode"
        @commentSource="configStore.setCommentSource"
        @language="setLanguage"
        @customWords="useCustomWords"
      />

      <!-- リザルト -->
      <OshikuraChainResult
        v-if="phase === 'over' && state"
        :state="state"
        :ranking="ranking"
        :recordStatus="recordStatus"
        :recordError="recordError"
        @again="start"
        @toMenu="toMenu"
        @retryRecord="record"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
  import OshikuraChainField from './components/OshikuraChainField.vue'
  import OshikuraChainTitle from './components/OshikuraChainTitle.vue'
  import OshikuraChainMenu from './components/OshikuraChainMenu.vue'
  import OshikuraChainResult from './components/OshikuraChainResult.vue'
  import OshikuraChainTopBar from './components/OshikuraChainTopBar.vue'
  import { useGameI18n } from './i18n'
  import { useOshikuraChain } from './composables/useOshikuraChain'
  import type { OshikuraChainStageSource } from './render/OshikuraChainStage'

  const { t } = useGameI18n()
  const {
    phase,
    showMenu,
    lowTimeWarning,
    showLowTimeBanner,
    showBossRushBanner,
    countdown,
    state,
    activeConfig,
    ranking,
    commentStatus,
    recordStatus,
    recordError,
    configStore,
    getClock,
    drainEvents,
    start,
    startWithAuto,
    abort,
    toMenu,
    toggleMenu,
    setLanguage,
    useCustomWords,
    record,
    connectComments,
  } = useOshikuraChain()

  // 盤面 (Excalibur) が毎フレーム読み取る窓口。読み取り専用で、ゲームには何も返さない
  const stageSource: OshikuraChainStageSource = {
    getState: () => state.value,
    getConfig: () => activeConfig.value,
    getClock,
    drainEvents,
  }
</script>

<style scoped>
  /* 残り 1 分の警告: window の最も外側の枠を赤く点滅させる (内側の影で描き、レイアウトをずらさない)。
     周期 2 秒 (0.5Hz)。光過敏への配慮で、1 秒に 3 回を超える点滅にしない */
  .low-time-frame {
    animation: low-time-blink 2s ease-in-out infinite;
  }
  @keyframes low-time-blink {
    0%,
    100% {
      box-shadow: inset 0 0 0 4px rgb(239 68 68 / 0.95);
    }
    50% {
      box-shadow: inset 0 0 0 4px rgb(239 68 68 / 0.25);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .low-time-frame {
      animation: none;
      box-shadow: inset 0 0 0 4px rgb(239 68 68 / 0.95);
    }
  }
</style>
