---
title: ModUtil
author: DK
description: 订阅游戏事件、在存档中保存数据、添加菜单项
date: 2026/6/9 19:00
tags: API/ModUtil/C#
---

# ModUtil 与事件

用 `BaseModManager.SubscribeEvent<T>(eventId, Action<T>)` 订阅事件，通常写在插件的 `Awake()` 里。`T` 是事件下方列出的参数类型。没有参数的事件用 `SubscribeEvent(eventId, Action)`。

部分事件还有对应的 C# 特性（Attribute）。把它加在 `static void` 方法上，方法参数与列出的参数一致，游戏就会自动订阅这个方法。方法可以放在插件 DLL 的任意类里。

```cs
using BepInEx;
using UnityEngine;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent<Chara>(EVENT.CharaCreated, chara => Logger.LogInfo(chara.Name));
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => Logger.LogInfo("源表已导入"));
	}

	[ElinPostLoad]
	static void OnPostLoad(GameIOContext context) {
		Debug.Log("游戏已就绪");
	}
}
```

## 模组

+ `EVENT.ModsActivated`

无参数。启动时发布一次，在所有插件的 `Awake()` 和 `OnStartCore()` 执行之后、源表导入之前。请在 `Awake()` 或 `OnStartCore()` 里订阅。

## GameIO 存档读写

+ `EVENT.PreLoad`、`[ElinPreLoad]`
+ `EVENT.PostLoad`、`[ElinPostLoad]`
+ `EVENT.NewGame`、`[ElinPostLoad]`（同一个特性，两种情况都会调用该方法）
+ `EVENT.PreSave`、`[ElinPreSave]`
+ `EVENT.PostSave`、`[ElinPostSave]`

参数：`GameIOContext`

+ `[ElinGameIOProperty("chunkName")]`

把它加在同时有 getter 和 setter 的静态属性上，游戏就会把该属性写入每个存档，并在读档时读回。块名（chunkName）只需在同一个类里不重复。

把模组要保存的所有数据放进一个类，只公开一个静态实例。公共字段和可写的公共属性会被保存：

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

每次读档和新建游戏之前，属性都会重置：引用类型变成 `null`，值类型变成默认值。写在属性后面的初始值（例如 `= new()`、`= 5`）也会被清掉。请像上面那样在 `[ElinPostLoad]` 方法里补上默认值（新建游戏时也会调用），或者写在 getter 里：

```cs
[ElinGameIOProperty("my_data")]
public static MySaveData Singleton { get => field ??= new(); set; }
```

模组的 `EVENT.PostLoad` 和 `[ElinPostLoad]` 处理方法运行时，属性已经是存档里的值。在这之前，例如读档途中的 `CharaCreated` 处理方法里，属性还没有存档里的值。

属性在所有 `PostSave` 处理方法运行之后写入存档。要修改存档内容，请用 `[ElinPreSave]`。

模组发布后，不要重命名这个类、它的命名空间或插件 DLL。存档里记录了这些名称，用旧名称保存的数据无法读回。

读档时会跳过无法读取的数据，例如玩家已移除的模组留下的数据，并在 `Player.log` 里输出 `#io skipped context var` 警告。其他模组的数据不受影响。下次存档后，存档里不再有被跳过的数据。

值为 `0`、`false` 或 `null` 时不会写入存档。因此 `public bool Enabled = true;` 这样的字段，即使存档时是 `false`，读回后也是 `true`。要让 `false` 也能保存，就给字段加上 `[System.ComponentModel.DefaultValue(true)]`，括号里的值与初始值相同。

## 游戏系统

+ `EVENT.CharaCreated`、`[ElinCharaOnCreate]`
+ `EVENT.ThingCreated`、`[ElinThingOnCreate]`

参数：`Chara` 或 `Thing`

创建角色或物品时发布，之后每次从存档或地图文件读入时也会发布。如果处理方法会修改该对象，请避免重复修改。

+ `EVENT.ActPerformed`、`[ElinActPerform]`

参数：刚刚执行成功的 `Act`。

+ `EVENT.FeatApply`

参数：`EVENT.ElinFeatApplyEventArgs`（`feat`、`owner`、`hint`、`data`）。在专长即将应用时发布。`data` 是要应用的数值，用 `SetData(int)` 修改。`hint` 为 `true` 时，游戏只是在生成专长的说明文字，此时不要修改 `owner`。

+ `EVENT.ReligionImporting`

参数：正在注册的 `List<Religion>`。把你自己的信仰加进去即可。

+ `ModUtil.AddContextMenuEntry`、`[ElinContextMenuEntry]`

在游戏内的 `Esc` > `Mod` 菜单里添加按钮。菜单项写成路径，例如 `SubGroup/ModButton1`，最后一段之前的每一段都是子菜单。

- 特性：`[ElinContextMenuEntry(string langEntry, string langDisplay = "")]`，加在无参数的 `static void` 方法上。不填 `langDisplay` 时，按钮显示路径的最后一段。
- 方法：`ModUtil.AddContextMenuEntry(Action onClick, string menuEntry, string displayName = "")`。`displayName` 必须填写，否则按钮没有文字。

+ `EVENT.PreSceneInit`、`[ElinPreSceneInit]`
+ `EVENT.PostSceneInit`、`[ElinPostSceneInit]`

参数：`Scene.Mode`

游戏启动后第一次进入标题画面时，不会调用带这两个特性的方法。需要处理这一次的话，请在 `Awake()` 里用 `SubscribeEvent` 订阅。

+ `EVENT.WidgetMetasBuilding`

参数：`WidgetManager`。在读取存档、开始新游戏，以及玩家重置控件或载入控件主题时发布。用 `RegisterMeta` 注册你自己的控件，并添加一个创建控件的加载方法：

```cs
void Awake() {
	BaseModManager.SubscribeEvent<WidgetManager>(EVENT.WidgetMetasBuilding, manager =>
		manager.RegisterMeta(new Widget.Meta { id = "MyWidget", mode = GameMode.Adv }));
	WidgetManager.widgetLoaders.Add((id, manager) => id == "MyWidget" ? CreateMyWidget(manager) : null);
}
```

`CreateMyWidget` 是你自己的方法，它在 `manager.transform` 下创建控件并返回控件的 `Widget` 组件。控件需要带有 `UIDragPanel`。`mode` 决定控件在哪里可用，要在世界地图上也能使用，就写 `GameMode.Adv | GameMode.EloMap`。玩家在控件列表里开启控件；设置 `enabled = true` 则一开始就开启。列表里显示的名称取自 `General` 语言表中 `id` 为 `WidgetMyWidget` 的行。`id` 已经注册过时，你的 `Meta` 会替换原有的。

## 源数据

+ `EVENT.SourceImporting`
+ `EVENT.SourceImported`

无参数。在源表导入之前 / 之后发布。启动时的导入早于插件的 `Start()`，所以要在 `Awake()` 里订阅。

+ `EVENT.SourceLangSet`

参数：`string langCode`，例如 `CN`。在设置游戏语言时发布，启动时也会发布一次。

+ `ModUtil.ImportModSourceSheets(string modId)`

导入一个模组的全部源表。游戏启动时已经会导入每个模组 `LangMod` 文件夹里的源表，所以多数模组不需要调用它。`ModUtil.ImportExcel` 已过时，请改用这个方法。

## 剧情

+ `[ElinDramaActionInvoke]`
+ `[ElinDramaActionParser]`

参见 [Drama API](../10_Source%20Sheets/drama.md#api)
