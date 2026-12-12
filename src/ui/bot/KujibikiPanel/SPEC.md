# KujibikiPanel（Product 側）仕様

本体 `src/ui/bot/KujibikiPanel/SPEC.md` の続き。本体は standard セット（`omikuji` / `tarot`）を持ち、
Product は次の2セットを足す。モジュールの所有と import 規則は本体の SPEC.md が正。

## セット

- special：`faceCutout`（顔ハメ看板）。`isVisual: true`。
- fortune：`flower` / `bigBang`。`isVisual: false`。
- セットの登録は `registerSpecialKujibikiComponents` / `registerFortuneKujibikiComponents`。本体のレジストリ（`@/ui/bot/KujibikiPanel/KujibikiPanelRegistry`）に足す。
- 本体の runtime に registerComponents を差し替える variant レイアウト（`layout/common/kujibikiPanelVariant.ts`）で配る。

## 顔ハメ看板（faceCutout）

- フレームは character 参照。`characterKey` / `iconKey` 経由で指定し、解決は外側（ジェネレーターは `useAppCharacters`、プレビューは `useCharacterLookup`）で行う。フレーム描画は `LayerImage`。
- 旧 `imagePath`（画像パスの直接指定）は廃止した。マイグレーションはしない（リリース前のため）。
- 中央アイコンは、投稿者のプロフィール画像（`origin.profileImage`）。なければ DiceBear のアバター。サイズは `iconSize`（既定 128）。
- character 参照と `iconSize`、エディターの isVisual ブロックは本体に残してある（本体の SPEC.md を参照）。

## 非目標

- 画像パスの直接指定（旧 `imagePath`）には戻さない。
