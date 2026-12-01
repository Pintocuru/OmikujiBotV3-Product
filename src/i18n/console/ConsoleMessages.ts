// products/src/i18n/console/ConsoleMessages.ts
export const productConsoleMessages = {
  ja: {
    consoleViews: {
      bingoConsole: {
        label: 'ビンゴ',
        status: { connected: 'OBS と接続中', stale: 'OBS からの更新なし ({seconds} 秒前)', waiting: 'OBS からの更新待ち' },
        actions: { randomFocus: 'ランダム注目', clearFocus: '注目を解除', reset: 'リセット' },
        empty: 'OBS にライバービンゴを表示すると、ここにカードが出ます(エディターのプレビューは対象外です)',
        cell: { title: '{index} マス目のお題', auto: '自動', autoTitle: '自動で進むマス(± は補正になります)', decrement: '進捗 -1', increment: '進捗 +1', target: '達成目標', unit: '単位', focused: '注目中', focus: '注目', reroll: '入れ替え' },
        summary: '成立ライン: {count} / 反映まで 1 秒ほどかかります(固定項目のマスは入れ替えできません)',
        confirmReset: 'カードを作り直します。今の進捗とお題の入れ替えは失われます。よろしいですか?',
      },
      amidakuji: {
        label: 'あみだくじ',
        phases: { setup: '準備中', revealing: '発表中', completed: '完了' },
        participants: '参加者: {count}人',
        zoom: { out: '縮小', reset: '全体に戻す', in: '拡大' },
        actions: { hideSetup: '設定を隠す', showSetup: '設定を表示', next: '次の人へ', results: '結果を見る', again: 'もう一度' },
        result: { title: '結果発表', back: '盤面に戻る', again: 'もう一度(設定に戻る)' },
        board: { emptyTitle: '参加者を2人以上集めると、あみだくじが描かれます', emptyHint: '左側のパネルからコメント募集または手動追加してください', goal: 'ゴール' },
      },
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
      bingoConsole: {
        label: 'Bingo',
        status: { connected: 'Connected to OBS', stale: 'No OBS update ({seconds}s ago)', waiting: 'Waiting for OBS update' },
        actions: { randomFocus: 'Random Highlight', clearFocus: 'Clear Highlight', reset: 'Reset' },
        empty: 'The bingo card will appear here when Liver Bingo is displayed in OBS (the editor preview is not supported).',
        cell: { title: 'Cell {index} prompt', auto: 'Auto', autoTitle: 'Automatically updated cell (± values are adjustments)', decrement: 'Progress -1', increment: 'Progress +1', target: 'Target', unit: 'Unit', focused: 'Highlighted', focus: 'Highlight', reroll: 'Reroll' },
        summary: 'Completed lines: {count} / Updates take about 1 second (fixed cells cannot be rerolled).',
        confirmReset: 'Recreate the card? Current progress and prompt changes will be lost.',
      },
      amidakuji: {
        label: 'Amidakuji',
        phases: { setup: 'Setup', revealing: 'Revealing', completed: 'Completed' },
        participants: 'Participants: {count}',
        zoom: { out: 'Zoom out', reset: 'Reset view', in: 'Zoom in' },
        actions: { hideSetup: 'Hide setup', showSetup: 'Show setup', next: 'Next player', results: 'Show results', again: 'Play again' },
        result: { title: 'Results', back: 'Back to board', again: 'Play again (back to setup)' },
        board: { emptyTitle: 'Add at least 2 participants to create the ladder', emptyHint: 'Recruit through comments or add participants manually in the left panel', goal: 'Goal' },
      },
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
