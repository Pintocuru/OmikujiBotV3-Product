# AGENTS.md

## OshikuraChain i18n 移行（分割5）／ブランチ: console-i18n

- 状態: 完了（実装・ブランチ反映済み。ローカル検証は依頼者側）
- 開始日: 2026-12-06
- やったこと:
  - 本体 `Pintocuru/OmikujiBotV3` の `main` を再確認し、分割1〜4の成果が反映済みであることを確認
  - 本体の `addConsoleMessages` 入力契約（言語別辞書モジュールを受け取り、locale message にマージ）を確認
  - Product の `main` から `console-i18n` ブランチを作成
  - `src/i18n/console/ja/oshikuraChain.ts` / `en/oshikuraChain.ts` を追加し、既存の日英文言を移行
  - 関数形式だった文言を名前付きプレースホルダへ変更。倍率の小数整形・時刻整形などは呼び出し側に維持
  - OshikuraChain の components と `useTestComments.ts` を `useI18n()` / `t()` に移行
  - `definition.ts` の `labelKey` を `oshikuraChain.label` に変更し、未翻訳時の `label` は維持
  - `ConsoleMessages.ts` から OshikuraChain の旧画面名キーだけを削除。他画面のキー・文言は維持
  - `src/i18n/console/index.ts` から既存の `productConsoleMessages` と新しい `oshikuraChainConsoleMessages` を公開し、既存の `privateConsoleMessages` → `addConsoleMessages` 登録経路を維持
  - `OshikuraChainMessageMap.ts` を削除。対象 components / composable に旧 Proxy・旧 MessageMap の参照がないことを確認
  - `consoleViews.oshikuraChain.label` が Product の ConsoleMessages と画面定義に残っていないことを確認
  - 日英辞書のキー・空文字・名前付きプレースホルダ一致を検証する `src/i18n/console/oshikuraChain.test.ts` を追加
- 決めたこと:
  - 既存の `productConsoleMessages` は変更せず、新しい辞書を同じ `addConsoleMessages` 入力契約の別エントリとして追加
  - 旧 MessageMap の `bar.heat`（日英とも表示文言）は旧コードに「もう使いません」と記録されており、対象コンポーネント・composable に直接参照がないことを確認したため削除。`bar.heatTitle` と倍率表示は維持
  - Product には Console 辞書専用の既存テストがなかったため、本体の `src/i18n/console/index.test.ts` と同じ検査内容で OshikuraChain 辞書だけを対象にした Vitest を追加
  - OshikuraChain 以外の Product 画面の文言・キーは変更しない
- 残っていること:
  - `npm run test:product` / `npm run tsc` の実行結果確認（依頼者側）
- 詰まっている点:
  - GitHub 連携上ではローカルのテスト・型チェックを実行できないため未実行


## Product editor i18n 日本語のみ化・言語別フォルダ移行（分割4）／ブランチ: editor-i18n-language-split

- 状態: 完了（実装・ブランチ反映済み。ローカル検証は依頼者側）
- 開始日: 2026-12-06
- やったこと:
  - Product の `main` から作業ブランチ `editor-i18n-language-split` を作成
  - 本体 `Pintocuru/OmikujiBotV3` の `main` に `mergeLocaleMessages.ts`、新しい editor i18n 登録方式、`addMessages(LocaleMessages[])` が存在することを確認
  - 本体 `main` の `products` サブモジュール参照が Product `main` のコミット `9837c9e7aaa0d62a959fa223d9abab1e2620a36e` と一致することを確認
  - editor maps 2 ファイル・ui 12 ファイルを構文解析し、ja オブジェクトのみを新しい言語別フォルダへ移す変換内容を生成
  - 変換前の日本語辞書をキー順正規化 JSON として一時的に構築し、変換後との深い一致を確認（maps 143 末端キー、ui 454 末端キー）
  - 英語だけに存在する末端キーは maps 0 件、ui 0 件と確認（英語辞書の保存・移植なし）
  - 14 件の文言ファイルを `editor/ja/maps` / `ui/ja` へ移し、ja オブジェクト以外の言語ラッパーと英語文言を出力しない形に変更
  - 旧配置の文言ファイルと index を削除し、新しい配置の index を追加
  - `privateMessages` を `LocaleMessages[]` に変更し、`mergeMessageModules` で maps / ui をそれぞれ登録
  - `privateConsoleMessages` と Console 関連ファイルは変更していない
  - `src/i18n/privateMessages.test.ts` を追加し、maps / ui の全 export がプレーンな日本語メッセージオブジェクトであることと、登録形式を検査
  - 旧配置のファイルが残っていないこと、移行先に `en/` がないことを Git tree で確認
  - 変換用スクリプトはコミットしていない
  - 実装コミット: `23f56b14301661411efd626fa192d68be385ada`（初回反映後の整形コミット）
- 決めたこと:
  - 今回の追随は Product リポジトリ内で行い、本体リポジトリは変更しない
- 残っていること:
  - `npm run tsc` / `npm run test` / `npm run test:product` の実行結果確認（依頼者側）
- 詰まっている点:
  - GitHub 連携上ではローカルのテスト・型チェックを実行できないため未実行
