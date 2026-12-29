// products/src/i18n/ui/en/UiSettingsQuizChoiceMessages.ts
// UI 設定の翻訳: quizChoice
export const uiSettingsQuizChoice = {
  uiSettings: {
    quizChoice: {
      showAnswerCount: {
        label: 'Show answer counts',
        description: 'Shows how many listeners picked each choice while the Console is publishing the question',
      },
      preview: {
        choiceCount: 'Choices',
        highlightOn: 'Highlight ON',
        highlightOff: 'Highlight OFF',
        randomize: 'Random question',
        questions: {
          q1: {
            question: 'Which would you pick as a stream snack?',
            choice1: 'Rice ball',
            choice2: 'Potato chips',
            choice3: 'Gummies',
            choice4: 'Chocolate',
          },
          q2: {
            question: 'What is your favorite kind of stream?',
            choice1: 'Gaming',
            choice2: 'Chatting',
            choice3: 'Singing',
            choice4: 'Special event',
          },
          q3: {
            question: 'How would you spend a day off?',
            choice1: 'Go out',
            choice2: 'Relax at home',
            choice3: 'Take a trip',
            choice4: 'Enjoy a hobby',
          },
          q4: {
            question: 'What is your favorite drink?',
            choice1: 'Coffee',
            choice2: 'Soda',
            choice3: 'Tea',
            choice4: 'Water',
          },
          q5: {
            question: 'What is your favorite season?',
            choice1: 'Spring',
            choice2: 'Summer',
            choice3: 'Autumn',
            choice4: 'Winter',
          },
          q6: {
            question: 'What do you have with you while watching a stream?',
            choice1: 'A favorite drink',
            choice2: 'Sweets',
            choice3: 'A light meal',
            choice4: 'Nothing special',
          },
        },
      },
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
