---
title: Part 4 - Fixing the UI
author: Drakeny
description: A Generalist guide on making mods - Part 4
date: 2024/12/13 12:13
tags: Guide/General
---

# Part 4 - Fixing the UI

As last time, we first have to find our target method. Start from the property we looked at in part 3, [IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec), and check what uses it:

> Referenced by `AddEncNote()`, `Thing.ListValidTraits()` and others.

Just past it is [IsFoodTraitMain](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#ae5019c276c0163db4df1809ce8914a70). The two seem related, so check its references as well:

> Referenced by `AddEncNote()`, `Thing.ListLimitedValidTraits()`, `Thing.ListValidTraits()` and others.

`AddEncNote()` has "Note" in its name, and one of these methods could be what keeps our enchantment from showing up. Follow the callers of `AddEncNote()` and `ListValidTraits()`, and both lead to [`Thing.WriteNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classThing.html#a14ac31cb1836b47b57a0b58402828d39). Our gun is a `Thing`, so this could be the method that builds its tooltip.

As before, start with a "probe" to check that we are in the right place. Put it in a class marked with `[HarmonyPatch]`, such as `ItemCrafting` from part 3:

```cs
[HarmonyPostfix, HarmonyPatch(typeof(Thing), "WriteNote")]
public static void WriteNote()
{
    Plugin.Log.LogMessage("Really Commander? ... Probing Uranus");
}
```

The probe triggers when we hover over any item in the inventory and when we open the crafting window, so this is a good place to patch. The method is long. Use ctrl+f to jump to where the food traits are handled:
::: details In `Thing.WriteNote()`

```cs
List<Element> listTrait = ListValidTraits(isCraft: false, !infoMode);
//trimmed...
elements.AddNote(n, (Element e) => listTrait.Contains(e), null, ElementContainer.NoteMode.BonusTrait, addRaceFeat: false, (Element e, string s) => s + GetTextTrait(e), delegate
{
});
//trimmed...
string GetTextTrait(Element e)
{
	string text9 = e.source.GetText("textExtra");
	if (text9.IsEmpty())
	{
		return "";
	}
	//trimmed...
	int num2 = e.Value / 10;
	num2 = ((e.Value < 0) ? (num2 - 1) : (num2 + 1));
	string text11 = num2.ToString() ?? "";
	//trimmed...
	text9 = "Lv." + text11 + text10 + " " + text9;
	if (infoMode && e.IsFoodTraitMain) // [!code focus]
	{
		text9 += "traitAdditive".lang();
	}
	return (" <size=12>" + text9 + "</size>").TagColor(FontColor.Passive);
}
```

:::
::: details In `Thing.ListLimitedValidTraits()`, which `ListValidTraits()` calls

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
	//trimmed...
}
```

:::

The tooltip only shows the elements in `listTrait`, and a main food trait only gets into that list when `ShowFoodEnc` is true. `ShowFoodEnc` is true for food, drinks, seeds and other items with nutrition. Our gun is a tool, so its enchantment is left out.

I'm going with the brute-force solution here instead of a transpiler patch. Replace the probe with the real postfix: check that the tooltip belongs to our gene gun, and call `AddNote` again without the `ShowFoodEnc` check. Most of the code can be copied from `GetTextTrait()`. Take note of line 7, we'll need to fix it:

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

And in game...
![Works, but not correctly](./Assets/worksbutwrong.png)

The line shows up, but the text is not what the seed shows. `text` is getting the `textPhase` of the element instead of its `textAlt`.

::: tip textPhase and textAlt
These are columns on the Element sheet of SourceGame.xlsx. `textAlt` contains the names of the "levels" of an element. The seed I'm using has `Sustain Charisma` at level 2, so it shows as "【Slightly Glossy】", and that's what we want on the gun too.
:::

The text passed in as `s` is made in [`Element.AddEncNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a60af76ab6c772294cb7fb96b6f22c666), so look there to see how `textAlt` is used:

```cs
bool flag4 = Card?.ShowFoodEnc ?? false;
//trimmed...
if (IsTrait || (flag4 && IsFoodTrait))
{
    string[] textArray = source.GetTextArray("textAlt");
    int num2 = Mathf.Clamp(Value / 10 + 1, (Value < 0 || textArray.Length <= 2) ? 1 : 2, textArray.Length - 1);
    text = "altEnc".lang(textArray[0].IsEmpty(Name), textArray[num2], EClass.debug.showExtra ? (Value + " " + Name) : "");
    //trimmed...
}
```

It is the same `ShowFoodEnc` check again. Copy these three lines into our patch in place of `string text = s;`, and get the values from `e`. `Mathf` needs `using UnityEngine;`:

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

The tooltip now matches the seed. In [part 5](./part_5_custom_trait_functionality) we make the gun shoot, dispose of it after use and add sound and effects.
