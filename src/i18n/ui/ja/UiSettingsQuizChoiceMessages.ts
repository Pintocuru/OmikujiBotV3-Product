// products/src/i18n/ui/ja/UiSettingsQuizChoiceMessages.ts
// UI 設定の翻訳: quizChoice
export const uiSettingsQuizChoice = {
  uiSettings: {
    quizChoice: {
      showAnswerCount: {
        label: '回答人数を表示',
        description: 'Console から公開中の問題に、選択肢ごとの回答人数を表示します',
      },
      preview: {
        choiceCount: '選択肢数',
        highlightOn: 'ハイライト ON',
        highlightOff: 'ハイライト OFF',
        randomize: '問題をランダム変更',
        questions: {
          q1: {
            question: '配信中に食べるなら、どれが好き？',
            choice1: 'おにぎり',
            choice2: 'ポテトチップス',
            choice3: 'グミ',
            choice4: 'チョコレート',
          },
          q2: {
            question: '一番好きな配信スタイルは？',
            choice1: 'ゲーム配信',
            choice2: '雑談配信',
            choice3: '歌枠',
            choice4: '企画配信',
          },
          q3: {
            question: '休日に過ごすなら？',
            choice1: '外へ出かける',
            choice2: '家でのんびりする',
            choice3: '旅行に行く',
            choice4: '趣味に没頭する',
          },
          q4: {
            question: '好きな飲み物は？',
            choice1: 'コーヒー',
            choice2: '炭酸飲料',
            choice3: 'お茶',
            choice4: '水',
          },
          q5: {
            question: '好きな季節は？',
            choice1: '春',
            choice2: '夏',
            choice3: '秋',
            choice4: '冬',
          },
          q6: {
            question: '配信のお供にするなら？',
            choice1: 'お気に入りの飲み物',
            choice2: 'お菓子',
            choice3: '軽食',
            choice4: '特に用意しない',
          },
        },
      },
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
