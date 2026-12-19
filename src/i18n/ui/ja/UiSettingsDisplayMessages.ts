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
      },
      preview: {
        add: 'フキダシを追加',
        clear: 'クリア',
      },
    },
    liveClock: {
      isDate: {
        label: '日付表示',
      },
      isSecond: {
        label: '秒数表示',
      },
      dateOn: '日付を表示する',
      dateOff: '日付を表示しない',
      secondOn: '秒を表示する',
      secondOff: '秒を表示しない',
    },
  },
} as const
