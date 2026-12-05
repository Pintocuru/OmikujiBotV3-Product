// products/src/i18n/editor/ja/maps/ScenarioMapMessages.ts
export const scenarioMapMessages = {
    mapText: {
      gameMeta: {
        GouseiSuika: {
          label: 'スイカジェネレーター',
          description: '米兜科技 - 合成大西瓜風のおみくじ',
        },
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
        CommentBot: {
          label: 'コメントBOT',
          description: 'BOTとしてわんコメにコメントを自動投稿する拡張スクリプト',
        },
        SnipeTimer: {
          label: 'スナイプタイマー',
          description: 'コメントの時刻(例: 30秒後・21:30)でカウントダウンを始める拡張スクリプト',
        },
      },
      // ゲームの入力欄・出力変数の説明 (宣言は src/games/scripts/**/meta.ts)
      gameParams: {
        GouseiSuika: {
          mode: { label: 'モード', description: '遊ぶ果物の種類' },
          life: { label: 'ライフ', description: 'ゲームのライフ (1〜99)。空欄なら 3' },
        },
        BomberSpin: {
          symbol: { label: '絵柄', description: '指定する絵柄。空欄なら指定なし' },
          spin: { label: 'スピン数', description: '3〜8。空欄なら指定なし' },
        },
        DwarfBomb: {
          mode: {
            label: '開始時のアイテム',
            description: '最初のドワーフが持つアイテム。空欄なら、なしで始まります',
          },
        },
        MultiplyBonanza: {
          mode: { label: 'モード', description: '空欄なら通常' },
        },
        HugEmAll: {
          mode: {
            label: 'モード',
            description:
              '空欄: 通常 / lucky: 初期体力+1・クリティカル確率UP / berserker: ダメージ2倍・体力消費2倍 / shield: 体力消費なし・ダメージ半減',
          },
        },
        FortuneRanking: {
          projectName: { label: 'プロジェクト名', description: '変数名の頭に付く名前。空欄なら fortune' },
          fruits: {
            label: '項目',
            description: '「ラベル:キー」をカンマ区切りで指定 (例: いちご:strawberry,ぶどう:grape)。空欄なら既定の10種',
          },
        },
        CommentBot: {
          theme: { label: 'テーマ', description: '投稿するコメントの種類' },
          name: { label: '投稿者名', description: '空欄ならランダム' },
          comments: { label: 'コメント', description: 'カンマ区切りで指定。空欄ならテーマから選びます' },
          users: { label: '人数', description: '投稿者の人数 (範囲外は自動で丸めます)' },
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
        GouseiSuika: { gouseisuika_points: '得点' },
        BomberSpin: { bomberspin_payout: '獲得額' },
        DwarfBomb: { dwarfbomb_payout: '獲得額', dwarfbomb_day: '経過日数' },
        MultiplyBonanza: { multiplybonanza_payout: '獲得額' },
        HugEmAll: { hugemall_payout: '獲得額' },
        GoogolClover: { googolclover_score: '得点' },
      },
      scenarioStepKind: {
        message: {
          label: 'メッセージ',
          description: 'おみくじBOTに表示するテキスト',
        },
        sound: {
          label: 'サウンド',
          description: 'シナリオ実行時に再生する効果音',
        },
        wordParty: {
          label: 'WordParty',
          description: 'わんコメの WordParty 演出を呼び出します',
        },
        variable: {
          label: '評価ブロック',
          description: '変数の代入・計算・スクリプト評価を実行',
        },
        gameScript: {
          label: 'スクリプト',
          description: 'スクリプトやミニゲームを呼び出す',
        },
        scenarioCall: {
          label: 'シナリオ',
          description: '登録済みのシナリオを呼び出す',
        },
      },
      omikujiItemKind: {
        scenario: {
          label: 'シナリオ実行',
          description: '下記の内容をわんコメやジェネレーターに表示',
        },
        control: {
          label: '処理を制御する',
          description: 'シナリオを実行せず、処理の流れを制御',
        },
      },
      omikujiControlCommand: {
        return: {
          label: '処理を終了する(return)',
          description: 'シナリオを実行せず、このイベントの処理を終了',
        },
        continue: {
          label: '次のイベントへ進む(continue)',
          description: 'シナリオを実行せず、次のイベントへ進む',
        },
      },
      sound: {
        cute: 'ぽよん',
        bubble: 'ポコン',
        twinkle: 'キラキラ',
        bounce: 'ボヨン',
        jingle: 'ジングル',
        collect: '取得音',
        cash: 'お金チャリン',
        notification: '通知音',
        news: 'ニュース風',
        decision: '決定音',
        transition: 'トランジション',
        congrats: 'お祝い',
        fanfare: 'ファンファーレ',
        carnival: 'カーニバル',
        baseball: 'レベルアップ',
        warn: 'ブレーキ',
        cancel: 'キャンセル',
        negative: 'ざんねん',
        fail: '失敗',
        explosion: '爆発',
      },
    },
  } as const
