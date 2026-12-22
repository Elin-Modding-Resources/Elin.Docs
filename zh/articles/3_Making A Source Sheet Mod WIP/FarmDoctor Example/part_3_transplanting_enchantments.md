---
title: 第 3 部分 - 移植附魔
author: Drakeny
description: 模组制作通用教程 - 第 3 部分
date: 2024/12/10 12:13
tags: Guide/General
---

# 第 3 部分 - 移植附魔

制作物品时，成品会继承材料的附魔，但哪些附魔能继承可能有限制。用带附魔的种子制作这把枪，就能知道结果。

::: tip
建议用作弊获取材料，节省时间。我最常用的两个工具是 [YK Testing Tool](https://steamcommunity.com/sharedfiles/filedetails/?id=3365678112) 和 [Unity Explorer](https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496&searchtext=unity)。Unity Explorer 可以在游戏运行时查看对象的内部数据，本篇结尾会用到。
:::

准备好基因枪的材料，并确认种子带有附魔。我用的是这些：
![](./Assets/seed.png)

在我们的制作台里把它们放进配方：
![](./Assets/noenccraft.png)

成品上没有附魔，可见并不是每种附魔都能继承。我之前了解过 `Element` 类，所以有这个猜测。打开你选用的反编译器，或者由我提供的 [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/)，搜索 `Element` 类。在它的属性里可以找到：

[IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec)

阅读引用它的代码就会发现，制作时这类元素只会传给食物、饮料、种子等成品。我们的枪是工具，所以什么都没有继承到。

接下来要找到制作物品的代码在哪里、如何工作，才能给它打补丁。

## 寻找目标方法

制作窗口上的“制造”（Craft）按钮最终一定会调用制作代码。要找 UI 窗口的类，可以搜索名称中带有“Layer”的类。这里要找的是 [`LayerCraft`](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html)。下面来看这个按钮调用了什么。

按钮调用的是 [OnClickCraft](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a209d122805d09c7b140dccc89c9d047f)。它没有直接制作任何东西，只是创建了一个 `AI_UseCrafter` 并交给玩家角色。先记住这个名字，继续看这个类的其他部分。[RefreshProduct](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a2c6414e8cab7664c6aef5a050e70fff1) 从名字上看与制作无关，却调用了 `recipe.Craft()`：

```cs
foreach (Recipe.Ingredient ingredient in recipe.ingredients)
{
    if (ingredient.thing != null)
    {
        list.Add(ingredient.thing);
    }
}
Thing thing = recipe.Craft(BlessedState.Normal, sound: false, list, null, model: true); // [!code focus]
thing.SetNum(inputNum.Num);
if (thing.sockets != null)
{
    thing.sockets.Clear();
}
```

顺着它找到 [`Recipe.Craft()`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipe.html#ac02871547f61b1b6ac605f8e32030463)。这是一个虚方法（virtual，子类可以重写），引用它的方法之一是 `AI_UseCrafter.Run()`，也就是 `OnClickCraft` 里的那个 `AI_UseCrafter`。方向是对的，用一个小的 postfix 补丁（在原方法执行之后运行）就能确认。

补丁需要由 Harmony 应用后才会运行。如果你的插件类还没有这一步，请写在 `Awake()` 里。后面的补丁还会用到静态的 `Log`，也在这里赋值：

```cs
[BepInPlugin("your.unique.modguid", "My Elin Mod", "1.0.0")]
public class Plugin : BaseUnityPlugin
{
    internal static ManualLogSource Log; // 需要 using BepInEx.Logging;

    private void Awake()
    {
        Log = Logger;
        new Harmony("your.unique.modguid").PatchAll(); // 需要 using HarmonyLib;
    }

    // 第 2 部分的 OnStartCore() 保留在这里
}
```

然后添加补丁：

```cs
[HarmonyPatch]
public class ItemCrafting
{
    [HarmonyPostfix, HarmonyPatch(typeof(Recipe), "Craft")]
    public static void Craft()
    {
        Plugin.Log.LogMessage("We crafting boys!"); // 这是 BepInEx 的日志
    }
}
```

构建模组，进入游戏，制作这把枪，再查看 BepInEx 控制台。那里什么都没有出现。`Craft()` 是虚方法，子类可能重写了它，这时打在 `Recipe` 上的补丁就不会运行。重写只有一处：[`RecipeCard.Craft`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipeCard.html#a90e5d744f49ca9e50e8912ef9fbd3f4c)。把 `typeof(Recipe)` 改成 `typeof(RecipeCard)`，再试一次：

![We Crafting boys!](./Assets/found.png)

这就是我们要找的方法。接下来先确认枪确实没有继承附魔，再让它获得附魔。

::: info
`We crafting boys!` 会输出多次。其中一次是真正制作的物品，其余是制作窗口为了显示成品而生成的“虚拟”物品。
:::

## 移植附魔

制作出的物品是 `Craft()` 的返回值，Harmony 通过 `__result` 提供给我们。保留补丁的 `[HarmonyPostfix, ...]` 这一行，替换它下面的方法，把这个物品的所有元素输出到日志：

```cs{1,5}
public static void Craft(Thing __result)
{
    foreach (int k in __result.elements.dict.Keys)
    {
        Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + __result.elements.dict[k].FullName);
    }
}
```

结果如下：
![Confirmed](./Assets/notraitoncraft.png)

附魔确实不在里面，所以我们自己添加。材料在参数 `List<Thing> ings` 里。我们只需要其中的种子，官方 SourceCard 表格的 `trait` 列说明了如何识别它们：种子的特性是 `Seed`，对应代码里的 `TraitSeed` 类。跳过没有 `TraitSeed` 的材料，把找到的内容输出到日志，再把附魔复制到枪上。游戏里的每个配方都会运行这个方法，所以成品不是我们的枪时要先返回：

```cs{1,3,7,15}
public static void Craft(Thing __result, List<Thing> ings) // List 需要 using System.Collections.Generic;
{
    if (__result.id != "gene_gun") return;

    ings.ForEach(x =>
    {
        if (x.trait is not TraitSeed) return;
        Plugin.Log.LogMessage("Ingredient: " + x.InspectName);

        foreach (int k in x.elements.dict.Keys)
        {
            Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + x.elements.dict[k].FullName);
            if (!__result.elements.dict.ContainsKey(k))
            {
                __result.elements.dict.Add(k, x.elements.dict[k]);
            }
        }
        Plugin.Log.LogMessage("---------------------");
    });
}
```

![Correct](./Assets/rightenc.png)
日志里的材料和元素都正确，也没有报错。

![NoEnchant](./Assets/uinoenc.png)
制作出的枪，提示框里仍然没有显示附魔。但用 Unity Explorer 查看这把枪，可以看到元素 447 已经在里面。
![inspecting gun](./Assets/ueinspect.png)

移植成功了。剩下的是给 UI 打补丁，让附魔显示出来，这是[第 4 部分](./part_4_fixing_ui)的内容。
