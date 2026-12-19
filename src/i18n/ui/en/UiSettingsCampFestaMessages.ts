// products/src/i18n/ui/en/UiSettingsCampFestaMessages.ts
// UI 設定の翻訳: campFesta
export const uiSettingsCampFesta = {
  uiSettings: {
    campFesta: {
      tagKey: { label: 'Tag key', description: 'Tag key used for grouping (plugin required)' },
      itemTagKey: { label: 'Item tag key', description: 'Tag key shown under the name (e.g. an item). Empty hides it' },
      values: { label: 'Tag value per list', description: 'Tag value shown in each list, from left to right' },
      groupCount: { label: 'Groups', description: '1 to 4 groups' },
      preview: { addUser: 'Add user', addComment: 'Add comment', reset: 'Reset' },
      isCommentList: { label: 'Comment list', description: 'ON for comments, OFF for users (comments capped at 50)' },
    },
  },
} as const
