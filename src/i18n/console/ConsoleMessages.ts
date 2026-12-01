// products/src/i18n/console/ConsoleMessages.ts
export const productConsoleMessages = {
  ja: {
    consoleViews: {
      bingoConsole: { label: 'ビンゴ' },
      amidakuji: { label: 'あみだくじ' },
      userRace: {
        label: 'ユーザーレース',
        controls: { start: 'スタート', again: 'もう一度', reset: 'リセット', hide: '操作を隠す', hint: 'H キーで、操作の表示 / 非表示', loading: '読み込み中…' },
        notEnough: '走るユーザーが足りません ({min}人以上必要です)。ユーザー操作の画面で、テスト用ユーザーを追加できます',
        idle: 'スタートを押すと、ユーザーリストから最大8人が走ります (ピン留めのユーザーが優先)',
        result: { title: '結果', points: '{points} pt', note: 'ユーザーの得点は変わりません (必要なら、ユーザー操作の画面で手動で加算)' },
        record: { saving: '結果を記録中…', saved: '結果を GameLog に記録しました ({streamId})', error: '結果を記録できませんでした: {message}', retry: '再試行' },
      },
      oshikuraChain: { label: 'おしくらチェイン' },
      wordAlchemy: { label: '言葉の錬金術' },
    },
  },
  en: {
    consoleViews: {
      bingoConsole: { label: 'Bingo' },
      amidakuji: { label: 'Amidakuji' },
      userRace: {
        label: 'User Race',
        controls: { start: 'Start', again: 'Run Again', reset: 'Reset', hide: 'Hide Controls', hint: 'Press H to show or hide controls', loading: 'Loading…' },
        notEnough: 'Not enough racers ({min} or more required). Add test users in User Controls.',
        idle: 'Press Start to race up to 8 users from the user list (pinned users are prioritized).',
        result: { title: 'Results', points: '{points} pts', note: 'User scores are not changed. Add points manually in User Controls if needed.' },
        record: { saving: 'Saving result…', saved: 'Result saved to GameLog ({streamId})', error: 'Could not save result: {message}', retry: 'Retry' },
      },
      oshikuraChain: { label: 'Push Chain' },
      wordAlchemy: { label: 'Word Alchemy' },
    },
  },
} as const
