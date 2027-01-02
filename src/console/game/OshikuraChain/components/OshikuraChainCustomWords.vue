<!-- products/src/console/game/OshikuraChain/components/OshikuraChainCustomWords.vue -->
<!-- カスタムワード (語録集 JSON) の読み込みパネル。固定の文言は日本語のみ (ゲーム用 i18n には足さない) -->
<template>
  <div class="flex flex-col gap-3 text-sm">
    <div class="flex items-center gap-2">
      <button type="button" class="btn btn-ghost btn-circle btn-sm" aria-label="戻る" @click="emit('back')">
        <ArrowLeft :size="18" />
      </button>
      <span class="font-bold">Custom</span>
    </div>

    <div v-if="target" class="rounded-box border border-base-300 p-3">
      <p class="font-bold break-all">{{ target.name ?? '名前なしの語録集' }}</p>
      <p>{{ target.words.length }} 語 / ボスラッシュ {{ target.bossWords?.length ?? '同じ単語' }}</p>
      <template v-if="loaded">
        <p v-if="loaded.truncated">6 文字に切った語: {{ loaded.truncated }}</p>
        <p v-if="loaded.removed">取り除いた語: {{ loaded.removed }}</p>
        <p class="text-warning">まだ使っていません。下のボタンで確定します。</p>
      </template>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          class="btn btn-outline btn-sm"
          :disabled="!customWords"
          @click="copyRegistered"
        >
          <Copy :size="16" />JSON をコピー
        </button>
        <button
          type="button"
          class="btn btn-outline btn-sm"
          :disabled="!customWords"
          @click="editRegistered"
        >
          <Pencil :size="16" />JSON を編集
        </button>
      </div>
      <button type="button" class="btn btn-primary btn-sm mt-2 w-full" @click="emit('use', target)">
        <Check :size="16" />この語録集を使う
      </button>
    </div>

    <p v-if="error" role="alert" class="alert alert-error py-2 text-xs"><TriangleAlert :size="16" />{{ error }}</p>
    <p v-if="notice" role="status" class="text-success text-xs">{{ notice }}</p>

    <label class="btn btn-outline btn-sm">
      <FolderOpen :size="16" />JSON ファイルを選ぶ
      <input type="file" accept=".json,application/json" class="sr-only" @change="readFile" />
    </label>
    <textarea v-model="pasted" class="textarea h-24 w-full font-mono text-xs" placeholder="JSON" aria-label="JSON" />
    <button type="button" class="btn btn-outline btn-sm" :disabled="!pasted.trim()" @click="load(pasted)">
      <Download :size="16" />貼り付けた JSON を読み込む
    </button>

    <details>
      <summary class="cursor-pointer">JSON の例</summary>
      <pre class="mt-2 overflow-x-auto rounded-box bg-base-200 p-2 text-xs select-all">{{ CUSTOM_WORDS_EXAMPLE }}</pre>
    </details>
    <details>
      <summary class="cursor-pointer">生成 AI に作ってもらう (コピーして貼り付け)</summary>
      <pre class="mt-2 rounded-box bg-base-200 p-2 text-xs whitespace-pre-wrap select-all">{{
        CUSTOM_WORDS_AI_GUIDE
      }}</pre>
    </details>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, shallowRef } from 'vue'
  import { ArrowLeft, Check, Copy, Download, FolderOpen, Pencil, TriangleAlert } from '@lucide/vue'
  import {
    CUSTOM_FILE_MAX_BYTES,
    CUSTOM_FILE_TOO_LARGE,
    CUSTOM_WORDS_AI_GUIDE,
    CUSTOM_WORDS_EXAMPLE,
    parseCustomWords,
    type CustomWordSet,
    type CustomWordsResult,
  } from '../scripts/customWords'

  const props = defineProps<{ customWords: CustomWordSet | null }>()
  const emit = defineEmits<{ back: []; use: [value: CustomWordSet] }>()

  const pasted = ref('')
  const error = ref('')
  const notice = ref('')
  const loaded = shallowRef<Extract<CustomWordsResult, { ok: true }> | null>(null)
  /** 読み込んだ直後のもの。なければ保存済み */
  const target = computed(() => loaded.value?.set ?? props.customWords)

  const load = (text: string) => {
    const result = parseCustomWords(text)
    error.value = result.ok ? '' : result.error
    notice.value = ''
    loaded.value = result.ok ? result : null
  }

  /** 登録済みの語録集を JSON としてクリップボードへコピーする */
  const copyRegistered = async () => {
    if (!props.customWords) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(props.customWords, null, 2))
      error.value = ''
      notice.value = 'JSON をコピーしました'
    } catch {
      notice.value = ''
      error.value = 'クリップボードにコピーできませんでした'
    }
  }

  /** 登録済みの語録集を JSON テキストエリアへ展開する (適用までは保存内容を変更しない) */
  const editRegistered = () => {
    if (!props.customWords) return
    pasted.value = JSON.stringify(props.customWords, null, 2)
    loaded.value = null
    error.value = ''
    notice.value = ''
  }

  const readFile = async (event: Event) => {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]
    input.value = '' // 同じファイルを直して選び直せるようにする
    if (!file) return
    if (file.size > CUSTOM_FILE_MAX_BYTES) {
      loaded.value = null
      error.value = CUSTOM_FILE_TOO_LARGE
      return
    }
    try {
      load(await file.text())
    } catch {
      loaded.value = null
      error.value = 'ファイルを読み込めませんでした'
    }
  }
</script>
