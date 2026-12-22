// products/src/i18n/ui/ja/UiSettingsQuizChoiceMessages.ts
// UI 設定の翻訳: quizChoice
export const uiSettingsQuizChoice = {
  uiSettings: {
    quizChoice: {
      sample: {
        question: '日本で一番高い山は？',
        choice1: '北岳',
        choice2: '富士山',
        choice3: '奥穂高岳',
        choice4: '槍ヶ岳',
      },
    },
    slots: {
      quizChoice: {
        question: {
          title: '問題文',
          description: '空なら全体を非表示',
        },
        choice1: {
          title: '選択肢1',
          description: '空欄は末尾なら表示しない',
        },
        choice2: {
          title: '選択肢2',
          description: '空欄は末尾なら表示しない',
        },
        choice3: {
          title: '選択肢3',
          description: '空欄は末尾なら表示しない',
        },
        choice4: {
          title: '選択肢4',
          description: '空欄は末尾なら表示しない',
        },
        highlight: {
          title: '強調する番号',
          description: '1〜4。空や範囲外なら強調なし',
        },
      },
    },
  },
} as const
