---
title: "Example: Karma On Caught pt.2"
author: DK
description: "Transpiler example: how to add additional check on caught."
date: 2024/12/5 22:00
tags: Guide/Transpiler
---

::: info
Examples are taken from mod `Lose Karma On Caught` with modifications.
:::

# Additional Skill Check

In [pt.1](./example_karma_on_caught_pt1) we removed the karma loss from crime actions such as digging up the Thieves Guild. In this part we add a skill check that decides whether the player gets caught, and lower karma only when that happens.

## Target Method

Stealing in Elin already has a skill check. It tests the player's DEX + Pickpocket skill against the witness's PER. Line of sight, the loot, and who the witness is also affect it:
```cs
if (owner.pos.TryWitnessCrime(owner, chara, 4, delegate(Chara c) {
    int num = ((!c.CanSee(owner)) ? 30 : 0);
    int num2 = c.PER * 250 / 100;
    if (target.isThing && (target.Thing.isEquipped || 
                           target.IsRangedWeapon || target.IsThrownWeapon)) {
        num2 *= 2;
        if (target.rarity >= Rarity.Legendary) {
            num2 *= 2;
        }
        if (target.rarity >= Rarity.Artifact) {
            num2 *= 2;
        }
    }
    if (c.IsUnique) {
        num2 *= 2;
    }
    if (negate) {
        num2 *= 2;
    }
    return EClass.rnd(num2) > owner.Evalue(281) + owner.DEX + num;
})) {
    p.Cancel();
}
```

For digging & mining NPC owned property (**dwarfing**, or `Dwarf` in the code below), the game calls `TryWitnessCrime` with its default check, where each witness within 4 tiles has a flat `10%` chance to notice. This check is repeated while the action is in progress.
```cs
p.onProgress = delegate {
    SourceMaterial.Row row = (pos.cell.HasBridge ? pos.cell.matBridge : pos.cell.matFloor);
    owner.PlaySound(row.GetSoundImpact());
    row.PlayHitEffect(pos);
    row.AddBlood(pos);
    owner.elements.ModExp(230, 5f);
    owner.renderer.NextFrame();
    if (EClass._zone.IsCrime(owner, this)) { // [!code focus]
        owner.pos.TryWitnessCrime(owner); // [!code focus]
    } // [!code focus]
};
```

`onProgress` is a delegate, so the compiler puts its code in a separate method with a generated name. In both classes, that method is `<OnCreateProgress>b__1` in a nested class such as `<>c__DisplayClass19_0`. This is how to find it in your decompiler:

<LinkCard t="Patching Delegate" u="/articles/50_Patching/patch_delegate#delegate"/>

The part `<OnCreateProgress>b__` means a delegate written inside `OnCreateProgress()`. The numbers can change when the game updates. `OnCreateProgress()` contains two delegates with this fragment in their names, and only one of them calls `TryWitnessCrime`, so we check both conditions:
```cs
internal static IEnumerable<MethodInfo> TargetMethods() => [
    FindOnProgress(typeof(TaskDig)),
    FindOnProgress(typeof(TaskMine)),
];

internal static MethodInfo FindOnProgress(Type type) => type
    .GetNestedTypes(AccessTools.all)
    .SelectMany(AccessTools.GetDeclaredMethods)
    .Single(m => m.Name.Contains("<OnCreateProgress>b__") && CallsWitness(m));

internal static bool CallsWitness(MethodInfo method) => PatchProcessor
    .GetOriginalInstructions(method)
    .Any(i => i.Calls(AccessTools.Method(typeof(Point), nameof(Point.TryWitnessCrime))));
```

::: warning No Match or Several Matches
`Single()` requires exactly one match. If no method matches, it throws `Sequence contains no matching element`. If several methods match, it throws `Sequence contains more than one matching element`. In both cases this patch class is not applied, and `PatchAll()` stops without applying the patch classes after it. Check the current methods in your decompiler, then change the condition.

`SelectMany()`, `Single()` and `Any()` need `using System.Linq;`.
:::

## C#

We want to pass a custom skill check to the `TryWitnessCrime` call, and reduce the player's karma if they are caught.

In C#, the result would be:
```cs
if (EClass._zone.IsCrime(owner, this)) {
    var caught = owner.pos.TryWitnessCrime(owner, funcWitness: ourCustomCheck);
    if (caught) {
        EClass.player.ModKarma(-1);
    }
} 
```

## IL with C#

Take a look at the IL instructions of the original call (truncated for brevity):
```cs
// owner.pos.TryWitnessCrime(owner);
ldfld class Point Card::pos
ldfld class Chara AIAct::owner
ldnull
ldc.i4.4
ldnull
callvirt instance bool Point::TryWitnessCrime(class Chara, class Chara, int32, class Func<class Chara, bool>)
pop
```

Let's read this backwards, starting from the bottom:
+ `pop` removes the value on the stack top, which is the unused return value of `TryWitnessCrime`.
+ `callvirt` is the method call of `Point.TryWitnessCrime`.
+ `ldnull` is the rightmost parameter `Func<Chara, bool> funcWitness`, the custom skill check, because parameters are pushed from left to right. It is `null` by default.
+ `ldc.i4.4` pushes `int 4`, the 3rd parameter `radius`, which is `4` by default.
+ `ldnull` is the 2nd parameter `Chara target`, which is `null` by default.
+ `ldfld class Chara AIAct::owner` is the 1st parameter `Chara criminal`.
+ `ldfld class Point Card::pos` is the hidden `this` argument, because `TryWitnessCrime` is a non-static method of `Point`.

This is equivalent to:
```cs
bool _ = pos.TryWitnessCrime(owner, null, 4, null);
```

## Solution

The simple solution is to replace the call of `Point::TryWitnessCrime` with a call to our own method:
```cs
ldfld class Point Card::pos
ldfld class Chara AIAct::owner
ldnull
ldc.i4.4
ldnull
call bool TryWitnessCustomCrime(class Point, class Chara, class Chara, int32, class Func<class Chara, bool>)
pop
```

Our `TryWitnessCustomCrime` must take the same values off the stack and leave the same kind of value on it:
+ It is static and has no hidden `this`, so the `Point` instance on the stack becomes its 1st parameter.
+ The next `pop` expects a value on the stack, so it must return a `bool`, even if the value is unused.

## Implement

Start with a basic **`Transpiler`** patch. The patch class needs `[HarmonyPatch]`, but this attribute does not name a target method, because `TargetMethods()` already provides them.
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### Match

We use `MatchEndForward` to set the cursor at the line `callvirt Point::TryWitnessCrime`:
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Point), // [!code focus]
            nameof(Point.TryWitnessCrime)))) // [!code focus]
    .InstructionEnumeration();
```

### Replace Call

Declare our own method, which checks the player's Mining skill against the witness's perception and line of sight:
```cs
internal static bool TryWitnessCustomCrime(
    Point pos, 
    Chara owner, 
    Chara? target, 
    int radius, 
    Func<Chara, bool>? funcWitness)
{
    var caught = pos.TryWitnessCrime(owner, funcWitness: w => {
        var los = w.CanSee(owner) ? 0.5f : 0f;
        var perception = w.PER / (2f - los);
        return EClass.rnd((int)perception) > owner.Evalue("mining");
    });
    if (caught) {
        EClass.player.ModKarma(-1);
    }
    return caught;
}
```

After matching, we use `SetInstruction` to change this IL line to our method call:
```cs
return new CodeMatcher(instructions)
    .MatchEndForward(
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method(
            typeof(Point),
            nameof(Point.TryWitnessCrime))))
    .SetInstruction( // [!code focus]
        Transpilers.EmitDelegate(TryWitnessCustomCrime)) // [!code focus]
    .InstructionEnumeration();
```

## Complete Patch

```cs
[HarmonyPatch]
internal class DwarfWitnessPatch
{
    internal static IEnumerable<MethodInfo> TargetMethods() => [
        FindOnProgress(typeof(TaskDig)),
        FindOnProgress(typeof(TaskMine)),
    ];

    internal static MethodInfo FindOnProgress(Type type) => type
        .GetNestedTypes(AccessTools.all)
        .SelectMany(AccessTools.GetDeclaredMethods)
        .Single(m => m.Name.Contains("<OnCreateProgress>b__") && CallsWitness(m));

    internal static bool CallsWitness(MethodInfo method) => PatchProcessor
        .GetOriginalInstructions(method)
        .Any(i => i.Calls(AccessTools.Method(typeof(Point), nameof(Point.TryWitnessCrime))));

    internal static IEnumerable<CodeInstruction> Transpiler(
        IEnumerable<CodeInstruction> instructions)
    {
        return new CodeMatcher(instructions)
            .MatchEndForward(
                new CodeMatch(OpCodes.Callvirt, AccessTools.Method(
                    typeof(Point),
                    nameof(Point.TryWitnessCrime))))
            .SetInstruction(
                Transpilers.EmitDelegate(TryWitnessCustomCrime))
            .InstructionEnumeration();
    }

    internal static bool TryWitnessCustomCrime(
        Point pos, 
        Chara owner, 
        Chara? target, 
        int radius, 
        Func<Chara, bool>? funcWitness)
    {
        var caught = pos.TryWitnessCrime(owner, funcWitness: w => {
            var los = w.CanSee(owner) ? 0.5f : 0f;
            var perception = w.PER / (2f - los);
            return EClass.rnd((int)perception) > owner.Evalue("mining");
        });
        if (caught) {
            EClass.player.ModKarma(-1);
        }
        return caught;
    }
}
```

Together with the patch in [pt.1](./example_karma_on_caught_pt1), players now lose karma for digging and mining NPC property only when a witness passes this check. The check repeats while the action is in progress, so one action can lower karma more than once.
