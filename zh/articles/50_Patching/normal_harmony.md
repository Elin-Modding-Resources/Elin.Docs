---
title: 常用补丁
author: DK
description: 常见的 Harmony 补丁写法
date: 2025/9/23 17:00
tags: Guide/Patch/C#
---

# Harmony 补丁

Harmony 可以在游戏方法执行之前或之后运行你自己的方法，从而在运行时改变游戏的行为。官方文档介绍了它的全部功能：

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

本页用 Elin 里的例子介绍最常用的部分。

> 注：这里的代码可能带有个人风格。

## 补丁类

先定义一个补丁类，用来存放补丁：
```cs
using HarmonyLib;

[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    internal static void DropTwoEggsInstead()
    {
    }
}
```

然后在插件的 `Awake()` 方法里应用补丁：
```cs
private void Awake()
{
    new Harmony("your.unique.modguid").PatchAll();
}
```

`PatchAll()` 会应用 DLL 中所有带 `[HarmonyPatch]` 特性（Attribute）的类。没有加这个特性的类，需要自己调用 `Harmony.CreateAndPatchAll(typeof(MakeTwoEggsPatch))` 来应用。

## 目标方法

找到要修改的方法后，用另一个 `[HarmonyPatch]` 指明它。这个例子要给 `Card.MakeEgg()` 打补丁，让它每次都掉落 2 个蛋，而不是 1 个。

目标方法：
```cs
class Card
{
    Thing MakeEgg(bool effect = true, 
                  int num = 1, 
                  bool addToZone = true, 
                  int fertChance = 20, 
                  BlessedState? state = null);
}
```

我们的补丁：
```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead()
    {
    }
}
```

补丁方法上的 `[HarmonyPatch]` 填两项：声明目标方法的类型 `typeof(Card)`，以及方法名 `nameof(Card.MakeEgg)`。补丁方法必须是 `static`。这时它还没有效果，因为还没指定补丁类型。

::: tip
方法名也可以直接写成字符串 `"MakeEgg"`。用 `nameof()` 的话，目标方法一旦改名，项目就无法编译，你能马上发现。

`nameof()` 要求你的代码能访问目标方法。私有方法请用字符串。
:::

## 补丁类型

本页介绍两种补丁：

### Prefix 补丁

prefix 补丁在原方法之前运行，可以用来：
* 修改传给原方法的参数。
* 返回 `false`，跳过原方法。
* 跳过原方法时，自己设置返回值。

给补丁方法加上 `[HarmonyPrefix]` 特性。要读取原方法的某个参数，就在补丁方法里写一个同名、同类型（或其基类型）的参数。

下面的例子把参数 `int num` 从 `1` 改成 `2`。

```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPrefix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead(ref int num)
    {
        num = 2;
    }
}
```

`num` 就是原方法的参数 `int num`。我们要给它赋新值，所以必须加 `ref`。不加 `ref` 时，改动的只是补丁方法里的副本。

-----

prefix 补丁也可以跳过原方法。下面把蛋换成一张税金账单：

```cs
[HarmonyPatch]
internal class DropTaxBillPatch
{
    [HarmonyPrefix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static bool DropTaxBillInstead(Card __instance, bool effect, bool addToZone, ref Thing __result)
    {
        var bill = ThingGen.Create("bill_tax");
        __result = addToZone ? __instance.GiveBirth(bill, effect) : bill;
        return false;
    }
}
```

返回 `false` 会跳过原方法，返回 `true` 则照常执行原方法。

`__instance` 是被调用方法所属的对象，这里就是下蛋的 `Card`。`__result` 是调用方得到的返回值。原方法被跳过后，里面的代码都不会执行，所以补丁要自己把账单放到地图上。`MakeEgg` 放蛋时用的就是 `GiveBirth`。

### Postfix 补丁

postfix 补丁在原方法之后运行，可以用来：
* 读取或修改原方法的返回值。
* 在原方法执行完后运行代码。
* 读取原方法的参数。

给补丁方法加上 `[HarmonyPostfix]` 特性。要访问返回值，就添加一个名为 `__result` 的参数，类型与原方法的返回类型相同。

下面的 postfix 补丁把蛋的数量设为 `2`。

```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead(Thing __result)
    {
        __result.SetNum(2);
    }
}
```

`__result` 是原方法返回的蛋。`Thing` 是类，修改它的成员不需要加 `ref`。

此时蛋已经在地图上。如果它并入了同一格上的另一堆蛋，`__result` 就不在地图上了，`SetNum(2)` 也就看不到效果。prefix 的写法在两种情况下都有效。

-----

postfix 补丁也可以替换返回值：
```cs
[HarmonyPatch]
internal class DropTaxBillPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTaxBillInstead(Card __instance, bool addToZone, ref Thing __result)
    {
        __result.Destroy();
        var bill = ThingGen.Create("bill_tax");
        __result = addToZone ? __instance.GiveBirth(bill, false) : bill;
    }
}
```

给 `__result` 赋新值必须加 `ref`，即使它的类型是类也一样。原方法已经放下了蛋，所以补丁先把它移除。已经并入另一堆的蛋会留在地图上。要完全不产生蛋，请用 prefix 的写法。

## 有歧义的补丁

一个类里可以有多个同名方法，称为重载。这时只靠类型和方法名找不到唯一的目标，Harmony 应用补丁时会抛出 `Ambiguous match` 异常。

例如 `Card` 同时有 `MakeFoodFrom(string)` 和 `MakeFoodFrom(Card, bool)`。把参数类型传给 `[HarmonyPatch]` 就能选定其中一个。所有参数类型都要列出，包括有默认值的参数：

```cs
[HarmonyPatch]
internal class MakeFoodPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(string))]
    internal static void MakeFoodFromString(string _id)
    {
        // 在这里写代码
    }

    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(Card), typeof(bool))]
    internal static void MakeFoodFromCard(Card c)
    {
        // 在这里写代码
    }
}
```

如果游戏的 stable 和 nightly 分支参数不同，参见[找 patch 目标](../5_Elin%20API/dynamic.md#找-patch-目标)。
