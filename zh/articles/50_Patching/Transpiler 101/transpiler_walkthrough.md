---
title: Transpiler 入门
author: DK
description: 用 Harmony 的 transpiler 补丁修改方法的 IL 指令。
date: 2024/11/27 01:00
tags: Guide/Transpiler
---

# Harmony Transpiler

阅读本文需要了解补丁的基础知识：

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## Transpiler 的作用

构建插件时，C# 代码会编译成 IL 指令，也就是 .NET 运行时执行的底层指令。游戏的方法也以这种形式保存在 `Elin.dll` 中。

`Transpiler` 补丁接收一个方法的 IL 指令，返回修改后的指令。用它可以在方法内的任意位置修改、删除或插入代码。

transpiler 方法在打补丁时运行，例如调用 `Harmony.PatchAll()` 时。游戏每次调用目标方法时，不会再运行它。

## 什么时候使用 Transpiler

要修改的行为在方法中间，或者只是其中一行代码时，使用 transpiler。`Prefix` 和 `Postfix` 只能在整个方法之前或之后运行。

也有一些变通办法：
+ 用 `Prefix` 跳过原方法，并重写整个方法。
+ 用一个 `Prefix` 设置状态，再给方法中间调用的另一个方法加 `Prefix`，在其中检查这个状态。
+ 用 `Postfix` 重做方法的一部分。

这些办法能用，但重写的方法要跟着游戏的改动更新，共享状态也会随着代码增多变得难以理清。

## 补丁

`Transpiler` 补丁的声明方式和其他补丁基本相同，区别是补丁方法要用 `IEnumerable<CodeInstruction>` 参数接收 IL 指令，并返回 `IEnumerable<CodeInstruction>`：
```cs
// 写在补丁类中
[HarmonyTranspiler]
[HarmonyPatch(typeof(CertainClass), nameof(CertainClass.CertainMethod))]
internal static IEnumerable<CodeInstruction> OnCertainMethodIl(
    IEnumerable<CodeInstruction> instructions)
{
    // 不做修改，只输出指令
    instructions.Do(Debug.Log);
    // 返回原来的指令
    return instructions;
}
```

方法名为 `Transpiler()` 时，可以省略 `[HarmonyTranspiler]` 特性（Attribute）。

## 调用约定

IL 指令通过**栈**传递值：一条指令把值压入栈，后面的指令再把值取走。

调用方法时，参数按从左到右的顺序压入栈。非静态方法会先压入类的实例（`this`），作为隐藏参数，因此其余参数的序号都加 `1`。调用会取走全部参数，如果有返回值，就把返回值留在栈上。

## 栈平衡

修改后的指令必须保持栈平衡：每个压入栈的值都要被使用或移除。否则即使逻辑看起来正确，Harmony 也会在打补丁时抛出 `IL Compile Error`。

例如，你把一条方法调用换成了跳转到方法末尾的无条件跳转。这次调用的参数已经压入栈，现在没有指令取走它们，补丁就会失败。应先用 `pop` 移除这些参数，再跳转。

## Code Matcher

`CodeMatcher` 是在 transpiler 中查找和编辑 IL 指令的工具类，见 [CodeMatcher](./codematcher)。

## 代码示例

以下文章逐步编写一个 transpiler：
+ [跳过方法调用](../Transpiler%20Examples/example_karma_on_caught_pt1)
+ [替换方法调用](../Transpiler%20Examples/example_karma_on_caught_pt2)
+ [修改参数](../Transpiler%20Examples/example_succubus_potential)

我自己的模组也使用了 transpiler：

<LinkCard t="gottyduke/Elin.Plugins" u="https://github.com/gottyduke/Elin.Plugins"/>
