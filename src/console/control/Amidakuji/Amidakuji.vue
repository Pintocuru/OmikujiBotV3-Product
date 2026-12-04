<!-- products/src/console/control/Amidakuji/Amidakuji.vue -->
<!-- あみだくじの操作専用パネル。募集・景品・表示コンポーネントの選択・抽選の確定までを行い、発表の演出は OBS 側の UI (AmidakujiUi) が持つ -->
<template>
  <div class="flex flex-col">
    <AmidakujiStatusBar />

    <main class="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4">
      <!-- 確定後は、確定した結果を見せる (募集の設定は、「もう一度」で戻る) -->
      <ResultList v-if="phase === 'drawn'" />

      <div
        class="grid items-start gap-4 md:grid-cols-2"
        :class="phase === 'drawn' ? 'pointer-events-none opacity-60' : ''"
      >
        <PlayersSection />
        <div class="flex flex-col gap-4">
          <PrizesSection />
          <DisplaySection />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
  import AmidakujiStatusBar from './components/AmidakujiStatusBar.vue'
  import ResultList from './components/ResultList.vue'
  import PlayersSection from './components/setup/PlayersSection.vue'
  import PrizesSection from './components/setup/PrizesSection.vue'
  import DisplaySection from './components/setup/DisplaySection.vue'
  import { createAmidakujiContext, provideAmidakuji } from './composables/useAmidakujiContext'

  // 状態は composable に集め、子コンポーネントは inject で受け取る
  const ctx = createAmidakujiContext()
  provideAmidakuji(ctx)

  const { phase } = ctx
</script>
