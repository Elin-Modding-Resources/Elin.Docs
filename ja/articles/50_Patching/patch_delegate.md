---
title: 特殊なケース
author: DK
description: 列挙子、デリゲート、ジェネリックメソッドにパッチを当てる方法
date: 2024/11/27 04:00
tags: Guide/Patch/C#
---

# Harmony パッチ

このページでは、列挙子、デリゲート、ジェネリックメソッドにパッチを当てる方法を説明します。通常のメソッドについては、先に[よく使うパッチ](./normal_harmony.md)を読んでください。Harmony のすべての機能は、公式ドキュメントで説明されています。

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## 列挙子

ここでいう列挙子（enumerator）は、`IEnumerable<T>` または `IEnumerator` を返し、`yield` 文を含むメソッドのことです。Unity のコルーチンも列挙子です。
```cs
public override IEnumerable<Status> Run()
{
    yield return Cancel();
}
```

デコンパイラでは通常のメソッドと同じように見えますが、メソッドの本体は、コンパイラによって、ネストされた隠しクラスの `MoveNext()` メソッドに移されています。`Run()` に通常のパッチを当てると、パッチは列挙子が作成されるときにだけ実行されます。その時点では、本体のコードはまだ実行されていません。

### パッチを当てる

`MoveNext()` にパッチを当てるには、`[HarmonyPatch]` アトリビュート（属性）に `MethodType.Enumerator` を渡します。
```cs
[HarmonyPatch]
internal class RunPatch
{
    [HarmonyPostfix]
    [HarmonyPatch(typeof(AI_Fuck), nameof(AI_Fuck.Run), MethodType.Enumerator)]
    internal static void OnRunMoveNext(bool __result)
    {
        // 列挙子が終了したとき、__result は false になる
    }
}
```

`MoveNext()` は繰り返し呼び出され、呼び出しのたびに次の `yield` まで本体を実行します。そのため、パッチは `yield` ごとに 1 回実行され、本体が末尾に達したときにもう 1 回実行されます。

## デリゲート {#delegate}

デリゲート（delegate）は、`Action` や `Func<T>` のように、オブジェクトとして受け渡しできるコードです。多くの場合、ラムダ式、匿名メソッド、ローカル関数として書きます。
```cs
myArray.ForEach(item => item.DoSomething());
myList.Where(item => {
    // ここに処理を書く
    return item.IsSomething();
});
var validated = myFiles.All(File.Exists);
```

`File.Exists` は通常のメソッドなので、普通にパッチを当てられます。ラムダ式はソースコード上に名前がないため、コンパイラが付けた名前を調べる必要があります。

### Elin のコード例

次のコードは `AI_Steal.Run` の一部で、フィールド `onProgressComplete` にデリゲートを代入しています。盗みの進行が完了すると、ゲームがこのデリゲートを呼び出します。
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

コンパイラは、ラムダ式をそれぞれ独立したメソッドに変換します。ラムダ式が外側のメソッドのローカル変数（ここでは `chara` など）を使っている場合、変換後のメソッドは、`<>c__DisplayClass` に数字が続く名前の、ネストされた隠しクラスに入ります。外側のものを何も使っていない場合は、ネストされたクラス `<>c` に入ります。`this` のメンバーだけを使っている場合は、外側のメソッドと同じクラスに入ります。

名前を調べるには、デコンパイラで外側のメソッドの IL コードを開きます。`AI_Steal.Run` は列挙子なので、ネストされたクラスの `MoveNext()` を開きます。
![movenext](./assets/move_next.png)

`onProgressComplete` を検索すると、次のコードが見つかります。
```cs:no-line-numbers
ldftn instance void AI_Steal/'<>c__DisplayClass9_0'::'<Run>b__3'()
newobj instance void System.Action::.ctor(object, native int)
stfld class System.Action Progress_Custom::onProgressComplete
```

`onProgressComplete` に代入されているのは、ネストされたクラス `<>c__DisplayClass9_0` のメソッド `<Run>b__3` です。このメソッドを開いて、コードが上の例と一致することを確認します。
![nested](./assets/nested_dele.png)

### パッチを当てる

名前のうち `<Run>b__` の部分は、`Run()` の中に書かれたラムダ式であることを示します。`DisplayClass9_0` と `b__3` の数字は、ゲームの更新で変わることがあります。`Run()` には、名前に `<Run>b__` を含むラムダ式が複数あります。そのうち `Player.ModKarma()` を呼び出すのは、`onProgressComplete` に代入されているものだけです。そのため、完全な名前は書かずに、この 2 つの条件でメソッドを探します。

`TargetMethod()` という名前の特別なメソッドか、`[HarmonyTargetMethod]` アトリビュートを付けた任意のメソッドで、対象のメソッドを返します。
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
        // ここに処理を書く
    }
}
```

`TargetMethod()` は、`AI_Steal` のネストされたクラスにあるメソッドをすべて確認します。`CallsModKarma()` は、メソッドの IL コードを読み取り、そのメソッドが `Player.ModKarma()` を呼び出していれば `true` を返します。別のラムダ式を探すときは、呼び出しているメソッド、パラメータ、戻り値の型など、そのラムダ式だけに当てはまる条件を使ってください。ラムダ式が外側のメソッドと同じクラスに入っている場合は、ネストされたクラスを探す代わりに、そのクラスに対して `AccessTools.GetDeclaredMethods()` を呼び出します。

`PatchAll()` がこのクラスを見つけられるように、クラスには引数のない `[HarmonyPatch]` を付けておきます。このクラスでは、クラスにもメソッドにも、`[HarmonyPatch]` で対象を指定しないでください。`TargetMethod()` と併用すると、Harmony が例外を投げます。

::: warning 一致するメソッドがない場合と複数ある場合
`Single()` が値を返すのは、一致するメソッドがちょうど 1 つのときだけです。一致するメソッドがない場合は `Sequence contains no matching element`、複数ある場合は `Sequence contains more than one matching element` という例外を投げます。どちらの場合も、このパッチクラスは適用されません。`PatchAll()` も途中で止まるので、後に続くパッチクラスも適用されません。この例外が出たら、デコンパイラで現在のメソッドを確認し、条件を修正してください。

`SelectMany()`、`Single()`、`Any()` には `using System.Linq;` が必要です。
:::

## ジェネリック

`ToEnum<T>` のようなジェネリックメソッドでは、すべての型にまとめてパッチを当てることはできません。`T` の型を 1 つ選ぶ必要があり、選ばないと Harmony が例外を投げます。

次のジェネリックメソッドを対象にするとします。
```cs
static class ClassExtension
{
    public static T ToEnum<T>(this string value, bool ignoreCase = true);
}
```

`T` が `Rarity` のときの `ToEnum<T>(string, bool)` にパッチを当てるには、その型を `MakeGenericMethod` に渡します。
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
        // ここに処理を書く
    }
}
```

`Rarity` は列挙型で、`int` や構造体と同じ値型なので、パッチは `ToEnum<Rarity>` にだけ適用されます。`T` がクラスの場合は、コンパイル済みのコードがすべてのクラスで共有されます。あるクラスを指定してジェネリックメソッドにパッチを当てると、`T` が別のクラスのときにもパッチが実行されます。その場合は、パッチの中で引数や `__result` を確認してください。
