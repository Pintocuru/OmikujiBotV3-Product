// products/src/i18n/ui/en/UiSettingsAmidakujiUiMessages.ts
// UI settings translations: amidakujiUi
export const uiSettingsAmidakujiUi = {
  uiSettings: {
    amidakujiUi: {
      waiting: 'Announcing soon',
      previewHint: 'Preview (the actual display is chosen in the "Amidakuji" section of LiveConsole)',
      preview: {
        component: 'Preview display',
        componentDescription:
          'Preview only. Choose the display component for the stream in the "Amidakuji" section of LiveConsole',
        replay: 'Replay the announcement',
        recruiting: 'Recruiting display',
      },
      animation: {
        label: 'Animation',
      },
      label: {
        label: 'Heading',
        description: 'Heading shown above the display (hidden when blank)',
      },
      revealInterval: {
        label: 'Reveal interval',
        unit: 'seconds',
      },
      recruiting: {
        count: '{count} participants',
        empty: 'Recruiting participants via comments',
      },
      coupling: {
        notEnough: 'Coupling requires 2 winners',
      },
      topStars: {
        noUsers: 'No users to show',
      },
      shrineOmikuji: {
        winner: 'Winner',
        noPrize: 'No Prize',
        noUsers: 'There are no winners',
      },
    },
  },
} as const
