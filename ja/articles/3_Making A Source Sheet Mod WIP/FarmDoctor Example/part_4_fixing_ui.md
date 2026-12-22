---
title: パート 4 - UI の修正
author: Drakeny
description: Mod 制作の汎用チュートリアル - パート 4
date: 2024/12/13 12:13
tags: Guide/General
---

# パート 4 - UI の修正

前回と同じように、まず対象のメソッドを探します。パート 3 で見たプロパティ [IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec) から始めて、どこで使われているかを調べます。

> `AddEncNote()`、`Thing.ListValidTraits()` などから参照されています。

そのすぐ下には [IsFoodTraitMain](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#ae5019c276c0163db4df1809ce8914a70) があります。この 2 つは関連がありそうなので、こちらの参照元も調べます。

> `AddEncNote()`、`Thing.ListLimitedValidTraits()`、`Thing.ListValidTraits()` などから参照されています。

`AddEncNote()` は名前に「Note」を含んでいます。エンチャントが表示されない原因は、これらのメソッドのどれかにあるかもしれません。`AddEncNote()` と `ListValidTraits()` の呼び出し元をたどると、どちらも [`Thing.WriteNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classThing.html#a14ac31cb1836b47b57a0b58402828d39) に行き着きます。銃は `Thing` なので、このメソッドがツールチップを組み立てている可能性があります。

これまでと同じように、まず「プローブ」（確認用のパッチ）を入れて、場所が正しいかどうかを確かめます。パート 3 の `ItemCrafting` など、`[HarmonyPatch]` を付けたクラスに書いてください。

```cs
[HarmonyPostfix, HarmonyPatch(typeof(Thing), "WriteNote")]
public static void WriteNote()
{
    Plugin.Log.LogMessage("Really Commander? ... Probing Uranus");
}
```

プローブは、インベントリのアイテムにカーソルを合わせたときと、クラフトウィンドウを開いたときに実行されます。パッチを当てる場所はここでよさそうです。このメソッドは長いので、Ctrl+F で食べ物の特性を扱っている箇所を探します。
::: details `Thing.WriteNote()` の中

```cs
List<Element> listTrait = ListValidTraits(isCraft: false, !infoMode);
// 省略…
elements.AddNote(n, (Element e) => listTrait.Contains(e), null, ElementContainer.NoteMode.BonusTrait, addRaceFeat: false, (Element e, string s) => s + GetTextTrait(e), delegate
{
});
// 省略…
string GetTextTrait(Element e)
{
	string text9 = e.source.GetText("textExtra");
	if (text9.IsEmpty())
	{
		return "";
	}
	// 省略…
	int num2 = e.Value / 10;
	num2 = ((e.Value < 0) ? (num2 - 1) : (num2 + 1));
	string text11 = num2.ToString() ?? "";
	// 省略…
	text9 = "Lv." + text11 + text10 + " " + text9;
	if (infoMode && e.IsFoodTraitMain) // [!code focus]
	{
		text9 += "traitAdditive".lang();
	}
	return (" <size=12>" + text9 + "</size>").TagColor(FontColor.Passive);
}
```

:::
::: details `ListValidTraits()` が呼び出す `Thing.ListLimitedValidTraits()` の中

```cs
if (base.ShowFoodEnc) // [!code focus]
{
	foreach (Element value in elements.dict.Values)
	{
		if (value.IsFoodTraitMain && value.Value > 0)
		{
			list.Add(value);
		}
	}
	// 省略…
}
```

:::

ツールチップに表示されるのは `listTrait` に入っているエレメントだけです。食べ物の主要な特性は、`ShowFoodEnc` が true の場合にしかこのリストに入りません。`ShowFoodEnc` が true になるのは、食べ物、飲み物、種と、そのほかの栄養価を持つアイテムです。銃はツールなので、エンチャントが除外されています。

ここでは Transpiler パッチ（メソッド内部の命令を書き換えるパッチ）を使わず、単純な力技で解決します。プローブを本物の Postfix に置き換え、ツールチップが遺伝子銃のものであることを確認してから、`ShowFoodEnc` の判定なしで `AddNote` をもう一度呼び出します。コードの大部分は `GetTextTrait()` からコピーできます。7 行目はあとで修正するので、覚えておいてください。

```cs{4,7}
[HarmonyPostfix, HarmonyPatch(typeof(Thing), "WriteNote")]
public static void WriteNote(Thing __instance, UINote n, IInspect.NoteMode mode)
{
    if (__instance.id != "gene_gun") return;
    __instance.elements.AddNote(n, (Element e) => e.IsFoodTraitMain, null, ElementContainer.NoteMode.BonusTrait, addRaceFeat: false, delegate (Element e, string s)
    {
        string text = s;
        string extra = e.source.GetText("textExtra");
        if (!extra.IsEmpty())
        {
            int level = e.Value / 10;
            level = (e.Value < 0) ? (level - 1) : (level + 1);
            extra = "Lv." + level + " " + extra;
            if (mode == IInspect.NoteMode.Info)
            {
                extra += "traitAdditive".lang();
            }
            text += (" <size=12>" + extra + "</size>").TagColor(FontColor.Passive);
        }
        return text;
    });
}
```

ゲームで確認すると、次のようになります。
![Works, but not correctly](./Assets/worksbutwrong.png)

エンチャントの行は表示されましたが、テキストが種のものと違います。`text` には、エレメントの `textAlt` ではなく `textPhase` が入っています。

::: tip textPhase と textAlt
どちらも SourceGame.xlsx の Element シートの列です。`textAlt` には、エレメントの「レベル」ごとの名前が入っています。ここで使っている種には、レベル 2 の `Sustain Charisma`（魅力維持）が付いているため、「【Slightly Glossy】」（僅かな光沢）と表示されます。銃にもこの名前を表示させます。
:::

引数 `s` で渡されるテキストは [`Element.AddEncNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a60af76ab6c772294cb7fb96b6f22c666) で作られます。そこで `textAlt` がどう使われているかを確認します。

```cs
bool flag4 = Card?.ShowFoodEnc ?? false;
// 省略…
if (IsTrait || (flag4 && IsFoodTrait))
{
    string[] textArray = source.GetTextArray("textAlt");
    int num2 = Mathf.Clamp(Value / 10 + 1, (Value < 0 || textArray.Length <= 2) ? 1 : 2, textArray.Length - 1);
    text = "altEnc".lang(textArray[0].IsEmpty(Name), textArray[num2], EClass.debug.showExtra ? (Value + " " + Name) : "");
    // 省略…
}
```

ここでも同じ `ShowFoodEnc` の判定が使われています。この 3 行をコピーしてパッチの `string text = s;` と置き換え、値は `e` から取得するように変更します。`Mathf` を使うには `using UnityEngine;` が必要です。

```cs{3-5}
__instance.elements.AddNote(n, (Element e) => e.IsFoodTraitMain, null, ElementContainer.NoteMode.BonusTrait, addRaceFeat: false, delegate (Element e, string s)
{
    string[] textArray = e.source.GetTextArray("textAlt");
    int num2 = Mathf.Clamp(e.Value / 10 + 1, (e.Value < 0 || textArray.Length <= 2) ? 1 : 2, textArray.Length - 1);
    string text = "altEnc".lang(textArray[0].IsEmpty(e.Name), textArray[num2], EClass.debug.showExtra ? (e.Value + " " + e.Name) : "");
    string extra = e.source.GetText("textExtra");
    if (!extra.IsEmpty())
    {
        int level = e.Value / 10;
        level = (e.Value < 0) ? (level - 1) : (level + 1);
        extra = "Lv." + level + " " + extra;
        if (mode == IInspect.NoteMode.Info)
        {
            extra += "traitAdditive".lang();
        }
        text += (" <size=12>" + extra + "</size>").TagColor(FontColor.Passive);
    }
    return text;
});
```

![CorrectEnchant](./Assets/correctenchant.png)

これで、ツールチップの表示が種と同じになりました。[パート 5](./part_5_custom_trait_functionality) では、銃を撃てるようにし、使用後に銃を消滅させ、効果音とエフェクトを追加します。
