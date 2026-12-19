// products/src/i18n/ui/en/UiSettingsDisplayMessages.ts
// UI settings translations: toastWidgets / commentBubble / counterSelector / liveClock
export const uiSettingsDisplay = {
  uiSettings: {
    toastWidgets: {
      sideRight: 'Show on the right',
      sideLeft: 'Show on the left',
      showCharacterToggle: 'Show character',
      position: {
        label: 'Toast position',
        description: 'Shows notification messages on the right',
      },
      showCharacter: {
        label: 'Show character',
      },
      preview: {
        add: 'Add bubble',
        clear: 'Clear',
      },
    },
    liveClock: {
      isDate: {
        label: 'Show date',
      },
      isSecond: {
        label: 'Show seconds',
      },
      dateOn: 'Date shown',
      dateOff: 'Date hidden',
      secondOn: 'Seconds shown',
      secondOff: 'Seconds hidden',
    },
  },
} as const
