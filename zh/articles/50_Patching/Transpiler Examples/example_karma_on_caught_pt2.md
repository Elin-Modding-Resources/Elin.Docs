---
title: "示例：被抓到才扣善恶值（下）"
author: DK
description: "Transpiler 示例：为犯罪是否被发现增加检定。"
date: 2024/12/5 22:00
tags: Guide/Transpiler
---

::: info
示例取自模组 `Lose Karma On Caught`，有改动。
:::

# 增加技能检定

[上篇](./example_karma_on_caught_pt1)移除了挖盗贼公会等犯罪行为扣善恶值的效果。本篇增加一次技能检定，判断玩家是否被抓到，被抓到时才扣善恶值。

## 目标方法

Elin 的偷窃已经有技能检定，用玩家的灵巧（DEX）加偷窃技能对抗目击者的感知（PER）。视线、偷窃的物品和目击者的身份也会影响结果：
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

玩家挖洞或挖掘 NPC 拥有的地块时（下文代码用 `Dwarf` 统称这两种行为），游戏调用 `TryWitnessCrime`，使用默认检定：4 格内的每个目击者都有固定 `10%` 的概率发现。行为进行期间会反复检定。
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

`onProgress` 是委托，编译器会把它的代码放进单独的方法，并自动生成名称。在两个类中，这个方法都是嵌套类（例如 `<>c__DisplayClass19_0`）中的 `<OnCreateProgress>b__1`。在反编译器中查找它的步骤见：

<LinkCard t="给委托打补丁" u="/zh/articles/50_Patching/patch_delegate#委托"/>

`<OnCreateProgress>b__` 表示写在 `OnCreateProgress()` 里的委托。名称中的数字可能随游戏更新改变。`OnCreateProgress()` 里有两个委托的名称包含这个片段，其中只有一个调用 `TryWitnessCrime`，所以要同时检查这两个条件：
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

::: warning 没有匹配或有多个匹配
`Single()` 要求正好有一个匹配。没有方法匹配时，它抛出 `Sequence contains no matching element`。有多个方法匹配时，它抛出 `Sequence contains more than one matching element`。两种情况下这个补丁类都不会生效，`PatchAll()` 也会中止，不再处理后面的补丁类。这时在反编译器中查看当前的方法，再修改条件。

`SelectMany()`、`Single()` 和 `Any()` 需要 `using System.Linq;`。
:::

## C#

我们要给 `TryWitnessCrime` 调用传入自定义的技能检定，并在玩家被抓到时扣善恶值。

用 C# 写出来是这样：
```cs
if (EClass._zone.IsCrime(owner, this)) {
    var caught = owner.pos.TryWitnessCrime(owner, funcWitness: ourCustomCheck);
    if (caught) {
        EClass.player.ModKarma(-1);
    }
} 
```

## 对照 C# 看 IL

原调用的 IL 指令如下（有省略）：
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

从最后一行开始往上看：
+ `pop`：移除栈顶的值，也就是没有使用的 `TryWitnessCrime` 返回值。
+ `callvirt`：调用 `Point.TryWitnessCrime`。
+ `ldnull`：最右边的参数 `Func<Chara, bool> funcWitness`，即自定义技能检定，因为参数按从左到右的顺序压入栈。默认为 `null`。
+ `ldc.i4.4`：压入 `int 4`，即第 3 个参数 `radius`，默认为 `4`。
+ `ldnull`：第 2 个参数 `Chara target`，默认为 `null`。
+ `ldfld class Chara AIAct::owner`：第 1 个参数 `Chara criminal`。
+ `ldfld class Point Card::pos`：隐藏的 `this` 参数，因为 `TryWitnessCrime` 是 `Point` 的非静态方法。

等同于：
```cs
bool _ = pos.TryWitnessCrime(owner, null, 4, null);
```

## 解决方法

简单的办法是把 `Point::TryWitnessCrime` 调用换成我们自己的方法：
```cs
ldfld class Point Card::pos
ldfld class Chara AIAct::owner
ldnull
ldc.i4.4
ldnull
call bool TryWitnessCustomCrime(class Point, class Chara, class Chara, int32, class Func<class Chara, bool>)
pop
```

`TryWitnessCustomCrime` 必须从栈上取走同样的值，并留下同类型的值：
+ 它是静态方法，没有隐藏的 `this`，所以栈上的 `Point` 实例成为它的第 1 个参数。
+ 下一条 `pop` 需要栈上有一个值，所以即使用不到，它也必须返回 `bool`。

## 实现

先写一个基本的 **`Transpiler`** 补丁。补丁类需要 `[HarmonyPatch]`，但不用在这个特性（Attribute）里写目标方法，因为 `TargetMethods()` 已经提供了。
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### 匹配

用 `MatchEndForward` 把游标放到 `callvirt Point::TryWitnessCrime` 这一行：
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Point), // [!code focus]
            nameof(Point.TryWitnessCrime)))) // [!code focus]
    .InstructionEnumeration();
```

### 替换调用

声明自己的方法，用玩家的挖掘技能对抗目击者的感知和视线：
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

匹配之后，用 `SetInstruction` 把这行 IL 换成对该方法的调用：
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

## 完整补丁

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

配合[上篇](./example_karma_on_caught_pt1)的补丁，玩家挖洞或挖掘 NPC 的地块时，只有目击者通过这项检定才会扣善恶值。行为进行期间会反复检定，所以一次行为可能多次扣善恶值。
