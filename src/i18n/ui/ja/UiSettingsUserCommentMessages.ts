// products/src/i18n/ui/ja/UiSettingsUserCommentMessages.ts
// UI 設定の翻訳: userComment
export const uiSettingsUserComment = {
    uiSettings: {
      userComment: {
        nameMode: {
          label: '名前の表示',
          description: 'ユーザー名をそのまま出すか、名無しさん+ID(同じユーザーは同じ ID)にするか',
          options: {
            userName: 'ユーザー名',
            anonymous: '名無しさん+ID',
          },
        },
        maxItems: {
          label: '表示件数',
          description: '新しいコメントから、この件数まで表示(最大30)',
        },
      },
    },
  } as const
