// products/src/i18n/console/ja/reactionRescue.ts
export const reactionRescue = {
  label: 'リアクションレスキュー',
  title: 'リアクションレスキュー',
  howTo:
    'リアクションの棒人間が降ってきます。下で受け止めて、上へ打ち返すと得点になります。落とすと爆発して、ライフが減ります。',
  keys: 'A / D: 左右に動く　S: フィルターを速く動かす',
  startLive: '配信のリアクションで遊ぶ',
  startAuto: 'オートで遊ぶ',
  autoNote: 'オートは疑似リアクションで進み、記録されません',
  liveWarning: 'リアクションを取得できていません。オートで遊ぶこともできます',
  hp: 'ライフ',
  score: 'スコア',
  time: '時間',
  abort: '中断',
  over: 'ゲームオーバー',
  again: 'もう一度',
  toMenu: 'メニューへ',
  playerName: '配信者',
  status: {
    connecting: '接続中',
    ready: 'リアクション接続OK',
    retry: '再接続',
  },
  record: {
    saving: '記録しています…',
    saved: '記録しました',
    retry: '再送',
    connectionError: 'サーバーに接続できませんでした',
    autoSkipped: 'オートは記録されません',
  },
} as const
