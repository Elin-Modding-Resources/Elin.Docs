---
title: Payload API
author: DK
description: 在信件、瓶中信和红皮书里附带模组数据，并在收件人阅读物品时取回。
date: 2026/12/24 12:00
tags: API/Networking/C#
---

# Payload API

Payload API 允许模组在寄给其他玩家的信件、瓶中信和红皮书中附带一段字符串（`payload`）及其类型名（`payload_type`）。收件人阅读物品时，对方安装的模组会按 `payload_type` 触发处理函数，下载并使用这段数据。

基本规则与限制：

+ **数据格式**：只能传字符串，默认上限为 16,384 个字符（按 `string.Length` 计，服务器可调整）。复合数据可序列化为 JSON，二进制数据可编码为 Base64。
+ **类型名**：区分大小写，应加上模组前缀避免冲突（如 `mymod.recipe`）。请使用简短名称，且仅包含英文字母、数字、`.`、`_` 和 `-`，格式不合要求会被服务器拒绝。
+ **随机投递与兼容**：收件人随机决定，无法指定对象或保证送达。未安装模组的玩家会将其视为普通信件或书籍，请确保正文单独可读。
+ **按需联网读取**：物品本身只保存条目元数据（含 `id` 与 `payload_type`），不保存 `payload`；收件人阅读物品时才按 `id` 联网下载。

## 接收

在插件启动时（如 `Awake()`）向 `Net.payloadHandlers` 注册处理函数，并在阅读回调中调用 `Net.GetBookPayloadAsync` 下载数据：

```cs
Dictionary<string, Action<Thing, ENet.BookData>> Net.payloadHandlers
UniTask<string> Net.GetBookPayloadAsync(string id)
```

```cs
private const string PayloadType = "mymod.recipe";

// 在 Awake() 中注册一次即可，Net.Init() 不会清空该字典
Net.payloadHandlers[PayloadType] = (thing, book) => LearnAsync(book.id).Forget();

private static async UniTaskVoid LearnAsync(string bookId) {
	try {
		var game = EClass.game;
		var payload = await Net.GetBookPayloadAsync(bookId);
		if (EClass.game != game) return; // 等待期间玩家可能切换了存档

		if (payload == null) {
			Msg.SayRaw("暂时无法读取数据，请稍后重读。");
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

### 处理函数注意事项

+ 每个 `payload_type` 只能对应一个处理函数，重复赋值会覆盖旧函数；注销使用 `Net.payloadHandlers.Remove(PayloadType)`。
+ 玩家每次直接阅读该物品都会触发处理函数（在“信件”列表窗口中重读不会触发）。一次性奖励等操作需由模组自行去重，可将 `book.id` [保存在存档里](./modutil.md)。
+ 游戏调用处理函数前只检查 `Net.ContentEnabled`；若服务器关闭了 `book` 功能，处理函数仍会执行，但 `GetBookPayloadAsync` 会返回 `null`。
+ 游戏只会捕获处理函数同步抛出的异常，异步方法（`UniTaskVoid`）内部的异常必须自行 `try/catch`。

### `GetBookPayloadAsync` 返回值

不需要 Steam 登录，结果不缓存，单次请求最长等待 30 秒：

| 返回值 | 含义 | 处理方式 |
|-|-|-|
| 非空字符串 | 寄出时的原始 `payload` | 校验内容后使用 |
| `""` | 条目没有 `payload`，或已删除、审核中、已过期 | 无需重试 |
| `null` | `id` 为空、`Net.ContentEnabled` 为 `false`（含试玩版）、服务器关闭 `book` 功能或网络错误 | 除 `id` 为空外，可稍后重试 |

## 发送

发送有两种方式：由玩家在书写界面填写正文，或由模组直接发送。

### `LayerWriteLetter.Open`（打开书写界面）

```cs
void LayerWriteLetter.Open(BookCategory cat, Action onSent, string payloadType = null, string payload = null)
```

```cs
if (!Net.CanSendBook) {
	Msg.SayRaw("现在不能寄信。");
	return;
}
LayerWriteLetter.Open(BookCategory.Letter, () => Msg.SayRaw("信寄出去了。"), PayloadType, recipeId);
```

+ 调用前请先检查 `Net.CanSendBook`，否则玩家可能写完正文才发现无法寄出。“启用网络功能”或服务器开关关闭时，游戏会提示原因且不打开界面。
+ `onSent` 不能传 `null`（否则发送成功后会抛异常）；发送失败、取消或发送途中切换存档不会触发 `onSent`。
+ 玩家必须填写正文；界面不会提示附带了 `payload`（打开前应先告知玩家）。取消或失败保留的分类草稿由全局共用，且不含 `payload`。

### `Net.SendBookAsync`（直接发送）

```cs
UniTask<string> Net.SendBookAsync(ENet.BookData b, string payload = null)
```

返回 `null` 表示发送成功，返回其他字符串表示已本地化的失败原因，可直接展示：

```cs
if (!Net.CanSendBook) return;
var error = await Net.SendBookAsync(new ENet.BookData {
	cat = nameof(BookCategory.Letter),
	name = EClass.pc.NameTitled, // 空字符串表示匿名；title 可选
	msg = "附上一个配方：" + recipeId, // 必填
	payload_type = PayloadType, // 有 payload 时必填
}, recipeId);
Msg.SayRaw(error ?? "信寄出去了。");
```

+ 条目对其他玩家公开，调用前应先征得玩家确认，并检查 `Net.CanSendBook`。
+ 方法内部会自动刷新并检查长度上限，超限时写入日志 `#net payload too long` 并拒绝发送；正文与自己审核中或投递中的条目重复时也会失败。
+ 正文支持成对的 `<b>`、`<i>` 和 `<color=...>`（支持 `ColorUtility.TryParseHtmlString` 格式，如 `red` 或 `#ff0000`）；红皮书还支持 `<center>`，并用 `\f` 分页。

## 安全与调试

> [!CAUTION]
> `payload` 来自陌生玩家，使用前必须按不可信输入校验。

+ **输入校验**：严格检查长度、数值范围以及游戏内 ID 是否存在；切勿将 `payload` 作为代码执行或拼入文件路径。
+ **反序列化与兼容**：使用 Newtonsoft.Json 时保持 `TypeNameHandling.None`；建议在数据中加入版本号字段并忽略未知版本；不要写入密码、Steam ID 等个人信息。
+ **本地测试**：自己寄出的条目不会随机投递给自己。可在测试存档中手动生成信件来验证处理函数触发（`SetNetBook` 会将测试 ID 写入存档和“信件”列表；因服务器上无此 ID，解析逻辑请直接传入测试字符串验证）：

```cs
var letter = ThingGen.Create("letter");
((TraitBook)letter.trait).SetNetBook(new ENet.BookData {
	id = "test",
	cat = nameof(BookCategory.Letter),
	name = "Test",
	msg = "测试信件",
	payload_type = PayloadType,
});
EClass.pc.Pick(letter);
```

+ **排查处理函数未执行**：
  1. 确认非试玩版，且设置中已开启“启用网络功能”和“接收网络内容”（收信还需开启“接收其他玩家的信件”，跨语种需开启“接收其他语言的网络内容”）。
  2. 确认注册键名与 `payload_type` 完全一致（含大小写）。
  3. 确认物品带有 `NetBook` 数据，且玩家是直接阅读物品本身而非从“信件”列表重读。
