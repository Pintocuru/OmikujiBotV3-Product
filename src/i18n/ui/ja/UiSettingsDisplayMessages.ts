// products/src/i18n/ui/ja/UiSettingsDisplayMessages.ts
// UI 設定の翻訳: userBoard / toastWidgets / commentBubble / counterSelector / liveClock
export const uiSettingsDisplay = {
  uiSettings: {
    toastWidgets: {
      sideRight: '右側に表示する',
      sideLeft: '左側に表示する',
      showCharacterToggle: 'キャラクターを表示する',
      position: {
        label: 'トースト位置',
        description: '通知メッセージを右側に表示',
      },
      showCharacter: {
        label: 'キャラクター表示',
        description: 'トーストにキャラクターアイコンを表示',
      },
      preview: {
        add: 'フキダシを追加',
        clear: 'クリア',
      },
    },
    commentBubble: {
      persistentCharacter: {
        label: '常時表示キャラクター',
        description: '未設定ならコメント受信時のみ表示',
        none: 'なし',
      },
      characterSize: {
        label: 'キャラクターの大きさ',
        description: 'キャラクター画像の横幅',
        current: '現在値: {size}px',
      },
      preview: {
        replay: '再表示',
        userName: 'テストユーザー',
        sample1: 'これはプレビュー表示です。',
        sample2: '実際の表示タイプと同じ配置で確認できます。',
      },
    },
    counterSelector: {
      orderTitle: '表示順(最大 {max} 個): 現在 {count} 個',
      form: {
        variableName: '変数名',
        variablePlaceholder: 'point など',
        displayName: '表示名',
        displayPlaceholder: 'ポイント',
        add: '追加',
        save: '保存',
        cancel: 'キャンセル',
      },
      default: {
        label: '標準カウンター',
        description: '表示する項目を選択',
        options: {
          syoken: '初コメ',
          commenter: 'コメントをしたユーザー数',
          lc: '配信コメント数',
          totalComments: '累計コメント数',
          upVote: '高評価数',
          viewer: '同時接続数',
          totalPrice: 'ギフト金額',
          follower: '登録者数',
          reaction: 'リアクション数(Youtubeのみ)',
        },
      },
      variable: {
        label: '評価ブロックカウンター',
        description: '評価ブロック名とラベルを入力',
      },
    },
    liveClock: {
      isDate: {
        label: '日付表示',
        description: '時計に日付を表示するか',
      },
      isSecond: {
        label: '秒数表示',
        description: '時計に秒数を表示するか',
      },
    },
  },
} as const
