# PromptCard 仕様

BOT が書き換える、中立な掲示板。投稿の slots（`line1`〜`line8`）を受け取って表示する。通称「カンペ」。
単体で使うためではなく、CharacterStage・CampFesta など他の UI と1画面に並べるために作った。

## 基本情報

- kind: `promptCard`
- 配置: Product `src/ui/bot/PromptCard/`
- コンポーネントセット: standard（`standard`。季節に依存しない標準の見た目）、season（`christmasCard`。クリスマス調）、slot（`slotReel`。1リールのスロット演出）
- メッセージ仕様: bubble は comment 型、slots は `line1`〜`line8`（`PromptCardSlotKeys`）。standard / christmasCard は `line1`〜`line3` を使い、slotReel は `line1` を結果、ほかの行をダミーの絵柄として使う
- 使用中のレイアウト: `santaHands`（CharacterStage + CampFesta + PromptCard）
- 使用中のパッケージ: `packages/2026-Q4/SantaHands/`（manifest は `promptCard: ['season']`。レイアウトは christmasCard を想定）

## 役割

- BOT 用の掲示板。CommentBubble が「積む」のに対し、PromptCard は「書き換える」。
- 意味づけを持たない。結果・スコア・キャラクターは扱わず、載せる文言はシナリオ側が決める。
- kind を分けている理由は、シナリオから宛先（`uiKey`）として独立に指定でき、設定も kind ごとに持てるため。コメントを流す CommentBubble と、掲示板の PromptCard を、同じ画面に別々の設定で同時に出せる。

## 他の UI との違い

- CommentBubble: 視聴者・キャラの発言を積んで流す。PromptCard は最新の1件だけを出す。
- KujibikiPanel: くじ結果という意味づけを持ち、表示内容を GameLog に記録する。PromptCard は意味づけも記録も持たない。

## 設定（PromptCardSchema）

- `component`: 表示コンポーネント。初期値 `standard`（SantaHands で christmasCard を使うには、エディターで選ぶ）
- `color`: 自前の配色（LiveClockと同じCharacterColor。name/text/background/accent）
- `autoHide`: 自動で消すか。初期値 true（10秒後に消える）、false は無期限
- `motion`: 登場アニメーションの種類（enterMotions）。初期値 `bounce`

`autoHide` を切り替えると、掲示板は作り直される（表示秒数は初期化時に決まるため）。保持している直近の投稿が、新しい設定で改めて表示される。

## 契約（投稿の読み方）

- 表示するのは、表示中（`display.visible`）の投稿のうち最新の1件だけ。古い投稿は出さない。
- 投稿ごとに独立して描画する。前の投稿の `line1` は引き継がない。2回目の投稿で `line2` を足したいときは、2回目の投稿にも `line1` を入れる。
- slots（`line1`〜`line8`）のどれかに値があれば slots をそのまま使い、本文は使わない。すべて空なら、本文を1行目として出す。値は文字列に変換して使う。
- 本文が空で slots だけの投稿も受け付ける（`allowEmptyMessage`）。
- 本文・slots は HTML としてそのまま描画する（`v-html`）。
- 行の組み立ては `promptCardLines.ts`（`buildPromptCardLines`）に集約し、本番とエディターのプレビューで共用する。

## 表示

- パネルの位置・幅は PromptCard では指定しない。root は `h-full w-full` で、レイアウト側が枠（SantaHands は `fixed inset-0`）を決める。パネルはその枠の幅いっぱいに、上端から描画される。
- 投稿が変わるたび（`messageId` が変わるたび）に、パネルの登場アニメーションがやり直される。
- フォントは generator 共通の `fontFamily` 設定に従う。

## slotReel（slotセット）

リール1個。1回の投稿で1回転し、結果で止まる。

- 結果は `line1`。空なら最初の空でない行。
- 回転中に流れる絵柄は、結果以外の空でない行。ほかに行がなければ結果自身が絵柄になる。
- 絵柄は24個以上になるまでシャッフルして連ね（隣り合う絵柄が同じにならないようにする）、末尾に結果を置く。
- 2.6秒かけて減速しながらぼかしが取れ、結果で止まる。窓は1行分で、上下をフェードさせる。
- 回転の長さは UI 内で固定。続けて回したいときは、シナリオ側で投稿を繰り返す。
- 文字は text-3xl。長文は2行まで折り返せる高さ（5rem）にしてあり、左右の余白は standard と同じ（`px-10`）。
- 色は設定の配色（background→name→accentのグラデーション）、登場アニメーションは `motion` 設定に追随する。

## standard（standardセット）

季節に依存しない標準の見た目。角丸のパネルに、設定の配色を素直に当てる。

- 背景は `background`、枠は `accent`（4px）、本文は `text`。1行目だけ `name` の色（見出し扱い）。
- 1行目 text-2xl（太字）、2行目 text-4xl（主役）、3行目 text-lg（補足。やや薄く表示）。`line4` 以降は使わない。
- 2行目・3行目が空の間も高さを保ち、パネルが跳ねないようにする（空のときは透明にして場所を残す）。1行目が空のときは空行のまま。
- `line1`〜`line3` がすべて空の投稿ではパネルを出さない。
- 登場アニメーションは `motion` 設定に追随する。

## christmasCard（seasonセット）

クリスマス調。背景の雪の粒（ドット）、上の左右隅の雪の結晶アイコン、白枠の角丸パネル。SantaHands と同じ装飾言語で作ってある。色は設定の配色（background→name→accentのグラデーション）に追随する。

- 文字サイズ・行の扱いは standard と同じ（text-2xl / text-4xl / text-lg、`line1`〜`line3`）。
- season は季節ものの置き場。新しい季節の見た目は、このセットにコンポーネントを足す。

## エディター

- 表示スタイルの選択、自動で消すかのトグル、登場アニメーションの種類、カラー設定。
- プレビューにはサンプル文言（`uiSettings.promptCard.sampleLine1` 〜 `sampleLine3`）を出す。投稿フォームに入力があれば、そちらを優先する。
- プレビュー右下のボタンでサンプルを投稿し直す（登場アニメーション・リールが再生される）。

## 決定事項

- kind は CommentBubble・KujibikiPanel と別にする（上記「役割」のとおり）。
- 時間差の段階表示（line2 を遅れて出す制御）は UI に持たせない。シナリオ機能で投稿を分けて行う。
- standard は季節に依存しない見た目にし、クリスマス調は season セットの `christmasCard` に分ける。
- slots を8個持つのは、standard が使う3行に加えて、slotReel のダミーの絵柄や将来のコンポーネントへの備えのため。
- 長文は折り返す。カラー設定のリセットボタンは持たない。
- `v-html` に視聴者由来の文字列が混ざる経路は、問題なしとしている。

## 非目標

- コメントを積んで流すこと（CommentBubble の責務）。
- くじ結果の意味づけと GameLog への記録（KujibikiPanel の責務）。
- 時間差表示の制御（シナリオ機能の責務）。

## 未決定

- 空の投稿の扱い。現状は、本文も slots も空の投稿を受けると、`useFilteredBotMessages` の既定文言「(メッセージが入力されていません)」が1行目に出る。掲示板を空にする（消去する）操作を持たせるかは未決定。
- パネルの位置と幅。現状は指定がなく、枠の上端いっぱいに出る。画面下の中央などに置きたい場合は、PromptCard かレイアウト側で決める必要がある。
