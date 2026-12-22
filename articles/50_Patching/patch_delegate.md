---
title: Edge Cases
author: DK
description: Patching enumerators, delegates and generic methods.
date: 2024/11/27 04:00
tags: Guide/Patch/C#
---

# Harmony Patch

This page shows how to patch enumerators, delegates and generic methods. For ordinary methods, read [Common Patching](./normal_harmony.md) first. Every feature of Harmony is described in the official documentation:

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## Enumerator

An enumerator is a method that returns `IEnumerable<T>` or `IEnumerator` and contains `yield` statements. Unity coroutines are enumerators too.
```cs
public override IEnumerable<Status> Run()
{
    yield return Cancel();
}
```

They look like normal methods in a decompiler, but the compiler moves their body into the `MoveNext()` method of a hidden nested class. An ordinary patch on `Run()` only runs when the enumerator is created, before any code of the body.

### Patch

To patch `MoveNext()`, pass `MethodType.Enumerator` to the `[HarmonyPatch]` attribute:
```cs
[HarmonyPatch]
internal class RunPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(AI_Fuck), nameof(AI_Fuck.Run), MethodType.Enumerator)]
    internal static void OnRunMoveNext(bool __result)
    {
        // __result is false when the enumerator has finished
    }
}
```

`MoveNext()` is called repeatedly, and each call runs the body up to the next `yield`. The patch therefore runs once for every `yield`, and once more when the body reaches its end.

## Delegate

A delegate is a piece of code that is passed around as an object, such as an `Action` or a `Func<T>`. You often write one as a lambda, an anonymous method or a local method:
```cs
myArray.ForEach(item => item.DoSomething());
myList.Where(item => {
    // do something else
    return item.IsSomething();
});
var validated = myFiles.All(File.Exists);
```

`File.Exists` is an ordinary method and can be patched as usual. A lambda has no name in the source code, so you have to look up the name the compiler gave it.

### Snippet from Elin 

This snippet from `AI_Steal.Run` assigns a delegate to the field `onProgressComplete`, which the game calls when the stealing progress completes.
```cs
onProgressComplete = delegate {
    if (target.isThing && target.IsInstalled) {
        target.SetPlaceState(PlaceState.roaming);
    }
    owner.Say("steal_end", owner, target);
    if (chara != null && (chara.IsPCFaction || chara.OriginalHostility >= Hostility.Friend)) {
        EClass.player.ModKarma(-1);
    }
    else if (chara == null || chara.hostility > Hostility.Enemy) {
        EClass.player.ModKarma(-1);
    }
    target.isNPCProperty = false;
    if (!target.category.IsChildOf("currency")) {
        target.isStolen = true;
    }
    owner.Pick(target.Thing);
    owner.elements.ModExp(281, 50f);
    if (EClass.rnd(2) == 0) {
        EClass.pc.stamina.Mod(-1);
    }
}
```

### DisplayClass

The compiler turns each lambda into a method of its own. If the lambda uses local variables of the surrounding method, like `chara` here, that method is in a hidden nested class named `<>c__DisplayClass` plus numbers. If it uses nothing from outside, it is in the nested class `<>c`. If it only uses members of `this`, it is in the surrounding class itself.

To find the name, open the IL code of the surrounding method in your decompiler. `AI_Steal.Run` is an enumerator, so we open `MoveNext()` in its nested class:
![movenext](./assets/move_next.png)

Search for `onProgressComplete` and we find these:
```cs:no-line-numbers
ldftn instance void AI_Steal/'<>c__DisplayClass9_0'::'<Run>b__3'()
newobj instance void System.Action::.ctor(object, native int)
stfld class System.Action Progress_Custom::onProgressComplete
```

The value assigned to `onProgressComplete` is the method `<Run>b__3` in the nested class `<>c__DisplayClass9_0`. Open that method to check that its code matches the snippet above:
![nested](./assets/nested_dele.png)

### Patch

The part `<Run>b__` in the name means a lambda written inside `Run()`. The numbers in `DisplayClass9_0` and `b__3` can change when the game updates. `Run()` contains several lambdas with this fragment in their names, and only the one assigned to `onProgressComplete` calls `Player.ModKarma()`, so we look for the method by these two conditions and do not write its full name.

Return the method from a special method named `TargetMethod()`, or from any method with the `[HarmonyTargetMethod]` attribute:
```cs
[HarmonyPatch]
internal class StealCompletePatch
{
    internal static MethodInfo TargetMethod() => typeof(AI_Steal)
        .GetNestedTypes(AccessTools.all)
        .SelectMany(AccessTools.GetDeclaredMethods)
        .Single(m => m.Name.Contains("<Run>b__") && CallsModKarma(m));

    internal static bool CallsModKarma(MethodInfo method) => PatchProcessor
        .GetOriginalInstructions(method)
        .Any(i => i.Calls(AccessTools.Method(typeof(Player), nameof(Player.ModKarma))));

    [HarmonyPostfix]
    internal static void OnProgressComplete()
    {
        // do something
    }
}
```

`TargetMethod()` checks every method in the nested classes of `AI_Steal`. `CallsModKarma()` reads the IL code of a method and returns `true` if the method calls `Player.ModKarma()`. To find another lambda, use a condition that only this lambda meets, such as a method it calls, its parameters or its return type. If the lambda is in the surrounding class itself, call `AccessTools.GetDeclaredMethods()` on that class instead of searching the nested classes.

The class still needs an empty `[HarmonyPatch]` so that `PatchAll()` finds it. Do not specify a target in `[HarmonyPatch]` anywhere in this class, on the class or on its methods. Harmony throws an exception if you combine that with `TargetMethod()`.

::: warning No Match or Several Matches
`Single()` requires exactly one match. If no method matches, it throws `Sequence contains no matching element`. If several methods match, it throws `Sequence contains more than one matching element`. In both cases this patch class is not applied, and `PatchAll()` stops without applying the patch classes after it. Check the current methods in your decompiler, then change the condition.

`SelectMany()`, `Single()` and `Any()` need `using System.Linq;`.
:::

## Generics

A generic method such as `ToEnum<T>` cannot be patched for all types at once. You have to choose a type for `T`, otherwise Harmony throws an exception.

Given a target generic method:
```cs
static class ClassExtension
{
    public static T ToEnum<T>(this string value, bool ignoreCase = true);
}
```

To patch `ToEnum<T>(string, bool)` when `T` is `Rarity`, pass the type to `MakeGenericMethod`:
```cs
[HarmonyPatch]
internal class ToRarityPatch
{
    internal static MethodInfo TargetMethod()
    {
        return AccessTools.Method(
                typeof(ClassExtension), 
                nameof(ClassExtension.ToEnum),
                [
                    typeof(string), 
                    typeof(bool),
                ])
            .MakeGenericMethod(typeof(Rarity));
    }

    [HarmonyPrefix]
    internal static void OnToRarity(string value)
    {
        // do something
    }
}
```

`Rarity` is an enum, which is a value type (like `int` or any struct), so the patch only applies to `ToEnum<Rarity>`. All classes share the same compiled code. If you patch a generic method for one class, the patch also runs when `T` is another class. In that case, check the arguments or `__result` in your patch.
