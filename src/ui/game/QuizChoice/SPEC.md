# QuizChoice 仕様

問題文と選択肢を表示する汎用の UI。特定の機能(ContestRank など)に依存しない。

- kind: `quizChoice`
- 配置: Product `src/ui/game/QuizChoice/`
- 表示部品: `QuizChoiceBoard.vue`(`data: QuizChoiceData` だけで動く。他の機能からも使える)
- 配信画面: `QuizChoice.vue`(`botMessages` の slots を `QuizChoiceBoard` に渡す)
- 登録: `devManifest` の `sesupinTest` とエディター。専用レイアウト・配布パッケージでは未使用

## 表示

- `question` が空なら全体を非表示
- `choices` は 0〜4 個(記号 A〜D)
- `highlight` は 1 始まり。null・範囲外は強調なし。正解・不正解の概念は持たない
- 文言はテキストとして表示する(HTML は解釈しない)
- 横幅が広いときは選択肢を 2 列にする

## slots

`question` `choice1`〜`choice4` `highlight`

- 最新の投稿で表示全体を置き換える(部分更新しない)。`highlight` だけ変えるときも全項目を送る
- 次の投稿まで表示し続ける(表示秒数は使わない)
- `question` を空にした投稿で非表示
- 末尾の空の選択肢は表示しない。途中の空欄は番号を保つため残す

## Console からの公開

- 共有ステート(キー `quizChoice`、`{ v: 1, data }`)を読む。書くのは Console(ContestRank)だけ。
- 投稿の slots と共有ステートは、後から届いた方を表示する。`data.question` が空なら非表示。
- 共有ステートはサーバーのメモリ上にあり、サーバーを再起動すると消える。

## 非目標

問題管理、回答集計。
