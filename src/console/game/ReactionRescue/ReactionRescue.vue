<!-- products/src/console/game/ReactionRescue/ReactionRescue.vue -->
<!-- リアクションレスキュー: リアクションの棒人間を下で受けて、上へ打ち返して得点にする。落とすと爆発してライフが減る -->
<template>
  <div class="flex h-screen flex-col bg-neutral text-neutral-content">
    <ReactionRescueTopBar
      :hp="hud.hp"
      :score="hud.score"
      :elapsed="hud.elapsed"
      :running="phase === 'running'"
      :reactionStatus="reactionStatus"
      @abort="abort"
      @reconnect="connectReactions"
    />

    <main class="relative min-h-0 grow">
      <ReactionRescueField :source="stageSource" />

      <ReactionRescueMenu v-if="phase === 'idle'" :reactionStatus="reactionStatus" @start="start" />

      <ReactionRescueResult
        v-if="phase === 'over'"
        :score="hud.score"
        :elapsed="hud.elapsed"
        :mode="mode"
        :recordStatus="recordStatus"
        :recordError="recordError"
        @again="start(mode)"
        @toMenu="toMenu"
        @retryRecord="record"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
  import ReactionRescueField from './components/ReactionRescueField.vue'
  import ReactionRescueMenu from './components/ReactionRescueMenu.vue'
  import ReactionRescueResult from './components/ReactionRescueResult.vue'
  import ReactionRescueTopBar from './components/ReactionRescueTopBar.vue'
  import { useReactionRescue } from './composables/useReactionRescue'

  const {
    phase,
    mode,
    hud,
    reactionStatus,
    recordStatus,
    recordError,
    stageSource,
    start,
    abort,
    toMenu,
    record,
    connectReactions,
  } = useReactionRescue()
</script>
