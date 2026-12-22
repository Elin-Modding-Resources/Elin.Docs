---
title: CodeMatcher
author: DK
description: 在 transpiler 补丁中用 CodeMatcher 查找和编辑 IL 指令。
date: 2024/11/27 01:01
tags: Guide/Transpiler
---

# CodeMatcher

编写 `Transpiler` 补丁时，要先在 IL 指令中找到修改位置。`CodeMatcher` 负责查找，并用游标记录找到的位置。基本用法见：

<LinkCard t="HarmonyX, CodeMatcher" u="https://github.com/BepInEx/HarmonyX/wiki/Transpiler-helpers#codematcher"/>

## 匹配方向

匹配**从当前位置**开始，包括当前位置的指令：
+ `MatchStartForward()` 和 `MatchEndForward()` 向方法末尾查找。
+ `MatchStartBackwards()` 和 `MatchEndBackwards()` 向方法开头查找。

初始位置是 `0`，即第一条指令。匹配成功后，位置移到匹配到的指令。要从方法末尾开始查找，先调用 `End()`，否则向开头查找时，位置 `0` 之前没有指令可查。

## 起点/终点

`MatchStart` 开头的方法把游标放在匹配到的第一条指令上，`MatchEnd` 开头的方法放在最后一条指令上。
```cs{1,4}
ldc.i4.5 // <- MatchStartForward()
div
sub
ldc.i4.1 // <- MatchEndForward()
```

也可以用 `Advance(n)` 按偏移量移动游标。

## CodeMatch

用一组 `CodeMatch` 描述要匹配的 IL 指令。每条指令有一个操作码（opcode），有的还带操作数（operand）：
```cs
// 只匹配操作码
new CodeMatch(OpCodes.Call);
// 匹配操作码和操作数
new CodeMatch(OpCodes.Call, methodInfo);
// 用条件函数匹配
new CodeMatch(o => o.opcode == OpCodes.Call && 
                   o.operand.ToString().Contains(methodName));
```

::: warning 匹配失败
匹配不到时，游标会移到方法之外。之后调用 `SetInstruction()` 和 `RemoveInstruction()` 会抛出 `ArgumentOutOfRangeException`，而向末尾查找失败后调用 `InsertAndAdvance()`，指令会加到方法末尾之后。游戏更新改动了目标方法时，可能出现这种情况。

在匹配之后加上 `ThrowIfInvalid()`，可以得到明确的错误信息：
```cs
.ThrowIfInvalid("cannot find the target call")
```
:::

## 指令

用 `CodeInstruction` 创建自己的 IL 指令：
```cs
new CodeInstruction(OpCodes.Call, myMethodInfo);
```

## 分支

要添加 `Br`、`Brfalse`、`Brtrue` 等 IL 分支，需要把 `ILGenerator` 传给 `CodeMatcher` 的构造函数。在 transpiler 方法中加上这个参数，Harmony 就会提供它：
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions, ILGenerator generator)
{
    return new CodeMatcher(instructions, generator)
        .InstructionEnumeration();
}
```

::: warning NullReferenceException
没有传入 `ILGenerator` 时，`CreateLabel()`、`InsertBranch()` 等创建标签或分支的方法会抛出 `NullReferenceException`。
:::

### 创建标签

标签标记分支要跳转到的指令。在当前游标位置创建标签：
```cs
return new CodeMatcher(instructions, generator)
    .CreateLabel(out var label) // [!code focus]
    .InstructionEnumeration();
```

### 使用标签

先创建标签，再在分支指令中使用它。如果分支和跳转目标不在同一处，先匹配跳转目标并创建标签，再匹配要插入分支的位置。第二次匹配从跳转目标处开始，如果分支位置更靠前，先调用 `Start()` 回到方法开头。

下面的例子修改 `PCC.Build(PCCState, bool)`。`RebuildSprites` 是静态方法，接收 `PCC`，返回 `bool`。返回 `false` 时，分支跳转到标签处，继续执行原代码；返回 `true` 时，由 `Ret` 结束方法：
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

### 匹配分支

反编译器显示的分支指令可能是短格式：
```cs
brtrue.s
brfalse.s
br.s
```

transpiler 收到指令之前，Harmony 已经把它们换成长格式 `brtrue`、`brfalse` 和 `br`。因此 `CodeMatch` 中要写长格式，例如 `OpCodes.Brtrue`。
