// products/src/i18n/ui/en/UiSettingsQuizChoiceMessages.ts
// UI 設定の翻訳: quizChoice
export const uiSettingsQuizChoice = {
  uiSettings: {
    quizChoice: {
      sample: {
        question: 'What is the highest mountain in Japan?',
        choice1: 'Mount Kita',
        choice2: 'Mount Fuji',
        choice3: 'Mount Hotaka',
        choice4: 'Mount Yari',
      },
    },
    slots: {
      quizChoice: {
        question: {
          title: 'Question',
          description: 'Hides everything when empty',
        },
        choice1: {
          title: 'Choice 1',
          description: 'Trailing empty choices are not shown',
        },
        choice2: {
          title: 'Choice 2',
          description: 'Trailing empty choices are not shown',
        },
        choice3: {
          title: 'Choice 3',
          description: 'Trailing empty choices are not shown',
        },
        choice4: {
          title: 'Choice 4',
          description: 'Trailing empty choices are not shown',
        },
        highlight: {
          title: 'Highlighted number',
          description: '1 to 4. No highlight when empty or out of range',
        },
      },
    },
  },
} as const
