// products/src/i18n/ui/ja/UiSettingsCoreMessages.ts
// UI 設定の翻訳: common / characterStage / lifeHourglass / slots
export const uiSettingsCore = {
  uiSettings: {
    common: {
      emptyMessage: '(未記入)',
    },
    lifeHourglass: {
      carryOver: {
        label: '前回までの砂粒を引き継ぐ',
        descriptionOn: 'ON: 前回までの通算を表示します / OFF: 今回の配信ぶんだけを表示します',
        descriptionUnavailable: 'サーバーがないため、現在は使用できません(起動しごとに 0 に戻ります)',
      },
      preview: {
        viewer: '同接',
        time: '時間',
        gift: 'ギフト',
        reset: 'リセット',
        add10s: '+10秒',
        add1m: '+1分',
        add10m: '+10分',
        add1h: '+1時間',
      },
    },
    slots: {
      promptCard: {
        line1: {
          title: '1行目',
          description: 'カンペ表示の1行目(例: ◯◯さんは)',
        },
        line2: {
          title: '2行目',
          description: 'カンペ表示の2行目(例: いい子です！)。2回目の投稿で加えると時間差発表になる',
        },
        line3: {
          title: '3行目',
          description: 'カンペ表示の3行目(対応コンポーネント用)',
        },
        line4: {
          title: '4行目',
          description: 'カンペ表示の4行目(対応コンポーネント用)',
        },
        line5: {
          title: '5行目',
          description: 'カンペ表示の5行目(対応コンポーネント用)',
        },
        line6: {
          title: '6行目',
          description: 'カンペ表示の6行目(対応コンポーネント用)',
        },
        line7: {
          title: '7行目',
          description: 'カンペ表示の7行目(対応コンポーネント用)',
        },
        line8: {
          title: '8行目',
          description: 'カンペ表示の8行目(対応コンポーネント用)',
        },
      },
      liveClock: {
        caption: {
          title: '下部メッセージ',
          description: '時計の下に出し続けるメッセージ。次に届くまで保持(空欄なら更新しない)',
        },
        message: {
          title: 'フリップ表示',
          description: '時計がフリップして一時表示されるメッセージ',
        },
      },
      flashBanner: {
        message: {
          title: '表示文言',
          description: 'バナーに表示する文言',
        },
        defaultMessage: {
          title: 'コメントがないときの文言',
          description: 'コメントが来ていない間に流す文言。プレースホルダーが使えます(最後に届いたものを使います)',
        },
      },
      snipeTimer: {
        targetAt: {
          title: '目標時刻',
          description: 'エポックミリ秒。通常は SnipeTimer ゲームスクリプトがコメントから決めて渡します',
        },
      },
      characterStage: {
        seconds: {
          description: '0 は無期限。空なら既定値',
        },
        xMin: {
          title: '位置X 最小',
          description: '0〜100(%)。最小と最大が同じなら固定、違えば範囲内でランダム',
        },
        xMax: {
          title: '位置X 最大',
          description: '0〜100(%)',
        },
        yMin: {
          title: '位置Y 最小',
          description: '0〜100(%)。画面上端が 0',
        },
        yMax: {
          title: '位置Y 最大',
          description: '0〜100(%)',
        },
        scale: {
          description: '1 が標準。空なら 1',
        },
        motion: {
          description: 'モーションのキー(例: fade, slideUp)。空なら既定値',
        },
        clearPrevious: {
          description: 'true なら、これまでの表示を消してから表示する',
        },
        motionDuration: {
          description: '登場・退場のモーションの秒数。0.4〜5(小さいほど速い)。空なら 1',
        },
        anchor: {
          description: '位置X・Yが、キャラ画像のどの点か(例: bottomRight)。空なら既定値',
        },
      },
    },
  },
} as const
