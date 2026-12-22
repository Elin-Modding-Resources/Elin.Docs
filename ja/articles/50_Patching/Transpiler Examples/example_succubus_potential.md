---
title: "例：サキュバスの潜在能力"
author: DK
description: "Transpiler の例：サキュバスがほかのキャラクターと寝たときに得る潜在能力を変更する方法"
date: 2024/11/27 02:01
tags: Guide/Transpiler
---

# サキュバスの潜在能力を変更する

フィート「月夜の眷属」（エレメント `1216`）を持つキャラクターは、ほかのキャラクターと寝ると、一時的な潜在能力を得ます。この量を変更したいとします。該当するメソッドは次のとおりです。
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

このメソッドは、相手の主能力を高いものから順に調べ、自分の値を上回る主能力が最初に見つかったところで、その主能力の潜在能力を増やします。

`SuccubusExp` は、`AI_Fuck.Finish()` の中で宣言されたローカル関数です。コンパイラは、これを `<Finish>g__SuccubusExp|30_1` という名前の別のメソッドに変換します。

## C#

得られる潜在能力は、次の式で計算されます。
```cs:no-line-numbers
Mathf.Min(
    EClass.rnd(item.ValueWithoutLink - c.elements.ValueWithoutLink(item.id) / 5), 
    (variation == Variation.MotherMilk) ? 100 : 500)
```

この値に倍率をかけるには、メソッド全体を書き直して式を変更する方法もあります。Transpiler なら、呼び出しを 1 つ挿入するだけで済みます。

## IL と C# の対応

デコンパイラの C# 表示では、このメソッドは `Finish()` の中にしか表示されません。ILSpy で IL 命令を見るには、言語の一覧で `IL with C#` を選択し、`AI_Fuck` を展開して、名前に `g__SuccubusExp|` を含むメソッドを開きます。次の一覧では、ほかのメンバーを省略しています。
```txt:no-line-numbers{3}
AI_Fuck
  <Finish>g__StaminaCost|30_0(Chara, Chara) : int
  <Finish>g__SuccubusExp|30_1(Chara, Chara) : void  // <- これを開く
  Finish() : void
  ShouldAllyAttack(Chara) : bool
```

名前のうち `g__SuccubusExp|` の部分は、ソースコードに由来します。`g__` はローカル関数であることを示し、`SuccubusExp` はその関数名です。`|` の後の数字はコンパイラが割り当てるもので、ゲームの更新で変わることがあります。

C# のコメントを手がかりに、次の命令を見つけます。
```cs:no-line-numbers
// ほかのコードは省略
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
callvirt instance class Element ElementContainer::ModTempPotential(int32, int32, int32)
```

これは、`c.elements.ModTempPotential(int ele, int v, int threshMsg = 0)` の呼び出しです。1 番目の引数は `item.id`、2 番目は得られる値、3 番目はデフォルト値の `0` です。

## 呼び出し規約

呼び出し規約の詳細は、[Transpiler 入門](../Transpiler%20101/transpiler_walkthrough#呼び出し規約)を参照してください。

`ModTempPotential(int ele, int v, int threshMsg = 0)` が呼び出される時点で、スタックには 4 つの引数があります。

|インデックス|名前|型|値|
|-|-|-|-|
|3|threshMsg|int32|`0`|
|2|v|int32|計算結果|
|1|ele|int32|`item.id`|
|0|`this`|ElementContainer|`c.elements`|

呼び出しの 1 つ上の IL の行は `ldc.i4.0` です。これは **load constant 4-byte-int (int32) of 0** という意味で、3 番目の引数 `int threshMsg = 0` に対応します。
```cs:no-line-numbers
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
```

さらに上の行は、`Mathf.Min()` の呼び出しです。その戻り値は、2 番目の引数 `int v` としてスタックに残ります。

変更したいのは、この値です。`ModTempPotential()` がスタックから取り出す前に変更する必要があります。

## 解決方法

自分のメソッドの呼び出しを挿入します。このメソッドは、元の値を受け取り、変更後の値を返します。

変更後の IL 命令は、次のようになります。
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
// この時点で、v はスタックの一番上にある
// <- ここに呼び出しを挿入する。v はスタックから取り出される
// 変更後の v が返され、スタックの一番上に置かれる
ldc.i4.0
```

自分のメソッドは、次のとおりです。
```cs
static int ModPotential(int original) 
{
    return original * 2;
}
```

::: warning static メソッド
必ず static メソッドにしてください。static メソッドには、隠れた引数 `this` が必要ありません。
:::

## 実装

まず、基本的な **`Transpiler`** パッチを宣言します。`TargetMethod()` は、名前に `g__SuccubusExp|` を含むメソッドを探すので、数字が変わっても対象を見つけられます。
```cs
// パッチクラスの中に書く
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

パッチクラスには `[HarmonyPatch]` が必要です。ただし、対象メソッドは `TargetMethod()` が返すので、このアトリビュート（属性）には指定しません。

::: warning 一致するメソッドがない場合と複数ある場合
`Single()` が値を返すのは、一致するメソッドがちょうど 1 つのときだけです。一致するメソッドがない場合は `Sequence contains no matching element`、複数ある場合は `Sequence contains more than one matching element` という例外を投げます。どちらの場合も、このパッチクラスは適用されません。`PatchAll()` も途中で止まるので、後に続くパッチクラスも適用されません。この例外が出たら、デコンパイラで現在のメソッドを確認し、条件を修正してください。

`Single()` には `using System.Linq;` が必要です。
:::

### 検索

変更する位置はすでにわかっているので、`CodeMatcher` を使ってその行を見つけます。`Mathf.Min` には複数のオーバーロードがあるので、`AccessTools.Method` にはパラメータの型も渡します。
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

このコードは、次の命令に一致します。
```cs
call int32 [UnityEngine.CoreModule]UnityEngine.Mathf::Min(int32, int32)
ldc.i4.0
```

`MatchEndForward()` は、`ldc.i4.0` の行にカーソルを置きます。

### 呼び出し

一致する命令が見つかったら、`ldc.i4.0` の行の前に呼び出しを挿入します。この呼び出しは、3 番目の引数がスタックに積まれる前に、2 番目の引数（`int v`）を変更します。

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

// パッチクラスの中に書く  // [!code focus]
internal static int ModPotential(int original)  // [!code focus]
{  // [!code focus]
    return original * 2;  // [!code focus]
}  // [!code focus]
```

`Transpilers.EmitDelegate(func)` は、call 命令を作成するヘルパーメソッドです。ラムダ式も渡せます。

::: details CodeInstruction.Call の別の書き方
```cs
new CodeInstruction(OpCodes.Call, AccessTools.Method(
    typeof(ThisPatchClass), 
    nameof(ThisPatchClass.ModPotential)));
```
:::

## 完成したパッチ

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

これで、得られる潜在能力が 2 倍になります。独自の式を使うには、`ModPotential()` を変更します。一時的な潜在能力の上限は、主能力ごとに `1000` です。
