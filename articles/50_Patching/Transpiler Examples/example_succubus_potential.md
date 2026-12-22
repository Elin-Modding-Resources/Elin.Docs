---
title: "Example: Succubus Potential"
author: DK
description: "Transpiler example: how to modify the potential a succubus gains from sleeping with others."
date: 2024/11/27 02:01
tags: Guide/Transpiler
---

# Customizing Succubus Potential

Characters with the Moonlit Kin feat (element `1216`) gain temporary potential from sleeping with others. Say you want to customize the amount. This is the responsible method:
```cs{9-11}
// AI_Fuck.Finish()
void SuccubusExp(Chara c, Chara tg)
{
    if (!c.HasElement(1216) || c.isDead) {
        return;
    }
    foreach (Element item in tg.elements.ListBestAttributes()) {
        if (c.elements.ValueWithoutLink(item.id) < item.ValueWithoutLink) {
            c.elements.ModTempPotential(item.id, Mathf.Min(
                EClass.rnd(item.ValueWithoutLink - c.elements.ValueWithoutLink(item.id) / 5), 
                (variation == Variation.MotherMilk) ? 100 : 500));
            c.Say("succubus_exp", c, item.Name.ToLower());
            break;
        }
    }
}
```

It goes through the target's attributes from highest to lowest, finds the first one that's higher than ours, then adds potential to that attribute.

`SuccubusExp` is a local function declared inside `AI_Fuck.Finish()`. The compiler turns it into a separate method named `<Finish>g__SuccubusExp|30_1`.

## C#

The potential gained is calculated as follows:
```cs:no-line-numbers
Mathf.Min(
    EClass.rnd(item.ValueWithoutLink - c.elements.ValueWithoutLink(item.id) / 5), 
    (variation == Variation.MotherMilk) ? 100 : 500)
```

To multiply this value, you could rewrite the whole method with a modified formula. A transpiler only needs to insert one call.

## IL with C#

The C# view of a decompiler only shows this method inside `Finish()`. To see its IL instructions in ILSpy, select `IL with C#` in the language list, expand `AI_Fuck`, then open the method whose name contains `g__SuccubusExp|`. Other members are omitted here:
```txt:no-line-numbers{3}
AI_Fuck
  <Finish>g__StaminaCost|30_0(Chara, Chara) : int
  <Finish>g__SuccubusExp|30_1(Chara, Chara) : void  // <- open this one
  Finish() : void
  ShouldAllyAttack(Chara) : bool
```

The part `g__SuccubusExp|` comes from the source code: `g__` marks a local function, and `SuccubusExp` is its name. The compiler assigns the numbers after `|`, and they can change when the game updates.

Follow the C# comments and locate these instructions:
```cs:no-line-numbers
// truncated for brevity
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
callvirt instance class Element ElementContainer::ModTempPotential(int32, int32, int32)
```

This is the call to `c.elements.ModTempPotential(int ele, int v, int threshMsg = 0)`. Here the 1st argument is `item.id`, the 2nd is the value gained, and the 3rd is the default value `0`.

## Calling Convention

For more information about the calling convention, see the [Transpiler Walkthrough](../Transpiler%20101/transpiler_walkthrough#calling-convention).

When the call to `ModTempPotential(int ele, int v, int threshMsg = 0)` happens, there are 4 arguments on the stack:

|index|name|type|value|
|-|-|-|-|
|3|threshMsg|int32|`0`|
|2|v|int32|calculated|
|1|ele|int32|`item.id`|
|0|`this`|ElementContainer|`c.elements`|

The IL line above the call is `ldc.i4.0`, it means **load constant 4-byte-int (int32) of 0**, which corresponds to the 3rd argument `int threshMsg = 0`.
```cs:no-line-numbers
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
```

Going up we see the call to `Mathf.Min()`. Its return value is left on the stack as our 2nd argument `int v`.

This is our target value. We need to modify it before `ModTempPotential()` takes it off the stack.

## Solution

Insert a call to our own method, which takes the original value and returns a modified value.

Our modified IL instructions would look like this:
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
// now v is on the stack top
// <- insert a call here, v is consumed
// return modified_v on the stack top
ldc.i4.0
```

With our method looking like this:
```cs
static int ModPotential(int original) 
{
    return original * 2;
}
```

::: warning Static Method
Remember to use a static method, so it does not require a hidden `this` argument.
:::

## Implement

First we declare a basic **`Transpiler`** patch. `TargetMethod()` finds the target by the fragment `g__SuccubusExp|`, so the patch still finds it when the numbers change:
```cs
// in a patch class
internal static MethodInfo TargetMethod() => AccessTools
    .GetDeclaredMethods(typeof(AI_Fuck))
    .Single(m => m.Name.Contains("g__SuccubusExp|"));

internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

The patch class needs `[HarmonyPatch]`, but this attribute does not name a target method, because `TargetMethod()` already provides it.

::: warning No Match or Several Matches
`Single()` requires exactly one match. If no method matches, it throws `Sequence contains no matching element`. If several methods match, it throws `Sequence contains more than one matching element`. In both cases this patch class is not applied, and `PatchAll()` stops without applying the patch classes after it. Check the current methods in your decompiler, then change the condition.

`Single()` needs `using System.Linq;`.
:::

### Match 

We already know where to patch, so we use a `CodeMatcher` to locate the line. `Mathf.Min` has several overloads, so `AccessTools.Method` also needs the parameter types:
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Call, AccessTools.Method( // [!code focus]
            typeof(Mathf), // [!code focus]
            nameof(Mathf.Min), // [!code focus]
            [typeof(int), typeof(int)])), // [!code focus]
        new CodeMatch(OpCodes.Ldc_I4_0)) // [!code focus]
    .InstructionEnumeration();
```

This is a match for:
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
```

`MatchEndForward()` sets the cursor at the line `ldc.i4.0`.

### Call

After matching, we insert a call before the line `ldc.i4.0`. It changes the 2nd argument (`int v`) before the 3rd argument gets pushed onto the stack.

```cs
return new CodeMatcher(instructions)
    .MatchEndForward(
        new CodeMatch(OpCodes.Call, AccessTools.Method(
            typeof(Mathf),
            nameof(Mathf.Min),
            [typeof(int), typeof(int)])),
        new CodeMatch(OpCodes.Ldc_I4_0))
    .InsertAndAdvance( // [!code focus]
        Transpilers.EmitDelegate(ModPotential)) // [!code focus]
    .InstructionEnumeration();

// somewhere  // [!code focus]
internal static int ModPotential(int original)  // [!code focus]
{  // [!code focus]
    return original * 2;  // [!code focus]
}  // [!code focus]
```

`Transpilers.EmitDelegate(func)` is a helper that creates the call instruction. It also accepts lambdas.

::: details Another Way to Write CodeInstruction.Call 
```cs
new CodeInstruction(OpCodes.Call, AccessTools.Method(
    typeof(ThisPatchClass), 
    nameof(ThisPatchClass.ModPotential)));
```
:::

## Complete Patch

```cs
[HarmonyPatch]
internal class SuccubusPotentialPatch
{
    internal static MethodInfo TargetMethod() => AccessTools
        .GetDeclaredMethods(typeof(AI_Fuck))
        .Single(m => m.Name.Contains("g__SuccubusExp|"));

    internal static IEnumerable<CodeInstruction> Transpiler(
        IEnumerable<CodeInstruction> instructions)
    {
        return new CodeMatcher(instructions)
            .MatchEndForward(
                new CodeMatch(OpCodes.Call, AccessTools.Method(
                    typeof(Mathf),
                    nameof(Mathf.Min),
                    [typeof(int), typeof(int)])),
                new CodeMatch(OpCodes.Ldc_I4_0))
            .InsertAndAdvance(
                Transpilers.EmitDelegate(ModPotential))
            .InstructionEnumeration();
    }

    internal static int ModPotential(int original) 
    {
        return original * 2;
    }
}
```

The potential gained is now doubled. Change `ModPotential()` to use your own formula. The game caps the temporary potential of each attribute at `1000`.
