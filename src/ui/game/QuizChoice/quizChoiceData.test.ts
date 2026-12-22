// products/src/ui/game/QuizChoice/quizChoiceData.test.ts
import { describe, expect, it } from 'vitest'
import { buildQuizChoiceData, findQuizChoiceData } from './quizChoiceData'

describe('buildQuizChoiceData', () => {
  it('slots を表示データにする', () => {
    expect(buildQuizChoiceData({ question: 'Q', choice1: 'a', choice2: 'b', highlight: '2' })).toEqual({
      question: 'Q',
      choices: ['a', 'b'],
      highlight: 2,
    })
  })

  it('途中の空欄は残し、末尾の空欄は落とす', () => {
    expect(buildQuizChoiceData({ choice1: 'a', choice2: '', choice3: 'c', choice4: '' }).choices).toEqual([
      'a',
      '',
      'c',
    ])
  })

  it.each(['', '0', '-1', '1.5', 'x'])('highlight %j は null', (highlight) => {
    expect(buildQuizChoiceData({ highlight }).highlight).toBeNull()
  })

  it('slots がなければ空データ', () => {
    expect(buildQuizChoiceData(undefined)).toEqual({ question: '', choices: [], highlight: null })
  })
})

describe('findQuizChoiceData', () => {
  it('quizChoice 宛ての最新の投稿を使う', () => {
    const messages = [
      { uiKey: 'quizChoice', slots: { question: '1問目' } },
      { uiKey: 'quizChoice', slots: { question: '2問目' } },
      { uiKey: 'commentBubble', slots: { question: '別の UI' } },
      { uiKey: 'quizChoice' },
    ]
    expect(findQuizChoiceData(messages).question).toBe('2問目')
  })

  it('question が空の投稿で非表示になる', () => {
    const messages = [
      { uiKey: 'quizChoice', slots: { question: 'Q' } },
      { uiKey: 'quizChoice', slots: { question: '' } },
    ]
    expect(findQuizChoiceData(messages).question).toBe('')
  })
})
