// products/src/i18n/ui/UiSettingsAmidakujiUiMessages.ts
// UI 設定の翻訳: amidakujiUi
export const uiSettingsAmidakujiUi = {
  ja: {
    uiSettings: {
      amidakujiUi: {
        waiting: 'まもなく発表します',
        previewHint: 'プレビュー(実際の表示は、LiveConsole の「あみだくじ」で選びます)',
        preview: {
          component: 'プレビューする表示',
          componentDescription:
            'プレビュー専用です。配信での表示コンポーネントは、LiveConsole の「あみだくじ」で選びます',
          replay: '発表をもう一度流す',
          recruiting: '募集中の表示',
        },
        animation: {
          label: 'アニメーション',
          description: '表示・非表示のアニメーション',
        },
        label: {
          label: '見出し',
          description: '表示の上に出す見出し(空なら表示しません)',
        },
        revealInterval: {
          label: '発表の間隔',
          description: '当選者を一人ずつ発表する間隔',
          unit: '秒',
        },
        recruiting: {
          count: '参加者 {count} 名',
          empty: 'コメントで参加者を募集中です',
        },
        coupling: {
          notEnough: 'カップリングには2名の当選者が必要です',
        },
        topStars: {
          noUsers: '表示するユーザーがいません',
        },
        shrineOmikuji: {
          winner: '当選',
          noPrize: '当たり',
          noUsers: '当選者はいません',
        },
      },
    },
  },
  en: {
    uiSettings: {
      amidakujiUi: {
        waiting: 'The reveal starts soon',
        previewHint: 'Preview (the display used on stream is chosen in LiveConsole > Amidakuji)',
        preview: {
          component: 'Display to preview',
          componentDescription: 'For preview only. The display used on stream is chosen in LiveConsole > Amidakuji',
          replay: 'Replay the reveal',
          recruiting: 'Recruiting display',
        },
        animation: {
          label: 'Animation',
          description: 'Animation for showing and hiding the display',
        },
        label: {
          label: 'Heading',
          description: 'A heading shown above the display (hidden when empty)',
        },
        revealInterval: {
          label: 'Reveal interval',
          description: 'Time between revealing one winner and the next',
          unit: 'sec',
        },
        recruiting: {
          count: '{count} participants',
          empty: 'Recruiting participants through comments',
        },
        coupling: {
          notEnough: 'Coupling needs 2 winners',
        },
        topStars: {
          noUsers: 'There are no users to show',
        },
        shrineOmikuji: {
          winner: 'WINNER',
          noPrize: 'Winner',
          noUsers: 'There are no winners',
        },
      },
    },
  },
} as const
