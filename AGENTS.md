# AGENTS.md

## EternalDoor「答えの見えるドアダッシュ」新規作成／ブランチ: eternal-door

- 状態: 実装完了(patch 提出。ローカルの実機確認は依頼者側)
- 開始日: 2026-12-15
- やったこと:
  - `packages/2026-Q4/EternalDoor/`(build / manifest / main / editor / register.test)、レイアウト `eternalDoor`、UI `eternalDoor`(`src/ui/game/EternalDoor/`)、設定スキーマ `EternalDoorSchema`、i18n(ja/en)を追加
  - `packages/index.ts` には import と、コメントアウトした登録を追加。`devManifest` / `productEditorAttachments` / `registerPrivate.test.ts` にも登録
  - ゲーム進行は `scripts/eternalDoorEngine.ts`(純粋な TS。単体テストあり)、描画は Excalibur(`render/EternalDoorStage.ts`。内部解像度 320×240 の手描きドット絵)、登録キャラ・進捗バー・突破数・遊び方は DOM(`components/EternalDoorBoard.vue`)
  - 最高記録は GameLog(eventKey `eternalDoor`)に 1 回 1 件で保存。起動時は過去の配信すべての記録から最大値を探す。サーバーが無くても止めない
  - キャラ未選択・画像なしのときは、DiceBear(pixel-art)の絵を走らせる
- 決めたこと:
  - 遊び方などの表示文言は、Generator に翻訳辞書がないため `scripts/eternalDoorText.ts` にまとめた
  - ドアは最後の 1 秒だけ見え、20 秒目にキャラクターの位置へ着く(画面右端から着くまで 1 秒)
- 残っていること:
  - `server/presets/2026-Q4/EternalDoor.json` の用意と、`packages/index.ts` の有効化
  - ドット絵(観客席・ドア・破片・跳ね返り)の見直し
  - 実機での見た目・音の確認、`npm run depcruise`
- 詰まっている点: なし
