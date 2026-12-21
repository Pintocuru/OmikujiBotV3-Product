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

      <!-- ランクリスト -->
      <RankList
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

      <!-- 回答 -->
      <AnswerPanel
        :settings="settings"
        :users="users"
        :answeredCount="answeredCount"
        :busy="busy"
        @resetAnswers="confirmResetAnswers"
      />

      <!-- ランク移動 -->
      <RankMigration
        :settings="settings"
        :users="users"
        :counts="counts"
        :undoCount="undoCount"
        :busy="busy"
        @migrate="runMigration"
        @undo="undoMigration"
      />

      <!-- オプション -->
      <RankOptionsDialog
        ref="optionsDialog"
        :settings="settings"
        @update:rankKey="settings = { ...settings, rankKey: $event }"
        @update:answerKey="settings = { ...settings, answerKey: $event }"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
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
    removeRank,
    renameRank,
    resetRankUpdates,
    setRankAnswerable,
    tagValueOf,
    validateRankName,
    type AnswerCondition,
    type MigrationOptions,
    type RankDefinition,
  } from './scripts/contestRank'
  import { buildRankResetLogs } from './scripts/rankResetLog'
  import { rankNameErrorText } from './scripts/validationMessages'
  import { useContestRank } from './composables/useContestRank'
  import { useContestRankSettings } from './composables/useContestRankSettings'
  import { applyPreset, CONTEST_RANK_PRESETS, findPreset } from './presets/contestRankPresets'
  import AnswerPanel from './components/AnswerPanel.vue'
  import RankOptionsDialog from './components/RankOptionsDialog.vue'
  import RankList from './components/RankList.vue'
  import RankMigration from './components/RankMigration.vue'

  const SEPARATOR = '、'
  const optionsDialog = ref<InstanceType<typeof RankOptionsDialog> | null>(null)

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

  const runMigration = async (options: MigrationOptions) => {
    if (busy.value) return
    // 画面の内容が古いまま移行しないよう、最新のユーザーで計画を作り直す
    const plan = planMigration(await reload(), settings.value, options)
    if (plan.moves.length === 0) {
      await dialog.alert({
        tone: 'info',
        title: '移行する人がいません',
        text: '条件に当てはまる人がいないか、すでに端のランクにいます。',
      })
      return
    }

    // 複数人を移行するときは、必ず確認する
    if (plan.moves.length >= CONFIRM_MIN_USERS) {
      const rankNames = settings.value.ranks
        .filter((rank) => options.sourceRanks.has(rank.name))
        .map((rank) => rank.name)
      const answers = ANSWER_CONDITIONS.filter((condition) => options.answerConditions.has(condition)).map(answerLabel)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: `${plan.moves.length}人のランクを移行します`,
        text: '移行後は、移行先ランクの回答可能設定がすぐに適用されます。「戻す」で、直前の1回だけ取り消せます。',
        items: [
          `対象ランク: ${rankNames.join(SEPARATOR)}`,
          `回答条件: ${answers.length > 0 ? answers.join(SEPARATOR) : 'なし(回答では絞り込まない)'}`,
          `移動: ${options.direction === 'left' ? '左' : '右'}へ ${options.steps} 段階`,
          `対象人数: ${plan.matched} 人(ランクが変わる人 ${plan.moves.length} 人)`,
        ],
        confirmLabel: '移行する',
      })
      if (!confirmed) return
    }
    await migrate(plan.moves)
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
