# SnipeTimer 仕様

## 役割

コメントから目標時刻を取り出し、`snipeTimer` UI にカウントダウンの開始を伝えるツール。時刻の表記がないコメントでは何もしない。

## 仕様

- 入力(すべて省略可): `min` / `max`(秒)、`adjust`(秒の調整)。既定値と範囲は `params.ts` と `meta.ts`。不正値は既定値にする。
- 出力: message step を1つ(`uiKey: 'snipeTimer'`、`slots.targetAt` は時刻のミリ秒を文字列にしたもの)。変数は書き込まない。
- 呼び出す条件は、トリガー側で決める。

## 構成

- `definition.ts` `meta.ts` `execute.ts`
- `params.ts`(入力の解釈)、`snipeTime.ts`(時刻の解析)、各テスト
- 表示側: `src/ui/counter/SnipeTimer/`

## 手本にするとき

- 流用する形: `definition.ts` / `meta.ts` / `execute.ts` の分担、入力の解釈を分けてテストする形、slots で UI へ渡す形。
- この機能だけの事情: 時刻表記の解析と秒の調整。
