# PromptCard 仕様

BOT が書き換える、中立な掲示板。投稿の slots（`line1`〜`line8`）を受け取り、standardは `line1` / `line2` を2行で大きく表示する。slotsを8個持つのは、スロット演出のダミーなど将来コンポーネントへの備え。通称「カンペ」。
単体で使うためではなく、CharacterStage・CampFesta など他の UI と1画面に並べるために作った。

## 基本情報

- kind: `promptCard`
- 配置: Product `src/ui/bot/PromptCard/`
- コンポーネントセット: standard（`standard`。クリスマス調）、slot（`slotReel`。縦リスト）
- メッセージ仕様: bubble は comment 型、slots は `line1`〜`line8`（`PromptCardSlotKeys`）。standardが使うのは `line1` / `line2` のみ、slotReelは全行を使う
- 使用中のレイアウト: `santaHands`（CharacterStage + CampFesta + PromptCard）
- 使用中のパッケージ: `packages/2026-Q4/SantaHands/`（manifest は `promptCard: ['standard']`）

## 役割

- BOT 用の掲示板。CommentBubble が「積む」のに対し、PromptCard は「書き換える」。
- 意味づけを持たない。結果・スコア・キャラクターは扱わず、載せる文言はシナリオ側が決める。
- kind を分けている理由は、シナリオから宛先（`uiKey`）として独立に指定でき、設定も kind ごとに持てるため。コメントを流す CommentBubble と、掲示板の PromptCard を、同じ画面に別々の設定で同時に出せる。

## 他の UI との違い

- CommentBubble: 視聴者・キャラの発言を積んで流す。PromptCard は最新の1件だけを出す。
- KujibikiPanel: くじ結果という意味づけを持ち、表示内容を GameLog に記録する。PromptCard は意味づけも記録も持たない。

## 設定（PromptCardSchema）

- `component`: 表示コンポーネント。初期値 `standard`
- `color`: 自前の配色（LiveClockと同じCharacterColor。name/text/background/accent）
- `autoHide`: 自動で消すか。初期値 true（10秒後に消える）、false は無期限
- `motion`: 登場アニメーションの種類（enterMotions）。初期値 `bounce`

## 契約（投稿の読み方）

- 表示するのは、表示中（`display.visible`）の投稿のうち最新の1件だけ。古い投稿は出さない。
- 投稿ごとに独立して描画する。前の投稿の `line1` は引き継がない。2回目の投稿で `line2` を足したいときは、2回目の投稿にも `line1` を入れる。
- slots を使わない投稿は、本文を1行目として出す。`line2` があるときは、`line1` が空なら1行目も空のままにする。
- 本文が空で slots だけの投稿も受け付ける（`allowEmptyMessage`）。
- 本文・slots は HTML としてそのまま描画する（`v-html`）。

## 表示

- 位置は画面下の中央。幅は最小 28rem・最大 80%。
- `line2` が空の間も高さを保ち、パネルが跳ねないようにする。
- 投稿が変わるたびに、パネルの登場アニメーションがやり直される。
- フォントは generator 共通の `fontFamily` 設定に従う。

## slotReel（slotセット）

リール1個。`line1`〜`line8` を縦に積むシンプルな縦リストで、空のlineは詰める。色は設定の配色、登場アニメーションは `motion` 設定に追随する。シナリオ側で短い間隔の投稿を繰り返すことでスロットの回転演出になる（回転の制御はシナリオ側の責務）。

## standard

クリスマス調。雪の粒、上端のキャンディケイン柄、白枠のパネル。色は設定の配色（background→name→accentのグラデーション）に追随する。SantaHands と同じ装飾言語で作ってある。文字サイズは1行目 2rem、2行目 2.6rem の固定。

## エディター

- 表示スタイルの選択、自動で消すかのトグル、登場アニメーションの種類、カラー設定。
- プレビューにはサンプル文言（`uiSettings.promptCard.sampleLine1` / `sampleLine2`）を出す。

## 決定事項

- kind は CommentBubble・KujibikiPanel と別にする（上記「役割」のとおり）。
- 時間差の段階表示（line2 を遅れて出す制御）は UI に持たせない。シナリオ機能で投稿を分けて行う。

## 非目標

- コメントを積んで流すこと（CommentBubble の責務）。
- くじ結果の意味づけと GameLog への記録（KujibikiPanel の責務）。
- 時間差表示の制御（シナリオ機能の責務）。

## 未決定

- 空の投稿の扱い。現状は、本文も slots も空の投稿を受けると、`useFilteredBotMessages` の既定文言「(メッセージが入力されていません)」が1行目に出る。掲示板を空にする（消去する）操作を持たせるかは未決定。
- クリスマス調でない汎用の見た目のstandard系セット。
