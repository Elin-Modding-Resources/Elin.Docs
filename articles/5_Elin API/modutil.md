---
title: ModUtil
author: DK
description: Subscribe to game events, store data in saves and add menu entries.
date: 2026/6/9 19:00
tags: API/ModUtil/C#
---

# ModUtil & Events

Subscribe to an event with `BaseModManager.SubscribeEvent<T>(eventId, Action<T>)`, usually in your plugin's `Awake()`. `T` is the parameter type listed under the event. For events without a parameter, use `SubscribeEvent(eventId, Action)`.

Some events also have an attribute. Put it on a `static void` method with the listed parameter, in any class of your plugin DLL, and the game subscribes the method for you.

```cs
using BepInEx;
using UnityEngine;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent<Chara>(EVENT.CharaCreated, chara => Logger.LogInfo(chara.Name));
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => Logger.LogInfo("sheets imported"));
	}

	[ElinPostLoad]
	static void OnPostLoad(GameIOContext context) {
		Debug.Log("game ready");
	}
}
```

## Mod

+ `EVENT.ModsActivated`

No parameter. Published once at startup, after `Awake()` and `OnStartCore()` have run for all plugins and before source sheets are imported. Subscribe in `Awake()` or `OnStartCore()`.

## Game IO

+ `EVENT.PreLoad`, `[ElinPreLoad]`
+ `EVENT.PostLoad`, `[ElinPostLoad]`
+ `EVENT.NewGame`, `[ElinPostLoad]` (same attribute, so the method runs in both cases)
+ `EVENT.PreSave`, `[ElinPreSave]`
+ `EVENT.PostSave`, `[ElinPostSave]`

Parameter: `GameIOContext`

+ `[ElinGameIOProperty("chunkName")]`

Put it on a static property that has a getter and a setter. The game then writes the property to each save and reads it back on load. The chunk name only has to be unique within the class.

Put everything your mod saves in one class, and expose it as one static instance. Public fields and public writable properties are saved:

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

The property is reset before every load and before a new game is created: reference types become `null`, value types get their default value. The reset also clears initializers written after the property, such as `= new()` or `= 5`. Fill in the default in an `[ElinPostLoad]` method, as above (it also runs for a new game), or in the getter:

```cs
[ElinGameIOProperty("my_data")]
public static MySaveData Singleton { get => field ??= new(); set; }
```

The saved value is in place before any `EVENT.PostLoad` or `[ElinPostLoad]` handler of a mod runs. Before that, for example in a `CharaCreated` handler while the save is loading, the property does not have the saved value yet.

The property is written to the save after all `PostSave` handlers have run. To change what gets saved, use `[ElinPreSave]`.

Do not rename the class, its namespace or the plugin DLL after you release the mod. The save records these names, and data saved under the old names cannot be read back.

Data that cannot be read, for example from a mod the player removed, is skipped with a `#io skipped context var` warning in `Player.log`. The data of other mods is not affected. The next save no longer contains the skipped data.

Values of `0`, `false` and `null` are not saved. A field such as `public bool Enabled = true;` therefore comes back as `true` even if it was `false` when the game was saved. To save `false` as well, put `[System.ComponentModel.DefaultValue(true)]` on the field, with the same value as the initializer.

## Game System

+ `EVENT.CharaCreated`, `[ElinCharaOnCreate]`
+ `EVENT.ThingCreated`, `[ElinThingOnCreate]`

Parameter: `Chara` or `Thing`

Published when a character or item is created, and again each time it is loaded from a save or map file. If your handler changes the object, make sure the change is not applied twice.

+ `EVENT.ActPerformed`, `[ElinActPerform]`

Parameter: the `Act` that was just performed successfully.

+ `EVENT.FeatApply`

Parameter: `EVENT.ElinFeatApplyEventArgs` (`feat`, `owner`, `hint`, `data`). Published when a feat is about to be applied. `data` is the value to apply; change it with `SetData(int)`. When `hint` is `true`, the game is only building the feat's description text, so do not change `owner`.

+ `EVENT.ReligionImporting`

Parameter: the `List<Religion>` being registered. Add your own religions to it.

+ `ModUtil.AddContextMenuEntry`, `[ElinContextMenuEntry]`

Adds a button to the in-game `Esc` > `Mod` menu. The entry is a path such as `SubGroup/ModButton1`, where each part before the last is a submenu.

- Attribute: `[ElinContextMenuEntry(string langEntry, string langDisplay = "")]`, on a `static void` method without parameters. Without `langDisplay`, the button shows the last part of the path.
- Method: `ModUtil.AddContextMenuEntry(Action onClick, string menuEntry, string displayName = "")`. Always pass `displayName`; without it the button has no text.

+ `EVENT.PreSceneInit`, `[ElinPreSceneInit]`
+ `EVENT.PostSceneInit`, `[ElinPostSceneInit]`

Parameter: `Scene.Mode`

Methods with these attributes are not called for the title screen when the game starts. If you need that call, use `SubscribeEvent` in `Awake()`.

+ `EVENT.WidgetMetasBuilding`

Parameter: `WidgetManager`. Published when a save is loaded, when a new game starts and when the player resets the widgets or loads a widget theme. Register your own widget with `RegisterMeta`, and add a loader that creates it:

```cs
void Awake() {
	BaseModManager.SubscribeEvent<WidgetManager>(EVENT.WidgetMetasBuilding, manager =>
		manager.RegisterMeta(new Widget.Meta { id = "MyWidget", mode = GameMode.Adv }));
	WidgetManager.widgetLoaders.Add((id, manager) => id == "MyWidget" ? CreateMyWidget(manager) : null);
}
```

`CreateMyWidget` is your own method. It creates the widget under `manager.transform` and returns its `Widget` component. The widget needs a `UIDragPanel`. `mode` sets where the widget is available; use `GameMode.Adv | GameMode.EloMap` to include the world map. The player turns the widget on in the widget list, or it is on from the start with `enabled = true`. Its name in the list is the text of the `WidgetMyWidget` row in the `General` sheet. If the `id` is already registered, your `Meta` replaces the existing one.

## Source

+ `EVENT.SourceImporting`
+ `EVENT.SourceImported`

No parameter. Published before / after source sheets are imported. At startup this happens before your plugin's `Start()`, so subscribe in `Awake()`.

+ `EVENT.SourceLangSet`

Parameter: `string langCode`, such as `EN`. Published when the game language is set, including at startup.

+ `ModUtil.ImportModSourceSheets(string modId)`

Imports all source sheets of one mod. The game already imports the sheets in each mod's `LangMod` folder at startup, so most mods do not need this. `ModUtil.ImportExcel` is obsolete; use this method instead.

## Drama

+ `[ElinDramaActionInvoke]`
+ `[ElinDramaActionParser]`

See [Drama API](../10_Source%20Sheets/drama.md#api)
