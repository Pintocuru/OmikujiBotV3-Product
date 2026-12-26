# CommentBubble（Product 側）仕様

本体 `src/ui/bot/CommentBubble/SPEC.md` の続き。本体は bubble / mini セットを持ち、Product は次の2セットを足す。
モジュールの所有と import 規則は本体の SPEC.md が正。

## 構成

- messageBoard：本体 SPEC.md の記述が正。
- toast：`toastStandardLeft` / `toastStandardRight` / `toastSimpleLeft` / `toastSimpleRight` / `toastCardLeft` / `toastCardRight`（6つ）。
  - 3タイプ（standard / simple / card）× 左右。`hasCharacter: false`。
  - `ToastStack.vue` が積む処理の本体（位置・並び・`MotionWrapper`・色・アイコン）。`items/` の3つが1件の見た目。6つの component は `variant` と `side` を固定で渡す薄いラッパー。
  - 登録は `registerToastBubbleComponents`。`layout/common/commentBubbleVariant.ts` の `commentBubbleProductRuntime` で配る。使うセットは devManifest の `componentSets` で選ぶ。

## 決定事項（toast）

- 旧 ToastWidgets（kind ごと）を廃止し、CommentBubble のセットとして移した。`CommentBubbleSchema` に設定は足さない。
- 位置：左は画面の左下、右は画面の右下。mini セットと同じ隅・同じ余白（`p-6`）。`absolute` で置き、親のレイアウトには依存しない。
- 表示：表示中の全件を縦に積む（新しいものが下）。幅は `max-w-xs`。名前は出さない。
- 色：メッセージのキャラの色（`previewColor ?? getCharacterColor(characterKey)`）。
- アイコン：メッセージのキャラが登録済みで画像があるときだけ出す（`getCharacterLayers(message)` が空でないとき）。サイズ 40。右側はアイコンと本文の並びを反転し、card の枠線は左が左辺・右が右辺。
- 登場は `settings.enterMotion`、退場は `settings.leaveMotion`(未設定は登場と同じ)。常駐キャラ（`shown` / `characterSize`）は使わない。
- ユーザーアイコンのマークアップは `useFilteredBotMessages` が解決済みで渡すため、各 component では解決しない。
- 捨てたもの：クリックで消す機能（Selector が `pointer-events-none` で OBS では押せない）、`toastCharacter.ts`（`useAppCharacters` で足りる）、旧 ToastWidgets の kind・スキーマ・設定4項目。
- 保存データ：旧 `ui.settings.toastWidgets` と宛先 `toastWidgets` のメッセージは移行しない（β未リリースのため）。以後の宛先は `commentBubble`。

## 許容する差（旧 ToastWidgets との違い）

- default の画像がないキャラは、アイコンが出ない（旧は最初に画像のある表情で代用していた）。
- エディターのプレビューにはアイコンが出ない（本体のプレビューがメッセージごとのキャラを渡さない）。形・色・位置は確認できる。
- クリックで消せない。
- `autoHide` が OFF のときは最大50件まで積まれ、画面の上にはみ出し得る。上限は設けていない。

## 非目標

- 旧 ToastWidgets の kind と、`showToastsOnRight` / `showToastsCharacter` の設定は復活させない。

## 未決定

- `autoHide` OFF のときの積み上げ件数の上限。
