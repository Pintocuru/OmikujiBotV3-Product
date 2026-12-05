// products/src/i18n/ui/ja/UiSettingsDeadAirMessages.ts
// UI 設定の翻訳: deadAir
export const uiSettingsDeadAir = {
    uiSettings: {
      deadAir: {
        obstacle: {
          label: '背景色',
          description: '画面の背景色です',
          black: '黒',
          white: '白',
        },
        initialMinutes: {
          label: '残り時間(分)',
          description: '時間が0になるとライフが1減り、残り時間が元に戻ります',
        },
        initialLives: {
          label: 'ライフ',
          description: 'ライフが0になるとゲームオーバーです',
        },
        bonus: {
          label: 'ボーナス',
          description: '上限を超えて回復した時間を貯め、満タンでライフを1回復します',
        },
        optionalCounter: {
          label: '表示するカウンター',
          description: '爆弾に表示するカウンターのキーです(空欄で非表示)',
        },
        eventRules: {
          label: '回復ルール',
          description: 'カウンターが増えたときの回復を決めます',
          every: 'が',
          then: '増えるごとに',
          timer: '時間(分)を延ばす',
          life: 'ライフを回復',
          add: 'ルールを追加',
          remove: 'ルールを削除',
        },
        preview: {
          speed: '速度',
          counter: 'カウンター',
          restart: '最初から',
        },
      },
    },
  } as const
