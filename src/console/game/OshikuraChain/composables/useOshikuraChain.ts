// products/src/console/game/OshikuraChain/composables/useOshikuraChain.ts
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { createOmikenHistory } from '@/common/OmikenHistory'
import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'
import { createMockUserPool, type MockUserPool } from '@/common/MockUser'
import { pickAutoWord } from '../scripts/autoWords'
import { pickCustomWord, type CustomWordSet } from '../scripts/customWords'
import { POST_SETTINGS } from '@/sdk/PostSettings'
import { GetOmikenComments, unsubscribeOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
import { MAX_GAME_LOGS_PER_APPEND } from '@/types/api'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { autoWordCountAt, collectAutoSpawns } from '../scripts/autoComment'
import { lowTimeWarningOf } from '../scripts/lowTimeWarning'
import { resumeAudio } from '@product/common/sounds/audioCore'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
import { playSoundFile } from '@product/common/sounds/soundFile'
import { SOUND_FILE_DEFS } from '@product/common/sounds/soundFileDefs'
import { isMoveKey, resolveInput } from '../../common/heroInput'
import type { OshikuraChainConfig } from '../scripts/oshikuraChainConfig'
import {
  AUTO_COMMENT_INTERVAL_SECONDS,
  AUTO_COMMENT_USER_COUNT,
  CONTRIBUTION_EVENT_KEY,
  LOW_TIME_BANNER_SECONDS,
  LOW_TIME_BEEP_INTERVAL_SECONDS,
  BOSS_RUSH_BANNER_SECONDS,
  COUNTDOWN_STEP_SECONDS,
  MAX_FRAME_SECONDS,
  SURVIVAL_EVENT_KEY,
  TIME_ATTACK_EVENT_KEY,
} from '../scripts/oshikuraChainConstants'
import {
  advance,
  createGame,
  endGame,
  getContributionRanking,
  type GameState,
  type OshikuraChainEvent,
  type SpawnRequest,
} from '../scripts/oshikuraChainEngine'
import {
  buildContributionLogs,
  buildSurvivalLog,
  buildTimeAttackLog,
  buildGameLogDisplay,
  type GameLogDisplayTexts,
  type RecordTexts,
} from '../scripts/oshikuraChainRecord'
import { createRng, type Rng } from '../../common/rng'
import { useOshikuraChainConfig } from './useOshikuraChainConfig'
import { resolveInitialGameLanguage, setGameLanguage, useGameI18n } from '../i18n'
import type { GameLanguageSelection } from '../scripts/gameLanguage'

export type OshikuraChainPhase = 'idle' | 'countdown' | 'running' | 'over'
/** ゲームログへの記録の状態 */
export type RecordStatus = 'idle' | 'saving' | 'saved' | 'error'
export type CommentStatus = 'connecting' | 'ready' | 'error'

/** 演出が受け取らないまま溜まるイベントの上限 */
const MAX_QUEUED_EVENTS = 200

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

/** 文字入力中のキーは、ゲームの操作にしない */
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

/**
 * おしくらチェインの進行
 * idle (メニュー) → running → over (結果)。running 中に abort (やめる) しても over になり、結果を記録する
 * - 時間は、フレームごとの経過時間 (上限つき) を足したゲーム内の時計で進める。更新は requestAnimationFrame だけから呼ぶので、
 *   ウィンドウが非表示の間は、ゲームも止まる (再表示されたら、そのときの状態から続ける)
 * - コメントは OneSDK の購読で受け取り、届いた時刻をつけて溜める。ゲーム中のコメントだけが邪魔者になる (履歴・BOT・非表示中は除く)
 * - コメントオートモードでは、実コメントを無視して、ゲーム内の時計で一定間隔 (AUTO_COMMENT_INTERVAL_SECONDS) ごとに架空のコメントを入れる
 * - 進行で起きたこと (出現・撃破) は、演出用のイベントとして溜める。演出側が drainEvents で受け取る (ゲームから演出は操作しない)
 * - 結果は、終わったときに自動でゲームログ (GameLog) に記録する。ユーザーの得点 (update-user-stats) は変えない
 *   耐久: 貢献度 (実コメントのときだけ) + 生存時間 / タイムアタック: クリアしたときだけ、クリアタイム (やめたときは記録しない)
 */
export function useOshikuraChain() {
  // コンソールの言語は初期値の判定にだけ使う。ゲームの文言と言葉はゲーム内言語に従う
  const { locale: consoleLocale } = useI18n()
  const { locale: gameLocale, selection, t } = useGameI18n()
  setGameLanguage(resolveInitialGameLanguage(null, consoleLocale.value))
  const configStore = useOshikuraChainConfig()

  const phase = ref<OshikuraChainPhase>('idle')
  /** メニュー (タイトル・コンフィグ・スタート) を出すか。上部バーのクリックで開閉する */
  const showMenu = ref(false)
  const state = shallowRef<GameState | null>(null)
  /** ゲーム中に使っている設定 (スタートしたときの値。ゲーム中は変わらない) */
  const activeConfig = shallowRef<OshikuraChainConfig | null>(null)
  const commentStatus = ref<CommentStatus>('connecting')
  const recordStatus = ref<RecordStatus>('idle')
  /** 残り 1 分の警告中か (耐久のみ。外枠の赤い点滅に使う) */
  const lowTimeWarning = ref(false)
  /** 「残り1分！」を中央に出すか (警告の開始時に約 2 秒だけ) */
  const showLowTimeBanner = ref(false)
  /** 「ボスラッシュ発動！」を中央に出すか (発動時に約 2 秒だけ) */
  const showBossRushBanner = ref(false)
  /** スタートのカウントダウン (3・2・1・0 = GO!。カウントダウン中でなければ null) */
  const countdown = ref<number | null>(null)
  const recordError = ref('')

  let rng: Rng = createRng(1)
  let runId = ''
  /** ゲーム内の時計 (開始からの秒)。ゲーム中だけ、フレームごとに進む */
  let gameClock = 0
  let lastFrameAt = 0
  let recordedAt = 0
  let pendingSpawns: SpawnRequest[] = []
  /** コメントオートモード: 架空の投稿者のプールと、次にコメントを入れる時刻 (ゲーム内の時計の秒)。オートでないときは null */
  let autoPool: MockUserPool | null = null
  let nextAutoAt = 0
  let eventQueue: OshikuraChainEvent[] = []
  /** 警告ビープを次に鳴らす時刻と、バナーを消す時刻 (ゲーム内の時計) */
  let nextBeepAt = 0
  let lowTimeBannerUntil = 0
  let bossRushBannerUntil = 0
  const heldCodes: string[] = []
  /** 設定の保存を待っている間の、二重スタートを防ぐ */
  let starting = false
  /** 保存を待つ間に画面が変わったら、開始を取りやめる */
  let startToken = 0
  let frameId = 0
  let countdownTimer: ReturnType<typeof setInterval> | null = null

  const ranking = computed(() => (state.value ? getContributionRanking(state.value) : []))

  /** 描画用の時計。ゲーム中はゲーム内の時計、それ以外は止まった時刻 */
  const getClock = () => (phase.value === 'running' ? gameClock : (state.value?.elapsed ?? 0))

  /** 溜まった演出用のイベントを渡して、空にする (受け取り手がいなくても溜まり続けないよう、上限がある) */
  const drainEvents = (): OshikuraChainEvent[] => {
    const events = eventQueue
    eventQueue = []
    return events
  }

  // ---- 進行 ----

  const stopDriver = () => {
    cancelAnimationFrame(frameId)
    frameId = 0
  }

  /**
   * オートモードの架空のコメント (初見扱いにはしない。倍率のリセットは、実コメントのときだけ)。
   * 時間が経つと、同じ投稿者の「ことばだけ」の追加が増える (autoWordCountAt。アイコンは増やさない)
   */
  const makeAutoSpawn = (atSeconds: number): SpawnRequest[] => {
    const user = autoPool!.pick('regular')
    const custom = activeConfig.value?.language === 'custom' ? activeConfig.value.customWords : null
    const pickWord = () =>
      custom ? pickCustomWord(custom, 'normal', rng) : pickAutoWord(atSeconds, selection.value, rng)
    const base: SpawnRequest = {
      atSeconds,
      userId: user.userId,
      userName: user.userName,
      profileImage: getAvatarUrl(user.userName),
      isFirst: false,
      comment: pickWord(),
      singleWord: !!custom,
    }
    const count = autoWordCountAt(activeConfig.value?.difficulty ?? 2, atSeconds)
    const extras = Array.from({ length: count - 1 }, () => ({
      ...base,
      comment: pickWord(),
      wordsOnly: true,
    }))
    return [base, ...extras]
  }

  const pump = () => {
    const current = state.value
    const config = activeConfig.value
    if (phase.value !== 'running' || !current || !config) return
    if (autoPool) {
      // ゲーム内の時計で、きっちり一定間隔。非表示の間は時計が止まるので、コメントも入らない
      const due = collectAutoSpawns(nextAutoAt, gameClock, AUTO_COMMENT_INTERVAL_SECONDS, makeAutoSpawn)
      nextAutoAt = due.nextAt
      if (due.spawns.length) pendingSpawns = [...pendingSpawns, ...due.spawns]
    }
    const result = advance(
      current,
      config,
      gameClock,
      resolveInput(heldCodes),
      pendingSpawns,
      rng,
      undefined,
      selection.value,
      gameLocale.value
    )
    pendingSpawns = result.pending
    if (result.events.some((e) => e.type === 'bossRushStart')) {
      showBossRushBanner.value = true
      bossRushBannerUntil = gameClock + BOSS_RUSH_BANNER_SECONDS
    }
    if (showBossRushBanner.value && gameClock >= bossRushBannerUntil) showBossRushBanner.value = false
    if (result.events.length) eventQueue = [...eventQueue, ...result.events].slice(-MAX_QUEUED_EVENTS)
    if (result.state === current) return
    state.value = result.state
    updateLowTimeWarning(result.state)
    if (result.state.over) finish()
    // 刻みの上限で止まったときは、次のフレームで続きを進める
  }

  /**
   * 残り 1 分の警告 (耐久のみ)。判定は表示している残り時間に合わせ、音のタイミングはゲーム内の時計で数える
   * (非表示の間は時計が止まるので鳴らない。ゲームオーバー・終了では finish で止める)
   */
  const updateLowTimeWarning = (current: GameState) => {
    if (current.gameMode !== 'endurance' || current.over) {
      lowTimeWarning.value = false
      showLowTimeBanner.value = false
      return
    }
    const warning = lowTimeWarningOf(current.timeLeft, lowTimeWarning.value)
    if (warning && !lowTimeWarning.value) {
      showLowTimeBanner.value = true
      lowTimeBannerUntil = gameClock + LOW_TIME_BANNER_SECONDS
      nextBeepAt = gameClock
    }
    lowTimeWarning.value = warning
    if (showLowTimeBanner.value && gameClock >= lowTimeBannerUntil) showLowTimeBanner.value = false
    if (warning && gameClock >= nextBeepAt) {
      playSoundFile(SOUND_FILE_DEFS.warn.file, { volume: SOUND_FILE_DEFS.warn.volume })
      nextBeepAt = gameClock + LOW_TIME_BEEP_INTERVAL_SECONDS
    }
  }

  const startDriver = () => {
    stopDriver()
    lastFrameAt = 0
    const loop = (timestamp: number) => {
      // 非表示の間は、このコールバックが呼ばれない。再表示の最初のフレームは、経過時間の上限で丸める
      const dt = lastFrameAt ? Math.min(MAX_FRAME_SECONDS, (timestamp - lastFrameAt) / 1000) : 0
      lastFrameAt = timestamp
      gameClock += dt
      pump()
      if (phase.value === 'running') frameId = requestAnimationFrame(loop)
    }
    frameId = requestAnimationFrame(loop)
  }

  const stopCountdown = () => {
    if (countdownTimer) clearInterval(countdownTimer)
    countdownTimer = null
    countdown.value = null
  }

  const start = async () => {
    if (starting || phase.value === 'running' || phase.value === 'countdown') return
    if (configStore.draft.language === 'custom' && !configStore.draft.customWords) {
      configStore.loadError.value = 'カスタムの語録集がないため開始できません。読み込んでください'
      return
    }
    starting = true
    const token = ++startToken
    const config = await configStore.commit().finally(() => (starting = false))
    if (token !== startToken) return
    stopDriver()
    activeConfig.value = config
    rng = createRng((Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0)
    runId = `run-${Date.now().toString(36)}-${Math.floor(rng() * 0x10000).toString(36)}`
    state.value = createGame(config)
    pendingSpawns = []
    autoPool = config.commentSource === 'auto' ? createMockUserPool(AUTO_COMMENT_USER_COUNT) : null
    nextAutoAt = AUTO_COMMENT_INTERVAL_SECONDS
    heldCodes.length = 0
    recordStatus.value = 'idle'
    recordError.value = ''
    gameClock = 0
    eventQueue = []
    showMenu.value = false
    lowTimeWarning.value = false
    showLowTimeBanner.value = false
    showBossRushBanner.value = false
    resumeAudio() // 開始の操作で、ブラウザの音の自動再生制限を解く
    // カウントダウン (3・2・1・GO! を各 COUNTDOWN_STEP_SECONDS)。GO! の瞬間からゲームの時計を進める
    phase.value = 'countdown'
    countdown.value = 3
    const beep = (go: boolean) => (go ? playCountdownGo() : playCountdownBeep())
    beep(false)
    if (countdownTimer) clearInterval(countdownTimer)
    countdownTimer = setInterval(() => {
      if (countdown.value === null) return
      countdown.value--
      beep(countdown.value === 0)
      if (countdown.value < 0) {
        stopCountdown()
        phase.value = 'running'
        startDriver()
      }
    }, COUNTDOWN_STEP_SECONDS * 1000)
  }

  /** コメントを受信できていないときの警告から、オートに切り替えて始める */
  const startWithAuto = async () => {
    configStore.setCommentSource('auto')
    await start()
  }

  const finish = () => {
    stopDriver()
    lowTimeWarning.value = false
    showLowTimeBanner.value = false
    showBossRushBanner.value = false
    phase.value = 'over'
    recordedAt = Date.now()
    void record()
  }

  /** ゲーム中にやめる。時間切れと同じく、いまの生存時間で終わりにして、結果を記録する (ウィンドウを閉じたときは、記録しない) */
  const abort = () => {
    // カウントダウン中のやめるは、開始の中止 (記録しない)
    if (phase.value === 'countdown') {
      stopCountdown()
      phase.value = 'idle'
      state.value = null
      showMenu.value = true
      return
    }
    const current = state.value
    if (phase.value !== 'running' || !current) return
    pendingSpawns = []
    heldCodes.length = 0
    state.value = endGame(current)
    finish()
  }

  /** 裏メニューでの言語選択。すぐに反映し、設定にも保存する (次回起動時に復元) */
  const setLanguage = async (language: GameLanguageSelection) => {
    setGameLanguage(language)
    configStore.setLanguage(language)
    await configStore.commit()
  }

  /** 語録集を保存して、カスタムに切り替える */
  const useCustomWords = async (customWords: CustomWordSet) => {
    configStore.setCustomWords(customWords)
    await setLanguage('custom')
  }

  const toMenu = () => {
    if (phase.value === 'running') return
    startToken++
    phase.value = 'idle'
    state.value = null
    showMenu.value = true
  }

  /** 上部バーのクリック。ゲーム中は何もしない (ゲームは止めない) */
  const toggleMenu = () => {
    if (phase.value !== 'idle') return
    startToken++
    showMenu.value = !showMenu.value
  }

  // ---- 記録 ----

  /** 記録に入れる文言 (現在の言語。記録した時点の言語で、GameLog に残る) */
  const recordTexts = (): RecordTexts => ({
    playerName: t('oshikuraChain.record.playerName'),
    difficulty: {
      names: {
        1: t('oshikuraChain.menu.styles.1'),
        2: t('oshikuraChain.menu.styles.2'),
        3: t('oshikuraChain.menu.styles.3'),
      },
      custom: t('oshikuraChain.record.custom'),
    },
    contributionItem: (seconds, spawned) => t('oshikuraChain.record.contributionItem', { seconds, count: spawned }),
  })

  /** GameLog の表示名と見出し (記録した時点のゲーム内言語) */
  const gameLogDisplayTexts = (): GameLogDisplayTexts => {
    const d = (key: string) => t(`oshikuraChain.record.display.${key}`)
    return {
      gameName: t('oshikuraChain.label'),
      contribution: d('contribution'),
      contributionScore: d('contributionScore'),
      contributionItem: d('breakdown'),
      survival: d('survival'),
      survivalScore: d('survivalScore'),
      timeAttack: d('timeAttack'),
      timeAttackScore: d('timeAttackScore'),
      timeStyle: d('timeStyle'),
    }
  }

  /**
   * 結果をゲームログに記録する (同じ内容を何度送っても、サーバーが二重に保存しない。失敗したら再試行できる)
   * - 耐久: ユーザーごとの貢献度 (実コメントのときだけ。オートの架空ユーザーは、ランキングに混ぜない) と、配信者の生存時間
   * - タイムアタック: クリアしたときだけ、配信者のクリアタイム (やめたときは記録しない)
   */
  const record = async () => {
    const finished = state.value
    const config = activeConfig.value
    if (!finished?.over || !config || !runId || recordStatus.value === 'saving' || recordStatus.value === 'saved')
      return
    if (finished.gameMode === 'timeAttack' && !finished.cleared) return
    const id = runId
    const texts = recordTexts()
    const display = buildGameLogDisplay(gameLogDisplayTexts())
    recordStatus.value = 'saving'
    recordError.value = ''
    try {
      if (finished.gameMode === 'timeAttack') {
        await gameStateApi.appendGameLogs(
          TIME_ATTACK_EVENT_KEY,
          [buildTimeAttackLog(finished, id, config, recordedAt, texts)],
          display.timeAttack
        )
      } else {
        if (config.commentSource === 'live') {
          // ユーザーごとの貢献度 (1 回に送れる件数の上限があるので、分けて送る) と、全体の生存時間は、別の eventKey に記録する
          const contributionLogs = buildContributionLogs(finished, id, recordedAt, texts)
          for (let i = 0; i < contributionLogs.length; i += MAX_GAME_LOGS_PER_APPEND) {
            await gameStateApi.appendGameLogs(
              CONTRIBUTION_EVENT_KEY,
              contributionLogs.slice(i, i + MAX_GAME_LOGS_PER_APPEND),
              display.contribution
            )
          }
        }
        await gameStateApi.appendGameLogs(
          SURVIVAL_EVENT_KEY,
          [buildSurvivalLog(finished, id, config, recordedAt, texts)],
          display.survival
        )
      }
      if (id === runId) recordStatus.value = 'saved'
    } catch (error) {
      if (id !== runId) return // 保存中に、次のゲームが始まっていた
      recordStatus.value = 'error'
      recordError.value =
        error instanceof ConnectionError ? t('oshikuraChain.record.connectionError') : messageOf(error)
    }
  }

  // ---- コメント (OneSDK の購読) ----

  // 受け取り済みコメントの履歴 (再配信されたコメントを、邪魔者にしないため)
  const { addOmikens, clearOmikens } = createOmikenHistory()

  const onComments = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    if (isReset) {
      clearOmikens()
      return
    }
    // 履歴 (購読の最初に届く過去のコメント) やゲーム前のコメントも、「受け取り済み」として覚える
    // (覚えておかないと、あとから再配信されたときに、新規コメントとして邪魔者になる)
    const newOmikens = addOmikens(omikens)
    // 邪魔者になるのは、ゲーム中に届いた新規コメントだけ (非表示の間は、ゲームが止まっているので無視する)
    // コメントオートモードでは、実コメントは無視する (履歴への登録は上で済ませてあるので、あとで再配信されても出ない)
    if (isFirstLoad || phase.value !== 'running' || document.hidden || activeConfig.value?.commentSource === 'auto')
      return
    const atSeconds = gameClock
    for (const omiken of newOmikens) {
      if (omiken.userId === POST_SETTINGS.botUserId) continue // おみくじBOT自身の投稿は、ユーザーではない
      pendingSpawns.push({
        atSeconds,
        userId: omiken.userId,
        userName: omiken.userName,
        profileImage: omiken.profileImage,
        isFirst: omiken.meta.tc === 1, // その人の最初のコメント (初見さん)。倍率リセットの判定に使う
        comment: omiken.comment, // 文字数に応じて、「ことば」が降ってくる
        giftPrice: omiken.giftPrice ?? undefined, // ギフトなら、ことばの保護と倍率の冷却も起きる
      })
    }
  }

  /** 購読は 1 回だけ行う (呼び直すと履歴が再配信されるため。ゲーム中かどうかは phase で切り替える) */
  const connectComments = async () => {
    commentStatus.value = 'connecting'
    try {
      commentStatus.value = (await GetOmikenComments(onComments)) ? 'ready' : 'error'
    } catch (error) {
      console.error('[OshikuraChain] コメントの購読に失敗しました:', error)
      commentStatus.value = 'error'
    }
  }

  // ---- キー入力 (WASD) ----

  const onKeydown = (event: KeyboardEvent) => {
    if (!isMoveKey(event.code) || isTyping(event.target)) return
    if (phase.value === 'running') event.preventDefault()
    if (!heldCodes.includes(event.code)) heldCodes.push(event.code)
  }
  const onKeyup = (event: KeyboardEvent) => {
    const index = heldCodes.indexOf(event.code)
    if (index >= 0) heldCodes.splice(index, 1)
  }
  /** ウィンドウが外れたとき、キーを離したことが伝わらず、押しっぱなしになるのを防ぐ */
  const clearKeys = () => {
    heldCodes.length = 0
  }

  onMounted(() => {
    // 保存済みの言語があれば復元する。なければコンソールの言語のまま
    void configStore.load().then(() => {
      if (configStore.draft.language) setGameLanguage(configStore.draft.language)
    })
    void connectComments()
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('keyup', onKeyup)
    window.addEventListener('blur', clearKeys)
  })
  onBeforeUnmount(() => {
    startToken++
    stopDriver()
    stopCountdown()
    unsubscribeOmikenComments()
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('keyup', onKeyup)
    window.removeEventListener('blur', clearKeys)
  })

  return {
    phase,
    showMenu,
    lowTimeWarning,
    showLowTimeBanner,
    showBossRushBanner,
    countdown,
    state,
    activeConfig,
    ranking,
    commentStatus,
    recordStatus,
    recordError,
    configStore,
    getClock,
    drainEvents,
    start,
    startWithAuto,
    abort,
    toMenu,
    toggleMenu,
    setLanguage,
    useCustomWords,
    record,
    connectComments,
  }
}
