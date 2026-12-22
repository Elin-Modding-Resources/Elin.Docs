---
title: "例：見つかったときだけカルマが下がる（前編）"
author: DK
description: "Transpiler の例：犯罪行為でカルマが下がらないようにする方法"
date: 2024/12/2 06:00
tags: Guide/Transpiler
---

::: info
このページの例は、Mod `Lose Karma On Caught` のコードを一部変更したものです。
:::

::: warning `Karma`
`karma`（カルマ）は、Elin で犯罪の度合いを表す値です。犯罪をするとプレイヤーのカルマが下がり、`0` を下回ると罪人になります。
:::

# カルマが下がらないようにする

メソッドの中で行われる、別のメソッドの呼び出しをスキップしたいことがあります。特定の位置に、自分のメソッドの呼び出しを追加したいこともあります。

これは、2 つの **`Prefix`** パッチで実現できます。1 つ目は対象メソッドの実行前に状態を設定し、2 つ目はその状態のときに `false` を返して呼び出しをスキップします。

この記事では、代わりに **`Transpiler`** を使います。

## 対象メソッド

最初の目標は、プレイヤーが盗賊ギルドで穴掘りや採掘をしても、カルマが下がらないようにすることです。これには、`TaskDig` と `TaskMine` の 2 つの行動が関係します。

どちらの行動も、完了時に次のコードを実行します。
```cs{5}
public override void OnProgressComplete()
{
    // ほかのコードは省略
    if (EClass._zone.IsCrime(owner, this)) {
        EClass.player.ModKarma(-1);
    }
    // ほかのコードは省略
}
```

現在のゾーンでこの行動（`TaskDig`/`TaskMine`）が犯罪とみなされる場合、プレイヤーのカルマが下がります。

`TaskMine` では、このコードは `OnProgressComplete()` に直接書かれています。`TaskDig` では、`OnProgressComplete()` の中で宣言されたローカル関数 `Dig(Point p)` に書かれています。コンパイラはローカル関数を別のメソッドに変換します。このメソッドの名前は `<OnProgressComplete>g__Dig|22_0` です。

名前のうち `g__Dig|` の部分は、ソースコードに由来します。`g__` はローカル関数であることを示し、`Dig` はその関数名です。`|` の後の数字はコンパイラが割り当てるもので、ゲームの更新で変わることがあります。そのため、`g__Dig|` を含む名前でメソッドを探します。ILSpy で完全な名前を見るには、言語の一覧で `IL with C#` を選択し、`TaskDig` を展開します。

## 回避策

`IsCrime()` に **`Prefix`** を当てて、2 番目の引数が `TaskDig` または `TaskMine` であるかどうかを確認する方法があります。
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

行動が `TaskDig` か `TaskMine` の場合は、結果を `false` に設定して元のメソッドをスキップするので、犯罪になりません。

## もう 1 つの回避策

盗みでもカルマが下がらないようにしたいとします。次のコードは、`AI_Steal.Run()` の一部です。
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

このコードは `IsCrime()` を確認していないので、代わりに `Player.ModKarma()` に **`Prefix`** を当てる必要があります。さらに、このデリゲートに **`Prefix`** と **`Postfix`** を当てて、デリゲートの実行中だけ `bool` の状態を設定します。

デリゲートは、別のメソッドにコンパイルされます。ここでは、ネストされたクラス `<>c__DisplayClass9_0` の `<Run>b__3` です。デリゲートは `Run()` の呼び出しから戻った後に実行されるため、`AI_Steal.Run()` 自体にパッチを当てても効果はありません。デコンパイラでこのようなメソッドを探す方法は、次のページを参照してください。

<LinkCard t="デリゲートにパッチを当てる" u="/ja/articles/50_Patching/patch_delegate#delegate"/>

`<Run>b__` は、`Run()` の中に書かれたデリゲートであることを示します。`DisplayClass9_0` と `b__3` の数字は、ゲームの更新で変わることがあります。`Run()` には、名前に `<Run>b__` を含むデリゲートが複数あります。そのうち `Player.ModKarma()` を呼び出すのは 1 つだけなので、両方の条件を確認します。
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

::: warning 一致するメソッドがない場合と複数ある場合
`Single()` が値を返すのは、一致するメソッドがちょうど 1 つのときだけです。一致するメソッドがない場合は `Sequence contains no matching element`、複数ある場合は `Sequence contains more than one matching element` という例外を投げます。どちらの場合も、このパッチクラスは適用されません。`PatchAll()` も途中で止まるので、後に続くパッチクラスも適用されません。この例外が出たら、デコンパイラで現在のメソッドを確認し、条件を修正してください。

`SelectMany()`、`Single()`、`Any()` には `using System.Linq;` が必要です。
:::

## Transpiler を使う方法

ここまでの回避策だけで、パッチがいくつも必要です。コードがさらに複雑になると、必要なパッチも増えます。**`Transpiler`** なら、3 つの行動をすべて同じ方法で処理できます。

### IL と C# の対応

これらの行動がどれも `Player.ModKarma()` を呼び出すことは、すでにわかっています。あとは、この呼び出しの IL 命令を見つけて、削除するか、別の処理に置き換えるだけです。

この呼び出しの IL 命令は、次のとおりです。
```cs:no-line-numbers
// EClass.player.ModKarma(-1);
call class Player EClass::get_player()
ldc.i4.m1
callvirt instance void Player::ModKarma(int32)
```

最初の命令は、プロパティ `EClass.player` の getter メソッドを呼び出し、`Player` インスタンスをスタックに積みます。`ModKarma` は static ではないので、このインスタンスが隠れた 1 番目の引数 `this` として必要です。

次の命令は **load constant 4-byte-int (int32) of minus 1** という意味で、定数 `int -1` を 2 番目の引数としてスタックに積みます。

インスタンスと引数がスタックに積まれた状態で、最後の命令が `ModKarma(-1)` を呼び出します。

### 解決方法

`callvirt instance void Player::ModKarma(int32)` が実行される時点で、スタックには `Player` インスタンスと `int -1` の 2 つの値があります。呼び出しだけを削除すると、2 つの値が残ってスタックのバランスが崩れるので、値も取り除く必要があります。

```cs:no-line-numbers
call class Player EClass::get_player()
ldc.i4.m1
pop // <- int -1 を取り除く
pop // <- Player インスタンスを取り除く
```

## 実装

まず、`[HarmonyTargetMethods]` アトリビュート（属性）か、特別なメソッド名 `TargetMethods()` を使って、複数のメソッドにパッチを当てます。
```cs
// パッチクラスの中に書く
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

次に、**`Transpiler`** パッチを書きます。パッチクラスには、ここでも `[HarmonyPatch]` が必要です。ただし、対象メソッドは `TargetMethods()` が返すので、このアトリビュートには指定しません。
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions)
{
    return new CodeMatcher(instructions)
        .InstructionEnumeration();
}
```

### 検索

`CodeMatcher` を使って、目的の IL 命令を見つけます。
```cs
return new CodeMatcher(instructions)
    .MatchEndForward( // [!code focus]
        new CodeMatch(OpCodes.Callvirt, AccessTools.Method( // [!code focus]
            typeof(Player), // [!code focus]
            nameof(Player.ModKarma)))) // [!code focus]
    .InstructionEnumeration();
```

このコードは、次の命令に一致します。
```cs
callvirt instance void Player::ModKarma(int32)
```

### 削除と Pop

一致した命令を削除し、スタックのバランスを保つために `Pop` を 2 つ挿入します。盗みのデリゲートは `ModKarma()` を 2 か所で呼び出すので、これらの手順を `Repeat()` に入れて、一致した箇所ごとに実行します。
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

## 完成したパッチ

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

これで、3 つの行動すべてから `Player.ModKarma()` の呼び出しがなくなります。ほかの行動も対象にするには、そのメソッドを `TargetMethods()` に追加します。

[後編](./example_karma_on_caught_pt2)では、穴掘りと採掘でカルマが下がる処理を改めて追加します。ただし、カルマが下がるのは、プレイヤーが目撃者に見つかったときだけです。
