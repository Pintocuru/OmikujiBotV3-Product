# QuizChoice 仕様

問題文と選択肢を表示する汎用の UI。特定の機能(ContestRank など)に依存しない。

- kind: `quizChoice`
- 配置: Product `src/ui/user/QuizChoice/`(ゲーム進行を持たないため、リスナー参加系表示の `src/ui/user/` に置く)
- 表示部品: `QuizChoiceBoard.vue`(`data: QuizChoiceData` だけで動く。他の機能からも使える)
- 配信画面: `QuizChoice.vue`(slots と Console 共有ステートを優先順位に従って `QuizChoiceBoard` に渡す)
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

- 共有ステート(キー `quizChoice`、`{ v: 1, data }`)。書くのは Console(ContestRank)だけ。
- `data.question` が空なら非公開。

### 表示優先順位 (固定)

| 状況 | 表示 |
| --- | --- |
| Console 共有ステートをまだ一度も受け取っていない | slots の投稿を表示 |
| Console から公開中 | Console の公開内容を表示 |
| Console から強調を変更 | Console の公開内容を維持して強調を更新 |
| Console から非公開 (`question` 空) | 表示しない。slots の過去投稿を復活させない |

- Console の非公開はデータ欠落と区別し、明示的な非公開状態として扱う。
- Console が公開・非公開を操作したあと、slots の再読み込みや再受信で表示が逆戻りしない。
- 共有ステートはサーバーのメモリ上にあり、サーバーを再起動すると消える(その後は再び slots を利用できる)。

## 非目標

問題管理、回答集計。
