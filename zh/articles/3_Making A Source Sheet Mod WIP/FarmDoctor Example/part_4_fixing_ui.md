---
title: 第 4 部分 - 修正 UI
author: Drakeny
description: 模组制作通用教程 - 第 4 部分
date: 2024/12/13 12:13
tags: Guide/General
---

# 第 4 部分 - 修正 UI

和上次一样，先找到目标方法。从第 3 部分看过的属性 [IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec) 开始，查看哪些地方用到了它：

> 被 `AddEncNote()`、`Thing.ListValidTraits()` 等引用。

紧跟在它后面的是 [IsFoodTraitMain](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#ae5019c276c0163db4df1809ce8914a70)。两者看起来有关联，所以也查看它的引用：

> 被 `AddEncNote()`、`Thing.ListLimitedValidTraits()`、`Thing.ListValidTraits()` 等引用。

`AddEncNote()` 的名称里有“Note”，附魔没有显示，可能就是其中某个方法造成的。继续查 `AddEncNote()` 和 `ListValidTraits()` 的调用者，两者都通向 [`Thing.WriteNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classThing.html#a14ac31cb1836b47b57a0b58402828d39)。我们的枪是 `Thing`，所以它的提示框可能就由这个方法生成。

和之前一样，先放一个“探针”，确认位置是否正确。把它写在带有 `[HarmonyPatch]` 的类里，例如第 3 部分的 `ItemCrafting`：

```cs
[HarmonyPostfix, HarmonyPatch(typeof(Thing), "WriteNote")]
public static void WriteNote()
{
    Plugin.Log.LogMessage("Really Commander? ... Probing Uranus");
}
```

把鼠标悬停在物品栏的任意物品上，或打开制作窗口时，探针都会触发，所以这里适合打补丁。这个方法很长，用 Ctrl+F 跳到处理食物特性的地方：
::: details 在 `Thing.WriteNote()` 中

```cs
List<Element> listTrait = ListValidTraits(isCraft: false, !infoMode);
// 省略……
elements.AddNote(n, (Element e) => listTrait.Contains(e), null, ElementContainer.NoteMode.BonusTrait, addRaceFeat: false, (Element e, string s) => s + GetTextTrait(e), delegate
{
});
// 省略……
string GetTextTrait(Element e)
{
	string text9 = e.source.GetText("textExtra");
	if (text9.IsEmpty())
	{
		return "";
	}
	// 省略……
	int num2 = e.Value / 10;
	num2 = ((e.Value < 0) ? (num2 - 1) : (num2 + 1));
	string text11 = num2.ToString() ?? "";
	// 省略……
	text9 = "Lv." + text11 + text10 + " " + text9;
	if (infoMode && e.IsFoodTraitMain) // [!code focus]
	{
		text9 += "traitAdditive".lang();
	}
	return (" <size=12>" + text9 + "</size>").TagColor(FontColor.Passive);
}
```

:::
::: details 在 `ListValidTraits()` 调用的 `Thing.ListLimitedValidTraits()` 中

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
	// 省略……
}
```

:::

提示框只显示 `listTrait` 里的元素，而主要食物特性只有在 `ShowFoodEnc` 为 true 时才会进入这个列表。食物、饮料、种子和其他有营养值的物品，`ShowFoodEnc` 才是 true。我们的枪是工具，所以它的附魔被略过了。

这里我选择简单粗暴的办法，不写 transpiler 补丁（修改方法内部指令的补丁）。把探针换成真正的 postfix 补丁：先确认提示框属于我们的基因枪，然后去掉 `ShowFoodEnc` 检查，再调用一次 `AddNote`。大部分代码可以从 `GetTextTrait()` 复制。请留意第 7 行，后面需要修正它：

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

游戏里的效果：
![Works, but not correctly](./Assets/worksbutwrong.png)

这一行显示出来了，但文字与种子上的不同。`text` 得到的是元素的 `textPhase`，而我们需要的是 `textAlt`。

::: tip textPhase 与 textAlt
它们是 SourceGame.xlsx 中 Element 工作表的列。`textAlt` 列出元素各个“等级”的名称。我用的种子带有 2 级的 `Sustain Charisma`（魅力维持），所以显示为“【Slightly Glossy】”（光泽一般）。枪上也应该显示这个名称。
:::

传入的文本 `s` 由 [`Element.AddEncNote()`](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a60af76ab6c772294cb7fb96b6f22c666) 生成，所以到那里查看 `textAlt` 的用法：

```cs
bool flag4 = Card?.ShowFoodEnc ?? false;
// 省略……
if (IsTrait || (flag4 && IsFoodTrait))
{
    string[] textArray = source.GetTextArray("textAlt");
    int num2 = Mathf.Clamp(Value / 10 + 1, (Value < 0 || textArray.Length <= 2) ? 1 : 2, textArray.Length - 1);
    text = "altEnc".lang(textArray[0].IsEmpty(Name), textArray[num2], EClass.debug.showExtra ? (Value + " " + Name) : "");
    // 省略……
}
```

这里又是同一个 `ShowFoodEnc` 检查。把这三行复制到补丁里，替换 `string text = s;`，并改为从 `e` 取值。`Mathf` 需要 `using UnityEngine;`：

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

现在提示框与种子一致了。在[第 5 部分](./part_5_custom_trait_functionality)，我们会让枪能够射击、在使用后销毁，并添加音效和特效。
