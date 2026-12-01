// products/src/console/game/WordAlchemy/composables/useWordAlchemy.ts
// 言葉の錬金術の進行 (idle ↔ running) と、コメントの受け取り。盤面の進行そのものは render/WordAlchemyStage.ts が持つ
import { onBeforeUnmount, onMounted, reactive, ref, shallowRef, watch } from 'vue'
import { useConsoleT } from '@/console/composables/useConsoleT'
import { nanoid } from 'nanoid'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { createStreamId } from '@/console/common/scripts/streamId'
import { createOmikenHistory } from '@/common/OmikenHistory'
import { createMockUserPool, pickTestComment, type MockUserPool } from '@/common/MockUser'
import { POST_SETTINGS } from '@/sdk/PostSettings'
import { GetOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
import type { AiSlotKeyType } from '@/types/api'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { createAiClient } from '../ai/aiClient'
import { runAlchemy } from '../ai/alchemy'
import type { AlchemyCategory, AlchemyColor } from '../ai/alchemyTypes'
import { itemList } from '../maps/WordAlchemyItemMap'
import { wordAlchemyMessages } from '../maps/WordAlchemyMessageMap'
import { DEFAULT_POT, potMap, type PotKey } from '../maps/WordAlchemyPotMap'
import type { BrewHandler, BrewMaterial, StageOptions, WordAlchemyStage } from '../render/WordAlchemyStage'
import type { CodexEntry } from '../scripts/codex'
import { drawItem } from '../scripts/drawItem'
import { buildDiscoveryLogs, WORD_ALCHEMY_EVENT_KEY } from '../scripts/discoveryLog'
import { resolveBrewPot } from '../scripts/potRules'
import { useAiSettings } from './useAiSettings'
import { useCodex } from './useCodex'
import { AUTO_COMMENT_INTERVAL_SECONDS, AUTO_COMMENT_USER_COUNT } from '../scripts/wordAlchemyConstants'

export type WordAlchemyPhase = 'idle' | 'running'
export type CommentSource = 'live' | 'auto'
export type CommentStatus = 'connecting' | 'ready' | 'error'
/** すでに図鑑にある枠へ、また同じアイテムが出たときの、新旧どちらを残すかの選択待ち */
export type ReplaceChoice = {
  pot: PotKey
  itemId: string
  category: AlchemyCategory
  color: AlchemyColor
  old: CodexEntry
  next: CodexEntry
}
/** 直近の完成品の判定に使ったもの (main / sub: その接続先の AI / mock: キー未設定 / failed: AI が失敗して Mock / limited: 上限超過で Mock) */
export type AiLast = 'main' | 'sub' | 'mock' | 'failed' | 'limited'

/**
 * - コメントは OneSDK の購読で受け取り、ゲーム中に届いた新規コメントだけを盤面へ渡す (履歴・BOT・非表示中は除く)
 * - コメントオートモードでは、実コメントを無視して、一定間隔で架空のコメントを入れる (非表示の間は入れない)
 */
export function useWordAlchemy() {
  const t = useConsoleT()
  const phase = ref<WordAlchemyPhase>('idle')
  const commentSource = ref<CommentSource>('live')
  const commentStatus = ref<CommentStatus>('connecting')
  const stage = shallowRef<WordAlchemyStage | null>(null)
  /** 鍋の種類。タイトルでも、ゲーム中の上部バーでも変えられる (ゲーム中に変えると、鍋の中身は捨てる) */
  const potType = ref<PotKey>(DEFAULT_POT)
  /** 煮込みの確認の答え待ちの材料 (なければ null)。確認の表示に使う */
  const pending = ref<BrewMaterial[] | null>(null)
  /** 新旧どちらを残すかの選択待ち (なければ null)。選ばずに閉じた・次が出た・ゲームをやめたときは、古いほうが残る */
  const replaceChoice = ref<ReplaceChoice | null>(null)

  const aiSettings = useAiSettings()
  /** 画面に出す、AI の状態 (直近の判定に使ったものと、このウィンドウを開いてからの回数) */
  const aiUsage = reactive({ last: 'mock' as AiLast, ai: 0, mock: 0 })

  /**
   * 盤面に渡す設定。完成品は runAlchemy で決める。
   * AI の接続先が設定されていれば、サーバーの中継ハンドラ経由で聞く (メイン → サブの切り替えはサーバーが行う)。未設定なら Mock だけ
   */
  const codex = useCodex()
  /** ゲームログの保存先 (1配信 = 1ファイル)。このウィンドウを開いている間は、同じファイルに残す */
  const streamId = createStreamId()
  /** ゲームログへの記録に失敗したときの理由 (成功したら空) */
  const recordError = ref('')

  /** 発見をゲームログに記録する (材料を出したユーザーごとに 1 件。同じ内容を再送しても二重にならない)。オートの架空ユーザーは記録しない */
  const recordDiscovery = async (found: {
    name: string
    isNew: boolean
    users: { userId: string; userName: string }[]
  }) => {
    if (commentSource.value === 'auto') return
    const createdAt = Date.now()
    const logs = buildDiscoveryLogs({
      ...found,
      discoveryId: `d-${createdAt.toString(36)}-${nanoid(8)}`,
      createdAt,
    })
    if (!logs.length) return
    try {
      await gameStateApi.appendGameLogs(streamId, WORD_ALCHEMY_EVENT_KEY, logs)
      recordError.value = ''
    } catch (error) {
      recordError.value =
        error instanceof ConnectionError
          ? t('consoleViews.wordAlchemy.recordFailed')
          : error instanceof Error
            ? error.message
            : String(error)
    }
  }

  /**
   * 煮込み: 完成品の判定 (名前・分類・色) → アイテムの抽選 → 図鑑に記録。抽選できなければ、アイテムは生成せずメッセージだけ出す。
   * 闇鍋は、煮込みごとに 1 回、ほかの鍋から指示を引く (煮込み中は伏せて、完成のカードで明かす)。
   * 中止・やり直しをしたゲームについても、煮込みが完了していたものは、図鑑とゲームログに記録される (中止以降は盤面に出ない)
   */
  const brew: BrewHandler = async (materials) => {
    const pot = potType.value
    const brewPot = resolveBrewPot(pot)
    let usedSlot: AiSlotKeyType = 'main'
    const client = aiSettings.configured.value ? createAiClient((slot) => (usedSlot = slot)) : null
    const { result, source, rateLimited } = await runAlchemy(
      materials.map((m) => m.text),
      brewPot,
      client
    )
    if (source === 'ai') {
      aiUsage.ai++
      aiUsage.last = usedSlot
    } else {
      aiUsage.mock++
      aiUsage.last = rateLimited ? 'limited' : client ? 'failed' : 'mock'
    }
    const item = drawItem(itemList, result.c, result.k)
    if (!item) {
      const lost = wordAlchemyMessages.lost
      return { title: lost[Math.floor(Math.random() * lost.length)], kind: 'lost' }
    }
    const entry: CodexEntry = {
      name: result.n,
      materials: materials.map((m) => ({ text: m.text, userName: m.userName })),
      at: Date.now(),
    }
    const existing = codex.entryOf(pot, item.id)
    const isNew = !existing
    if (isNew) codex.store(pot, item.id, entry)
    void recordDiscovery({ name: result.n, isNew, users: materials })
    const outcome = isNew ? wordAlchemyMessages.outcome.new : wordAlchemyMessages.outcome.known
    return {
      title: result.n,
      subtitle: brewPot === pot ? outcome : `${outcome} (${wordAlchemyMessages.potReveal(potMap[brewPot].label)})`,
      kind: isNew ? 'new' : 'known',
      // 既発見のときだけ、完成のカードを出した瞬間に、新旧の選択を出す (結果を先出ししない)
      onShown: existing
        ? () =>
            (replaceChoice.value = {
              pot,
              itemId: item.id,
              category: item.category,
              color: item.color,
              old: existing,
              next: entry,
            })
        : undefined,
    }
  }

  const stageOptions: StageOptions = {
    brew,
    onConfirmChange: (materials) => (pending.value = materials),
    potLook: () => potMap[potType.value].look,
  }

  /** 鍋を変えたら、鍋の中身 (入った材料・押し込み中のことば・煮込みの確認) は捨てる。煮込み中のものは、変更前の鍋の結果として続ける */
  watch(potType, () => stage.value?.clearPot())

  /** 新旧の選択への答え (新しいほうを選んだときだけ、図鑑の枠を置き換える。閉じたときは古いほうが残る) */
  const resolveReplace = (useNew: boolean) => {
    const choice = replaceChoice.value
    replaceChoice.value = null
    if (choice && useNew) codex.store(choice.pot, choice.itemId, choice.next)
  }

  /** 煮込みの確認への答え (盤面のボタンから。キーの答えは盤面が直接受ける) */
  const confirm = (yes: boolean) => stage.value?.confirm(yes)

  let _autoPool: MockUserPool | null = null
  let autoTimer = 0

  const stopAuto = () => {
    clearInterval(autoTimer)
    autoTimer = 0
    _autoPool = null
  }

  const start = (source: CommentSource) => {
    if (phase.value === 'running' || !stage.value) return
    commentSource.value = source
    stopAuto()
    if (source === 'auto') {
      const pool = createMockUserPool(AUTO_COMMENT_USER_COUNT)
      _autoPool = pool
      autoTimer = window.setInterval(() => {
        if (document.hidden) return
        const user = pool.pick('regular')
        stage.value?.spawn({ userId: user.userId, userName: user.userName, comment: pickTestComment('all') })
      }, AUTO_COMMENT_INTERVAL_SECONDS * 1000)
    }
    stage.value.start()
    phase.value = 'running'
  }

  const abort = () => {
    if (phase.value !== 'running') return
    stopAuto()
    replaceChoice.value = null
    stage.value?.stop()
    phase.value = 'idle'
  }

  // ---- コメント (OneSDK の購読) ----

  // 受け取り済みコメントの履歴 (再配信されたコメントを、ことばにしないため)
  const { addOmikens, clearOmikens } = createOmikenHistory()

  const onComments = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    if (isReset) {
      clearOmikens()
      return
    }
    // 履歴やゲーム前のコメントも、「受け取り済み」として覚える (再配信されたときに、新規コメントにならないように)
    const newOmikens = addOmikens(omikens)
    if (isFirstLoad || phase.value !== 'running' || document.hidden || commentSource.value === 'auto') return
    for (const omiken of newOmikens) {
      if (omiken.userId === POST_SETTINGS.botUserId) continue // おみくじBOT自身の投稿は、ユーザーではない
      stage.value?.spawn({ userId: omiken.userId, userName: omiken.userName, comment: omiken.comment })
    }
  }

  /** 購読は 1 回だけ行う (呼び直すと履歴が再配信されるため。ゲーム中かどうかは phase で切り替える) */
  const connectComments = async () => {
    commentStatus.value = 'connecting'
    try {
      commentStatus.value = (await GetOmikenComments(onComments)) ? 'ready' : 'error'
    } catch (error) {
      console.error('[WordAlchemy] コメントの購読に失敗しました:', error)
      commentStatus.value = 'error'
    }
  }

  onMounted(() => {
    void connectComments()
    void codex.load()
    void aiSettings.load()
  })
  onBeforeUnmount(stopAuto)

  return {
    phase,
    commentSource,
    commentStatus,
    potType,
    pending,
    replaceChoice,
    codex,
    aiSettings,
    aiUsage,
    recordError,
    stageOptions,
    setStage: (value: WordAlchemyStage) => (stage.value = value),
    start,
    abort,
    confirm,
    resolveReplace,
    connectComments,
  }
}
