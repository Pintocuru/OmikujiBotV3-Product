// products/src/i18n/ui/ja/UiSettingsLabelMakerMessages.ts
// UI 設定の翻訳: labelMaker
export const uiSettingsLabelMaker = {
    uiSettings: {
      labelMaker: {
        component: {
          label: '表示形式を選択',
          description: 'ユーザーリスト(バッジ)・ユーザーカード(スクロール)から選択',
        },
        target: {
          label: 'ユーザーの数え方',
          description: '同じユーザーを何度も載せるか',
          options: {
            user: 'ユーザーごと(重複なし)',
            draw: '投稿ごと(重複あり)',
          },
        },
        color: {
          label: 'カラー設定',
          description: '背景・名前・バッジの色',
        },
        limit: {
          label: '表示件数',
          description: '新しいユーザーから、この人数まで表示(最大100)',
        },
      },
    },
  } as const
