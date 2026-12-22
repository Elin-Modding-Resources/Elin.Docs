---
title: Common Patching
author: DK
description: Common patching practices
date: 2025/9/23 17:00
tags: Guide/Patch/C#
---

# Harmony Patch

Harmony changes what a game method does at runtime by running your own method before or after it. Every feature is described in the official documentation:

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

This page shows the parts you will use most, with examples from Elin.

> note: the code here may be personal flavored.

## Patch Class

First, define a patch class to hold the patches:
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

Then apply the patches in the `Awake()` method of your plugin:
```cs
private void Awake()
{
    new Harmony("your.unique.modguid").PatchAll();
}
```

`PatchAll()` applies every class in your DLL that has the `[HarmonyPatch]` attribute. If you omit the attribute, apply the class yourself with `Harmony.CreateAndPatchAll(typeof(MakeTwoEggsPatch))`.

## Target Method

Once you find the method you want to patch, use another `[HarmonyPatch]` to point at it. In this example, we want to patch `Card.MakeEgg()` to always drop 2 eggs instead of 1.

Target method:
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

Our patch:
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

The `[HarmonyPatch]` on the patch method takes the type that declares the target method, `typeof(Card)`, and the method name, `nameof(Card.MakeEgg)`. The patch method must be `static`. It does nothing yet, because it still needs a patch type.

::: tip
You can also write the name as a string, `"MakeEgg"`. With `nameof()`, your project stops compiling when the target method is renamed, so you notice the change right away.

`nameof()` only works if your code can access the target method. Use a string for private methods.
:::

## Patch Type

This page covers two types of patches:

### Prefix Patch

A Prefix patch runs before the original method. Use it to:
* Change the arguments passed to the original method.
* Skip the original method by returning `false`.
* Set the return value yourself when you skip the original method.

Mark the patch method with the `[HarmonyPrefix]` attribute. To read an argument of the original method, add a parameter with the same name and the same type (or a base type) to the patch method.

Here's an example where we change the parameter `int num` to `2` instead of `1`.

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

`num` is the original parameter `int num`. We assign a new value to it, so it needs `ref`. Without `ref`, only the local copy changes.

-----

A Prefix patch can also skip the original method. Let's drop a tax bill instead of eggs:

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

Returning `false` skips the original method. Return `true` to let it run.

`__instance` is the object the method was called on, here the `Card` that lays the egg. `__result` is the return value that the caller receives. Nothing in the skipped method runs, so the patch has to put the bill on the map itself. `GiveBirth` is the method `MakeEgg` uses for that.

### Postfix Patch

A Postfix patch runs after the original method. Use it to:
* Read or change the return value of the original method.
* Run code after the original method has finished.
* Read the arguments of the original method.

Mark the patch method with the `[HarmonyPostfix]` attribute. To access the return value, add a parameter named `__result` with the return type of the original method.

Here's a Postfix patch that sets the number of eggs to `2`.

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

`__result` is the egg that the original method returned. `Thing` is a class, so you can change its members without `ref`.

By this time the egg is already on the map. If it was added to a stack of eggs on the same tile, `__result` no longer exists there and `SetNum(2)` has no visible effect. The Prefix version works in both cases.

-----

You can also replace the return value in a Postfix patch:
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

Assigning a new value to `__result` needs `ref`, even if its type is a class. The original method has already dropped the egg, so the patch removes it first. An egg that was added to a stack stays on the map. To prevent the egg entirely, use the Prefix version.

## Ambiguous Patch

A class can have several methods with the same name, called overloads. The type and method name are then not enough to find the target, and Harmony throws `Ambiguous match` when it applies the patch.

For example, `Card` has both `MakeFoodFrom(string)` and `MakeFoodFrom(Card, bool)`. Pass the parameter types to `[HarmonyPatch]` to pick one. List all of them, including the ones with default values:

```cs
[HarmonyPatch]
internal class MakeFoodPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(string))]
    internal static void MakeFoodFromString(string _id)
    {
        // do something
    }

    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(Card), typeof(bool))]
    internal static void MakeFoodFromCard(Card c)
    {
        // do something
    }
}
```

If the parameters differ between the stable and nightly branches of the game, see [Finding a patch target](../5_Elin%20API/dynamic.md#finding-a-patch-target).
