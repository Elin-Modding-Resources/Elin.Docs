---
title: CodeMatcher
author: DK
description: Transpiler パッチで CodeMatcher を使って IL 命令を検索、編集する方法
date: 2024/11/27 01:01
tags: Guide/Transpiler
---

# CodeMatcher

`Transpiler` パッチでは、まず IL 命令の中から変更する位置を見つける必要があります。`CodeMatcher` は、この検索を行い、見つけた位置にカーソルを置きます。基本的な使い方は、次のページを参照してください。

<LinkCard t="HarmonyX, CodeMatcher" u="https://github.com/BepInEx/HarmonyX/wiki/Transpiler-helpers#codematcher"/>

## 検索方向

検索は**現在の位置から**始まり、その位置の命令も対象に含まれます。
+ `MatchStartForward()` と `MatchEndForward()` は、メソッドの末尾に向かって検索します。
+ `MatchStartBackwards()` と `MatchEndBackwards()` は、メソッドの先頭に向かって検索します。

最初の位置は `0`（先頭の命令）で、一致する命令が見つかると、その位置に移動します。メソッドの末尾から検索するには、先に `End()` を呼び出します。呼び出さずに先頭に向かって検索しても、位置 `0` より前には検索できる命令がありません。

## 先頭/末尾

`MatchStart` で始まるメソッドは、一致した命令のうち、最初の命令にカーソルを置きます。`MatchEnd` で始まるメソッドは、最後の命令にカーソルを置きます。
```cs{1,4}
ldc.i4.5 // <- MatchStartForward()
div
sub
ldc.i4.1 // <- MatchEndForward()
```

`Advance(n)` を使うと、オフセットを指定してカーソルを移動することもできます。

## CodeMatch

検索する IL 命令は、一連の `CodeMatch` で指定します。各命令にはオペコード（opcode）が 1 つあり、オペランド（operand）が付くこともあります。
```cs
// オペコードだけで照合する
new CodeMatch(OpCodes.Call);
// オペコードとオペランドで照合する
new CodeMatch(OpCodes.Call, methodInfo);
// 条件を判定する関数で照合する
new CodeMatch(o => o.opcode == OpCodes.Call && 
                   o.operand.ToString().Contains(methodName));
```

::: warning 一致する命令がない場合
一致する命令がないと、カーソルはメソッドの範囲外に移動します。その後で `SetInstruction()` や `RemoveInstruction()` を呼び出すと、`ArgumentOutOfRangeException` が発生します。一方、末尾に向かう検索が失敗した後に `InsertAndAdvance()` を呼び出すと、命令がメソッドの末尾の後ろに追加されます。ゲームの更新で対象メソッドが変わると、この状態になることがあります。

検索の後に `ThrowIfInvalid()` を追加すると、原因のわかりやすいエラーメッセージが得られます。
```cs
.ThrowIfInvalid("cannot find the target call")
```
:::

## 命令

`CodeInstruction` で、独自の IL 命令を作成します。
```cs
new CodeInstruction(OpCodes.Call, myMethodInfo);
```

## 分岐

`Br`、`Brfalse`、`Brtrue` などの IL の分岐を追加するには、`CodeMatcher` のコンストラクタに `ILGenerator` を渡します。Transpiler メソッドのパラメータに追加すると、Harmony が `ILGenerator` を渡してくれます。
```cs
internal static IEnumerable<CodeInstruction> Transpiler(
    IEnumerable<CodeInstruction> instructions, ILGenerator generator)
{
    return new CodeMatcher(instructions, generator)
        .InstructionEnumeration();
}
```

::: warning NullReferenceException
`ILGenerator` を渡していない場合、`CreateLabel()` や `InsertBranch()` など、ラベルや分岐を作成するメソッドは `NullReferenceException` を投げます。
:::

### ラベルの作成

ラベルは、分岐のジャンプ先になる命令を示します。現在のカーソル位置にラベルを作成するには、次のようにします。
```cs
return new CodeMatcher(instructions, generator)
    .CreateLabel(out var label) // [!code focus]
    .InstructionEnumeration();
```

### ラベルの使用

先にラベルを作成してから、分岐命令で使います。分岐とジャンプ先が別の場所にある場合は、まずジャンプ先を検索してラベルを作成し、次に分岐を入れる場所を検索します。2 回目の検索はジャンプ先から始まるので、分岐を入れる場所がジャンプ先より前にある場合は、検索の前に `Start()` を呼び出します。

次の例では、`PCC.Build(PCCState, bool)` にパッチを当てます。`RebuildSprites` は、`PCC` を受け取って `bool` を返す static メソッドです。`false` を返すと、分岐がラベルにジャンプし、元のコードが続けて実行されます。`true` を返すと、`Ret` でメソッドが終了します。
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

### 分岐の検索

デコンパイラでは、分岐命令が短い形式で表示されることがあります。
```cs
brtrue.s
brfalse.s
br.s
```

Harmony は、Transpiler に命令を渡す前に、これらを長い形式の `brtrue`、`brfalse`、`br` に置き換えます。そのため、`CodeMatch` には `OpCodes.Brtrue` のように長い形式を書いてください。
