---
title: 在运行时编辑源表
author: Mr Pops Alot
description: 用事件或 Harmony 补丁在运行时编辑 Thing 和 Race 源表。
date: 2025/11/16 21:00
tags: Guide/Patch/C#
---
# 在运行时编辑源表

有时你只想在某个模组选项启用时才修改一个 Thing（物品）或其他源表中的一行，或者想修改已有的 Thing 来配合自己的模组。你可以用 XLSX 表格覆盖这一行，但覆盖会替换整行内容。它会与覆盖同一行的其他模组冲突，Noa 修改原数据后，这个 Thing 也可能出问题。

在运行时只改需要的值，就能避免这两个问题。

## 编辑 Thing

在 `Awake()` 里订阅 [`EVENT.SourceImported`](../5_Elin%20API/modutil.md#源数据) 事件，在处理方法里编辑数据行。游戏启动时会发布这个事件，这时游戏和**所有**模组的源表都已导入，你的改动不会被模组的源表覆盖。这种写法不需要 Harmony。

下面的插件给骨改名并修改价格，只在模组选项开启时生效：

```cs
using BepInEx;
using BepInEx.Configuration;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin
{
    private ConfigEntry<bool> configEditBone = null!;

    private void Awake()
    {
        configEditBone = Config.Bind("General", "EditBone", true, "Rename the bone item. Takes effect after a restart.");
        BaseModManager.SubscribeEvent(EVENT.SourceImported, EditThings);
    }

    private void EditThings()
    {
        if (!configEditBone.Value) return; //仅在选项开启时修改
        SourceThing.Row row = EMono.sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //id 为 "bone" 的数据行
        if (row == null) return; //游戏里已经没有这个 id
        //在这里修改
        row.name = "Things"; //示例：把骨改名为 "Things"
        row.value = 500; //示例：把基础价格设为 500
    }
}
```

修改选项不会让处理方法再运行一次，所以要重启游戏才能生效。选项的写法见[自定义配置](../2_Getting%20Started/Script%20Mods/creating_custom_configurations.md)。

重新加载源表时会再次发布这个事件，例如使用控制台命令 `mod.load_sources` 时。请像上面那样直接赋固定值。`row.value += 100` 这样的写法，每次重新加载都会再加一次。

`name` 是英文名，日文名是 `name_JP`。其他语言用 `name_L`，由游戏在源表导入之后从语言包读入。要修改 `name_L`，请在 [`EVENT.SourceLangSet`](../5_Elin%20API/modutil.md#源数据) 的处理方法里编辑数据行。

要修改 Thing 的附魔或主能力，请编辑 `elementMap`，它是从元素 ID 到数值的字典。游戏这时已经读取过 `elements` 列。

`Food` 和 `ThingV` 工作表里的物品也在 `sources.things.rows` 里。`sources.foods.rows` 和 `sources.thingV.rows` 是空的。

## 测试
把游戏语言设为英文，读取存档。从 `Esc` > `Other` > `Console` 打开控制台，输入 `Cheat` 启用作弊，再输入 `Spawn bone` 生成修改过的物品。

![spawning](./assets/Screenshot_20251111_121412.png)
![spawning](./assets/Screenshot_20251111_121421.png)

这个 Thing 的名称已经变成“Things”。

如果改动没有出现，请检查是否改对了数据行。有些物品有两个相似的 id。例如据点里出现的屎是 `_poop`，但源表里还有一行 `poop`。

## 编辑种族
种族的编辑方式与 Thing 相同，只是把 `SourceThing` 的数据行换成 `SourceRace` 的数据行。种族的主能力、技能和专长在 `elementMap` 里：

```cs
private void Awake()
{
    BaseModManager.SubscribeEvent(EVENT.SourceImported, () =>
    {
        SourceRace.Row c = EMono.sources.races.rows.Find((SourceRace.Row x) => x.id == "mifu"); //id 为 "mifu" 的数据行
        if (c == null) return;
        //在这里修改
        c.elementMap[1512] = 3; //添加 3 级突变“敏锐之眼”
        c.name = "test race"; //把种族改名为 "test race"
        c.playable = 1; //不勾选“追加种族与职业”也显示该种族
    });
}
```

在英文界面下开始新游戏，在角色创建时打开种族列表。可以看到新名称、新增的“敏锐之眼”和 `playable` 的改动都已生效。

![](./assets/Screenshot_20251116_204729.png)

## 在模组源表导入之前编辑

只有改动必须赶在模组的源表导入之前完成时，才需要给 `SourceManager.Init` 打 Harmony prefix 补丁：

+ 要向 `rows` 添加新的数据行。在 `EVENT.SourceImported` 的处理方法里添加的行无法按 id 找到，因为 id 索引此时已经建好。
+ 要修改游戏在导入过程中转换的列，例如 `elements`、`_idRenderData`、`_tileType`。

prefix 只能看到本体的数据行。如果某个模组的源表覆盖了同一行，你的改动会丢失。

```cs
[HarmonyPatch]
internal class PatchSomeRows
{
    internal static bool Prepare()
    {
        //仅在 HasModConfigOptionEnabled 为 true 时应用
        return HasModConfigOptionEnabled;
    }

    //这两个特性表示它是 SourceManager.Init 的 prefix 补丁
    [HarmonyPrefix]
    [HarmonyPatch(typeof(SourceManager), nameof(SourceManager.Init))]
    internal static void Thingy()
    {
        SourceManager sources = EMono.sources; //游戏的全部源表
        SourceThing.Row row = sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //id 为 "bone" 的数据行
        if (row == null) return; //游戏里已经没有这个 id
        //在这里修改
        row._idRenderData = "obj_S"; //示例：让骨的显示位置略微升高
    }
}
```

把 `HasModConfigOptionEnabled` 换成你自己的配置项。只有 `Prepare` 返回 `true` 时，Harmony 才会应用补丁。没有模组选项时，删掉 `Prepare`。

游戏在 `OnStartCore()` 之后、`Start()` 之前调用 `SourceManager.Init`，所以要在 `Awake()` 或 `OnStartCore()` 里、绑定配置项之后应用补丁：

```cs
private void Awake()
{
    Harmony.CreateAndPatchAll(typeof(PatchSomeRows));
}
```

要让这个 prefix 排在其他模组对同一方法的 prefix 之后运行，就给 `Thingy` 加上 `[HarmonyPriority(Priority.Low)]`。
