# QuizChoice 仕様

問題文と選択肢を表示する汎用の UI。特定の機能(ContestRank など)に依存しない。

- kind: `quizChoice`
- 配置: Product `src/ui/user/QuizChoice/`(ゲーム進行を持たないため、リスナー参加系表示の `src/ui/user/` に置く)
- 表示部品: 表示バリエーションごとのコンポーネント(`components/`。`data: QuizChoiceData` だけで描画する。他の機能からも使える)
- 配信画面: `QuizChoice.vue`(slots と Console 共有ステートを優先順位に従って `QuizChoiceSelector` に渡す)
- 登録: `devManifest` の `sesupinTest` とエディター。専用レイアウト・配布パッケージでは未使用

## 表示

- `question` が空なら全体を非表示
- `choices` は 0〜4 個(記号 A〜D)
- `highlight` は 1 始まり。null・範囲外は強調なし。正解・不正解の概念は持たない
- 文言はテキストとして表示する(HTML は解釈しない)

## 表示バリエーションとカラー

UI 設定 `ui.settings.quizChoice`(`QuizChoiceSchema`)で選ぶ。設定が無い場合は従来どおりの表示。

- `component`: 表示バリエーション。既定は `standard`
  - `standard`: 標準(枠+丸記号。従来の QuizChoiceBoard と同じ)
  - `card`: カード型(選択肢をカード状に並べる)
  - `row`: 横並び(選択肢を横一列に。画面下部配置向け)
  - `tv`: テレビクイズ風(大きな問題文+四角い A〜D ラベル)
  - バリエーションは `components/standard/register.ts` で登録し、`devManifest` の `componentSets.quizChoice` と同期する
- `color`: 配色 4 色(`name`=問題文 / `text`=選択肢 / `background`=背景 / `accent`=強調)。ColorPicker で選ぶ
  - 未設定のときは、全バリエーションが従来の配色(紺背景 #14214a など)で表示される
  - どのバリエーションでも効く(付け方はバリエーションごとに工夫。選択肢の背景・枠は text / background から派生)

全バリエーション共通の条件:

- `question` が空なら非表示(空・切断・Console 非公開も同様)
- `highlight` による強調が効く
- slots・postSlots の仕様は変更しない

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
