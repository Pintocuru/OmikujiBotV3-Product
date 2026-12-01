# Product Server

## 役割

Product Server は、商品固有の API ルートとハンドラーを提供します。API Router、共通リクエスト処理、Express / OneSDK など呼び出し元ごとのアダプターは本家が担当します。

## 構成

- server/registerPrivateRoutes.ts: Product API の登録入口
- server/core/handlers/: Product API の処理
- src/types/api/: Product API のアクション・型定義
- src/manager/services/: API を呼び出す Product 側クライアント

## ルート登録

registerPrivateServerRoutes() が、本家の registerApiRoutes を使って Product API を登録します。現在はビンゴ機能の API が対象です。

| メソッド | 用途 |
| --- | --- |
| GET | ビンゴ命令の取得、ビンゴ状態の取得、保存パターン一覧・個別パターンの取得 |
| POST | ビンゴ命令の送信、状態の保存、パターンの保存・削除 |

具体的なアクション名は src/types/api の BINGO_ACTION を参照してください。

## ハンドラー

- bingoHandler: ビンゴ命令キューやスナップショットなど、実行中のビンゴ状態を扱う。
- bingoPatternHandler: 保存パターンの一覧・読み込み・保存・削除を扱う。

実際の保存先・状態の保持方法・再起動時の扱いは各ハンドラーの実装を正とします。ドキュメントだけから永続化範囲を推測しないでください。

## 通信経路

Product のクライアントは、本家の共通 API クライアント基盤を通じてリクエストします。本家側では開発用 API 起動時に Product の登録関数を呼び出し、共通 Router に Product ルートを追加します。

Product は独自の HTTP サーバーや OneSDK プラグインを持ちません。呼び出し元との接続・共通ルーティングは本家側の責務です。

## 変更時の確認

API を変更するときは、少なくとも次を一緒に確認します。

1. src/types/api/ のアクション・型定義
2. src/manager/services/ の呼び出し側
3. server/registerPrivateRoutes.ts のルート登録
4. 対応する server/core/handlers/ の処理
5. 本家側の共通 Router との接続

Product 固有 API を追加する場合も、共通 Router を複製せず、registerApiRoutes にルートを登録します。
