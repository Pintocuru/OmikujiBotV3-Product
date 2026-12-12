# MaidenOmikuji SPEC

巫女さんのおみくじ。コメントで引くおみくじのジェネレーター＋エディターパッケージ。
年末年始向けに「2027年版」として新作扱いで販売予定（2026-12-12）。

## 配置

- パッケージ: `packages/common/MaidenOmikuji/`（build.ts / main.ts / editor.ts / manifest.ts）
- プリセットJSON: `server/presets/common/MaidenOmikuji.json`
- 画像: `packages/common/MaidenOmikuji/images/omikuji/`（omikuji.webp、omikuji_01〜04.webp）
- 音: `packages/common/MaidenOmikuji/sounds/MaidenOmikuji/`
- Docs: OmikujiBotV3-Docs `common/MaidenOmikuji/`（README.template.ja.md / README.ja.md / BOOTH.md）
- boothId: 新作扱いのため未設定（旧 5471598 は使わない）

## おみくじデータの構造（プリセットJSON内）

データの実体はプリセットJSONの assets にある。エディターで編集できる。

### 運勢（8種）

`assets.mikuji.MaidenOmikuji.omikuji` に8件。各運勢がシナリオ1件に対応する。

- 大吉 / 吉 / 中吉 / 小吉 / 末吉 / 凶 / 大凶 / 残念賞
- 「大凶の代わりに残念賞」という説明だが、実際は大凶と残念賞の両方が入っている

### 運勢の言葉（プレースホルダー）

`assets.placeholders` の「巫女さんのおみくじ:◯◯」が運勢ごとの言葉集。
各運勢20パターン、計160文。巫女さんの口調（〜わ、〜よ）。

### サブ運勢（8カテゴリ × 運勢8種）

- カテゴリ: 恋愛運 / 対人運 / 仕事運 / 学業運 / 金運 / 健康運 / 趣味運 / 行動運
- プレースホルダー `subLuck_<カテゴリ番号><運勢番号>` が64件、各8パターン
- カテゴリはランダムに1つ選ばれる（`subCategory` プレースホルダーの式: `rand(1, 8)`）
- 文面の選択は `subPick` プレースホルダーの式で行う
（`mainLuck='<<MaidenOmikuji0[[rank]]>>'`、`subLuck = '<<subLuck_[[subRand]][[rank]]>>'`）

### シナリオ（運勢ごとに1件、計8件＋試作1件）

各シナリオは2ステップ。

1. CharacterStage: 巫女さん（characterKey `omiken`、iconKey `omikuji_01`）が右下にズームイン。
音は `MaidenOmikuji/おみくじを開ける.mp3`
2. KujibikiPanel: スロットに運勢・主文・サブ運勢カテゴリ・サブ運勢文を表示。
メッセージは「<<user>>さんの運勢は[[mainLuck]]」形式

ほかに「大吉:恋愛」という試作シナリオが1件残っている。

### トリガー

コメントイベント「巫女さんのおみくじ」。反応ワードは次の5つ。

- `みくじ` / `omikuji` / `^御神籤` / `^運勢` / `^うんせい`

### UI設定

- レイアウト: `kujibikiPanel`、コンポーネント: `omikuji`、ラベル「くじ引き」
- アニメーション: `slideUp`、表示時間10秒

## 決定事項

- 2027年版として新作扱いで販売する（boothId は新規に用意する）
- おみくじデータは「本格的」なものに仕上げる（2026-12-12 相談開始）

## 未決定

- 和歌を入れるか（伝統的なおみくじは和歌＋解釈が総評になる）
- カテゴリ名を伝統式（願事・待人・失物・旅行・商売・学問・争事・恋愛・病気）に寄せるか、
現代式（恋愛・対人・仕事・学業・金・健康・趣味・行動）のままか
- 籤の本数・文面パターン数を増やすか（伝統は100籤）
- 運勢の確率配分（大吉をレアにするか）と残念賞の位置づけ
- 年末年始要素（今年の運勢、ラッキーカラー・方角・数字、干支モチーフ）
- 価格
