---
title: "例：見つかったときだけカルマが下がる（後編）"
author: DK
description: "Transpiler の例：犯罪が見つかるかどうかの判定を追加する方法"
date: 2024/12/5 22:00
tags: Guide/Transpiler
---

::: info
このページの例は、Mod `Lose Karma On Caught` のコードを一部変更したものです。
:::

# スキル判定の追加

[前編](./example_karma_on_caught_pt1)では、盗賊ギルドでの穴掘りや採掘などの犯罪行為で、カルマが下がらないようにしました。後編では、プレイヤーが見つかるかどうかを決めるスキル判定を追加し、見つかったときだけカルマを下げます。

## 対象メソッド

Elin の盗みには、すでにスキル判定があります。プレイヤーの器用（DEX）と窃盗スキルの合計を、目撃者の感覚（PER）と比べる判定です。視線、盗む物、目撃者が誰かも結果に影響します。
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

NPC の所有地で穴掘りや採掘をすると、ゲームはデフォルトの判定で `TryWitnessCrime` を呼び出します（以下のコードでは、この 2 つの行動をまとめて `Dwarf` と呼びます）。この判定では、4 マス以内の目撃者が、それぞれ一律 `10%` の確率で気づきます。判定は、行動の進行中に繰り返されます。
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

`onProgress` はデリゲートなので、コンパイラはそのコードを別のメソッドに入れ、名前を自動で生成します。どちらのクラスでも、`<>c__DisplayClass19_0` のようなネストされたクラスにある `<OnCreateProgress>b__1` がそのメソッドです。デコンパイラでこのメソッドを探す方法は、次のページを参照してください。

<LinkCard t="デリゲートにパッチを当てる" u="/ja/articles/50_Patching/patch_delegate#delegate"/>

`<OnCreateProgress>b__` は、`OnCreateProgress()` の中に書かれたデリゲートであることを示します。名前に含まれる数字は、ゲームの更新で変わることがあります。`OnCreateProgress()` には、名前に `<OnCreateProgress>b__` を含むデリゲートが 2 つあります。そのうち `TryWitnessCrime` を呼び出すのは 1 つだけなので、両方の条件を確認します。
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

::: warning 一致するメソッドがない場合と複数ある場合
`Single()` が値を返すのは、一致するメソッドがちょうど 1 つのときだけです。一致するメソッドがない場合は `Sequence contains no matching element`、複数ある場合は `Sequence contains more than one matching element` という例外を投げます。どちらの場合も、このパッチクラスは適用されません。`PatchAll()` も途中で止まるので、後に続くパッチクラスも適用されません。この例外が出たら、デコンパイラで現在のメソッドを確認し、条件を修正してください。

`SelectMany()`、`Single()`、`Any()` には `using System.Linq;` が必要です。
:::

## C#

`TryWitnessCrime` の呼び出しに独自のスキル判定を渡し、見つかった場合はプレイヤーのカルマを下げます。

C# で書くと、次のようになります。
```cs
if (EClass._zone.IsCrime(owner, this)) {
    var caught = owner.pos.TryWitnessCrime(owner, funcWitness: ourCustomCheck);
    if (caught) {
        EClass.player.ModKarma(-1);
    }
} 
```

## IL と C# の対応

元の呼び出しの IL 命令は、次のとおりです（一部省略）。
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

一番下の行から上に向かって読んでいきます。
+ `pop` は、スタックの一番上の値を取り除きます。この値は、使われていない `TryWitnessCrime` の戻り値です。
+ `callvirt` は、`Point.TryWitnessCrime` の呼び出しです。
+ `ldnull` は、一番右のパラメータ `Func<Chara, bool> funcWitness`、つまり独自のスキル判定です。引数は左から右の順に積まれるので、最後に積まれます。デフォルトは `null` です。
+ `ldc.i4.4` は、3 番目のパラメータ `radius` として `int 4` を積みます。デフォルトは `4` です。
+ `ldnull` は、2 番目のパラメータ `Chara target` です。デフォルトは `null` です。
+ `ldfld class Chara AIAct::owner` は、1 番目のパラメータ `Chara criminal` です。
+ `ldfld class Point Card::pos` は、隠れた引数 `this` です。`TryWitnessCrime` は `Point` の static でないメソッドなので、この引数があります。

これは、次のコードと同じです。
```cs
bool _ = pos.TryWitnessCrime(owner, null, 4, null);
```

## 解決方法

`Point::TryWitnessCrime` の呼び出しを、自分のメソッドの呼び出しに置き換えるのが簡単です。
```cs
ldfld class Point Card::pos
ldfld class Chara AIAct::owner
ldnull
ldc.i4.4
ldnull
call bool TryWitnessCustomCrime(class Point, class Chara, class Chara, int32, class Func<class Chara, bool>)
pop
```

`TryWitnessCustomCrime` は、スタックから同じ値を取り出し、同じ型の値をスタックに残す必要があります。
+ このメソッドは static で、隠れた `this` がありません。そのため、スタック上の `Point` インスタンスが 1 番目の引数になります。
+ 次の `pop` には、スタック上の値が 1 つ必要です。そのため、値を使わない場合でも `bool` を返さなければなりません。

## 実装

まず、基本的な **`Transpiler`** パッチを書きます。パッチクラスには `[HarmonyPatch]` が必要です。ただし、対象メソッドは `TargetMethods()` が返すので、このアトリビュート（属性）には指定しません。
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### 検索

`MatchEndForward` を使って、`callvirt Point::TryWitnessCrime` の行にカーソルを置きます。
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Point), // [!code focus]
            nameof(Point.TryWitnessCrime)))) // [!code focus]
    .InstructionEnumeration();
```

### 呼び出しの置き換え

自分のメソッドを宣言します。このメソッドは、目撃者の感覚と視線の有無から求めた値を、プレイヤーの採掘スキルと比べて判定します。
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

一致する命令が見つかったら、`SetInstruction` を使って、この IL の行を自分のメソッドの呼び出しに変更します。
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

## 完成したパッチ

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

[前編](./example_karma_on_caught_pt1)のパッチと組み合わせると、NPC の所有地での穴掘りと採掘では、目撃者がこの判定に成功したときだけカルマが下がるようになります。判定は行動の進行中に繰り返されるので、1 回の行動でカルマが 2 回以上下がることもあります。
