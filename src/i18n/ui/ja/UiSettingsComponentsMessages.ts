// products/src/i18n/ui/ja/UiSettingsComponentsMessages.ts
// UI 設定の翻訳: kujibikiPanel / gameRanking / cookieCounter / fontFamily / layout / unused / editorSections
export const uiSettingsComponents = {
    uiSettings: {
      kujibikiPanel: {
        title: {
          label: 'タイトル',
          description: 'タイトル',
        },
        displaySeconds: {
          label: '表示時間（秒）',
          description: '0なら常時表示します',
        },
        imagePath: {
          label: '画像パス',
          description: '顔ハメ看板のフレーム画像を指定します',
        },
        iconSize: {
          label: 'アイコンサイズ',
          description: '中央に配置するアイコンのサイズ',
        },
      },
      gameRanking: {
        sortOrder: {
          label: '順位のソート',
          description: '得点の高い順・低い順・新しい順から選択',
          options: {
            new: '新着順',
            high: 'スコア高い順',
            low: 'スコア低い順',
          },
        },
        limit: {
          label: '表示件数',
          description: 'ランキングの表示件数（最大20）',
        },
        uniqueUser: {
          label: 'ユーザーごとに1件だけ表示',
          description: '同じユーザーは最新の1件のみ表示',
        },
        preview: {
          add: 'ダミーのデータを1件追加',
          clear: 'データを空にする(未記録の表示を確認)',
        },
      },
      cookieCounter: {
        incrementAll: '🎲 全て +1',
        character: {
          label: 'キャラクター{n}',
          description: '表示するキャラクターと表情。回転などの動きは表情の設定に従います',
        },
        color: {
          add: '色を追加',
          remove: 'この色を削除',
        },
      },
      fontFamily: {
        label: 'フォントファミリー',
        description: '表示フォント',
        previewTitle: 'プレビュータイトル',
        previewText: 'これはフォント確認用のサンプルです。',
        default: 'デフォルト',
        categories: {
          all: 'すべて',
          gothic: 'ゴシック',
          mincho: '明朝',
          rounded: '丸ゴシック',
          handwriting: '手書き',
          display: '装飾',
        },
      },
      layout: {
        label: 'レイアウト',
        description: 'ジェネレーターで使用するレイアウト',
        mismatch: 'データが不一致です: {details}',
      },
      unused: {
        label: '未使用UIの設定',
        description: '現在の設定で使わないUI設定を削除',
        empty: '削除できる設定はありません',
        delete: '削除',
        deleteAll: '未使用をすべて削除',
        deleteOneConfirm: '「{label}」の設定を削除しますか？',
        deleteAllConfirm: {
          one: '未使用の {count} 件の設定を削除しますか？',
          other: '未使用の {count} 件の設定を削除しますか？',
        },
        deleteSuccess: '削除しました',
      },
      editorSections: {
        layout: {
          label: 'レイアウト',
          description: 'ジェネレーターで使用するレイアウトを切り替え',
        },
        unused: {
          label: '未使用UIの整理',
          description: 'リリース前に不要な UI 設定を削除',
        },
        common: {
          label: 'フォント設定',
          description: '表示フォントを設定',
        },
      },
    },
  } as const
