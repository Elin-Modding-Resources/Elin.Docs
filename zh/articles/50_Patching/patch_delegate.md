---
title: 特殊情况
author: DK
description: 给枚举器、委托和泛型方法打补丁。
date: 2024/11/27 04:00
tags: Guide/Patch/C#
---

# Harmony 补丁

本页介绍怎样给枚举器、委托和泛型方法打补丁。普通方法请先看[常用补丁](./normal_harmony.md)。官方文档介绍了 Harmony 的全部功能：

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## 枚举器

枚举器（enumerator）是返回 `IEnumerable<T>` 或 `IEnumerator`、并包含 `yield` 语句的方法。Unity 的协程也是枚举器。
```cs
public override IEnumerable<Status> Run()
{
    yield return Cancel();
}
```

它们在反编译器里看起来和普通方法一样，但编译器会把方法体移到一个隐藏嵌套类的 `MoveNext()` 方法里。直接给 `Run()` 打补丁，补丁只在创建枚举器时运行，此时方法体里的代码还没有执行。

### 打补丁

要给 `MoveNext()` 打补丁，就在 `[HarmonyPatch]` 特性里加上 `MethodType.Enumerator`：
```cs
[HarmonyPatch]
internal class RunPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(AI_Fuck), nameof(AI_Fuck.Run), MethodType.Enumerator)]
    internal static void OnRunMoveNext(bool __result)
    {
        // 枚举器结束时，__result 为 false
    }
}
```

`MoveNext()` 会被反复调用，每次执行到下一个 `yield` 为止。所以每个 `yield` 都会触发一次补丁，方法体执行到末尾时还会再触发一次。

## 委托

委托（delegate）是可以当作对象传递的一段代码，例如 `Action` 或 `Func<T>`。平时多以 lambda、匿名方法或局部方法的形式书写：
```cs
myArray.ForEach(item => item.DoSomething());
myList.Where(item => {
    // 在这里写代码
    return item.IsSomething();
});
var validated = myFiles.All(File.Exists);
```

`File.Exists` 是普通方法，可以照常打补丁。lambda 在源码里没有名字，所以要先查出编译器给它起的名字。

### Elin 中的代码片段

这段代码来自 `AI_Steal.Run`。它把一个委托赋给字段 `onProgressComplete`，游戏在偷窃进度完成时调用这个委托。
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

编译器会把每个 lambda 变成一个单独的方法。如果 lambda 用到了外层方法的局部变量（例如这里的 `chara`），这个方法就在名为 `<>c__DisplayClass` 加数字的隐藏嵌套类里。如果没有用到外部的任何东西，它在嵌套类 `<>c` 里。如果只用到了 `this` 的成员，它就在外层方法所在的类里。

要查出名字，就在反编译器里打开外层方法的 IL 代码。`AI_Steal.Run` 是枚举器，所以要看嵌套类里的 `MoveNext()`：
![movenext](./assets/move_next.png)

搜索 `onProgressComplete`，可以找到：
```cs:no-line-numbers
ldftn instance void AI_Steal/'<>c__DisplayClass9_0'::'<Run>b__3'()
newobj instance void System.Action::.ctor(object, native int)
stfld class System.Action Progress_Custom::onProgressComplete
```

赋给 `onProgressComplete` 的就是嵌套类 `<>c__DisplayClass9_0` 里的方法 `<Run>b__3`。打开这个方法，确认代码与上面的片段一致：
![nested](./assets/nested_dele.png)

### 打补丁

名字里的 `<Run>b__` 表示写在 `Run()` 里的 lambda。`DisplayClass9_0` 和 `b__3` 中的数字可能随游戏更新改变。`Run()` 里有多个 lambda 的名字包含这个片段，其中只有赋给 `onProgressComplete` 的那个调用 `Player.ModKarma()`，所以按这两个条件查找方法，不写完整的名字。

写一个名为 `TargetMethod()` 的特殊方法，或任意一个带 `[HarmonyTargetMethod]` 特性的方法，用它返回目标：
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
        // 在这里写代码
    }
}
```

`TargetMethod()` 检查 `AI_Steal` 的嵌套类里的每个方法。`CallsModKarma()` 读取方法的 IL 代码，如果方法调用了 `Player.ModKarma()`，就返回 `true`。要查找别的 lambda，请换成只有那个 lambda 满足的条件，例如它调用的某个方法、它的参数或返回类型。如果 lambda 就在外层方法所在的类里，请对这个类调用 `AccessTools.GetDeclaredMethods()`，不用查找嵌套类。

类上仍然要加一个空的 `[HarmonyPatch]`，这样 `PatchAll()` 才能找到它。这个类和类里的方法都不要再用 `[HarmonyPatch]` 指定目标，与 `TargetMethod()` 混用时 Harmony 会抛出异常。

::: warning 没有匹配或有多个匹配
`Single()` 要求正好有一个匹配。没有方法匹配时，它抛出 `Sequence contains no matching element`。有多个方法匹配时，它抛出 `Sequence contains more than one matching element`。两种情况下这个补丁类都不会生效，`PatchAll()` 也会中止，不再处理后面的补丁类。这时在反编译器中查看当前的方法，再修改条件。

`SelectMany()`、`Single()` 和 `Any()` 需要 `using System.Linq;`。
:::

## 泛型

`ToEnum<T>` 这样的泛型方法不能一次对所有类型打补丁。必须为 `T` 选定一个类型，否则 Harmony 会抛出异常。

假设目标是这个泛型方法：
```cs
static class ClassExtension
{
    public static T ToEnum<T>(this string value, bool ignoreCase = true);
}
```

要在 `T` 为 `Rarity` 时给 `ToEnum<T>(string, bool)` 打补丁，就把这个类型传给 `MakeGenericMethod`：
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
        // 在这里写代码
    }
}
```

`Rarity` 是枚举，属于值类型（`int` 和各种 struct 也是），所以补丁只对 `ToEnum<Rarity>` 生效。所有的类共用同一份编译后的代码。如果为某个类给泛型方法打补丁，`T` 是其他类时补丁也会运行。这时请在补丁里检查参数或 `__result`。
