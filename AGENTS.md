# AGENTS.md

## OshikuraChain i18n 移行（分割5）／ブランチ: console-i18n

- 状態: 進行中
- 開始日: 2026-12-06
- やったこと:
  - 本体 `Pintocuru/OmikujiBotV3` の `main` を再確認し、分割1〜4の成果が反映済みであることを確認
  - 本体の `addConsoleMessages` 入力契約（言語別辞書モジュールを受け取り、locale message にマージ）を確認
  - Product の `main` から `console-i18n` ブランチを作成
  - OshikuraChain の画面・components・composables・旧 MessageMap と Product Console 辞書の現状を確認
- 決めたこと:
  - 既存の `productConsoleMessages` は維持し、OshikuraChain 専用辞書を同じ `addConsoleMessages` 入力契約で追加する
  - OshikuraChain 以外の Product 画面のキーと文言は変更しない
- 残っていること:
  - 日英辞書の追加、画面参照の `useI18n()` 化、旧 MessageMap と旧画面名キーの削除
  - 日英キー構造の確認、関連テスト・型チェックの実行可否確認
  - 差分確認と `console-i18n` のプッシュ
- 詰まっている点:
  - なし
