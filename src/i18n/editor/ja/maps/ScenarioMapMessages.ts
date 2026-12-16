// products/src/i18n/editor/ja/maps/ScenarioMapMessages.ts
export const scenarioMapMessages = {
  mapText: {
    gameMeta: {
      BomberSpin: {
        label: 'ボンバースロット',
        description: 'APPLI - BOMBERSPIN2風のおみくじ',
      },
      DwarfBomb: {
        label: 'うさぎスロット',
        description: 'Nolimit City - Fire in the Hole風のおみくじ',
      },
      MultiplyBonanza: {
        label: '桜吹雪スロット',
        description: 'Wing - FURAIJIN風のおみくじ',
      },
      GoogolClover: {
        label: 'グーゴルクローバー',
        description: 'Future Friends Games - CloverPit風のおみくじ',
      },
      HugEmAll: {
        label: 'ダンジョンスロット',
        description: 'Nolimit City - Kill Em All風のおみくじ',
      },
      FortuneRanking: {
        label: '占いランキング',
        description: '果物などの順位を作成する拡張スクリプト',
      },
      SnipeTimer: {
        label: 'スナイプタイマー',
        description: 'コメントの時刻(例: 30秒後・21:30)でカウントダウンを始める拡張スクリプト',
      },
    },
    // ゲームの入力欄・出力変数の説明 (宣言は src/games/scripts/**/meta.ts)
    gameParams: {
      BomberSpin: {
        symbol: {
          label: '絵柄',
          description: '指定する絵柄。空欄なら指定なし',
          options: {
            cherry: 'チェリー',
            orange: 'オレンジ',
            plum: 'ぶどう',
            melon: 'スイカ',
            bell: 'ベル',
            hat: 'ハット',
            coin: 'コイン',
            diamond: 'ダイヤモンド',
          },
        },
        spin: { label: 'スピン数', description: '3〜8。空欄なら指定なし' },
      },
      DwarfBomb: {
        mode: {
          label: '開始時のアイテム',
          description: '最初のドワーフが持つアイテム。空欄なら、なしで始まります',
          options: { pickaxe: 'ツルハシ', tnt: 'TNT', both: 'ツルハシ+TNT' },
        },
      },
      MultiplyBonanza: {
        mode: {
          label: 'モード',
          description: '空欄なら通常',
          options: { wind: '風神', thunder: '雷神', both: '風雷神' },
        },
      },
      HugEmAll: {
        mode: {
          label: 'モード',
          description:
            '空欄: 通常 / lucky: 初期体力+1・クリティカル確率UP / berserker: ダメージ2倍・体力消費2倍 / shield: 体力消費なし・ダメージ半減',
          options: { lucky: 'ラッキー', berserker: 'バーサーカー', shield: 'シールド' },
        },
      },
      FortuneRanking: {
        projectName: { label: 'プロジェクト名', description: '変数名の頭に付く名前。空欄なら fortune' },
        fruits: {
          label: '項目',
          description: '「ラベル:キー」をカンマ区切りで指定 (例: いちご:strawberry,ぶどう:grape)。空欄なら既定の10種',
        },
      },
      SnipeTimer: {
        min: { label: '最低秒数', description: '目標時刻までの最低秒数 (これより近い時刻は引き上げます)' },
        max: {
          label: '最大秒数',
          description: '目標時刻までの最大秒数 (これより遠い時刻は引き下げます。最大 43200)',
        },
        adjust: { label: '丸める単位', description: '目標時刻の秒をこの単位に切り上げます' },
      },
    },
    gameOutputs: {
      BomberSpin: {
        bomberspin_payout: '獲得額',
        bomberspin_symbol: '絵柄(ランキングの記号)',
        bomberspin_message: '結果のメッセージ',
      },
      DwarfBomb: { dwarfbomb_payout: '獲得額', dwarfbomb_day: '経過日数', dwarfbomb_message: '結果のメッセージ' },
      MultiplyBonanza: {
        multiplybonanza_payout: '獲得額',
        multiplybonanza_symbol: '絵柄(ランキングの記号)',
        multiplybonanza_message: '結果のメッセージ',
      },
      HugEmAll: { hugemall_payout: '獲得額', hugemall_message: '結果のメッセージ' },
      GoogolClover: {
        googolclover_score: '得点',
        googolclover_symbol: '成功回数(ランキングの記号)',
        googolclover_scoreText: '得点の表示用テキスト',
        googolclover_rankingScore: 'ランキング用の得点(上限なし)',
        googolclover_message: '結果のメッセージ',
      },
    },
  },
} as const
