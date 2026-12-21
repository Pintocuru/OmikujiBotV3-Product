<!-- products/src/console/control/ContestRank/components/RankList.vue -->
<!-- ランクの一覧: 左から順に並べ、人数・回答可能・並び替え・名称変更・削除・追加を行う -->
<template>
  <section class="flex flex-col gap-3 rounded-box bg-base-200 p-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="flex items-center gap-2 font-bold"><Trophy class="h-4 w-4" />ランク</h2>
      <div class="flex flex-wrap items-center gap-2">
        <p class="flex items-center gap-3 text-sm opacity-70 tabular-nums">
          <span class="flex items-center gap-1" title="全ユーザー"><Users class="h-4 w-4" />{{ totalUsers }}</span>
          <span class="flex items-center gap-1" title="ランクあり"><Trophy class="h-4 w-4" />{{ rankedUsers }}</span>
        </p>
        <!-- ランクの追加・名前変更・削除・並び替え・プリセット・リセットは、最初の設定のときだけ使うため、編集ボタンの中に隠す -->
        <button
          type="button"
          class="btn btn-sm"
          :class="editing ? 'btn-primary' : 'btn-ghost bg-base-100'"
          :aria-pressed="editing"
          @click="editing = !editing"
        >
          <component :is="editing ? Check : Pencil" class="h-4 w-4" />
          {{ editing ? '編集を終える' : '編集' }}
        </button>
      </div>
    </div>
    <p class="text-xs opacity-60">
      左から順に並びます。
      <template v-if="editing">
        <GripVertical class="inline h-3 w-3" />をドラッグして並び替えます(今いるランクは変わりません)
      </template>
      <template v-else>ランクの追加・名前変更・削除などは、「編集」から行います</template>
    </p>

    <p v-if="ranks.length === 0" class="py-4 text-center text-sm opacity-60">
      ランクがまだありません。「編集」から追加してください(ユーザーには付きません)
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
          <span v-if="editing" class="rank-handle cursor-grab opacity-50" title="ドラッグして並び替え">
            <GripVertical class="h-4 w-4" />
          </span>
          <span class="min-w-0 flex-1 truncate font-bold" :title="rank.name">{{ rank.name }}</span>
          <span class="badge badge-ghost gap-1 tabular-nums" title="人数">
            <Users class="h-3 w-3" />{{ members.get(rank.name)?.length ?? 0 }}
          </span>
        </div>
        <MemberList :users="members.get(rank.name) ?? []" />
        <div class="mt-auto flex items-center gap-1">
          <label class="label cursor-pointer gap-2 p-0 text-sm">
            <input
              type="checkbox"
              class="toggle toggle-sm toggle-primary"
              :checked="rank.answerable"
              :disabled="busy"
              @change="emit('setAnswerable', rank.name, ($event.target as HTMLInputElement).checked)"
            />
            {{ rank.answerable ? '回答できる' : '回答できない' }}
          </label>
          <button
            v-if="editing"
            type="button"
            class="btn btn-xs btn-ghost btn-square ml-auto"
            :disabled="busy"
            aria-label="名前を変更"
            title="名前を変更"
            @click="emit('rename', rank.name)"
          >
            <Pencil class="h-4 w-4" />
          </button>
          <button
            v-if="editing"
            type="button"
            class="btn btn-xs btn-ghost btn-square text-error"
            :disabled="busy"
            aria-label="削除"
            title="削除"
            @click="emit('remove', rank.name)"
          >
            <Trash2 class="h-4 w-4" />
          </button>
        </div>
      </li>
    </VueDraggable>

    <!-- 編集: 初回設定のための操作 -->
    <div v-if="editing" class="flex flex-col gap-3 rounded-box border border-base-300 p-3">
      <p class="text-sm font-bold">編集</p>
      <!-- ランクの追加(定義だけ登録する。ユーザーには付けない) -->
      <div class="flex flex-col gap-1">
        <div class="flex items-center gap-2">
          <input
            v-model="newName"
            type="text"
            :maxlength="RANK_NAME_MAX_LENGTH"
            placeholder="ランク名"
            aria-label="ランク名"
            class="input input-sm w-56"
            @keydown.enter="onEnter($event, add)"
          />
          <button class="btn btn-sm btn-neutral" :disabled="!canAdd" @click="add">
            <Plus class="h-4 w-4" />
            ランクを追加
          </button>
        </div>
        <p v-if="addError" class="text-xs text-error">{{ addError }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <!-- プリセット(商品ごとのランク一覧)。選ぶと、確認のうえ、今のランク一覧を置き換える -->
        <select
          class="select select-sm w-44"
          :value="''"
          :disabled="busy"
          aria-label="プリセット"
          @change="onPresetChange"
        >
          <option value="" disabled>プリセットを選ぶ</option>
          <option v-for="preset in presets" :key="preset.id" :value="preset.id">{{ preset.name }}</option>
        </select>
        <button type="button" class="btn btn-sm btn-ghost bg-base-100" @click="emit('options')">
          <Settings class="h-4 w-4" />
          ランク Key を変更
        </button>
        <!-- ランクのリセット(全ユーザーのランクを空にする。リセット前の状態は GameLog に残る) -->
        <button
          class="btn btn-sm btn-ghost bg-base-100 ml-auto text-warning"
          :disabled="busy || rankedUsers === 0"
          @click="emit('resetRanks')"
        >
          <RotateCcw class="h-4 w-4" />
          ランクをリセット
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { VueDraggable } from 'vue-draggable-plus'
  import { Check, GripVertical, Pencil, Plus, RotateCcw, Settings, Trash2, Trophy, Users } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { RANK_NAME_MAX_LENGTH, validateRankName, type RankDefinition } from '../scripts/contestRank'
  import { rankNameErrorText } from '../scripts/validationMessages'
  import MemberList from './MemberList.vue'
  import type { UserListItemType } from '@/types/api'

  const props = defineProps<{
    ranks: readonly RankDefinition[]
    /** ランクごとのユーザー */
    members: ReadonlyMap<string, readonly UserListItemType[]>
    totalUsers: number
    rankedUsers: number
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
  }>()

  const orderedRanks = computed({
    get: () => [...props.ranks],
    set: (ranks) => emit('reorder', ranks),
  })

  // 編集中だけ、ランクの追加・名前変更・削除・並び替え・プリセット・リセットを出す
  const editing = ref(false)

  const newName = ref('')
  const trimmedName = computed(() => newName.value.trim())
  const nameError = computed(() => (trimmedName.value === '' ? null : validateRankName(trimmedName.value, props.ranks)))
  const canAdd = computed(() => trimmedName.value !== '' && nameError.value === null)
  const addError = computed(() => (nameError.value ? rankNameErrorText(nameError.value) : ''))

  const onPresetChange = (event: Event) => {
    const select = event.target as HTMLSelectElement
    if (select.value) emit('applyPreset', select.value)
    select.value = '' // 選んだままにしない(同じプリセットを、もう一度選べるように)
  }

  const add = () => {
    if (!canAdd.value) return
    emit('add', trimmedName.value)
    newName.value = ''
  }
</script>
