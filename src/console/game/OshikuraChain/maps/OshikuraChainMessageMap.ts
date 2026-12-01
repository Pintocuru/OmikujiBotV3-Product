// products/src/console/game/OshikuraChain/maps/OshikuraChainMessageMap.ts
// おしくらチェイン画面の文言 (日本語)。
import type { ParticipantIconKind } from '../scripts/participantIconTraits'
import i18n from '@/i18n/consoleI18n'

const jaMessages = {
  title: 'おしくらチェイン',
  startMenuLabel: 'スタートメニューを開く',
  fallbackTitle: 'おしくらチェイン',
  bar: {
    openHint: 'クリックでメニューを開く',
    timeLeft: '残り時間',
    heat: 'ヒート', // もう使いません (削除可)
    multiplier: (value: number) => `×${value.toFixed(2)}`,
    heatTitle: (value: number) => `残り時間が ${value.toFixed(2)} 倍の速さで減っています (エンジンのヒートアップ)`,
    chainTitle: '連鎖数 / この連鎖で得た秒数',
    elapsedTitle: '経過時間',
    iconsTitle: 'アイコンの数 / 上限',
    iconsNearLimit: 'アイコン数が上限に近づいています',
    iconsAtLimit: 'アイコンの上限です。これ以上、新しいアイコンは出現しません',
    gained: '獲得',
    gainedValue: (gained: string, target: string) => `${gained} / ${target}`,
    auto: 'オート',
    abort: 'やめる',
    abortConfirm: 'もう一度押すと終了 (結果を記録)',
  },
  menu: {
    description:
      '盤面に降ってくるユーザーのアイコンやコメントを、外へ押し出そう！押し出すことで燃料が放出され、残り時間が増えます。連続で押し出して、連鎖ボーナスを狙おう。',
    howTo: '操作：',
    pushHint: 'コメントにぶつかると押し出せます。',
    difficultyEasy: 'やさしい',
    difficultyHard: 'むずかしい',
    start: (difficulty: number, minutes: number) => `スタート（難易度 ${difficulty}・目安 約${minutes}分）`,
    difficulty: '難易度',
    difficultyValue: (level: number) => `レベル ${level}`,
    estimate: (minutes: number) => `1ゲームの目安：約${minutes}分`,
    difficultyHint: '初見コメントによる倍率リセットを考慮しない目安です',
    difficultyHintTimeAttack: '難易度で、アイコン・ことばの獲得秒数が変わります',
    mode: 'モード',
    modes: { endurance: '耐久', timeAttack: 'タイムアタック' },
    enduranceHint: (max: number) =>
      `残り時間が 0 になるまで、押し出して時間を増やし続けます。時間が経つほどエンジンがヒートアップして、残り時間が速く減ります (最大 ×${max})。`,
    timeAttackHint: (minutes: number) => `獲得秒数の合計が ${minutes} 分に届くまでのタイムを競います。`,
    commentSource: 'コメント',
    commentSources: { live: '配信のコメント', auto: 'オート' },
    liveHint: '配信のコメント (わんコメ) が、アイコンとことばになります。',
    autoHint: (seconds: number) => `配信のコメントは無視して、${seconds} 秒ごとに架空のコメントが入ります。`,
    startTimeAttack: (difficulty: number) => `スタート（タイムアタック・難易度 ${difficulty}）`,
    config: 'コンフィグ',
    close: '閉じる',
    resetConfig: '初期値に戻す',
    configNote: '変更は、スタートしたときに保存されます',
    resetMultiplierOnFirst: '初見コメントでヒート倍率をリセットする',
    resetMultiplierHint:
      '有効にすると、初見コメントが届いたとき倍率が ×1 に戻ります (エンジンが冷えます)。ゲーム時間は目安より長くなる場合があります。',
    configLoadError: (message: string) => `設定を読み込めませんでした (初期値で始めます): ${message}`,
    configSaveError: (message: string) => `設定を保存できませんでした: ${message}`,
    offline: 'サーバーに接続できません。設定は保存されず、結果も記録できません',
  },
  comments: {
    connecting: 'わんコメに接続中…',
    error: 'わんコメに接続できません。コメントがアイコンになりません',
    retry: '再接続',
  },
  kinds: {
    static: 'アイコン',
    boss: '巨大化',
  } satisfies Record<ParticipantIconKind, string>,
  result: {
    title: 'ゲームオーバー',
    survived: '生存時間',
    bestChain: (count: number) => `最大 ${count} 連鎖`,
    removed: (icons: number, words: number) => `押し出し: アイコン ${icons} 個 / ことば ${words} 個`,
    ranking: '時間を生んだ人',
    seconds: (seconds: number) => `+${seconds} 秒`,
    none: '記録はありません',
    timeAttack: {
      cleared: 'クリア！',
      aborted: 'ゲーム終了',
      time: 'クリアタイム',
      playTime: 'プレイ時間',
      notRecorded: '目標に届かなかったため、記録しません',
    },
    again: 'もう一度',
    toMenu: 'メニューへ',
  },
  record: {
    saving: '結果を記録中…',
    saved: (streamId: string) => `結果を GameLog に記録しました (${streamId})`,
    error: (message: string) => `結果を記録できませんでした: ${message}`,
    retry: '再試行',
  },
  test: {
    title: 'テストコメント',
    expectedUsers: '想定ユーザー数',
    people: (count: number) => `${count}人`,
    pickMode: { even: '均等', regular: '常連あり' },
    interval: '間隔 (秒)',
    send: '送信',
    auto: '自動',
    stop: '停止',
    burst: '×10',
    sent: (count: number) => `${count} 件送信`,
    unavailable: '投稿先の枠がありません (わんコメで枠を追加してください)',
    hint: 'H キーで、この表示を隠す / 戻す',
  },
} as const

const enMessages = {
  title: 'Push Chain',
  startMenuLabel: 'Open start menu',
  fallbackTitle: 'Push Chain',
  bar: {
    openHint: 'Click to open the menu',
    timeLeft: 'Time left',
    heat: 'Heat',
    multiplier: (value: number) => `×${value.toFixed(2)}`,
    heatTitle: (value: number) => `Time is decreasing ${value.toFixed(2)} times faster (engine heat)`,
    chainTitle: 'Chain count / seconds gained in this chain',
    elapsedTitle: 'Elapsed time',
    iconsTitle: 'Icon count / limit',
    iconsNearLimit: 'The icon limit is approaching',
    iconsAtLimit: 'Icon limit reached. No new icons will appear',
    gained: 'Gained',
    gainedValue: (gained: string, target: string) => `${gained} / ${target}`,
    auto: 'Auto',
    abort: 'Quit',
    abortConfirm: 'Press again to finish and record the result',
  },
  menu: {
    description:
      'Push user icons and comments falling onto the board out of the field! Pushing them releases fuel and adds time. Keep pushing in succession to earn chain bonuses.',
    howTo: 'Controls:',
    pushHint: 'Bump into comments to push them out.',
    difficultyEasy: 'Easy',
    difficultyHard: 'Hard',
    start: (difficulty: number, minutes: number) => `Start (Difficulty ${difficulty} · approx. ${minutes} min)`,
    difficulty: 'Difficulty',
    difficultyValue: (level: number) => `Level ${level}`,
    estimate: (minutes: number) => `Approx. game length: ${minutes} min`,
    difficultyHint: 'Estimate does not account for multiplier resets on first-time commenters',
    difficultyHintTimeAttack: 'Difficulty changes the seconds gained from icons and words',
    mode: 'Mode',
    modes: { endurance: 'Endurance', timeAttack: 'Time Attack' },
    enduranceHint: (max: number) =>
      `Keep pushing to gain time until the timer reaches zero. The engine heats up over time, making the timer decrease faster (up to ×${max}).`,
    timeAttackHint: (minutes: number) => `Race to reach a total of ${minutes} minutes in gained time.`,
    commentSource: 'Comments',
    commentSources: { live: 'Live comments', auto: 'Auto' },
    liveHint: 'Live comments from OneComme become icons and words.',
    autoHint: (seconds: number) => `Live comments are ignored. A fictional comment appears every ${seconds} seconds.`,
    startTimeAttack: (difficulty: number) => `Start (Time Attack · Difficulty ${difficulty})`,
    config: 'Settings',
    close: 'Close',
    resetConfig: 'Restore defaults',
    configNote: 'Changes are saved when you start the game',
    resetMultiplierOnFirst: 'Reset heat multiplier for first-time commenters',
    resetMultiplierHint:
      'When enabled, the multiplier returns to ×1 when a first-time commenter arrives (the engine cools down). The game may last longer than estimated.',
    configLoadError: (message: string) => `Could not load settings (starting with defaults): ${message}`,
    configSaveError: (message: string) => `Could not save settings: ${message}`,
    offline: 'Cannot connect to the server. Settings will not be saved and results cannot be recorded',
  },
  comments: {
    connecting: 'Connecting to OneComme…',
    error: 'Cannot connect to OneComme. Comments will not become icons',
    retry: 'Reconnect',
  },
  kinds: { static: 'Icon', boss: 'Giant' } satisfies Record<ParticipantIconKind, string>,
  result: {
    title: 'Game Over',
    survived: 'Survival Time',
    bestChain: (count: number) => `Max chain: ${count}`,
    removed: (icons: number, words: number) => `Pushed out: ${icons} icons / ${words} words`,
    ranking: 'Time Contributors',
    seconds: (seconds: number) => `+${seconds}s`,
    none: 'No records',
    timeAttack: {
      cleared: 'Cleared!',
      aborted: 'Game Ended',
      time: 'Clear Time',
      playTime: 'Play Time',
      notRecorded: 'Target not reached; result was not recorded',
    },
    again: 'Play Again',
    toMenu: 'Back to Menu',
  },
  record: {
    saving: 'Recording result…',
    saved: (streamId: string) => `Result recorded in GameLog (${streamId})`,
    error: (message: string) => `Could not record result: ${message}`,
    retry: 'Retry',
  },
  test: {
    title: 'Test Comments',
    expectedUsers: 'Expected users',
    people: (count: number) => `${count} users`,
    pickMode: { even: 'Even', regular: 'With regulars' },
    interval: 'Interval (seconds)',
    send: 'Send',
    auto: 'Auto',
    stop: 'Stop',
    burst: '×10',
    sent: (count: number) => `${count} sent`,
    unavailable: 'No posting slots available (add a slot in OneComme)',
    hint: 'Press H to hide or show this panel',
  },
} as const

const isEnglish = () => i18n.global.locale.value === 'en'
const localize = (ja: any, en: any): any =>
  new Proxy(ja, {
    get(target, key) {
      const value = target[key]
      const translated = en?.[key]
      if (typeof value === 'function') {
        if (typeof translated === 'function') {
          return (...args: any[]) => (isEnglish() ? translated(...args) : value(...args))
        }
        return value.bind(target)
      }
      if (value && typeof value === 'object') return localize(value, translated ?? {})
      return isEnglish() && translated !== undefined ? translated : value
    },
  })

export const oshikuraChainMessages = localize(jaMessages, enMessages)
