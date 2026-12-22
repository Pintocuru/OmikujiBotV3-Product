<!-- products/src/console/control/ContestRank/ContestRank.vue -->
<!-- ランクの管理・移行の操作画面。ユーザーのタグ(ランク・回答)を操作する。ランクの表示・投票の UI は別の責務 -->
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
      <ErrorAlert v-if="actionError">操作に失敗しました: {{ actionError }}</ErrorAlert>

      <!-- タブ: 回答を見ながら移動するため、回答と移動は同じタブに置く -->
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
          {{ item.label }}
        </button>
      </div>

      <!-- ランク -->
      <RankList
        v-if="tab === 'rank'"
        :ranks="settings.ranks"
        :members="members"
        :totalUsers="users.length"
        :rankedUsers="rankedUsers"
        :presets="CONTEST_RANK_PRESETS"
        :busy="busy"
        @add="addRankByName"
        @rename="renameRankByName"
        @remove="removeRankByName"
        @reorder="reorderRanks"
        @options="optionsDialog?.open()"
        @setAnswerable="setAnswerable"
        @applyPreset="applyPresetById"
        @resetRanks="confirmResetRanks"
      />

      <!-- 回答・移動 -->
      <template v-else-if="tab === 'answerMove'">
        <!-- 現在の問題(問題セットから読み込んだコピー。「公開」するまで配信画面は変わらない) -->
        <CurrentProblemPanel
          v-if="quiz.current.value || quizPublish.published.value"
          :problem="quiz.current.value"
          :publish="quizPublish"
          @update="quiz.current.value = $event"
          @close="closeCurrentProblem"
        />
        <AnswerPanel
          :settings="settings"
          :users="users"
          :answeredCount="answeredCount"
          :busy="busy"
          @resetAnswers="confirmResetAnswers"
          @options="answerOptionsDialog?.open()"
        />
        <JudgePanel
          :rule="settings.rule"
          :undoCount="undoCount"
          :busy="busy"
          @update:rule="settings = { ...settings, rule: $event }"
          @judge="runJudge"
          @undo="undoMigration"
        />
        <!-- 判定ルールがないときだけ、手動の移行を開いておく -->
        <details :key="String(settings.rule)" :open="!settings.rule">
          <summary class="cursor-pointer py-1 text-sm opacity-70">手動で移行する</summary>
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

      <QuizSetPanel v-else-if="tab === 'quizSets'" :store="quiz" @load="loadProblem" />

      <HistoryList v-else :history="history" />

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
  import { computed, ref } from 'vue'
  import { ArrowLeftRight, History, ListChecks, Trophy } from '@lucide/vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import {
    addRank,
    ANSWER_CONDITIONS,
    CONFIRM_MIN_USERS,
    countAnswered,
    groupByRank,
    planMigration,
    planSignature,
    removeRank,
    renameRank,
    resetRankUpdates,
    setRankAnswerable,
    tagValueOf,
    validateRankName,
    type AnswerCondition,
    type AnswerValue,
    type MigrationOptions,
    type RankDefinition,
  } from './scripts/contestRank'
  import { planJudge, type JudgeKind } from './scripts/judge'
  import { buildRankResetLogs } from './scripts/rankResetLog'
  import { rankNameErrorText } from './scripts/validationMessages'
  import { useContestRank } from './composables/useContestRank'
  import { useContestRankSettings } from './composables/useContestRankSettings'
  import { applyPreset, CONTEST_RANK_PRESETS, findPreset } from './presets/contestRankPresets'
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
  import type { QuizProblem } from '@product/types/api'

  const SEPARATOR = '、'

  // 回答を見ながら移動するため、回答と移動は 1 つのタブにまとめる
  type TabId = 'rank' | 'answerMove' | 'quizSets' | 'history'
  const TABS: { id: TabId; label: string; icon: typeof Trophy }[] = [
    { id: 'rank', label: 'ランク', icon: Trophy },
    { id: 'answerMove', label: '回答・移動', icon: ArrowLeftRight },
    { id: 'quizSets', label: '問題セット管理', icon: ListChecks },
    { id: 'history', label: '履歴', icon: History },
  ]
  const tab = ref<TabId>('rank')
  const optionsDialog = ref<InstanceType<typeof RankOptionsDialog> | null>(null)
  const answerOptionsDialog = ref<InstanceType<typeof AnswerOptionsDialog> | null>(null)

  // --- 問題セット ---
  const quiz = useQuizProblemSets()
  const quizPublish = useQuizPublish()
  const loadProblem = async (problem: QuizProblem) => {
    const confirmed =
      !quiz.currentEdited.value ||
      (await dialog.confirm({
        tone: 'warning',
        title: '現在の問題を置き換えますか?',
        text: '現在の問題に加えた変更は失われます。',
        confirmLabel: '置き換える',
      }))
    if (!confirmed) return
    quiz.loadCurrent(problem)
    tab.value = 'answerMove'
  }

  const closeCurrentProblem = async () => {
    if (
      quiz.currentEdited.value &&
      !(await dialog.confirm({
        tone: 'warning',
        title: '現在の問題を閉じますか?',
        text: '保存されていない変更は失われます。',
        confirmLabel: '閉じる',
      }))
    ) return
    quiz.current.value = null
  }

  const { settings } = useContestRankSettings()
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
  } = useContestRank(settings)

  const members = computed(() => groupByRank(users.value, settings.value))
  const counts = computed(() => new Map([...members.value].map(([name, list]) => [name, list.length])))
  const rankedUsers = computed(() => [...counts.value.values()].reduce((sum, count) => sum + count, 0))
  const answeredCount = computed(() => countAnswered(users.value, settings.value.answerKey))

  // --- ランク定義の編集(ユーザーのランクは変えない。名称変更だけは、タグの Value も合わせて変える) ---
  const addRankByName = (name: string) => {
    settings.value = addRank(settings.value, name)
  }
  const reorderRanks = (ranks: RankDefinition[]) => {
    settings.value = { ...settings.value, ranks }
  }
  const setAnswerable = (name: string, answerable: boolean) => {
    settings.value = setRankAnswerable(settings.value, name, answerable)
  }

  /** プリセットのランク一覧で、今の一覧を置き換える(Key と、ユーザーのタグは変えない) */
  const applyPresetById = async (id: string) => {
    const preset = findPreset(id)
    if (!preset || busy.value) return
    const presetNames = new Set(preset.ranks.map((rank) => rank.name))
    // 置き換えると、プリセットにない名前のランクにいる人は、未登録のランク扱いになる
    const orphaned = settings.value.ranks.reduce(
      (sum, rank) => (presetNames.has(rank.name) ? sum : sum + (counts.value.get(rank.name) ?? 0)),
      0
    )
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: `「${preset.name}」のプリセットを入れますか?`,
      text: '今のランク一覧を、プリセットのランク一覧に置き換えます。ランク Key・回答 Key と、ユーザーのタグは変わりません。',
      items: [
        `今のランク: ${settings.value.ranks.map((rank) => rank.name).join(SEPARATOR) || 'なし'}`,
        `プリセット: ${preset.ranks.map((rank) => rank.name).join(SEPARATOR)}`,
      ],
      note:
        orphaned > 0
          ? `今のランクにいる ${orphaned} 人は、プリセットにない名前のため、未登録のランク扱い(移行の対象外)になります`
          : undefined,
      confirmLabel: '入れる',
    })
    if (confirmed) settings.value = applyPreset(settings.value, preset)
  }

  const renameRankByName = async (name: string) => {
    if (busy.value) return
    const input = await dialog.prompt({
      title: `「${name}」の名前を変更`,
      defaultValue: name,
      placeholder: '新しいランク名',
      confirmLabel: '変更',
      validate: (value) => {
        const error = validateRankName(value.trim(), settings.value.ranks, name)
        return error ? rankNameErrorText(error) : null
      },
    })
    const next = input?.trim()
    if (!next || next === name) return

    const latest = await reload()
    const affected = latest.filter((user) => tagValueOf(user, settings.value.rankKey) === name).length
    const confirmed = await dialog.confirm({
      tone: 'question',
      title: 'ランク名を変更しますか?',
      items: [`変更前: ${name}`, `変更後: ${next}`],
      note:
        affected > 0
          ? `「${settings.value.rankKey}」の値が「${name}」の ${affected} 人も、「${next}」に変更されます`
          : '該当するユーザーはいません',
      confirmLabel: '変更',
    })
    if (!confirmed) return

    // 画面は先に新しい名前にして、ユーザーのタグを変える。失敗したら名前を戻す
    settings.value = renameRank(settings.value, name, next)
    if (!(await renameRankTags(name, next))) settings.value = renameRank(settings.value, next, name)
  }

  const removeRankByName = async (name: string) => {
    const confirmed = await dialog.confirmDelete({
      title: `「${name}」を削除しますか?`,
      text: 'このランクの定義を削除します。',
      note: `「${name}」の値を持つ ${counts.value.get(name) ?? 0} 人は、そのまま未登録のランク扱い(移行の対象外)になります。ランクの記録が必要なら、先に GameLog などの記録機能で残してください`,
      confirmLabel: '削除',
    })
    if (confirmed) settings.value = removeRank(settings.value, name)
  }

  // --- ランク移行 ---
  const answerLabel = (condition: AnswerCondition) => (condition === 'none' ? '無回答' : `回答${condition}`)

  /** 回答条件を使うのに、回答不可のランクを対象にしているときの、そのランク名(移行の対象外になる) */
  const unansweredTargets = (options: MigrationOptions) =>
    options.answerConditions.size === 0
      ? []
      : settings.value.ranks
          .filter((rank) => options.sourceRanks.has(rank.name) && !rank.answerable)
          .map((rank) => rank.name)

  const runMigration = async (options: MigrationOptions) => {
    if (busy.value) return
    // 画面の内容が古いまま移行しないよう、最新のユーザーで計画を作り直す
    let plan = planMigration(await reload(), settings.value, options)
    // 確認した内容。確認ダイアログを開いている間に回答が変わっても、確認と違う内容では移行しない
    let confirmedSignature: string | null = null

    for (;;) {
      if (plan.moves.length === 0) {
        const blocked = unansweredTargets(options)
        await dialog.alert({
          tone: 'info',
          title: '移行する人がいません',
          text:
            confirmedSignature !== null
              ? '確認している間に状況が変わり、移行する人がいなくなりました。'
              : '条件に当てはまる人がいないか、すでに端のランクにいます。',
          note:
            blocked.length > 0
              ? `回答条件を使うと、回答できないランクの人は対象外になります。対象外のランク: ${blocked.join(SEPARATOR)}(ランクのタブで「回答可能」をオンにできます)`
              : undefined,
        })
        return
      }

      const signature = planSignature(plan)
      if (signature === confirmedSignature) break
      // 複数人を移行するときは、必ず確認する。確認したあとに内容が変わったときも、もう一度確認する
      if (plan.moves.length < CONFIRM_MIN_USERS && confirmedSignature === null) break

      const rankNames = settings.value.ranks
        .filter((rank) => options.sourceRanks.has(rank.name))
        .map((rank) => rank.name)
      const answers = ANSWER_CONDITIONS.filter((condition) => options.answerConditions.has(condition)).map(answerLabel)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: `${plan.moves.length}人のランクを移行します`,
        text: '移行後は、移行先ランクの回答可能設定がすぐに適用されます。「戻す」で、直前の1回だけ取り消せます(移行後にランクが変わった人は戻しません)。',
        items: [
          `対象ランク: ${rankNames.join(SEPARATOR)}`,
          `回答条件: ${answers.length > 0 ? answers.join(SEPARATOR) : 'なし(回答では絞り込まない)'}`,
          `移動: ${options.direction === 'left' ? '左' : '右'}へ ${options.steps} 段階`,
          `対象人数: ${plan.matched} 人(ランクが変わる人 ${plan.moves.length} 人)`,
        ],
        note:
          confirmedSignature !== null
            ? '確認している間に、対象が変わりました。変わった内容で、もう一度確認します'
            : undefined,
        confirmLabel: '移行する',
      })
      if (!confirmed) return

      // 確認を押した時点の最新で、計画を作り直す(内容が同じなら、そのまま実行する)
      confirmedSignature = signature
      plan = planMigration(await reload(), settings.value, options)
    }
    await migrate(plan.moves, '手動')
  }

  // --- 判定(正解の番号から移行して、回答をリセットする) ---
  const runJudge = async (kind: JudgeKind, correct: AnswerValue) => {
    const { rule } = settings.value
    if (busy.value || !rule) return
    const cause = `${kind === 'revival' ? '敗者復活' : '判定'}(正解${correct})`
    let plan = planJudge(await reload(), settings.value, rule, kind, correct)
    let changed = false

    // 確認した内容と、実行直前の内容が同じになるまで確認する
    for (;;) {
      if (plan.matched === 0) {
        await dialog.alert({
          tone: 'info',
          title: '判定する人がいません',
          text: kind === 'revival' ? '敗退した人がいません。' : '回答できるランクに人がいません。',
        })
        return
      }
      const signature = planSignature(plan)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: `正解は「${correct}」で判定しますか?`,
        items: [`対象: ${plan.matched} 人`, `ランクが変わる人: ${plan.moves.length} 人`],
        note: `${changed ? '確認している間に、対象が変わりました。' : ''}実行すると、全員の回答をリセットします`,
        confirmLabel: '判定する',
      })
      if (!confirmed) return
      plan = planJudge(await reload(), settings.value, rule, kind, correct)
      if (planSignature(plan) === signature) break
      changed = true
    }
    await judge(plan.moves, cause)
  }

  // --- ランクのリセット(全ユーザー。リセット前の状態を GameLog に残す。戻せない) ---
  const confirmResetRanks = async () => {
    if (busy.value) return
    const latest = await reload()
    const total = resetRankUpdates(latest, settings.value.rankKey).length
    if (total === 0) return
    const logged = buildRankResetLogs({ resetId: '', users: latest, settings: settings.value, createdAt: 0 }).length
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: 'ランクをリセットしますか?',
      text: `全ユーザーの「${settings.value.rankKey}」の値を空にします(ランク未設定になります)。リセット前の状態(誰がどのランクだったか)は、GameLog に記録します。`,
      note: `対象: ${total} 人(GameLog に記録: ${logged} 人)。「戻す」では取り消せません。移行の「戻す」も使えなくなります`,
      confirmLabel: 'リセット',
      danger: true,
    })
    if (!confirmed) return
    await resetRanks({
      label: 'コンテストランク',
      scoreLabel: 'ランクの順番',
      itemLabel: 'リセット前のランク',
    })
  }

  // --- 回答タグのリセット(全ユーザー。ランクには影響しない。戻せない) ---
  const confirmResetAnswers = async () => {
    if (busy.value) return
    const count = countAnswered(await reload(), settings.value.answerKey)
    if (count === 0) return
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: '回答タグをリセットしますか?',
      text: `全ユーザーの「${settings.value.answerKey}」の値を空にします(無回答になります)。ランクには影響しません。`,
      note: `対象: ${count} 人。「戻す」では取り消せません`,
      confirmLabel: 'リセット',
      danger: true,
    })
    if (confirmed) await resetAnswers()
  }
</script>
