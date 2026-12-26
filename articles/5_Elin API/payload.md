---
title: Payload API
author: DK
description: Attach mod data to letters, messages in a bottle and red books, and download it when the recipient reads the item.
date: 2026/12/24 12:00
tags: API/Networking/C#
---

# Payload API

The Payload API lets mods attach a string (`payload`) and a type identifier (`payload_type`) to letters, messages in a bottle, and red books sent to other players. When a recipient reads the item, a matching handler registered by their mod downloads and processes the data.

Core rules and limits:

+ **Data format**: Strings only, up to 16,384 characters by default (`string.Length`, configurable by the server). Serialize structured data as JSON and binary data as Base64.
+ **Type names**: Case-sensitive. Prefix with your mod ID to avoid collisions (e.g. `mymod.recipe`). Keep it short and use only ASCII letters, digits, `.`, `_`, and `-`; invalid formats are rejected by the server.
+ **Random delivery and fallback**: Recipients are chosen at random—you cannot target a player or guarantee delivery. Players without your mod see a normal letter or book, so write a body that makes sense on its own.
+ **On-demand download**: Items store only entry metadata (`id` and `payload_type`), not `payload`. Reading the item fetches `payload` online using `id`.

## Receiving

Register a handler in `Net.payloadHandlers` at startup (e.g. in `Awake()`), and download the data inside the callback with `Net.GetBookPayloadAsync`:

```cs
Dictionary<string, Action<Thing, ENet.BookData>> Net.payloadHandlers
UniTask<string> Net.GetBookPayloadAsync(string id)
```

```cs
private const string PayloadType = "mymod.recipe";

// Register once in Awake(); Net.Init() does not clear this dictionary
Net.payloadHandlers[PayloadType] = (thing, book) => LearnAsync(book.id).Forget();

private static async UniTaskVoid LearnAsync(string bookId) {
	try {
		var game = EClass.game;
		var payload = await Net.GetBookPayloadAsync(bookId);
		if (EClass.game != game) return; // The player loaded another save during download

		if (payload == null) {
			Msg.SayRaw("Cannot load data right now. Read the letter again later.");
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

### Handler behavior

+ Each `payload_type` holds a single handler (reassigning overwrites it; call `Net.payloadHandlers.Remove(PayloadType)` to unregister).
+ The handler runs every time the player reads the **item itself** (rereading from the "Letters" window does not trigger it). For one-time actions such as granting rewards, deduplicate by recording `book.id` [in the save](./modutil.md).
+ Before running a handler, the game checks only `Net.ContentEnabled`. If the server has disabled the `book` feature, the handler still runs, and `GetBookPayloadAsync` returns `null`.
+ The game catches synchronous exceptions thrown by the handler, whereas async `UniTaskVoid` methods must catch their own exceptions.

### `GetBookPayloadAsync` return values

Does not require Steam sign-in, is not cached, and times out after 30 seconds:

| Return value | Meaning | Handling |
|-|-|-|
| Non-empty string | The exact `payload` sent | Validate before use |
| `""` | Entry has no `payload`, or was deleted, is under review, or expired | Do not retry |
| `null` | Empty `id`, `Net.ContentEnabled` is `false` (including demo), server disabled `book`, or network/server error | Retryable (except when `id` is empty) |

## Sending

You can either let the player write the body in the UI or send an entry directly from code.

### `LayerWriteLetter.Open` (writing UI)

```cs
void LayerWriteLetter.Open(BookCategory cat, Action onSent, string payloadType = null, string payload = null)
```

```cs
if (!Net.CanSendBook) {
	Msg.SayRaw("You cannot send a letter now.");
	return;
}
LayerWriteLetter.Open(BookCategory.Letter, () => Msg.SayRaw("The letter was sent."), PayloadType, recipeId);
```

+ Check `Net.CanSendBook` beforehand so the player does not write a body only to find sending is unavailable. If network features or required server switches are off, the game shows the reason and does not open the window.
+ `onSent` is required (`null` throws after a successful send); it does not run on failure, cancel, or save switch.
+ A body is mandatory. The window does not indicate that a `payload` is attached, so inform the player before opening it. Drafts saved on cancel or failure are shared per category across the game and do not include `payload`.

### `Net.SendBookAsync` (direct send)

```cs
UniTask<string> Net.SendBookAsync(ENet.BookData b, string payload = null)
```

Returns `null` on success, or a localized error message ready to display:

```cs
if (!Net.CanSendBook) return;
var error = await Net.SendBookAsync(new ENet.BookData {
	cat = nameof(BookCategory.Letter),
	name = EClass.pc.NameTitled, // Empty string means anonymous; title is optional
	msg = "A recipe is attached: " + recipeId, // Required
	payload_type = PayloadType, // Required when payload is provided
}, recipeId);
Msg.SayRaw(error ?? "The letter was sent.");
```

+ Entries are public to other players—ask the player to confirm first, and check `Net.CanSendBook`.
+ Automatically refreshes and checks the payload size limit (logs `#net payload too long` if exceeded). Sending also fails if the body duplicates one of the player's own pending or active entries.
+ The body supports paired `<b>`, `<i>`, and `<color=...>` tags (formats accepted by `ColorUtility.TryParseHtmlString`, e.g. `red` or `#ff0000`). Red books also support `<center>` and `\f` page breaks.

## Security and debugging

> [!CAUTION]
> `payload` comes from unknown players. Always validate it as untrusted input.

+ **Validation**: Verify length, numeric ranges, and whether referenced game IDs exist. Never execute `payload` as code or use it as a file path.
+ **Serialization and privacy**: Keep `TypeNameHandling.None` when parsing with Newtonsoft.Json. Include a schema version field and ignore unknown versions. Never include passwords, Steam IDs, or personal data.
+ **Local testing**: Your own entries never return to you at random. Spawn a test letter in a test save to verify handler triggering (`SetNetBook` records the ID in the save and "Letters" list; since the server does not have this ID, test your payload parser directly with sample strings):

```cs
var letter = ThingGen.Create("letter");
((TraitBook)letter.trait).SetNetBook(new ENet.BookData {
	id = "test",
	cat = nameof(BookCategory.Letter),
	name = "Test",
	msg = "Test letter",
	payload_type = PayloadType,
});
EClass.pc.Pick(letter);
```

+ **Handler troubleshooting**:
  1. Ensure the game is not the demo and both "Enable network features" and "Receive network content" are on (receiving letters also requires "Receive other players' letters"; cross-language entries require "Receive network content in other languages").
  2. Check that the registered key matches `payload_type` case-sensitively.
  3. Confirm the item has `NetBook` data and the player read the item itself rather than rereading from the "Letters" window.
