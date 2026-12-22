---
title: "示例：魅魔的潜能"
author: DK
description: "Transpiler 示例：修改魅魔与他人同寝时获得的潜能。"
date: 2024/11/27 02:01
tags: Guide/Transpiler
---

# 自定义魅魔的潜能

拥有月夜的眷属专长（元素 `1216`）的角色，与他人同寝时会获得临时潜能。要自定义获得的数值，先找到负责计算的方法：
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

它从高到低遍历对方的主能力，找到第一项高于自己的，然后增加该项主能力的潜能。

`SuccubusExp` 是声明在 `AI_Fuck.Finish()` 内部的局部函数。编译器会把它变成单独的方法，名称是 `<Finish>g__SuccubusExp|30_1`。

## C#

获得的潜能按以下公式计算：
```cs:no-line-numbers
Mathf.Min(
    EClass.rnd(item.ValueWithoutLink - c.elements.ValueWithoutLink(item.id) / 5), 
    (variation == Variation.MotherMilk) ? 100 : 500)
```

要给这个值乘上倍率，可以重写整个方法并修改公式。用 transpiler 只需要插入一次调用。

## 对照 C# 看 IL

反编译器的 C# 视图只把这个方法显示在 `Finish()` 内部。要在 ILSpy 中查看它的 IL 指令，在语言列表中选择 `IL with C#`，展开 `AI_Fuck`，再打开名称包含 `g__SuccubusExp|` 的方法。这里省略了其他成员：
```txt:no-line-numbers{3}
AI_Fuck
  <Finish>g__StaminaCost|30_0(Chara, Chara) : int
  <Finish>g__SuccubusExp|30_1(Chara, Chara) : void  // <- 打开这个
  Finish() : void
  ShouldAllyAttack(Chara) : bool
```

其中的 `g__SuccubusExp|` 来自源代码：`g__` 表示局部函数，`SuccubusExp` 是它的名称。`|` 后面的数字由编译器分配，可能随游戏更新改变。

根据 C# 注释找到这几条指令：
```cs:no-line-numbers
// 省略其他代码
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
callvirt instance class Element ElementContainer::ModTempPotential(int32, int32, int32)
```

这是对 `c.elements.ModTempPotential(int ele, int v, int threshMsg = 0)` 的调用。这里第 1 个参数是 `item.id`，第 2 个是获得的数值，第 3 个是默认值 `0`。

## 调用约定

调用约定的详细说明见 [Transpiler 入门](../Transpiler%20101/transpiler_walkthrough#调用约定)。

调用 `ModTempPotential(int ele, int v, int threshMsg = 0)` 时，栈上有 4 个参数：

|序号|名称|类型|值|
|-|-|-|-|
|3|threshMsg|int32|`0`|
|2|v|int32|计算结果|
|1|ele|int32|`item.id`|
|0|`this`|ElementContainer|`c.elements`|

调用上方的一行 IL 是 `ldc.i4.0`，意思是 **load constant 4-byte-int (int32) of 0**，即压入常量 `0`，对应第 3 个参数 `int threshMsg = 0`。
```cs:no-line-numbers
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
```

再往上是对 `Mathf.Min()` 的调用。它的返回值留在栈上，作为第 2 个参数 `int v`。

这就是要修改的值，需要在 `ModTempPotential()` 把它从栈上取走之前修改。

## 解决方法

插入对我们自己的方法的调用，它接收原来的值，返回修改后的值。

修改后的 IL 指令如下：
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
// 此时 v 在栈顶
// <- 在这里插入调用，取走 v
// 返回修改后的 v，留在栈顶
ldc.i4.0
```

我们的方法如下：
```cs
static int ModPotential(int original) 
{
    return original * 2;
}
```

::: warning 静态方法
必须使用静态方法，这样就不需要隐藏的 `this` 参数。
:::

## 实现

先声明一个基本的 **`Transpiler`** 补丁。`TargetMethod()` 按 `g__SuccubusExp|` 这个片段查找目标，数字改变后仍能找到：
```cs
// 写在补丁类中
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

补丁类需要 `[HarmonyPatch]`，但不用在这个特性（Attribute）里写目标方法，因为 `TargetMethod()` 已经提供了。

::: warning 没有匹配或有多个匹配
`Single()` 要求正好有一个匹配。没有方法匹配时，它抛出 `Sequence contains no matching element`。有多个方法匹配时，它抛出 `Sequence contains more than one matching element`。两种情况下这个补丁类都不会生效，`PatchAll()` 也会中止，不再处理后面的补丁类。这时在反编译器中查看当前的方法，再修改条件。

`Single()` 需要 `using System.Linq;`。
:::

### 匹配

已经知道要修改的位置，用 `CodeMatcher` 定位这一行。`Mathf.Min` 有多个重载，所以 `AccessTools.Method` 还需要写明参数类型：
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

它匹配的是：
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
```

`MatchEndForward()` 把游标放在 `ldc.i4.0` 这一行。

### 调用

匹配之后，在 `ldc.i4.0` 之前插入调用。它在第 3 个参数压入栈之前，修改第 2 个参数（`int v`）。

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

// 放在补丁类中  // [!code focus]
internal static int ModPotential(int original)  // [!code focus]
{  // [!code focus]
    return original * 2;  // [!code focus]
}  // [!code focus]
```

`Transpilers.EmitDelegate(func)` 是创建 call 指令的辅助方法，也可以传入 lambda。

::: details CodeInstruction.Call 的另一种写法
```cs
new CodeInstruction(OpCodes.Call, AccessTools.Method(
    typeof(ThisPatchClass), 
    nameof(ThisPatchClass.ModPotential)));
```
:::

## 完整补丁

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

现在获得的潜能翻倍。修改 `ModPotential()` 即可使用自己的公式。每项主能力的临时潜能上限是 `1000`。
