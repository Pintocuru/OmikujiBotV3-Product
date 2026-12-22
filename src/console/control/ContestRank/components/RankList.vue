<!-- products/src/console/control/ContestRank/components/RankList.vue -->
<!-- ランクの一覧: 左から順に並べ、人数・回答可能・並び替え・名称変更・削除・追加を行う -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="flex items-center gap-2 font-bold"><Trophy class="h-4 w-4" />{{ t('contestRank.rankList.title') }}</h2>
      <div class="flex flex-wrap items-center gap-2">
        <p class="flex items-center gap-3 text-sm opacity-70 tabular-nums">
          <span class="flex items-center gap-1" :title="t('contestRank.rankList.allUsers')"
            ><Users class="h-4 w-4" />{{ totalUsers }}</span
          >
          <span class="flex items-center gap-1" :title="t('contestRank.rankList.rankedUsers')"
            ><Trophy class="h-4 w-4" />{{ rankedUsers }}</span
          >
        </p>

        <button
          type="button"
          class="btn btn-sm"
          :class="editing ? 'btn-primary' : 'btn-ghost bg-base-100'"
          :aria-pressed="editing"
          @click="editing = !editing"
        >
          <component :is="editing ? Check : Pencil" class="h-4 w-4" />
          {{ editing ? t('contestRank.rankList.finishEdit') : t('contestRank.rankList.edit') }}
        </button>
      </div>
    </div>

    <p v-if="ranks.length === 0" class="py-4 text-center text-sm opacity-60">
      {{ t('contestRank.rankList.empty') }}
    </p>
    <VueDraggable
      v-else
      v-model="orderedRanks"
      tag="ul"
      handle=".rank-handle"
      :animation="150"
      :disabled="busy || !editing"
      class="grid grid-cols-3 gap-2"
    >
      <li
        v-for="rank in orderedRanks"
        :key="rank.name"
        class="flex min-w-0 flex-col gap-2 rounded-box bg-base-100 p-3 shadow-sm"
      >
        <div class="flex items-center gap-1">
          <span v-if="editing" class="rank-handle cursor-grab opacity-50" :title="t('contestRank.quiz.dragHint')">
            <GripVertical class="h-4 w-4" />
          </span>
          <span class="min-w-0 flex-1 truncate font-bold" :title="rank.name">{{ rank.name }}</span>
          <span class="badge badge-ghost gap-1 tabular-nums" :title="t('contestRank.rankList.count')">
            <Users class="h-3 w-3" />{{ members.get(rank.name)?.length ?? 0 }}
          </span>
        </div>
        <MemberList :users="members.get(rank.name) ?? []" @select="emit('selectUser', $event)" />
        <div class="mt-auto flex items-center gap-1">
          <label class="label cursor-pointer gap-2 p-0 text-sm">
            <input
              type="checkbox"
              class="toggle toggle-sm toggle-primary"
              :checked="rank.answerable"
              :disabled="busy"
              @change="emit('setAnswerable', rank.name, ($event.target as HTMLInputElement).checked)"
            />
            {{ rank.answerable ? t('contestRank.rankList.answerable') : t('contestRank.rankList.unanswerable') }}
          </label>
          <button
            v-if="editing"
            type="button"
            class="btn btn-xs btn-ghost btn-square ml-auto"
            :disabled="busy"
            :aria-label="t('contestRank.rankList.rename')"
            :title="t('contestRank.rankList.rename')"
            @click="emit('rename', rank.name)"
          >
            <Pencil class="h-4 w-4" />
          </button>
          <button
            v-if="editing"
            type="button"
            class="btn btn-xs btn-ghost btn-square text-error"
            :disabled="busy"
            :aria-label="t('contestRank.common.delete')"
            :title="t('contestRank.common.delete')"
            @click="emit('remove', rank.name)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
      </li>
    </VueDraggable>

    <!-- リセット -->
    <div class="flex justify-end items-center gap-2">
      <button
        type="button"
        class="btn btn-sm btn-ghost bg-base-100 text-warning"
        :disabled="busy || resettableUsers === 0"
        @click="emit('resetRanks')"
      >
        <RotateCcw class="h-4 w-4" />
        {{ t('contestRank.rankList.reset') }}
      </button>
    </div>

    <RankListEditor
      v-show="editing"
      :ranks="ranks"
      :presets="presets"
      :busy="busy"
      @add="emit('add', $event)"
      @options="emit('options')"
      @apply-preset="emit('applyPreset', $event)"
    />
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { VueDraggable } from 'vue-draggable-plus'
  import { Check, GripVertical, Pencil, RotateCcw, Trash2, Trophy, Users } from '@lucide/vue'
  import type { RankDefinition } from '../scripts/contestRank'
  import MemberList from './MemberList.vue'
  import RankListEditor from './RankListEditor.vue'
  import type { UserListItemType } from '@/types/api'

  const { t } = useI18n()
  const props = defineProps<{
    ranks: readonly RankDefinition[]
    /** ランクごとのユーザー */
    members: ReadonlyMap<string, readonly UserListItemType[]>
    totalUsers: number
    rankedUsers: number
    /** リセット対象のタグを持つユーザー数(未登録ランクも含む) */
    resettableUsers: number
    /** 選べるプリセット */
    presets: readonly { id: string; name: string }[]
    busy: boolean
  }>()
  const emit = defineEmits<{
    add: [name: string]
    rename: [name: string]
    remove: [name: string]
    reorder: [ranks: RankDefinition[]]
    options: []
    setAnswerable: [name: string, answerable: boolean]
    applyPreset: [id: string]
    resetRanks: []
    selectUser: [user: UserListItemType]
  }>()

  const orderedRanks = computed({
    get: () => [...props.ranks],
    set: (ranks) => emit('reorder', ranks),
  })

  // 編集中だけ、ランクの追加・名前変更・削除・並び替え・プリセットを出す(リセットは常時表示)
  const editing = ref(false)
</script>
