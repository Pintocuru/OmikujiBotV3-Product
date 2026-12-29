<!-- products/src/console/control/ContestRank/ContestRank.vue -->
<!-- ランクの管理・操作画面 -->
<template>
  <div class="flex flex-col">
    <ConsoleToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />
    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <main v-if="status === 'loading' || status === 'online'" class="mx-auto flex w-full max-w-4xl flex-col gap-3 p-4">
      <!-- エラー時 -->
      <ErrorAlert v-if="settingsSaveFailed">{{ t('contestRank.settingsSaveFailed') }}</ErrorAlert>
      <ErrorAlert v-if="actionError">{{
        t('contestRank.common.operationFailed', { message: actionError })
      }}</ErrorAlert>
      <ErrorAlert v-if="commentFilterError">{{
        t('contestRank.common.operationFailed', { message: commentFilterError })
      }}</ErrorAlert>

      <CommentFilterToggle
        v-if="settings.rule === 'kakuzuke'"
        v-model="commentFilterEnabled"
        :rules="commentFilterRules"
        :rankNames="settings.ranks.map((rank) => rank.name)"
      />

      <!-- タブ: 回答を見ながら移動するため、回答と移動は同じタブに置く。スクロール時は上部に固定する -->
      <div class="sticky top-0 z-20 -mx-4 bg-base-100 px-4 py-2">
        <div role="tablist" class="tabs tabs-box w-fit">
          <button
            v-for="item in TABS"
            :key="item.id"
            type="button"
            role="tab"
            class="tab gap-2"
            :class="{ 'tab-active': tab === item.id }"
            :aria-selected="tab === item.id"
            @click="tab = item.id"
          >
            <component :is="item.icon" class="h-4 w-4" />
            {{ t(`contestRank.tabs.${item.id}`) }}
          </button>
        </div>
      </div>

      <!-- ランク -->
      <RankList
        v-if="tab === 'rank'"
        :ranks="settings.ranks"
        :members="members"
        :totalUsers="users.length"
        :rankedUsers="rankedUsers"
        :resettableUsers="resettableUsers"
        :presets="presets"
        :busy="busy"
        @add="addRankByName"
        @rename="renameRankByName"
        @remove="removeRankByName"
        @reorder="reorderRanks"
        @options="optionsDialog?.open()"
        @setAnswerable="setAnswerable"
        @applyPreset="applyPresetById"
        @resetRanks="confirmResetRanks"
        @selectUser="openMember"
      />

      <!-- 回答・移動 -->
      <template v-else-if="tab === 'answerMove'">
        <!-- 現在の問題(問題セットから読み込んだコピー。「公開」するまで配信画面は変わらない) -->
        <CurrentProblemPanel
          v-if="quiz.current.value || quizPublish.published.value"
          :problem="quiz.current.value"
          :publish="quizPublish"
          @update="quiz.current.value = $event"
          @close="closeProblem"
        />
        <AnswerPanel
          :settings="settings"
          :users="users"
          :answeredCount="answeredCount"
          :busy="busy"
          @resetAnswers="confirmResetAnswers"
          @options="answerOptionsDialog?.open()"
          @selectUser="openMember"
        />
        <JudgePanel
          :rule="settings.rule"
          :undoCount="undoCount"
          :busy="busy"
          :start="startButton"
          @update:rule="settings = { ...settings, rule: $event }"
          @judge="runJudge"
          @start="runStartMigration"
          @undo="undoMigration"
        />
        <!-- 判定ルールがないときだけ、手動の移行を開いておく -->
        <details :key="String(settings.rule)" :open="!settings.rule">
          <summary class="cursor-pointer py-1 text-sm opacity-70">{{ t('contestRank.manualMigration') }}</summary>
          <RankMigration
            :settings="settings"
            :users="users"
            :counts="counts"
            :undoCount="undoCount"
            :busy="busy"
            @migrate="runMigration"
            @undo="undoMigration"
          />
        </details>
      </template>

      <!-- 問題セット管理 -->
      <QuizSetPanel v-else-if="tab === 'quizSets'" :store="quiz" @load="loadProblem" />

      <!-- 履歴 -->
      <HistoryList v-else :history="history" />

      <!-- 個別メンバー管理 -->
      <MemberEditDialog
        ref="memberDialog"
        :user="selectedUser"
        :settings="settings"
        :busy="memberBusy"
        :error="actionError"
        @rank="changeRank"
        @answer="changeAnswer"
        @close="selectedUserId = ''"
      />

      <!-- オプション(ランクの Key は「ランク」の編集から、回答の Key は「回答」から) -->
      <RankOptionsDialog
        ref="optionsDialog"
        :settings="settings"
        @update:rankKey="settings = { ...settings, rankKey: $event }"
      />
      <AnswerOptionsDialog
        ref="answerOptionsDialog"
        :settings="settings"
        @update:answerKey="settings = { ...settings, answerKey: $event }"
        @update:showUnanswerable="settings = { ...settings, showUnanswerable: $event }"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { ArrowLeftRight, History, ListChecks, Trophy } from '@lucide/vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import { countAnswered, groupByRank, resetRankUpdates } from './scripts/contestRank'
  import { useContestRank } from './composables/useContestRank'
  import { useContestRankSettings } from './composables/useContestRankSettings'
  import { useContestRankCommentFilter } from './composables/useContestRankCommentFilter'
  import { contestRankPresets, contestStart } from './presets/contestRankPresets'
  import { useRankDefinitionActions } from './composables/useRankDefinitionActions'
  import { useRankMigrationActions } from './composables/useRankMigrationActions'
  import { useRankResetActions } from './composables/useRankResetActions'
  import { useMemberEditActions } from './composables/useMemberEditActions'
  import CommentFilterToggle from './components/CommentFilterToggle.vue'
  import MemberEditDialog from './components/MemberEditDialog.vue'
  import HistoryList from './components/HistoryList.vue'
  import JudgePanel from './components/JudgePanel.vue'
  import AnswerPanel from './components/AnswerPanel.vue'
  import AnswerOptionsDialog from './components/AnswerOptionsDialog.vue'
  import RankOptionsDialog from './components/RankOptionsDialog.vue'
  import RankList from './components/RankList.vue'
  import RankMigration from './components/RankMigration.vue'
  import CurrentProblemPanel from './components/CurrentProblemPanel.vue'
  import QuizSetPanel from './components/QuizSetPanel.vue'
  import { useQuizProblemSets } from './composables/useQuizProblemSets'
  import { useQuizPublish } from './composables/useQuizPublish'
  import { countAnswers } from './scripts/answerCounts'
  import { userStatsApi } from '@/manager/services/userStatsApi'
  import type { QuizProblem } from '@product/types/api'
  import type { UserListItemType } from '@/types/api'

  // 回答を見ながら移動するため、回答と移動は 1 つのタブにまとめる
  const { t, locale } = useI18n()
  const presets = computed(() => contestRankPresets(locale.value))

  type TabId = 'rank' | 'answerMove' | 'quizSets' | 'history'
  const TABS: { id: TabId; icon: typeof Trophy }[] = [
    { id: 'rank', icon: Trophy },
    { id: 'answerMove', icon: ArrowLeftRight },
    { id: 'quizSets', icon: ListChecks },
    { id: 'history', icon: History },
  ]
  const tab = ref<TabId>('rank')
  const optionsDialog = ref<InstanceType<typeof RankOptionsDialog> | null>(null)
  const answerOptionsDialog = ref<InstanceType<typeof AnswerOptionsDialog> | null>(null)

  // --- 問題セット ---
  const quiz = useQuizProblemSets()
  // settings は下で宣言する。呼ばれるのは公開の操作後なので参照できる
  const quizPublish = useQuizPublish(async () => countAnswers((await userStatsApi.loadUsers()).users, settings.value))
  const loadProblem = async (problem: QuizProblem) => {
    const confirmed =
      !quiz.currentEdited.value ||
      (await dialog.confirm({
        tone: 'warning',
        title: t('contestRank.replaceProblem.title'),
        text: t('contestRank.replaceProblem.text'),
        confirmLabel: t('contestRank.replaceProblem.confirm'),
      }))
    if (!confirmed) return
    quiz.loadCurrent(problem)
    tab.value = 'answerMove'
  }
  const closeProblem = async () => {
    const confirmed =
      !quiz.currentEdited.value ||
      (await dialog.confirm({
        tone: 'warning',
        title: t('contestRank.quiz.discardTitle'),
        confirmLabel: t('contestRank.quiz.discard'),
      }))
    if (confirmed) quiz.current.value = null
  }

  const { settings, saveFailed: settingsSaveFailed } = useContestRankSettings()
  // 格付けのコメント表示ルールは、ON にしている間だけ有効化する (閉じれば失効)
  const {
    enabled: commentFilterEnabled,
    rules: commentFilterRules,
    error: commentFilterError,
  } = useContestRankCommentFilter(settings)
  const {
    users,
    status,
    errorMessage,
    lastLoadedAt,
    autoRefresh,
    refresh,
    reload,
    actionError,
    busy,
    history,
    judge,
    undoCount,
    migrate,
    undoMigration,
    renameRankTags,
    resetAnswers,
    resetRanks,
    setAnswer,
    hasPendingAnswerReset,
    retryAnswerReset,
  } = useContestRank(settings)

  const members = computed(() => groupByRank(users.value, settings.value))
  const counts = computed(() => new Map([...members.value].map(([name, list]) => [name, list.length])))
  const rankedUsers = computed(() => [...counts.value.values()].reduce((sum, count) => sum + count, 0))
  const resettableUsers = computed(() => resetRankUpdates(users.value, settings.value.rankKey).length)
  const answeredCount = computed(() => countAnswered(users.value, settings.value.answerKey))
  // 開始ボタン(格付け: 参加 → 一流、勝ち残り: 参加 → 予選)。対象ランクが無い構成では出さない
  const startButton = computed(() => {
    const start = contestStart(settings.value)
    return start ? { from: start.from, to: start.to, count: counts.value.get(start.from) ?? 0 } : null
  })

  const definitionActions = useRankDefinitionActions({
    settings,
    counts,
    busy,
    reload,
    renameRankTags,
  })
  const migrationActions = useRankMigrationActions({
    settings,
    busy,
    reload,
    migrate,
    judge,
    hasPendingAnswerReset,
    retryAnswerReset,
    // 判定で移動したら問題は不要になるので、自動で非公開にする
    onJudgeDone: async () => {
      if (quizPublish.published.value) await quizPublish.unpublish()
    },
  })
  const resetActions = useRankResetActions({ settings, busy, reload, resetAnswers, resetRanks })
  const { addRankByName, reorderRanks, setAnswerable, applyPresetById, renameRankByName, removeRankByName } =
    definitionActions
  const { selectedUserId, selectedUser, memberBusy, changeRank, changeAnswer } = useMemberEditActions({
    settings,
    users,
    busy,
    reload,
    migrate,
    setAnswer,
  })
  const memberDialog = ref<InstanceType<typeof MemberEditDialog> | null>(null)
  const openMember = (user: UserListItemType) => {
    if (busy.value) return
    actionError.value = ''
    selectedUserId.value = user.userId
    memberDialog.value?.open()
  }
  const { runMigration, runJudge, runStartMigration } = migrationActions
  const { confirmResetRanks, confirmResetAnswers } = resetActions
</script>
