---
title: CodeMatcher
author: DK
description: How to find and edit IL instructions with CodeMatcher in a transpiler patch.
date: 2024/11/27 01:01
tags: Guide/Transpiler
---

# CodeMatcher

A `Transpiler` patch first needs to find where to patch in the IL instructions. `CodeMatcher` does this search for you and keeps a cursor at the position it found. Read about the basic usage here:

<LinkCard t="HarmonyX, CodeMatcher" u="https://github.com/BepInEx/HarmonyX/wiki/Transpiler-helpers#codematcher"/>

## Match Direction

Matching starts **from the current position**, including the instruction at that position:
+ `MatchStartForward()` and `MatchEndForward()` search towards the end of the method.
+ `MatchStartBackwards()` and `MatchEndBackwards()` search towards the beginning.

The position is `0` (the first instruction) at the start, and moves to the matched instructions after a match. To search from the end of the method, call `End()` first. Without it, a backwards match has nothing before position `0` to search.

## Start/End

The `MatchStart` methods put the cursor on the first instruction of the matched group. The `MatchEnd` methods put it on the last one.
```cs{1,4}
ldc.i4.5 // <- MatchStartForward()
div
sub
ldc.i4.1 // <- MatchEndForward()
```

You can also move the cursor by an offset with `Advance(n)`.

## CodeMatch

A series of `CodeMatch` describes the IL instructions to match. Each instruction has an opcode and an optional operand:
```cs
// match opcode only
new CodeMatch(OpCodes.Call);
// match opcode and operand
new CodeMatch(OpCodes.Call, methodInfo);
// match using predicate
new CodeMatch(o => o.opcode == OpCodes.Call && 
                   o.operand.ToString().Contains(methodName));
```

::: warning No Match
If nothing matches, the cursor moves out of the method. `SetInstruction()` and `RemoveInstruction()` then throw `ArgumentOutOfRangeException`, while `InsertAndAdvance()` after a failed forward match adds your instructions after the end of the method. This can happen when a game update changes the target method.

Add `ThrowIfInvalid()` after the match to get a clear error message:
```cs
.ThrowIfInvalid("cannot find the target call")
```
:::

## Instruction

Create your own IL instructions with `CodeInstruction`:
```cs
new CodeInstruction(OpCodes.Call, myMethodInfo);
```

## Branching

To add IL branches such as `Br`, `Brfalse` and `Brtrue`, pass an `ILGenerator` to the `CodeMatcher` constructor. Harmony provides it when you add the parameter to your transpiler:
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions, ILGenerator generator)
{
    return new CodeMatcher(instructions, generator)
        .InstructionEnumeration();
}
```

::: warning NullReferenceException
Without the `ILGenerator`, methods that create a label or a branch, such as `CreateLabel()` and `InsertBranch()`, throw `NullReferenceException`.
:::

### Create Label

A label marks the instruction that a branch jumps to. To create a label at the current cursor position:
```cs
return new CodeMatcher(instructions, generator)
    .CreateLabel(out var label) // [!code focus]
    .InstructionEnumeration();
```

### Consume Label

Create the label first, then use it in a branch instruction. If the branch and its destination are in different places, match the destination first to create the label, then match the place where the branch goes. The second match starts from the destination, so call `Start()` before it if the branch goes earlier in the method.

This example patches `PCC.Build(PCCState, bool)`. `RebuildSprites` is a static method that takes a `PCC` and returns a `bool`. If it returns `false`, the branch jumps to the label and the original code continues; otherwise `Ret` ends the method:
```cs
return new CodeMatcher(instructions, generator)
    .MatchStartForward( // [!code focus]
        new CodeMatch(OpCodes.Call, AccessTools.PropertyGetter(
            typeof(PCC),
            nameof(PCC.pccm))),
        new CodeMatch(OpCodes.Ldfld, AccessTools.Field(
            typeof(PCCManager),
            nameof(PCCManager.pixelize))),
        new CodeMatch(OpCodes.Brtrue))
    .CreateLabel(out var label) // [!code focus]
    .InsertAndAdvance( // [!code focus]
        new CodeInstruction(OpCodes.Ldarg_0),
        Transpilers.EmitDelegate(RebuildSprites),
        new CodeInstruction(OpCodes.Brfalse, label), // [!code focus]
        new CodeInstruction(OpCodes.Ret)) // [!code focus]
    .InstructionEnumeration();
```

### Match a Branch

A decompiler may show branch instructions in their short form:
```cs
brtrue.s
brfalse.s
br.s
```

Harmony replaces them with the long forms `brtrue`, `brfalse` and `br` before your transpiler receives them, so use the long form in your `CodeMatch`, for example `OpCodes.Brtrue`.
