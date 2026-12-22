---
title: "示例：被抓到才扣善恶值（上）"
author: DK
description: "Transpiler 示例：犯罪行为不扣善恶值。"
date: 2024/12/2 06:00
tags: Guide/Transpiler
---

::: info
示例取自模组 `Lose Karma On Caught`，有改动。
:::

::: warning `Karma`
`karma` 是 Elin 中的善恶值，用来表示犯罪程度。犯罪会降低玩家的善恶值，低于 `0` 时玩家成为罪犯。
:::

# 不扣善恶值

有时需要跳过一个方法内部的某次方法调用，有时需要在某个位置加入自己的调用。

用两个 **`Prefix`** 补丁可以做到：一个在目标方法运行前设置状态，另一个在该状态下返回 `false`，跳过调用。

本文改用 **`Transpiler`** 实现。

## 目标方法

第一步是让玩家挖盗贼公会时不扣善恶值。这涉及 `TaskDig` 和 `TaskMine` 两个行为。

两个行为完成时都会运行这段代码：
```cs{5}
public override void OnProgressComplete()
{
    // 省略其他代码
    if (EClass._zone.IsCrime(owner, this)) {
        EClass.player.ModKarma(-1);
    }
    // 省略其他代码
}
```

如果当前区域把这个行为（`TaskDig`/`TaskMine`）视为犯罪，玩家就会损失善恶值。

在 `TaskMine` 中，这段代码直接写在 `OnProgressComplete()` 里。在 `TaskDig` 中，它写在 `Dig(Point p)` 里，这是声明在 `OnProgressComplete()` 内部的局部函数。编译器会把局部函数变成单独的方法，这里的方法名是 `<OnProgressComplete>g__Dig|22_0`。

其中的 `g__Dig|` 来自源代码：`g__` 表示局部函数，`Dig` 是它的名称。`|` 后面的数字由编译器分配，可能随游戏更新改变，所以我们按 `g__Dig|` 这个片段查找方法。要在 ILSpy 中查看完整名称，在语言列表中选择 `IL with C#`，再展开 `TaskDig`。

## 变通办法

可以给 `IsCrime()` 加一个 **`Prefix`**，检查第 2 个参数是不是 `TaskDig` 或 `TaskMine`：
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

如果行为是 `TaskDig` 或 `TaskMine`，就把结果设为 `false` 并跳过原方法，这样它就不算犯罪。

## 另一种变通办法

假设还要让偷窃也不扣善恶值。这是 `AI_Steal.Run()` 中的片段：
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

这里没有检查 `IsCrime()`，所以要改为给 `Player.ModKarma()` 加 **`Prefix`**，再给这个委托加上 **`Prefix`** 和 **`Postfix`**，在它运行期间设置一个 `bool` 状态。

委托会编译成单独的方法，这里是嵌套类 `<>c__DisplayClass9_0` 中的 `<Run>b__3`。给 `AI_Steal.Run()` 本身打补丁没有用，因为委托在 `Run()` 返回之后才运行。在反编译器中查找这类方法的步骤见：

<LinkCard t="给委托打补丁" u="/zh/articles/50_Patching/patch_delegate#委托"/>

`<Run>b__` 表示写在 `Run()` 里的委托。`DisplayClass9_0` 和 `b__3` 中的数字可能随游戏更新改变。`Run()` 里有多个委托的名称包含这个片段，其中只有一个调用 `Player.ModKarma()`，所以要同时检查这两个条件：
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

::: warning 没有匹配或有多个匹配
`Single()` 要求正好有一个匹配。没有方法匹配时，它抛出 `Sequence contains no matching element`。有多个方法匹配时，它抛出 `Sequence contains more than one matching element`。两种情况下这个补丁类都不会生效，`PatchAll()` 也会中止，不再处理后面的补丁类。这时在反编译器中查看当前的方法，再修改条件。

`SelectMany()`、`Single()` 和 `Any()` 需要 `using System.Linq;`。
:::

## 使用 Transpiler

上面的变通办法已经需要好几个补丁，代码再复杂一些，需要的补丁会更多。用 **`Transpiler`** 可以按同一种方式处理这三个行为。

### 对照 C# 看 IL

已知这些行为都会调用 `Player.ModKarma()`，所以只要找到这次调用的 IL 指令，把它移除或换成其他操作。

这次调用的 IL 指令如下：
```cs:no-line-numbers
// EClass.player.ModKarma(-1);
call class Player EClass::get_player()
ldc.i4.m1
callvirt instance void Player::ModKarma(int32)
```

第一条指令调用属性 `EClass.player` 的 getter 方法，把 `Player` 实例压入栈。`ModKarma` 不是静态方法，所以需要这个实例作为隐藏的第 1 个参数 `this`。

第二条指令 **load constant 4-byte-int (int32) of minus 1**，即把常量 `int -1` 压入栈，作为第 2 个参数。

实例和参数都在栈上之后，最后一条指令调用 `ModKarma(-1)`。

### 解决方法

执行 `callvirt instance void Player::ModKarma(int32)` 时，栈上有 2 个值：`Player` 实例和 `int -1`。如果只移除这次调用，两个值会留在栈上，导致栈不平衡，所以还要移除它们。

```cs:no-line-numbers
call class Player EClass::get_player()
ldc.i4.m1
pop // <- 移除 int -1
pop // <- 移除 Player 实例
```

## 实现

先用 `[HarmonyTargetMethods]` 特性（Attribute），或使用特殊方法名 `TargetMethods()`，把补丁应用到多个方法：
```cs
// 写在补丁类中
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

然后编写 **`Transpiler`** 补丁。补丁类仍然需要 `[HarmonyPatch]`，但不用在这个特性里写目标方法，因为 `TargetMethods()` 已经提供了。
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### 匹配

用 `CodeMatcher` 定位 IL 指令：
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Player), // [!code focus]
            nameof(Player.ModKarma)))) // [!code focus]
    .InstructionEnumeration();
```

它匹配的是：
```cs
callvirt instance void Player::ModKarma(int32)
```

### 移除并 Pop

匹配之后，移除这条指令，再插入两条 `Pop` 保持栈平衡。偷窃的委托有两处调用 `ModKarma()`，所以要把这些步骤放进 `Repeat()`，对每个匹配都执行一次：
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

## 完整补丁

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

这样就移除了三个行为中的 `Player.ModKarma()` 调用。要处理更多行为，把对应的方法加到 `TargetMethods()` 中。

在[下篇](./example_karma_on_caught_pt2)中，我们会给挖洞和挖掘重新加上扣善恶值的效果，但只在玩家被目击者抓到时才扣。
