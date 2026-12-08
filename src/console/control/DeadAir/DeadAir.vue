<!-- products/src/console/control/DeadAir/DeadAir.vue -->
<!-- デッドエアの進行・操作パネル。残り時間・ライフの進行、カウンターに応じた回復、手動の操作 (復活を含む) を行い、表示は OBS 側の UI (DeadAir) が持つ -->
<template>
  <div class="flex flex-col">
    <DeadAirStatusBar />

    <main class="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4">
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <div class="flex flex-col gap-4">
          <DeadAirStatusPanel />
          <DeadAirControls />
        </div>
        <div class="flex flex-col gap-4">
          <DeadAirCounters />
          <DeadAirSettings />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
  import DeadAirStatusBar from './components/DeadAirStatusBar.vue'
  import DeadAirStatusPanel from './components/DeadAirStatusPanel.vue'
  import DeadAirControls from './components/DeadAirControls.vue'
  import DeadAirCounters from './components/DeadAirCounters.vue'
  import DeadAirSettings from './components/setup/DeadAirSettings.vue'
  import { createDeadAirContext, provideDeadAir } from './composables/useDeadAirContext'

  // 状態は composable に集め、子コンポーネントは inject で受け取る
  provideDeadAir(createDeadAirContext())
</script>
