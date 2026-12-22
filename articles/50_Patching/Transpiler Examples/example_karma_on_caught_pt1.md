---
title: "Example: Karma On Caught pt.1"
author: DK
description: "Transpiler example: how to not lose karma on crime actions."
date: 2024/12/2 06:00
tags: Guide/Transpiler
---

::: info
Examples are taken from mod `Lose Karma On Caught` with modifications.
:::

::: warning `Karma`
Elin uses the word `karma` for its crime level system. Crimes lower the player's karma, and the player becomes a criminal when it drops below `0`.
:::

# No Karma Loss

Sometimes you want to skip a method call inside another method, and sometimes you want to add your own call at a certain place.

You could do this with two **`Prefix`** patches: one sets a state before the target method runs, and the other returns `false` to skip the call when that state is set.

This article does it with a **`Transpiler`** instead.

## Target Methods

The first step is to make players not lose karma when digging up the Thieves Guild, which involves two actions, `TaskDig` and `TaskMine`.

Both actions run this code when they complete:
```cs{5}
public override void OnProgressComplete()
{
    // truncated for brevity
    if (EClass._zone.IsCrime(owner, this)) {
        EClass.player.ModKarma(-1);
    }
    // truncated for brevity
}
```

If this action (`TaskDig`/`TaskMine`) is considered a crime in the current zone, the player loses karma.

In `TaskMine`, this code is directly in `OnProgressComplete()`. In `TaskDig`, it is in `Dig(Point p)`, a local function declared inside `OnProgressComplete()`. The compiler turns a local function into a separate method, and this one is named `<OnProgressComplete>g__Dig|22_0`.

The part `g__Dig|` comes from the source code: `g__` marks a local function, and `Dig` is its name. The compiler assigns the numbers after `|`, and they can change when the game updates, so we look for the method by the fragment `g__Dig|`. To see the full name in ILSpy, select `IL with C#` in the language list, then expand `TaskDig`.

## Workaround

We can make a **`Prefix`** for `IsCrime()`, and check if its 2nd parameter is `TaskDig` or `TaskMine`:
```cs
[HarmonyPrefix]
[HarmonyPatch(typeof(Zone), nameof(Zone.IsCrime))]
internal static bool OnCheckingDwarf(Act act, ref bool __result)
{
    if (act is TaskDig or TaskMine) {
        __result = false;
        return false;
    }
    return true;
}
```

If the act is `TaskDig` or `TaskMine`, we set the result to `false` and skip the original method, so it is not a crime.

## Another Workaround

Say we also want to make stealing not lose karma. This is the snippet from `AI_Steal.Run()`:
```cs{8,11}
onProgressComplete = delegate {
    if (target.isThing && target.IsInstalled) {
        target.SetPlaceState(PlaceState.roaming);
    }
    owner.Say("steal_end", owner, target);
    if (chara != null && (chara.IsPCFaction || // [!code focus]
            chara.OriginalHostility >= Hostility.Friend)) { // [!code focus]
        EClass.player.ModKarma(-1); // [!code focus]
    } // [!code focus]
    else if (chara == null || chara.hostility > Hostility.Enemy) { // [!code focus]
        EClass.player.ModKarma(-1); // [!code focus]
    } // [!code focus]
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

There is no `IsCrime()` check here, so we need to **`Prefix`** `Player.ModKarma()` instead. We also wrap this delegate with a **`Prefix`** and a **`Postfix`** that set a `bool` state while it is running.

The delegate is compiled into a separate method, `<Run>b__3` in the nested class `<>c__DisplayClass9_0`. Patching `AI_Steal.Run()` itself does not work, because the delegate runs later, after `Run()` has returned. This is how to find such a method in your decompiler:

<LinkCard t="Patching Delegate" u="/articles/50_Patching/patch_delegate#delegate"/>

The part `<Run>b__` means a delegate written inside `Run()`. The numbers in `DisplayClass9_0` and `b__3` can change when the game updates. `Run()` contains several delegates with this fragment in their names, and only one of them calls `Player.ModKarma()`, so we check both conditions:
```cs
[HarmonyPatch]
internal class StealCompletePatch
{
    internal static bool ShouldSkip;

    internal static MethodInfo TargetMethod() => typeof(AI_Steal)
        .GetNestedTypes(AccessTools.all)
        .SelectMany(AccessTools.GetDeclaredMethods)
        .Single(m => m.Name.Contains("<Run>b__") && CallsModKarma(m));

    internal static bool CallsModKarma(MethodInfo method) => PatchProcessor
        .GetOriginalInstructions(method)
        .Any(i => i.Calls(AccessTools.Method(typeof(Player), nameof(Player.ModKarma))));

    [HarmonyPrefix]
    internal static void OnStealingCrime()
    {
        ShouldSkip = true;
    }

    [HarmonyPostfix]
    internal static void OnStealingCrimeFinish()
    {
        ShouldSkip = false;
    }
}

[HarmonyPatch]
internal class ModKarmaPatch
{
    [HarmonyPrefix]
    [HarmonyPatch(typeof(Player), nameof(Player.ModKarma))]
    internal static bool OnModKarma()
    {
        return !StealCompletePatch.ShouldSkip;
    }
}
```

::: warning No Match or Several Matches
`Single()` requires exactly one match. If no method matches, it throws `Sequence contains no matching element`. If several methods match, it throws `Sequence contains more than one matching element`. In both cases this patch class is not applied, and `PatchAll()` stops without applying the patch classes after it. Check the current methods in your decompiler, then change the condition.

`SelectMany()`, `Single()` and `Any()` need `using System.Linq;`.
:::

## The Transpiler Way

The workarounds now take several patches, and more complicated code would need even more. A **`Transpiler`** can handle all three actions the same way.

### IL with C#

We already know all these actions call `Player.ModKarma()`, so we just need to find the IL instructions for the call, and remove it or replace it with other operations.

Let's take a look at the IL instructions of the call:
```cs:no-line-numbers
// EClass.player.ModKarma(-1);
call class Player EClass::get_player()
ldc.i4.m1
callvirt instance void Player::ModKarma(int32)
```

First it calls the getter method of the property `EClass.player`, which pushes our `Player` instance onto the stack. `ModKarma` is not static, so it needs this instance as its hidden 1st argument, `this`.

Then it **loads constant 4-byte-int (int32) of minus 1**, which is `int -1`, onto the stack as the 2nd argument.

Finally, with the instance and the argument on the stack, it calls `ModKarma(-1)`.

### Solution

When `callvirt instance void Player::ModKarma(int32)` executes, there are 2 values on the stack: the `Player` instance and `int -1`. If we only remove the call, both values stay there and the stack is unbalanced, so we also need to remove them.

```cs:no-line-numbers
call class Player EClass::get_player()
ldc.i4.m1
pop // <- removes int -1
pop // <- removes Player instance
```

## Implement

First we use the attribute `[HarmonyTargetMethods]` or the special method name `TargetMethods()` to apply the patch to multiple methods:
```cs
// in a patch class
internal static IEnumerable<MethodInfo> TargetMethods() => [
    AccessTools.GetDeclaredMethods(typeof(TaskDig))
        .Single(m => m.Name.Contains("g__Dig|")),
    AccessTools.Method(typeof(TaskMine), nameof(TaskMine.OnProgressComplete)),
    typeof(AI_Steal)
        .GetNestedTypes(AccessTools.all)
        .SelectMany(AccessTools.GetDeclaredMethods)
        .Single(m => m.Name.Contains("<Run>b__") && CallsModKarma(m)),
];

internal static bool CallsModKarma(MethodInfo method) => PatchProcessor
    .GetOriginalInstructions(method)
    .Any(i => i.Calls(AccessTools.Method(typeof(Player), nameof(Player.ModKarma))));
```

Then a **`Transpiler`** patch. The patch class still needs `[HarmonyPatch]`, but this attribute does not name a target method, because `TargetMethods()` already provides them.
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### Match

Now use `CodeMatcher` to locate our IL instructions:
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Player), // [!code focus]
            nameof(Player.ModKarma)))) // [!code focus]
    .InstructionEnumeration();
```

This is a match for:
```cs
callvirt instance void Player::ModKarma(int32)
```

### Remove & Pop

After matching, we remove this instruction, then insert two `Pop` to balance the stack. The stealing delegate calls `ModKarma()` in two places, so we wrap these steps in `Repeat()`, which runs them for every match:
```cs
return new CodeMatcher(instructions)
    .MatchEndForward(
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method(
            typeof(Player),
            nameof(Player.ModKarma))))
    .Repeat(match => match // [!code focus]
        .RemoveInstruction() // [!code focus]
        .InsertAndAdvance( // [!code focus]
            new CodeInstruction(OpCodes.Pop), // [!code focus]
            new CodeInstruction(OpCodes.Pop))) // [!code focus]
    .InstructionEnumeration();
```

## Complete Patch

```cs
[HarmonyPatch]
internal class NoKarmaLossPatch
{
    internal static IEnumerable<MethodInfo> TargetMethods() => [
        AccessTools.GetDeclaredMethods(typeof(TaskDig))
            .Single(m => m.Name.Contains("g__Dig|")),
        AccessTools.Method(typeof(TaskMine), nameof(TaskMine.OnProgressComplete)),
        typeof(AI_Steal)
            .GetNestedTypes(AccessTools.all)
            .SelectMany(AccessTools.GetDeclaredMethods)
            .Single(m => m.Name.Contains("<Run>b__") && CallsModKarma(m)),
    ];

    internal static bool CallsModKarma(MethodInfo method) => PatchProcessor
        .GetOriginalInstructions(method)
        .Any(i => i.Calls(AccessTools.Method(typeof(Player), nameof(Player.ModKarma))));

    internal static IEnumerable<CodeInstruction> Transpiler(
        IEnumerable<CodeInstruction> instructions)
    {
        return new CodeMatcher(instructions)
            .MatchEndForward(
                new CodeMatch(OpCodes.Callvirt, AccessTools.Method(
                    typeof(Player),
                    nameof(Player.ModKarma))))
            .Repeat(match => match
                .RemoveInstruction()
                .InsertAndAdvance(
                    new CodeInstruction(OpCodes.Pop),
                    new CodeInstruction(OpCodes.Pop)))
            .InstructionEnumeration();
    }
}
```

This removes the `Player.ModKarma()` calls from all three actions. To cover more actions, add their methods to `TargetMethods()`.

In [pt.2](./example_karma_on_caught_pt2), we add the karma loss back for digging and mining, but only when a witness catches the player.
