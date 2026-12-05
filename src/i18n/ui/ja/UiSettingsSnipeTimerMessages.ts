// products/src/i18n/ui/ja/UiSettingsSnipeTimerMessages.ts
// UI 設定の翻訳: snipeTimer
export const uiSettingsSnipeTimer = {
    uiSettings: {
      snipeTimer: {
        previewHint: '左クリック: 開始・停止 / 右クリック: リセット',
        animation: {
          label: 'アニメーション',
          description: '表示・非表示のアニメーション',
        },
        initialSeconds: {
          label: '開始の秒数',
          description: 'クリックで開始したときのカウント秒数',
          unit: '秒',
        },
        secondAdjust: {
          label: '秒を丸める単位',
          description: 'クリックで開始したとき、目標時刻の秒をこの単位に切り上げます',
          option: '{seconds}秒',
        },
        alwaysVisible: {
          label: '常時表示',
          description: 'オフのときは、カウント中と終了後だけ表示します(クリックで操作するなら、オンにしてください)',
        },
        afterShowSeconds: {
          label: '終了後の表示秒数',
          description: 'カウントが 0 になってから、表示を続ける秒数',
        },
      },
    },
  } as const
