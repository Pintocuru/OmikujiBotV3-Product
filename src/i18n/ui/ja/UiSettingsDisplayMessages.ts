// products/src/i18n/ui/ja/UiSettingsDisplayMessages.ts
// UI 設定の翻訳: toastWidgets / commentBubble / counterSelector / liveClock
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
        none: 'なし',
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
