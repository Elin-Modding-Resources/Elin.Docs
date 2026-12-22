---
title: ModUtil
author: DK
description: ゲームのイベントの購読、セーブデータへの保存、メニュー項目の追加
date: 2026/6/9 19:00
tags: API/ModUtil/C#
---

# ModUtil とイベント

イベントを購読するには、`BaseModManager.SubscribeEvent<T>(eventId, Action<T>)` を使います。通常は、プラグインの `Awake()` の中で呼び出します。`T` は、各イベントの下に記載したパラメータの型です。パラメータのないイベントには `SubscribeEvent(eventId, Action)` を使います。

一部のイベントには、対応する C# のアトリビュート（属性）もあります。記載どおりのパラメータを持つ `static void` メソッドにアトリビュートを付けると、そのメソッドはゲームによって自動でイベントに登録されます。メソッドは、プラグイン DLL のどのクラスに置いてもかまいません。

```cs
using BepInEx;
using UnityEngine;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent<Chara>(EVENT.CharaCreated, chara => Logger.LogInfo(chara.Name));
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => Logger.LogInfo("ソースシートをインポートしました"));
	}

	[ElinPostLoad]
	static void OnPostLoad(GameIOContext context) {
		Debug.Log("ゲームの準備ができました");
	}
}
```

## Mod

+ `EVENT.ModsActivated`

パラメータなし。起動時に 1 回だけ、すべてのプラグインの `Awake()` と `OnStartCore()` が実行された後、ソースシートがインポートされる前に発行されます。`Awake()` または `OnStartCore()` の中で購読してください。

## GameIO セーブ/ロード

+ `EVENT.PreLoad`、`[ElinPreLoad]`
+ `EVENT.PostLoad`、`[ElinPostLoad]`
+ `EVENT.NewGame`、`[ElinPostLoad]`（アトリビュートが同じなので、メソッドはどちらの場合も呼び出されます）
+ `EVENT.PreSave`、`[ElinPreSave]`
+ `EVENT.PostSave`、`[ElinPostSave]`

パラメータ：`GameIOContext`

+ `[ElinGameIOProperty("chunkName")]`

getter と setter の両方を持つ静的プロパティに付けると、ゲームがそのプロパティを各セーブデータに書き込み、ロード時に読み戻します。チャンク名（chunkName）は、同じクラスの中で重複していなければ問題ありません。

Mod が保存するデータはすべて 1 つのクラスにまとめ、静的インスタンスを 1 つだけ公開します。public フィールドと、書き込み可能な public プロパティが保存されます。

```cs
public class MySaveData {
	public int Counter;

	[ElinGameIOProperty("my_data")]
	public static MySaveData? Singleton { get; set; }

	[ElinPostLoad]
	static void OnPostLoad(GameIOContext context) {
		Singleton ??= new();
	}
}
```

プロパティは、セーブデータをロードする前と、新しいゲームを作成する前に毎回リセットされます。参照型は `null` に、値型はその型のデフォルト値になります。プロパティの後ろに書いた初期値（`= new()` や `= 5` など）も消えます。デフォルト値は、上の例のように `[ElinPostLoad]` メソッドで設定するか（新しいゲームのときも呼び出されます）、getter の中で設定してください。

```cs
[ElinGameIOProperty("my_data")]
public static MySaveData Singleton { get => field ??= new(); set; }
```

Mod の `EVENT.PostLoad` や `[ElinPostLoad]` のハンドラが実行される時点で、プロパティにはセーブデータの値が入っています。それより前、たとえばロード中に呼び出される `CharaCreated` のハンドラの中では、セーブデータの値はまだ入っていません。

プロパティは、すべての `PostSave` ハンドラが実行された後にセーブデータへ書き込まれます。保存する内容を変更するには、`[ElinPreSave]` を使ってください。

Mod の公開後は、このクラス、名前空間、プラグイン DLL の名前を変更しないでください。セーブデータにはこれらの名前が記録されており、以前の名前で保存されたデータは読み戻せません。

プレイヤーが外した Mod のデータなど、読み取れないデータはロード時にスキップされ、`Player.log` に警告 `#io skipped context var` が記録されます。ほかの Mod のデータには影響しません。スキップされたデータは、次にセーブするとセーブデータからなくなります。

値が `0`、`false`、`null` のものは保存されません。そのため、`public bool Enabled = true;` のようなフィールドは、セーブ時に `false` だったとしても、ロード後は `true` に戻ります。`false` も保存するには、フィールドに `[System.ComponentModel.DefaultValue(true)]` を付けます。カッコ内の値は初期値と同じにしてください。

## ゲームシステム

+ `EVENT.CharaCreated`、`[ElinCharaOnCreate]`
+ `EVENT.ThingCreated`、`[ElinThingOnCreate]`

パラメータ：`Chara` または `Thing`

キャラクターやアイテムが作成されたときに発行されます。その後も、セーブデータやマップファイルから読み込まれるたびに発行されます。ハンドラでオブジェクトを変更する場合は、同じ変更が二重に適用されないようにしてください。

+ `EVENT.ActPerformed`、`[ElinActPerform]`

パラメータ：実行に成功した直後の `Act`

+ `EVENT.FeatApply`

パラメータ：`EVENT.ElinFeatApplyEventArgs`（`feat`、`owner`、`hint`、`data`）。フィートが適用される直前に発行されます。`data` は適用される値で、`SetData(int)` で変更できます。`hint` が `true` のときは、ゲームがフィートの説明文を生成しているだけなので、`owner` を変更しないでください。

+ `EVENT.ReligionImporting`

パラメータ：登録中の `List<Religion>`。独自の信仰は、このリストに追加します。

+ `ModUtil.AddContextMenuEntry`、`[ElinContextMenuEntry]`

ゲーム内の `Esc` > `Mod` メニューにボタンを追加します。メニュー項目は `SubGroup/ModButton1` のようなパスで指定します。最後の部分より前にある各部分は、サブメニューになります。

- アトリビュート：`[ElinContextMenuEntry(string langEntry, string langDisplay = "")]`。パラメータのない `static void` メソッドに付けます。`langDisplay` を省略すると、ボタンにはパスの最後の部分が表示されます。
- メソッド：`ModUtil.AddContextMenuEntry(Action onClick, string menuEntry, string displayName = "")`。`displayName` は必ず指定してください。省略すると、ボタンに文字が表示されません。

+ `EVENT.PreSceneInit`、`[ElinPreSceneInit]`
+ `EVENT.PostSceneInit`、`[ElinPostSceneInit]`

パラメータ：`Scene.Mode`

ゲームを起動して最初にタイトル画面へ入るときは、これらのアトリビュートを付けたメソッドは呼び出されません。このときにも処理が必要な場合は、`Awake()` の中で `SubscribeEvent` を使って購読してください。

+ `EVENT.WidgetMetasBuilding`

パラメータ：`WidgetManager`。セーブデータをロードしたとき、新しいゲームを始めたとき、プレイヤーがウィジェットをリセットするかウィジェットのテーマを読み込んだときに発行されます。独自のウィジェットを `RegisterMeta` で登録し、ウィジェットを作成するローダーを追加します。

```cs
void Awake() {
	BaseModManager.SubscribeEvent<WidgetManager>(EVENT.WidgetMetasBuilding, manager =>
		manager.RegisterMeta(new Widget.Meta { id = "MyWidget", mode = GameMode.Adv }));
	WidgetManager.widgetLoaders.Add((id, manager) => id == "MyWidget" ? CreateMyWidget(manager) : null);
}
```

`CreateMyWidget` は自分で用意するメソッドです。`manager.transform` の下にウィジェットを作成し、その `Widget` コンポーネントを返します。ウィジェットには `UIDragPanel` が必要です。`mode` には、ウィジェットを使える場面を指定します。ワールドマップでも使えるようにするには、`GameMode.Adv | GameMode.EloMap` と書きます。ウィジェットは、プレイヤーがウィジェットの一覧で有効にします。`enabled = true` を指定すると、最初から有効になります。一覧に表示される名前は、`General` シートにある `id` が `WidgetMyWidget` の行のテキストです。同じ `id` がすでに登録されている場合は、登録した `Meta` が既存のものを置き換えます。

## ソースデータ

+ `EVENT.SourceImporting`
+ `EVENT.SourceImported`

パラメータなし。ソースシートのインポート前 / インポート後に発行されます。起動時のインポートはプラグインの `Start()` より前に行われるので、`Awake()` の中で購読してください。

+ `EVENT.SourceLangSet`

パラメータ：`string langCode`（例：`JP`）。ゲームの言語が設定されたときに発行されます。起動時にも発行されます。

+ `ModUtil.ImportModSourceSheets(string modId)`

指定した Mod のソースシートをすべてインポートします。各 Mod の `LangMod` フォルダにあるソースシートは、起動時にゲームがインポートするので、ほとんどの Mod ではこのメソッドを呼び出す必要はありません。`ModUtil.ImportExcel` は廃止予定（Obsolete）です。代わりにこのメソッドを使ってください。

## ドラマ

+ `[ElinDramaActionInvoke]`
+ `[ElinDramaActionParser]`

[Drama API](../10_Source%20Sheets/drama.md#api) を参照してください。
