---
title: よく使うパッチ
author: DK
description: Harmony パッチの基本的な書き方
date: 2025/9/23 17:00
tags: Guide/Patch/C#
---

# Harmony パッチ

Harmony を使うと、ゲームのメソッドの前後で自分のメソッドを実行し、ゲームの動作を実行時に変更できます。すべての機能は公式ドキュメントで説明されています。

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

このページでは、Elin での例を使って、よく使う機能を説明します。

> 注：ここに載せているコードには、筆者個人の書き方が含まれていることがあります。

## パッチクラス

まず、パッチをまとめるパッチクラスを定義します。
```cs
using HarmonyLib;

[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    internal static void DropTwoEggsInstead()
    {
    }
}
```

次に、プラグインの `Awake()` メソッドでパッチを当てます。
```cs
private void Awake()
{
    new Harmony("your.unique.modguid").PatchAll();
}
```

`PatchAll()` は、DLL 内で `[HarmonyPatch]` アトリビュート（属性）が付いているすべてのクラスのパッチを当てます。アトリビュートを付けていないクラスのパッチは、自分で `Harmony.CreateAndPatchAll(typeof(MakeTwoEggsPatch))` を呼び出して当てます。

## 対象メソッド

パッチを当てたいメソッドが見つかったら、別の `[HarmonyPatch]` で、そのメソッドを対象に指定します。この例では、`Card.MakeEgg()` にパッチを当てて、卵を 1 個ではなく毎回 2 個落とすようにします。

対象メソッド：
```cs
class Card
{
    Thing MakeEgg(bool effect = true, 
                  int num = 1, 
                  bool addToZone = true, 
                  int fertChance = 20, 
                  BlessedState? state = null);
}
```

パッチ：
```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead()
    {
    }
}
```

パッチメソッドに付ける `[HarmonyPatch]` には、対象メソッドを宣言している型 `typeof(Card)` と、メソッド名 `nameof(Card.MakeEgg)` を渡します。パッチメソッドは `static` でなければなりません。パッチの種類をまだ指定していないので、この時点では何も起こりません。

::: tip
メソッド名は、`"MakeEgg"` のように文字列で書くこともできます。`nameof()` を使うと、対象メソッドの名前が変わったときにコンパイルエラーになるので、変更にすぐ気づけます。

`nameof()` を使えるのは、自分のコードから対象メソッドにアクセスできる場合だけです。private メソッドには文字列を使ってください。
:::

## パッチの種類

このページでは、2 種類のパッチを扱います。

### Prefix パッチ

Prefix パッチは、元のメソッドの前に実行されます。次のことができます。
* 元のメソッドに渡される引数を変更する。
* `false` を返して、元のメソッドをスキップする。
* 元のメソッドをスキップするときに、戻り値を自分で設定する。

パッチメソッドに `[HarmonyPrefix]` アトリビュートを付けます。元のメソッドの引数を読み取るには、名前と型が同じパラメータをパッチメソッドに追加します。型は、元の型の基底型でもかまいません。

次の例では、パラメータ `int num` を `1` から `2` に変更します。

```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPrefix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead(ref int num)
    {
        num = 2;
    }
}
```

`num` は、元のメソッドのパラメータ `int num` です。新しい値を代入するので、`ref` が必要です。`ref` を付けないと、パッチメソッド内のコピーが変わるだけです。

-----

Prefix パッチで元のメソッドをスキップすることもできます。次の例では、卵の代わりに税金請求書を落とします。

```cs
[HarmonyPatch]
internal class DropTaxBillPatch
{
    [HarmonyPrefix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static bool DropTaxBillInstead(Card __instance, bool effect, bool addToZone, ref Thing __result)
    {
        var bill = ThingGen.Create("bill_tax");
        __result = addToZone ? __instance.GiveBirth(bill, effect) : bill;
        return false;
    }
}
```

`false` を返すと、元のメソッドはスキップされます。`true` を返すと、元のメソッドは通常どおり実行されます。

`__instance` は、メソッドが呼び出されたオブジェクトです。ここでは、卵を産む `Card` を指します。`__result` は、呼び出し元が受け取る戻り値です。スキップした元のメソッドの処理は一切実行されないので、税金請求書をマップに置く処理はパッチに書く必要があります。`GiveBirth` は、`MakeEgg` が卵を置くときに使っているメソッドです。

### Postfix パッチ

Postfix パッチは、元のメソッドの後に実行されます。次のことができます。
* 元のメソッドの戻り値を読み取る、または変更する。
* 元のメソッドが終わった後にコードを実行する。
* 元のメソッドの引数を読み取る。

パッチメソッドに `[HarmonyPostfix]` アトリビュートを付けます。戻り値にアクセスするには、`__result` という名前のパラメータを追加し、型を元のメソッドの戻り値と同じにします。

次の Postfix パッチは、卵の数を `2` に設定します。

```cs
[HarmonyPatch]
internal class MakeTwoEggsPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTwoEggsInstead(Thing __result)
    {
        __result.SetNum(2);
    }
}
```

`__result` は、元のメソッドが返した卵です。`Thing` はクラスなので、`ref` がなくてもメンバーを変更できます。

この時点で、卵はすでにマップ上にあります。卵が同じマスにある卵のスタックにまとめられた場合、`__result` はもうマップ上に存在しないため、`SetNum(2)` を呼び出しても見た目には何も変わりません。Prefix の書き方は、どちらの場合にも有効です。

-----

Postfix パッチで戻り値を置き換えることもできます。
```cs
[HarmonyPatch]
internal class DropTaxBillPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeEgg))]
    internal static void DropTaxBillInstead(Card __instance, bool addToZone, ref Thing __result)
    {
        __result.Destroy();
        var bill = ThingGen.Create("bill_tax");
        __result = addToZone ? __instance.GiveBirth(bill, false) : bill;
    }
}
```

`__result` に新しい値を代入するには、型がクラスであっても `ref` が必要です。元のメソッドがすでに卵を落としているので、パッチはまずその卵を取り除きます。スタックにまとめられた卵は、マップに残ります。卵がまったく生まれないようにするには、Prefix の書き方を使ってください。

## 対象があいまいなパッチ

1 つのクラスに、同じ名前のメソッドが複数あることがあります。これをオーバーロードと呼びます。この場合は、型とメソッド名だけでは対象が 1 つに決まらず、パッチを当てるときに Harmony が `Ambiguous match` という例外を投げます。

たとえば、`Card` には `MakeFoodFrom(string)` と `MakeFoodFrom(Card, bool)` の両方があります。`[HarmonyPatch]` にパラメータの型を渡すと、どちらかを選べます。デフォルト値のあるパラメータも含めて、すべての型を並べてください。

```cs
[HarmonyPatch]
internal class MakeFoodPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(string))]
    internal static void MakeFoodFromString(string _id)
    {
        // ここに処理を書く
    }

    [HarmonyPostfix]
    [HarmonyPatch(typeof(Card), nameof(Card.MakeFoodFrom), typeof(Card), typeof(bool))]
    internal static void MakeFoodFromCard(Card c)
    {
        // ここに処理を書く
    }
}
```

ゲームの stable ブランチと nightly ブランチでパラメータが異なる場合は、[パッチ対象を探す](../5_Elin%20API/dynamic.md#パッチ対象を探す)を参照してください。
