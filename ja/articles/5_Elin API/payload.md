---
title: Payload API
author: DK
description: 手紙、ボトルメッセージ、赤本に Mod のデータを付け、受取人がアイテムを読んだときに取り出す方法
date: 2026/12/24 12:00
tags: API/Networking/C#
---

# Payload API

Payload API を使うと、ほかのプレイヤーに送る手紙、ボトルメッセージ、赤本に文字列（`payload`）とタイプ名（`payload_type`）を添付できます。受取人がアイテムを読むと、受取人側の Mod が登録したハンドラが実行され、データをダウンロードして処理できます。

基本ルールと制限：

+ **データ形式**：文字列のみ。上限はデフォルトで 16,384 文字（`string.Length` 基準、サーバー側で変更可能）。複合データは JSON、バイナリは Base64 に変換して渡します。
+ **タイプ名**：大文字・小文字を区別します。重複を防ぐため Mod 独自のプレフィックスを付け（例：`mymod.recipe`）、半角英数字、`.`、`_`、`-` のみを使った短い名前にしてください。形式が不正だとサーバーに拒否されます。
+ **ランダム配達と互換性**：受取人はランダムで、相手を指定したり配達を保証したりはできません。Mod 未導入の相手には通常の手紙や本として表示されるため、本文単体で意味が通るように書いてください。
+ **閲覧時にダウンロード**：アイテムには投稿メタデータ（`id` と `payload_type`）だけが保存され、`payload` 本体は保存されません。閲覧時に `id` で通信して取得します。

## 受信

起動時（`Awake()` など）に `Net.payloadHandlers` へハンドラを登録し、コールバック内で `Net.GetBookPayloadAsync` を呼び出してダウンロードします。

```cs
Dictionary<string, Action<Thing, ENet.BookData>> Net.payloadHandlers
UniTask<string> Net.GetBookPayloadAsync(string id)
```

```cs
private const string PayloadType = "mymod.recipe";

// Awake() で 1 回登録すればよい（Net.Init() はこの辞書を消去しない）
Net.payloadHandlers[PayloadType] = (thing, book) => LearnAsync(book.id).Forget();

private static async UniTaskVoid LearnAsync(string bookId) {
	try {
		var game = EClass.game;
		var payload = await Net.GetBookPayloadAsync(bookId);
		if (EClass.game != game) return; // ダウンロード中にセーブデータが切り替わった

		if (payload == null) {
			Msg.SayRaw("データを読み込めません。後でもう一度読んでください。");
			return;
		}
		if (payload == "" || RecipeManager.Get(payload) == null) return;
		if (!EClass.player.recipes.IsKnown(payload)) {
			EClass.player.recipes.Add(payload);
		}
	} catch (Exception e) {
		Debug.LogException(e);
	}
}
```

### ハンドラの注意点

+ 1 つの `payload_type` につきハンドラは 1 つです（再代入で上書き、解除は `Net.payloadHandlers.Remove(PayloadType)`）。
+ プレイヤーが**アイテム自体**を読むたびに実行されます（「手紙」一覧画面からの読み直しでは実行されません）。報酬付与など 1 回限りの処理は、`book.id` を[セーブデータに保存](./modutil.md)して重複を防いでください。
+ 実行前にゲームが確認するのは `Net.ContentEnabled` のみです。サーバー側で `book` 機能が無効な場合もハンドラは走りますが、`GetBookPayloadAsync` は `null` を返します。
+ ハンドラが同期的に投げた例外はゲームが捕捉しますが、非同期メソッド（`UniTaskVoid`）内の例外は自分で `try/catch` する必要があります。

### `GetBookPayloadAsync` の戻り値

Steam ログインは不要です。結果はキャッシュされず、タイムアウトは最長 30 秒です。

| 戻り値 | 意味 | 対処 |
|-|-|-|
| 空でない文字列 | 送信時の `payload` | 検証してから使う |
| `""` | `payload` がない、または削除済み・審査中・期限切れ | 再試行は不要 |
| `null` | `id` が空、`Net.ContentEnabled` が `false`（体験版を含む）、サーバー側の `book` 機能が無効、または通信エラー | `id` が空の場合を除き、後で再試行可能 |

## 送信

作成画面を開いてプレイヤーに本文を書いてもらう方法と、Mod から直接送る方法の 2 つがあります。

### `LayerWriteLetter.Open`（作成画面を開く）

```cs
void LayerWriteLetter.Open(BookCategory cat, Action onSent, string payloadType = null, string payload = null)
```

```cs
if (!Net.CanSendBook) {
	Msg.SayRaw("今は手紙を送れません。");
	return;
}
LayerWriteLetter.Open(BookCategory.Letter, () => Msg.SayRaw("手紙を送りました。"), PayloadType, recipeId);
```

+ 書き終えた後に送信不可と判明するのを防ぐため、呼び出し前に `Net.CanSendBook` を確認してください。「ネットワーク機能を有効にする」やサーバー側の機能スイッチがオフの場合は、理由が表示され画面は開きません。
+ `onSent` は必須です（`null` を渡すと送信成功後に例外が発生します）。送信失敗、キャンセル、送信中のセーブ切り替え時は実行されません。
+ 本文の入力は必須です。画面上には `payload` の添付が表示されないため、開く前にプレイヤーへ伝えてください。キャンセルや失敗時に残る下書きは種類ごとに全体で共有され、`payload` は含まれません。

### `Net.SendBookAsync`（直接送信）

```cs
UniTask<string> Net.SendBookAsync(ENet.BookData b, string payload = null)
```

成功すると `null`、失敗するとプレイヤーの言語に翻訳済みの理由を返します。

```cs
if (!Net.CanSendBook) return;
var error = await Net.SendBookAsync(new ENet.BookData {
	cat = nameof(BookCategory.Letter),
	name = EClass.pc.NameTitled, // 空文字列は匿名。title は省略可
	msg = "レシピを同封します：" + recipeId, // 必須
	payload_type = PayloadType, // payload がある場合は必須
}, recipeId);
Msg.SayRaw(error ?? "手紙を送りました。");
```

+ 投稿は他プレイヤーに公開されるため、事前にプレイヤーの確認を取り、`Net.CanSendBook` も確認してください。
+ 内部でサイズ上限を取得・確認し、超過時は `#net payload too long` をログに出して送信を中止します。配達中・審査中の自分の投稿と本文が重複している場合も失敗します。
+ 本文では対になった `<b>`、`<i>`、`<color=...>`（`ColorUtility.TryParseHtmlString` 対応形式、`red` や `#ff0000` など）を使えます。赤本では `<center>` と `\f` による改ページも使えます。

## セキュリティとデバッグ

> [!CAUTION]
> `payload` は見知らぬプレイヤーから届くデータです。必ず信頼できない入力として検証してください。

+ **入力検証**：長さ、数値の範囲、ゲーム内 ID の存在を確認してください。`payload` をコードとして実行したり、ファイルパスに使ったりしないでください。
+ **シリアライズと個人情報**：Newtonsoft.Json を使う場合は `TypeNameHandling.None` を維持してください。データ形式のバージョン番号を含めて未知のバージョンは無視することを推奨します。パスワードや Steam ID などの個人情報は入れないでください。
+ **ローカルテスト**：自分の投稿はランダム配達で自分に戻りません。ハンドラの起動確認にはテスト用セーブデータで手紙を生成します（`SetNetBook` は ID をセーブデータと「手紙」一覧に記録します。サーバー上にデータはないため、解析処理自体はテスト文字列を直接渡して検証してください）。

```cs
var letter = ThingGen.Create("letter");
((TraitBook)letter.trait).SetNetBook(new ENet.BookData {
	id = "test",
	cat = nameof(BookCategory.Letter),
	name = "Test",
	msg = "テスト用の手紙",
	payload_type = PayloadType,
});
EClass.pc.Pick(letter);
```

+ **ハンドラが動かない場合の確認手順**：
  1. 体験版ではなく、設定で「ネットワーク機能を有効にする」と「ネットワークコンテンツを受け取る」がオンか（手紙の受信には「他のプレイヤーの手紙を受け取る」、他言語の受信には「他の言語のネットワークコンテンツも受け取る」も必要）。
  2. 登録キーと `payload_type` が大文字・小文字を含めて一致しているか。
  3. アイテムに `NetBook` データがあり、「手紙」一覧からの読み直しではなくアイテム本体を読んでいるか。
