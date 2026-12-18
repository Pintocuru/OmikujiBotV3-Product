# CampFesta SPEC

タグの特定keyの値で、2～4つのリストへユーザーを振り分けて表示するUI。
名前の由来は陣営（camp）＋祭り（festa）で、スプラトゥーンのフェス（三つ巴）のイメージを一般名詞で表したもの。

## 基本情報

- kind: `campFesta`
- 配置: Product `src/ui/user/CampFesta/`
- コンポーネントセット: standard（`santaHands`）
- プラグイン必須（UsersConsoleのタグ付与と名簿を使うため）
- 専用レイアウト: `santaHands`（CharacterStage＋CampFesta）
- パッケージ: `packages/2026-Q4/SantaHands/`（コメントアウト状態、boothId空）

## 設定（CampFestaSchema）

- `component`: 表示コンポーネント。初期値 `santaHands`
- `tagKey`: 見るタグのkey。初期値 `santa`。エディターで変更可
- `values`: 振り分け先の値リスト。初期値 `['good', 'bad']`。エディターで変更可。個数はコンポーネントごとに固定（SantaHandsは2つ）
- `isCommentList`: boolean。false=ユーザーリスト、true=コメントリスト

## データ源

- ユーザーリスト: `appStore.userStatsSync.getAll()`（今の配信の名簿＋操作結果tagsの合成ビュー）
- コメントリスト: `appStore.recentComments.getAll()` を、コメントした人の現在のタグ値で振り分ける。再抽選でタグが変わると過去コメントもリスト移動する

## 表示

- 載るのは今の配信に来た人だけ（登録者全員ではない）
- タグ値が `values` のどれかに一致する人だけを表示。一致しない人・タグ未設定は非表示
- アイコン＋名前、新しいものが上（ユーザーはlastVisit降順、コメントはtimestamp降順）
- 人数バッジ表示
- ユーザーリストは上限なし。コメントリストはリストごと50件上限
- コメントリストの中身（本文の有無など）はコンポーネント次第
- 見出しはUIに持たせず、OBS側で各自付け足す

## SantaHands

クリスマス用コンポーネント。両手が出て、右に「いい子」・左に「悪い子」のリストが表示される。

- 右リスト＝値 `values[0]`（初期値 `good`）、左リスト＝値 `values[1]`（初期値 `bad`）
- 両手は絵文字（🫲🫱）の簡潔な表示。素材差し替えは未着手
- コメントリスト時は本文も表示
- triggerの言葉や抽選・タグ付与の仕組みはコメントイベント側の責務で、UIの責務ではない

## 未実装・未決定

- 抽選用コメントイベントとタグ付与（trigger側）の組み込み
- 両手の素材（画像化）
- 3リスト用コンポーネント（骨格は対応想定）
- 実機表示（OBS/エディター）とビルド確認
