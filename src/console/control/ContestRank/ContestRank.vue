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
      <ErrorAlert v-if="actionError">{{ t('contestRank.errors.action', { message: actionError }) }}</ErrorAlert>

      <RankList
        :ranks="settings.ranks"
        :counts="counts"
        :totalUsers="users.length"
        :rankedUsers="rankedUsers"
        :presets="CONTEST_RANK_PRESETS"
        :busy="busy"
        @add="addRankByName"
        @rename="renameRankByName"
        @remove="removeRankByName"
        @move="moveRankByName"
        @setAnswerable="setAnswerable"
        @applyPreset="applyPresetById"
        @resetRanks="confirmResetRanks"
      />

      <RankMigration
        :settings="settings"
        :users="users"
        :counts="counts"
        :undoCount="undoCount"
        :busy="busy"
        @migrate="runMigration"
        @undo="undoMigration"
      />

      <RankKeysPanel
        :settings="settings"
        :answeredCount="answeredCount"
        :busy="busy"
        @update:rankKey="settings = { ...settings, rankKey: $event }"
        @update:answerKey="settings = { ...settings, answerKey: $event }"
        @resetAnswers="confirmResetAnswers"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { dialog } from '@/common/Dialog/dialogState'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import {
    addRank,
    ANSWER_CONDITIONS,
    CONFIRM_MIN_USERS,
    countAnswered,
    countByRank,
    moveRank,
    planMigration,
    RANK_NAME_MAX_LENGTH,
    removeRank,
    renameRank,
    resetRankUpdates,
    setRankAnswerable,
    tagValueOf,
    validateRankName,
    type AnswerCondition,
    type MigrationOptions,
  } from './scripts/contestRank'
  import { buildRankResetLogs } from './scripts/rankResetLog'
  import { VALIDATION_MESSAGE_KEY } from './scripts/validationMessages'
  import { useContestRank } from './composables/useContestRank'
  import { useContestRankSettings } from './composables/useContestRankSettings'
  import { applyPreset, CONTEST_RANK_PRESETS, findPreset } from './presets/contestRankPresets'
  import RankKeysPanel from './components/RankKeysPanel.vue'
  import RankList from './components/RankList.vue'
  import RankMigration from './components/RankMigration.vue'

  const { t } = useI18n()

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

  const counts = computed(() => countByRank(users.value, settings.value))
  const rankedUsers = computed(() => [...counts.value.values()].reduce((sum, count) => sum + count, 0))
  const answeredCount = computed(() => countAnswered(users.value, settings.value.answerKey))

  // --- ランク定義の編集(ユーザーのランクは変えない。名称変更だけは、タグの Value も合わせて変える) ---
  const addRankByName = (name: string) => {
    settings.value = addRank(settings.value, name)
  }
  const moveRankByName = (name: string, delta: -1 | 1) => {
    settings.value = moveRank(settings.value, name, delta)
  }
  const setAnswerable = (name: string, answerable: boolean) => {
    settings.value = setRankAnswerable(settings.value, name, answerable)
  }

  /** プリセットのランク一覧で、今の一覧を置き換える(Key と、ユーザーのタグは変えない) */
  const applyPresetById = async (id: string) => {
    const preset = findPreset(id)
    if (!preset || busy.value) return
    const separator = t('contestRank.dialog.separator')
    const presetNames = new Set(preset.ranks.map((rank) => rank.name))
    // 置き換えると、プリセットにない名前のランクにいる人は、未登録のランク扱いになる
    const orphaned = settings.value.ranks.reduce(
      (sum, rank) => (presetNames.has(rank.name) ? sum : sum + (counts.value.get(rank.name) ?? 0)),
      0
    )
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.dialog.preset.title', { name: preset.name }),
      text: t('contestRank.dialog.preset.text'),
      items: [
        t('contestRank.dialog.preset.current', {
          ranks: settings.value.ranks.map((rank) => rank.name).join(separator) || t('contestRank.dialog.preset.none'),
        }),
        t('contestRank.dialog.preset.next', { ranks: preset.ranks.map((rank) => rank.name).join(separator) }),
      ],
      note: orphaned > 0 ? t('contestRank.dialog.preset.orphaned', { count: orphaned }) : undefined,
      confirmLabel: t('contestRank.dialog.preset.button'),
    })
    if (confirmed) settings.value = applyPreset(settings.value, preset)
  }

  const renameRankByName = async (name: string) => {
    if (busy.value) return
    const input = await dialog.prompt({
      title: t('contestRank.dialog.rename.title', { name }),
      defaultValue: name,
      placeholder: t('contestRank.dialog.rename.placeholder'),
      confirmLabel: t('contestRank.dialog.rename.button'),
      validate: (value) => {
        const error = validateRankName(value.trim(), settings.value.ranks, name)
        return error ? t(VALIDATION_MESSAGE_KEY[error], { max: RANK_NAME_MAX_LENGTH }) : null
      },
    })
    const next = input?.trim()
    if (!next || next === name) return

    const latest = await reload()
    const affected = latest.filter((user) => tagValueOf(user, settings.value.rankKey) === name).length
    const confirmed = await dialog.confirm({
      tone: 'question',
      title: t('contestRank.dialog.rename.confirmTitle'),
      items: [t('contestRank.dialog.rename.from', { name }), t('contestRank.dialog.rename.to', { name: next })],
      note:
        affected > 0
          ? t('contestRank.dialog.rename.affected', {
              key: settings.value.rankKey,
              from: name,
              to: next,
              count: affected,
            })
          : t('contestRank.dialog.rename.noAffected'),
      confirmLabel: t('contestRank.dialog.rename.button'),
    })
    if (!confirmed) return

    // 画面は先に新しい名前にして、ユーザーのタグを変える。失敗したら名前を戻す
    settings.value = renameRank(settings.value, name, next)
    if (!(await renameRankTags(name, next))) settings.value = renameRank(settings.value, next, name)
  }

  const removeRankByName = async (name: string) => {
    const confirmed = await dialog.confirmDelete({
      title: t('contestRank.dialog.remove.title', { name }),
      text: t('contestRank.dialog.remove.text'),
      note: t('contestRank.dialog.remove.note', { name, count: counts.value.get(name) ?? 0 }),
      confirmLabel: t('contestRank.dialog.remove.button'),
    })
    if (confirmed) settings.value = removeRank(settings.value, name)
  }

  // --- ランク移行 ---
  const answerLabel = (condition: AnswerCondition) =>
    condition === 'none' ? t('contestRank.migrate.none') : t('contestRank.migrate.answer', { value: condition })

  const runMigration = async (options: MigrationOptions) => {
    if (busy.value) return
    // 画面の内容が古いまま移行しないよう、最新のユーザーで計画を作り直す
    const plan = planMigration(await reload(), settings.value, options)
    if (plan.moves.length === 0) {
      await dialog.alert({
        tone: 'info',
        title: t('contestRank.dialog.nothing.title'),
        text: t('contestRank.dialog.nothing.text'),
      })
      return
    }

    // 複数人を移行するときは、必ず確認する
    if (plan.moves.length >= CONFIRM_MIN_USERS) {
      const separator = t('contestRank.dialog.separator')
      const rankNames = settings.value.ranks
        .filter((rank) => options.sourceRanks.has(rank.name))
        .map((rank) => rank.name)
      const answers = ANSWER_CONDITIONS.filter((condition) => options.answerConditions.has(condition)).map(answerLabel)
      const confirmed = await dialog.confirm({
        tone: 'question',
        title: t('contestRank.dialog.migrate.title', { count: plan.moves.length }),
        text: t('contestRank.dialog.migrate.text'),
        items: [
          t('contestRank.dialog.migrate.ranks', { ranks: rankNames.join(separator) }),
          t('contestRank.dialog.migrate.answers', {
            answers: answers.length > 0 ? answers.join(separator) : t('contestRank.dialog.migrate.answersNone'),
          }),
          t('contestRank.dialog.migrate.move', {
            direction: t(options.direction === 'left' ? 'contestRank.migrate.left' : 'contestRank.migrate.right'),
            steps: options.steps,
          }),
          t('contestRank.dialog.migrate.count', { matched: plan.matched, moved: plan.moves.length }),
        ],
        confirmLabel: t('contestRank.dialog.migrate.button'),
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
      title: t('contestRank.dialog.resetRanks.title'),
      text: t('contestRank.dialog.resetRanks.text', { key: settings.value.rankKey }),
      note: t('contestRank.dialog.resetRanks.note', { count: total, logged }),
      confirmLabel: t('contestRank.dialog.resetRanks.button'),
      danger: true,
    })
    if (!confirmed) return
    await resetRanks({
      label: t('contestRank.log.label'),
      scoreLabel: t('contestRank.log.scoreLabel'),
      itemLabel: t('contestRank.log.itemLabel'),
    })
  }

  // --- 回答タグのリセット(全ユーザー。ランクには影響しない。戻せない) ---
  const confirmResetAnswers = async () => {
    if (busy.value) return
    const count = countAnswered(await reload(), settings.value.answerKey)
    if (count === 0) return
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('contestRank.dialog.resetAnswers.title'),
      text: t('contestRank.dialog.resetAnswers.text', { key: settings.value.answerKey }),
      note: t('contestRank.dialog.resetAnswers.note', { count }),
      confirmLabel: t('contestRank.dialog.resetAnswers.button'),
      danger: true,
    })
    if (confirmed) await resetAnswers()
  }
</script>
