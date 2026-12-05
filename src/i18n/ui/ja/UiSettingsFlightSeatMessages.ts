// products/src/i18n/ui/ja/UiSettingsFlightSeatMessages.ts
// UI 設定の翻訳: flightSeat
export const uiSettingsFlightSeat = {
    uiSettings: {
      flightSeat: {
        preset: {
          label: 'プリセット',
          description: '座席レイアウトのプリセットを適用します',
        },
        customLayout: {
          label: 'カスタムレイアウト',
          description: '各行の座席数をJSON配列で指定します（例: [12, 13, 12]）',
          invalid: 'JSONの形式が正しくありません',
        },
        statKey: {
          label: '右下のステータス',
          description: 'アイコンの右下に表示する内容',
          none: '非表示',
          userName: 'ユーザー名',
          tc: 'チャット数',
          giftPrice: 'ギフト金額',
        },
        preview: {
          totalSeats: '現在の座席: {n}',
          addUser: '👤 乗車',
          reset: '🔄 リセット',
        },
        presets: {
          grid3x3: '3×3 グリッド',
          row: '横一列',
          column: '縦一列',
          standardCabin: 'スタンダードキャビン',
          regionalJet: 'リージョナルジェット',
          wideBody: 'ワイドボディ配列',
          fullLongHaul: '満席ロングフライト',
          jumboCabin: '超大型機キャビン',
          normalClass: '一般的なクラス',
          smallClass: '小さなクラス',
          twoClasses: '2クラス合同',
          wholeGrade: '学年全員',
          friends100: 'ともだち100人できるかな',
          fill300: '300人埋めてみろよVTuber',
        },
      },
    },
  } as const
