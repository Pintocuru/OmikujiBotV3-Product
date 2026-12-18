// products/src/i18n/ui/ja/UiSettingsCampFestaMessages.ts
// UI 設定の翻訳: campFesta
export const uiSettingsCampFesta = {
  uiSettings: {
    campFesta: {
      tagKey: { label: 'タグのkey', description: '振り分けに使うタグのkey(プラグイン必須)' },
      values: { label: 'リストごとのタグ値', description: '左から順に、各リストに載るタグの値' },
      groupCount: { label: 'グループ数', description: '2〜4グループ(FesCommentsのみ)' },
      preview: { addUser: 'ユーザー追加', addComment: 'コメント追加', reset: 'リセット' },
      isCommentList: {
        label: 'コメントリスト',
        description: 'ONでコメント、OFFでユーザーのリスト(コメントは50件まで)',
      },
    },
  },
} as const
