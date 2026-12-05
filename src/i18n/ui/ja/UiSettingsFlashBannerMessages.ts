// products/src/i18n/ui/ja/UiSettingsFlashBannerMessages.ts
// UI 設定の翻訳: flashBanner
export const uiSettingsFlashBanner = {
    uiSettings: {
      flashBanner: {
        previewHint: 'クリック: 短文・長文の切り替え',
        sampleShort: 'ニュースフラッシュのテストメッセージです！',
        sampleLong:
          'ニュースフラッシュのテストメッセージです！長い文章は枠に収まらないので、ゆっくりスクロールして最後まで読めるようになります。',
        color: {
          label: 'デフォルトカラー',
          description: 'キャラクターがいないときの色',
        },
        label: {
          label: 'ラベル',
          description: 'バナーの端に表示する見出し(例: 速報)。空にすると表示しません',
        },
        showItemOnRight: {
          label: 'ラベル位置',
          description: 'ラベル・アイコンの表示位置',
        },
        left: '左側に表示',
        right: '右側に表示',
        iconSize: {
          label: 'アイコンサイズ',
          description: 'キャラクターのアイコンの大きさ(0 で非表示)',
        },
        scrollSpeed: {
          label: 'スクロール速度',
          description: 'テキストのスクロール速度',
          unit: '{speed}px/秒',
        },
        scrollReturnMode: {
          label: 'スクロール折り返し',
          description: '長文のスクロールが終わったあとの戻り方',
          loop: {
            label: 'ループ',
            description: '端で即座に先頭へ戻る',
          },
          fade: {
            label: 'フェード',
            description: 'フェードアウトして先頭へ戻る',
          },
        },
      },
    },
  } as const
