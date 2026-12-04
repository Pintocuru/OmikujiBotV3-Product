# Product Manager

## 役割

Product Manager は、Product 固有の機能が必要とする API クライアントを保持します。共通の API 通信基盤や Manager の画面・状態管理全体は本家側が担当します。

## 現在の構成

- src/manager/services/bingoApi.ts: ビンゴ機能用 API クライアント
- src/manager/services/liveStateApi.ts: 共有ステート (汎用) の API クライアント

現時点で確認できる Product Manager のサービスは、ビンゴ用 API と共有ステート API です。共通 Manager の構造を Product 側に複製しているわけではありません。

## 通信先

Product の API クライアントは、本家が提供する共通 API 通信・Router の契約を利用して Product Server API を呼び出します。API のアクション定義やハンドラーの実装は Product 側に置きます。

## Server との関係

ビンゴ API の呼び出し元は bingoApi.ts、サーバー側の受付は server/registerPrivateRoutes.ts、処理は server/core/handlers/ に配置されています。

API のアクション、リクエスト・レスポンス形式を変更するときは、クライアントとサーバーの両方を確認してください。詳細は [Server](./Server.md) を参照してください。
