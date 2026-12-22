---
title: パート 3 - エンチャントの移植
author: Drakeny
description: Mod 制作の汎用チュートリアル - パート 3
date: 2024/12/10 12:13
tags: Guide/General
---

# パート 3 - エンチャントの移植

クラフトしたアイテムは材料のエンチャントを引き継ぎますが、引き継げるエンチャントには制限があるかもしれません。エンチャントの付いた種で銃をクラフトして、確かめてみます。

::: tip
材料はチートで用意すると時間を節約できます。私がよく使うツールは、[YK Testing Tool](https://steamcommunity.com/sharedfiles/filedetails/?id=3365678112) と [Unity Explorer](https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496&searchtext=unity) の 2 つです。Unity Explorer を使うと、ゲームの実行中にオブジェクトの中身を調べられます。このパートの最後で使います。
:::

遺伝子銃の材料を用意し、種にエンチャントが付いていることを確認します。私は次の種を使います。
![](./Assets/seed.png)

作業台で、材料をレシピに入れます。
![](./Assets/noenccraft.png)

完成品にエンチャントが付いていないので、すべてのエンチャントが引き継がれるわけではないとわかります。私は `Element` クラスを知っていたので、そうではないかと予想していました。使い慣れたデコンパイラか、私が公開している [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/) を開き、`Element` クラスを検索してください。プロパティの中に次のものがあります。

[IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec)

このプロパティを参照しているコードを読むと、クラフト時にこれらのエレメントが引き継がれるのは、完成品が食べ物、飲み物、種などの場合だけだとわかります。銃はツール（Tool）なので、何も引き継ぎません。

次は、アイテムがどこで、どのようにクラフトされるかを調べます。それがわかれば、パッチを当てられます。

## 対象のメソッドを探す

クラフトウィンドウの「製作」（Craft）ボタンは、どこかでクラフトのコードを呼び出しているはずです。UI ウィンドウのクラスを探すときは、名前に「Layer」を含むクラスを検索します。今回は [`LayerCraft`](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html) です。続いて、ボタンが何を呼び出すかを調べます。

ボタンが呼び出すのは [OnClickCraft](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a209d122805d09c7b140dccc89c9d047f) です。このメソッドは直接クラフトするのではなく、`AI_UseCrafter` を作成してプレイヤーキャラクターに渡すだけです。この名前を覚えておき、クラスの残りの部分を見ていきます。[RefreshProduct](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a2c6414e8cab7664c6aef5a050e70fff1) は、名前からは想像しにくいものの、`recipe.Craft()` を呼び出しています。

```cs
foreach (Recipe.Ingredient ingredient in recipe.ingredients)
{
    if (ingredient.thing != null)
    {
        list.Add(ingredient.thing);
    }
}
Thing thing = recipe.Craft(BlessedState.Normal, sound: false, list, null, model: true); // [!code focus]
thing.SetNum(inputNum.Num);
if (thing.sockets != null)
{
    thing.sockets.Clear();
}
```

そこから [`Recipe.Craft()`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipe.html#ac02871547f61b1b6ac605f8e32030463) をたどります。これは仮想メソッド（virtual、サブクラスでオーバーライドできるメソッド）です。参照元の 1 つに `AI_UseCrafter.Run()` があり、これは `OnClickCraft` に出てきた `AI_UseCrafter` と同じものです。方向は合っているので、小さな Postfix パッチ（元のメソッドの後に実行されるパッチ）で確かめます。

パッチは、Harmony に適用を指示しなければ実行されません。プラグインクラスにまだその処理がなければ、`Awake()` に追加してください。以降のパッチでは static の `Log` も使うので、ここで設定しておきます。

```cs
[BepInPlugin("your.unique.modguid", "My Elin Mod", "1.0.0")]
public class Plugin : BaseUnityPlugin
{
    internal static ManualLogSource Log; // using BepInEx.Logging; が必要

    private void Awake()
    {
        Log = Logger;
        new Harmony("your.unique.modguid").PatchAll(); // using HarmonyLib; が必要
    }

    // パート 2 の OnStartCore() はここに残す
}
```

続いてパッチを追加します。

```cs
[HarmonyPatch]
public class ItemCrafting
{
    [HarmonyPostfix, HarmonyPatch(typeof(Recipe), "Craft")]
    public static void Craft()
    {
        Plugin.Log.LogMessage("We crafting boys!"); // BepInEx のロガー
    }
}
```

ビルドしてゲームで銃をクラフトし、BepInEx コンソールを確認しても、何も表示されません。`Craft()` は仮想メソッドなので、サブクラスがオーバーライドしている可能性があります。その場合、`Recipe` に当てたパッチは実行されません。オーバーライドは [`RecipeCard.Craft`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipeCard.html#a90e5d744f49ca9e50e8912ef9fbd3f4c) の 1 つだけです。`typeof(Recipe)` を `typeof(RecipeCard)` に変えて、もう一度試します。

![We Crafting boys!](./Assets/found.png)

探していたのはこのメソッドです。次に、銃が本当にエンチャントを引き継いでいないことを確認し、そのうえで引き継ぐようにします。

::: info
`We crafting boys!` は複数回出力されます。そのうち 1 回は、実際にクラフトされたアイテムによるものです。残りは、クラフトウィンドウでの表示用に作られる「ゴースト」アイテムによるものです。
:::

## エンチャントを移植する

クラフトされたアイテムは `Craft()` の戻り値で、Harmony では `__result` として受け取れます。パッチの `[HarmonyPostfix, ...]` の行は残し、その下のメソッドを次のものに置き換えて、アイテムのすべてのエレメントをログに出力します。

```cs{1,5}
public static void Craft(Thing __result)
{
    foreach (int k in __result.elements.dict.Keys)
    {
        Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + __result.elements.dict[k].FullName);
    }
}
```

結果は次のとおりです。
![Confirmed](./Assets/notraitoncraft.png)

エンチャントが含まれていないので、自分で追加します。材料は引数 `List<Thing> ings` に入っています。必要なのは種だけです。種の見分け方は、公式の SourceCard スプレッドシートの `trait` 列でわかります。種の特性は `Seed` で、コードでは `TraitSeed` クラスにあたります。`TraitSeed` を持たない材料は飛ばし、見つかった内容をログに出力してから、エンチャントを銃にコピーします。このメソッドはゲーム内のすべてのレシピで実行されるので、完成品が遺伝子銃でなければ最初に return します。

```cs{1,3,7,15}
public static void Craft(Thing __result, List<Thing> ings) // List には using System.Collections.Generic; が必要
{
    if (__result.id != "gene_gun") return;

    ings.ForEach(x =>
    {
        if (x.trait is not TraitSeed) return;
        Plugin.Log.LogMessage("Ingredient: " + x.InspectName);

        foreach (int k in x.elements.dict.Keys)
        {
            Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + x.elements.dict[k].FullName);
            if (!__result.elements.dict.ContainsKey(k))
            {
                __result.elements.dict.Add(k, x.elements.dict[k]);
            }
        }
        Plugin.Log.LogMessage("---------------------");
    });
}
```

![Correct](./Assets/rightenc.png)
ログには正しい材料と正しいエレメントが表示され、エラーも出ていません。

![NoEnchant](./Assets/uinoenc.png)
クラフトした銃のツールチップには、まだエンチャントが表示されません。しかし、Unity Explorer で銃を調べると、エレメント 447 が入っていることを確認できます。
![inspecting gun](./Assets/ueinspect.png)

移植は成功です。残る作業は、エンチャントが表示されるように UI にパッチを当てることです。これは[パート 4](./part_4_fixing_ui) で行います。
