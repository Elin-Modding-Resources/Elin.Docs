---
title: パート 5 - カスタム特性と機能
author: Drakeny
description: Mod 制作の汎用チュートリアル - パート 5
date: 2024/12/15 22:20
tags: Guide/General
---

# パート 5 - カスタム特性と機能

最後のパートでは、銃を撃てるようにします。対象が植物かどうかを確認し、銃に入っているエンチャントを付けます。最後に、効果音とエフェクトを追加します。

## 新しい特性を作る

特性（Trait）は、アイテムの動作を決めるクラスです。特性の名前を付けた新しい .cs ファイル `TraitGeneGun.cs` を作成し、同じ名前のクラスを書きます。銃はツールで、ツールはスタックできないため、`TraitTool` を継承させます。

```cs
class TraitGeneGun : TraitTool
{
}
```

次に Thing シートを開き、`gene_gun` の `trait` 列に `GeneGun` と記入します。先頭の「Trait」は書きません。

## 機能を追加する

`Card`、`Thing`、`Trait` など、これまで扱ってきたものの基底クラスを読むことをおすすめします。ゲームの仕組みのかなりの部分がわかります。今回オーバーライドするメソッドは `Trait` にあります。

```cs
public override void TrySetHeldAct(ActPlan p)
```

このメソッドは、アイテムを手に持っているときに使えるアクションを追加します。まず、対象が成長するもの、つまり `GrowSystem` を持つものであることを確認します。また、銃は自分の領地でだけ使えるようにします。

```cs
class TraitGeneGun : TraitTool
{
    public override void TrySetHeldAct(ActPlan p)
    {
        if (p.pos.cell.growth == null || !EClass._zone.IsPCFaction) return;
    }
}
```

続いて、この行の下に [TrySetAct()](https://elin-modding-resources.github.io/Elin-Decompiled/classActPlan.html#ae4547e83c1eaea57c11c2991b0752987) でアクション本体を追加します。この段階でもゲーム内でテストできるように、いまは銃を消滅させるだけのアクションにします。

```cs
p.TrySetAct("Shoot Gene", delegate
{
    if (owner.c_charges <= 0) // アイテムにチャージを設定していないので、デフォルトで 0
    {
        EClass.pc.Say("spellbookCrumble", owner);
        owner.Destroy();
    }
    return false;
}, this.owner, CursorSystem.IconRange, 1);
```

銃を手に持ち、隣にある木を指します。

![Shoot!](Assets/shoot.png)
![Begone](Assets/dispose.png)

次に、対象にエンチャントを付けます。植物のエンチャントは、植えたときの種に保存されています。そのため、種から育てたものではない植物には、エンチャントを保存する場所がありません。`growth` を確認する代わりに、`TryGetPlant` で種を取得し、種がなければ return します。そのあと、対象に付いている食べ物の特性を取り除き、銃の特性を追加します。`TrySetHeldAct` の中身は次のようになります。

```cs
Thing targetPlant = p.pos.cell.TryGetPlant()?.seed;
if (targetPlant == null || !EClass._zone.IsPCFaction) return;
Thing gun = owner.Thing;

p.TrySetAct("Shoot Gene", delegate
{
    foreach (int k in targetPlant.elements.dict.Keys.ToList()) // ToList には using System.Linq; が必要
    {
        if (targetPlant.elements.dict[k].IsFoodTrait)
        {
            targetPlant.elements.dict.Remove(k);
        }
    }
    foreach (int k in gun.elements.dict.Keys)
    {
        if (gun.elements.dict[k].IsFoodTrait)
        {
            targetPlant.elements.dict.Add(k, gun.elements.dict[k]);
        }
    }

    if (owner.c_charges <= 0)
    {
        EClass.pc.Say("spellbookCrumble", owner);
        owner.Destroy();
    }
    return false;
}, this.owner, CursorSystem.IconRange, 1);
```

1 つ目のループの `ToList()` は省略しないでください。ディクショナリのキーをそのままループしながら要素を削除すると、例外が発生します。

銃をテストするために、この立派な +20 の林檎の木を犠牲にします。

::: tip 植えた種を調べる
画像では、すでに植えて育った木の種を調べています。Elin 本体ではできない操作で、[FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733) の機能です。
:::

|             使用前             |            使用後             |
| :----------------------------: | :---------------------------: |
| ![alt text](Assets/before.png) | ![alt text](Assets/after.png) |

木に銃のエンチャントが付き、CHA Potency（魅力潜在）が Lv.7 から Lv.2 に変わりました。

## 細部を整える

効果音とエフェクトの再生方法を調べるには、デコンパイラ（または [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/)）を開き、「play」で検索します。FarmDoctor では `TraitFertilizer` にパッチを当てているので、使われている場所を 1 つ知っていました。

```cs
PlaySound("mutation");
PlayEffect("mutation");
```

これは植物に合います。「gun」で検索すると、銃に使える効果音とエフェクトも見つかります。`if (owner.c_charges <= 0)` の判定の直前に、4 つとも追加します。

```cs
gun.PlayEffect("bullet").Emit(1);
gun.PlaySound("attack_gun");
targetPlant.PlaySound("mutation");
targetPlant.PlayEffect("mutation");
```

もう 1 つ作業があります。銃を手に持っていると、小さなアクションのツールチップが表示されます。
![Shoot!](Assets/shoot.png)
撃つ前にわかるように、銃に入っているエンチャントもここに表示します。

## 仕上げ

`TrySetAct` は `Act` を作成するので、このテキストはおそらく `Act` クラスで作られています。クラス内を検索すると、[`GetTextSmall(Card c)`](https://elin-modding-resources.github.io/Elin-Decompiled/classAct.html#ac7b2338760bdf4f253e1591ebcd3ce92) がすぐに見つかります。これに Postfix パッチを当てて `__result` を変更します。新しい値を代入するため、`ref` キーワードが必要です。引数の `c` は null の場合があるので、確認してください。ほかのアイテムに影響しないように、遺伝子銃でない場合も return します。これまでと同じく、パッチは `[HarmonyPatch]` を付けたクラスに書きます。

```cs
[HarmonyPostfix, HarmonyPatch(typeof(Act), "GetTextSmall")]
public static void GetTextSmall(Card c, ref string __result)
{
    if (c == null || c.trait is not TraitGeneGun) return;

    foreach (int k in c.elements.dict.Keys)
    {
        Element e = c.elements.dict[k];
        if (e.IsFoodTrait)
        {
            int level = e.Value / 10;
            level = (e.Value < 0) ? (level - 1) : (level + 1);
            __result = "<size=28>" + c.Name + ": Lv." + level + " " + e.source.GetText("textExtra") + "</size>";
        }
    }
}
```

![finish](Assets/done.png)

すべての手順が完了しました。このチュートリアルが、Mod プロジェクトを始めたり、続けたり、完成させたりする助けになれば幸いです。

このチュートリアルは [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733) をもとにしています。この機能の完全なコードは、FarmDoctor の残りのコードやほかのプロジェクトと一緒に GitHub で公開しています。

::: tip [Drakeny の GitHub](https://github.com/Drakeny?tab=repositories&q=Elin)
[FarmDoctor のリポジトリ](https://github.com/Drakeny/Elin.FarmDoctor)
:::
