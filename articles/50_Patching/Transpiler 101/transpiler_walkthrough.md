---
title: Transpiler Walkthrough
author: DK
description: How to modify the IL instructions of a method with a Harmony transpiler patch.
date: 2024/11/27 01:00
tags: Guide/Transpiler
---

# Harmony Transpiler

This article assumes you have some basic knowledge of patching:

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## What a Transpiler Does

When you build a plugin, your C# code is compiled into IL instructions, the low-level instructions that the .NET runtime runs. The game's methods are stored in `Elin.dll` in the same form.

A `Transpiler` patch receives the IL instructions of a method and returns a modified list. This way you can change, remove or insert code anywhere inside the method.

Your transpiler method runs when the patch is applied, for example by `Harmony.PatchAll()`. It does not run each time the game calls the patched method.

## When to Use a Transpiler

Use a transpiler when the behavior you want to change is in the middle of a method, or is a single line of code. A `Prefix` or `Postfix` only runs before or after the whole method.

These workarounds are also possible:
+ A `Prefix` that skips the original method and rewrites all of it.
+ A `Prefix` that sets a state, and another `Prefix` on a method called in the middle, which checks that state.
+ A `Postfix` that redoes part of the method.

They can get the job done, but a full rewrite has to be updated whenever the game changes the method, and a shared state gets hard to follow as the code grows.

## Patch

A `Transpiler` patch is declared like other patches, except that the patch method takes the IL instructions as an `IEnumerable<CodeInstruction>` argument and returns an `IEnumerable<CodeInstruction>`:
```cs
// in a patch class
[HarmonyTranspiler]
[HarmonyPatch(typeof(CertainClass), nameof(CertainClass.CertainMethod))]
internal static IEnumerable<CodeInstruction> OnCertainMethodIl(
    IEnumerable<CodeInstruction> instructions)
{
    // do nothing, just log the instructions
    instructions.Do(Debug.Log);
    // return the same instructions
    return instructions;
}
```

If you name the method `Transpiler()`, you can omit the `[HarmonyTranspiler]` attribute.

## Calling Convention

IL instructions pass values through the **stack**: an instruction pushes values onto the stack, and later instructions take them off.

When a method is called, its arguments are pushed onto the stack from left to right. For a non-static method, the class instance (`this`) is pushed first as a hidden argument, so the index of every other parameter goes up by `1`. The call takes all arguments off the stack and leaves the return value, if there is one.

## Stack Balance

Your changes must keep the stack balanced: every value pushed onto the stack has to be used or removed. Otherwise Harmony throws `IL Compile Error` when it applies the patch, even if the logic looks correct.

For example, you replace a method call with an unconditional branch to the end of the method. The arguments of that call are already on the stack, and nothing takes them off anymore, so the patch fails. Remove them with `pop` before the branch.

## Code Matcher

`CodeMatcher` is a utility class for finding and editing IL instructions in a transpiler. See [CodeMatcher](./codematcher).

## Code Examples

These articles write a transpiler step by step:
+ [Skipping a method call](../Transpiler%20Examples/example_karma_on_caught_pt1)
+ [Replacing a method call](../Transpiler%20Examples/example_karma_on_caught_pt2)
+ [Modifying an argument](../Transpiler%20Examples/example_succubus_potential)

My own mods also make use of transpilers:

<LinkCard t="gottyduke/Elin.Plugins" u="https://github.com/gottyduke/Elin.Plugins"/>
