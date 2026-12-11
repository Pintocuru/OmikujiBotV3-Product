// products/src/i18n/ui/en/UiSettingsLabelMakerMessages.ts
// UI settings translations: labelMaker
export const uiSettingsLabelMaker = {
  uiSettings: {
    labelMaker: {
      target: {
        label: 'How users are counted',
        description: 'Whether the same user can appear multiple times',
        options: {
          user: 'Per user (no duplicates)',
          draw: 'Per comment (duplicates allowed)',
        },
      },
      color: {
        label: 'Color settings',
        description: 'Colors of the background, names and badges',
      },
      limit: {
        label: 'Number to show',
        description: 'Shows up to this many users, newest first (max 100)',
      },
    },
  },
} as const
