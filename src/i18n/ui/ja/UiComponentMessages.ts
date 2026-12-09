// products/src/i18n/ui/ja/UiComponentMessages.ts
// UI 内コンポーネントの表示名 (register.ts の labelKey / descriptionKey 用)
// キー: uiComponents.<UI名>.<コンポーネントID>.label / .description

export const uiComponentMessages = {
  uiComponents: {
    commentBubble: {
      standard: {
        label: 'スタンダード',
      },
      left: {
        label: 'レフト(キャラ左・吹き出し右)',
      },
      right: {
        label: 'ライト(キャラ右・吹き出し左)',
      },
      woodBoard: {
        label: 'メッセージボード(木の看板)',
      },
      chalkBoard: {
        label: 'メッセージボード(黒板)',
      },
      rpgWindow: {
        label: 'メッセージボード(RPGウィンドウ)',
      },
    },
    flightSeat: {
      plain: {
        label: 'プレーン',
      },
      nineViewers: {
        label: '9人のユーザー。',
      },
      bingo: {
        label: 'ビンゴカード風',
      },
      flightSeat: {
        label: '8時間フライト',
      },
      graduation: {
        label: '卒業写真',
      },
      ferrisWheel: {
        label: '観覧車',
      },
      goldenCrowd: {
        label: '300ユーザー',
      },
    },
    deadAir: {
      bomb: {
        label: '爆弾',
      },
    },
    cookieCounter: {
      block3d: {
        label: 'ブロックツイン',
      },
      miniColumn: {
        label: 'ミニ(縦)',
      },
      miniRow: {
        label: 'ミニ(横)',
      },
    },
    gameRanking: {
      standard: {
        label: 'スタンダード',
      },
      suikaGame: {
        label: 'スイカゲーム風ランキング',
      },
      iconGrid: {
        label: 'アイコングリッド',
      },
    },
    kujibikiPanel: {
      tarot: {
        label: 'タロット',
      },
      bigBang: {
        label: 'ビッグバン',
      },
      faceCutout: {
        label: '顔ハメ看板',
      },
      omikuji: {
        label: 'おみくじ',
      },
      flower: {
        label: 'フラワー占い',
      },
    },
    lifeHourglass: {
      sandBowl: {
        label: '砂の器',
      },
    },
    snipeTimer: {
      simpleWhite: {
        label: 'シンプルホワイト',
      },
      simplePink: {
        label: 'シンプルピンク',
      },
      miniPill: {
        label: 'ミニピル',
      },
      miniFlip: {
        label: 'ミニフリップ',
      },
      miniRing: {
        label: 'ミニリング',
      },
    },
    flashBanner: {
      standard: {
        label: 'シンプル',
      },
      glass: {
        label: 'ガラス',
      },
      clear: {
        label: 'クリア',
      },
      arcade: {
        label: 'アーケード',
      },
      scroll: {
        label: 'スクロール',
      },
      ticker: {
        label: 'ティッカー',
      },
    },
    amidakujiUi: {
      valentineCoupling: {
        label: 'バレンタインカップル',
      },
      topStars: {
        label: 'トップスター',
      },
      shrineOmikuji: {
        label: '神社のおみくじ',
      },
    },
    liveClock: {
      morning: {
        label: 'モーニング',
      },
      soundPlayer: {
        label: 'サウンドプレイヤー',
      },
      clearGlass: {
        label: 'クリアガラス',
      },
      steampunk: {
        label: 'スチーム',
      },
      disco: {
        label: 'ディスコ',
      },
    },
    toastWidgets: {
      standard: {
        label: 'スタンダード(チャット風)',
      },
      simple: {
        label: 'シンプル(角丸ラベル)',
      },
      card: {
        label: 'カード(アクセントライン付き)',
      },
    },
    userBoard: {
      ranking: {
        label: '個人の得点リスト',
        description: '得点の高い順に、ユーザーを表示します',
      },
      podium: {
        label: '個人の得点(表彰台)',
        description: '得点の上位3名を、表彰台の形で表示します',
      },
      rankingStrip: {
        label: '個人の得点(横一列)',
        description: '得点の高い順に、ユーザーを横一列に並べて表示します。画面の上端や下端に置くのに向いています',
      },
      teamBar: {
        label: 'チームの得点(バー)',
        description: 'チーム色ごとの合計得点を、バーの長さで比べられるように表示します',
      },
      teamScore: {
        label: 'チームの得点(スコアボード)',
        description: 'チーム色ごとの合計得点を、大きな数字で横に並べて表示します',
      },
      teamRanking: {
        label: 'チーム別ランキング',
        description: 'チームの合計得点と、チームごとの個人ランキングを表示します',
      },
      ekiden: {
        label: '駅伝(順位が入れ替わる)',
        description: '得点の高い順にアイコンを横に並べます。先頭は右端で、順位が入れ替わるとスライドします',
      },
      zabuton: {
        label: '座布団(得点の数だけ積み上げる)',
        description: '得点1点につき座布団を1枚、ユーザーごとに積み上げます。高い順に左から並び、積みきれない分は上へはみ出します',
      },
      winner: {
        label: '優勝',
      },
    },
    labelMaker: {
      userList: {
        label: 'ユーザーリスト(バッジ)',
        description: 'ユーザー名のバッジを、折り返しながら並べて表示します',
      },
      userCardScroller: {
        label: 'ユーザーカード(スクロール)',
        description: 'ユーザーのカードを縦に並べ、新しいユーザーを右から滑り込ませます',
      },
    },
    userComment: {
      standard: {
        label: 'スタンダード',
      },
    },
  },
} as const
