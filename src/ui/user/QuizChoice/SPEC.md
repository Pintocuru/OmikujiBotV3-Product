# QuizChoice 仕様

問題文と選択肢を表示する汎用の UI。特定の機能(ContestRank など)に依存しない。

- kind: `quizChoice`
- 配置: Product `src/ui/user/QuizChoice/`(ゲーム進行を持たないため、リスナー参加系表示の `src/ui/user/` に置く)
- 表示部品: 表示バリエーションごとのコンポーネント(`components/`。`data: QuizChoiceData` だけで描画する。他の機能からも使える)
- 配信画面: `QuizChoice.vue`(slots と Console 共有ステートを優先順位に従って `QuizChoiceSelector` に渡す)
- 登録: `devManifest` の `sesupinTest` とエディター。`ratingCheck` レイアウト(`RatingCheck` パッケージ。`standard` セットのみ同梱)

## 表示

- `question` が空なら全体を非表示
- `choices` は 0〜4 個(記号 A〜D)
- `highlight` は 1 始まり。null・範囲外は強調なし。正解・不正解の概念は持たない
- 文言はテキストとして表示する(HTML は解釈しない)

## 表示バリエーションとカラー

UI 設定 `ui.settings.quizChoice`(`QuizChoiceSchema`)で選ぶ。設定が無い場合は従来どおりの表示。

- `component`: 表示バリエーション。既定は `standard`
  - `standard` セット: `standard`(枠+丸記号) / `row`(横並び。画面下部向け)
  - `motif` セット: `rpg`(コマンド窓) / `blackboard`(黒板) / `dpad`(十字ボタン配置) / `flip`(フリップ札)
  - `components/<set>/register.ts` で登録し、`devManifest` の `componentSets.quizChoice` と同期する
- `color`: 配色 4 色(`name`=問題文 / `text`=選択肢 / `background`=背景 / `accent`=強調)
  - 未設定ならバリエーションごとの既定色(`getQuizChoiceDefaultColor`)
  - 黒板の木枠、フリップの赤線、十字ボタンの 4 色は固定

全バリエーション共通の条件:

- `question` が空なら非表示(空・切断・Console 非公開も同様)
- `highlight` があるときは、その選択肢を強調し、他を薄くする
- 問題文が 40 文字を超えると文字を小さくする
- slots・postSlots の仕様は変更しない

## slots

`question` `choice1`〜`choice4` `highlight`

- 最新の投稿で表示全体を置き換える(部分更新しない)。`highlight` だけ変えるときも全項目を送る
- 次の投稿まで表示し続ける(表示秒数は使わない)
- `question` を空にした投稿で非表示
- 末尾の空の選択肢は表示しない。途中の空欄は番号を保つため残す

## Console からの公開

- 共有ステート(キー `quizChoice`、`{ v: 1, data, counts?, sentAt? }`)。書くのは Console(ContestRank)だけ。
- `data.question` が空なら非公開。

### 表示優先順位 (固定)

| 状況                                             | 表示                                       |
| ------------------------------------------------ | ------------------------------------------ |
| Console 共有ステートをまだ一度も受け取っていない | slots の投稿を表示                         |
| Console から公開中                               | Console の公開内容を表示                   |
| Console から強調を変更                           | Console の公開内容を維持して強調を更新     |
| Console から非公開 (`question` 空)               | 表示しない。slots の過去投稿を復活させない |

- Console の非公開はデータ欠落と区別し、明示的な非公開状態として扱う。
- Console が公開・非公開を操作したあと、slots の再読み込みや再受信で表示が逆戻りしない。
- 共有ステートはサーバーのメモリ上にあり、サーバーを再起動すると消える。OBS 側はそれを検知して非表示にし、次の投稿から slots を使う。

## 回答人数

- 集計するのは Console(ContestRank)。QuizChoice は受け取った数を表示するだけ
- 数えるのは、名簿にいて回答できるランクの人の、回答タグ(Console の `answerKey`)が 1〜4 のもの
- Console は公開中、約3秒ごとに名簿を読み直して送る(Web Worker で刻むので、隠れていても送る)
- 15秒以上送り直しがなければ、問題は残して人数だけ消す
- slots の投稿だけで表示しているときは、人数を出さない
- 0 人も表示する(配置が動かないようにするため)
- 設定 `showAnswerCount`(既定 ON)で非表示にできる
- 判定を実行すると回答がリセットされるため、人数は 0 になる

## 非目標

問題管理。回答の集計(Console が行う)。
