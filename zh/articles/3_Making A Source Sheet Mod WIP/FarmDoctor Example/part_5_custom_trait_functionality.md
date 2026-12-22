---
title: 第 5 部分 - 自定义特性与功能
author: Drakeny
description: 模组制作通用教程 - 第 5 部分
date: 2024/12/15 22:20
tags: Guide/General
---

# 第 5 部分 - 自定义特性与功能

最后一部分要让枪能够射击：先检查目标是不是植物，再把枪携带的附魔附加给它。最后添加音效和视觉特效。

## 创建新特性

特性（Trait）是决定物品行为的类。新建一个以特性命名的 .cs 文件 `TraitGeneGun.cs`，在里面写一个同名的类。这把枪是工具，而工具不能堆叠，所以让它继承 `TraitTool`。

```cs
class TraitGeneGun : TraitTool
{
}
```

然后打开 Thing 工作表，在 `gene_gun` 的 `trait` 列填入 `GeneGun`，不写“Trait”前缀。

## 添加功能

建议读一读我们一直在接触的那些基类，例如 `Card`、`Thing` 和 `Trait`，从中可以了解游戏的很多运作方式。现在需要重写的方法就在 `Trait` 里：

```cs
public override void TrySetHeldAct(ActPlan p)
```

它用来添加手持物品时可用的动作。首先要确认目标可以生长，也就是带有 `GrowSystem`。另外，枪只能在我们自己的领地上使用：

```cs
class TraitGeneGun : TraitTool
{
    public override void TrySetHeldAct(ActPlan p)
    {
        if (p.pos.cell.growth == null || !EClass._zone.IsPCFaction) return;
    }
}
```

接着在这一行下面用 [TrySetAct()](https://elin-modding-resources.github.io/Elin-Decompiled/classActPlan.html#ae4547e83c1eaea57c11c2991b0752987) 添加动作本身。为了能先在游戏里测试，这个动作暂时只会销毁枪：

```cs
p.TrySetAct("Shoot Gene", delegate
{
    if (owner.c_charges <= 0) // 我们没有给物品设置充能，所以默认是 0
    {
        EClass.pc.Say("spellbookCrumble", owner);
        owner.Destroy();
    }
    return false;
}, this.owner, CursorSystem.IconRange, 1);
```

手持枪，指向身边的一棵树：

![Shoot!](Assets/shoot.png)
![Begone](Assets/dispose.png)

下一步是把附魔附加给目标。植物的附魔保存在种下它的种子上，不是用种子种出来的植物没有地方存放附魔。所以不再检查 `growth`，改用 `TryGetPlant` 取得种子，没有种子就返回。然后移除目标已有的食物特性，再添加枪上的食物特性。`TrySetHeldAct` 的方法体变成：

```cs
Thing targetPlant = p.pos.cell.TryGetPlant()?.seed;
if (targetPlant == null || !EClass._zone.IsPCFaction) return;
Thing gun = owner.Thing;

p.TrySetAct("Shoot Gene", delegate
{
    foreach (int k in targetPlant.elements.dict.Keys.ToList()) // ToList 需要 using System.Linq;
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

不要漏掉第一个循环里的 `ToList()`。直接遍历字典的键并同时删除条目，会抛出异常。

为了测试这把枪，我们要牺牲这棵漂亮的 +20 苹果树。

::: tip 查看已种下的种子
图中查看的是一棵已经种下并长大的树的种子。本体没有这个功能，它来自 [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733)。
:::

|             使用前             |            使用后             |
| :----------------------------: | :---------------------------: |
| ![alt text](Assets/before.png) | ![alt text](Assets/after.png) |

现在这棵树带有枪上的附魔：CHA Potency（魅力潜力）从 Lv.7 变成了 Lv.2。

## 完善细节

要了解如何播放音效和特效，打开反编译器（或 [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/)）搜索“play”。我已经知道一处用到它们的地方，因为 FarmDoctor 给 `TraitFertilizer` 打过补丁：

```cs
PlaySound("mutation");
PlayEffect("mutation");
```

它们适合用在植物上。再搜索“gun”，可以找到适合枪的音效和特效。把这四行加在 `if (owner.c_charges <= 0)` 检查的前面：

```cs
gun.PlayEffect("bullet").Emit(1);
gun.PlaySound("attack_gun");
targetPlant.PlaySound("mutation");
targetPlant.PlayEffect("mutation");
```

还有一件事。手持枪时，会出现一个小的动作提示：
![Shoot!](Assets/shoot.png)
它还应该在玩家开枪之前说明枪里装着哪种附魔。

## 收尾

`TrySetAct` 创建的是 `Act`，所以这段文字很可能由 `Act` 类生成。在那里搜索，很快就能找到 [`GetTextSmall(Card c)`](https://elin-modding-resources.github.io/Elin-Decompiled/classAct.html#ac7b2338760bdf4f253e1591ebcd3ce92)。给它加 postfix 补丁，修改 `__result`。因为要给它赋新值，所以需要 `ref` 关键字。参数 `c` 可能是 null，所以要先检查。物品不是我们的基因枪时也要返回，以免影响其他内容。和之前一样，补丁要写在带有 `[HarmonyPatch]` 的类里：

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

所有步骤都完成了。希望这篇教程能帮助你开始、继续或完成自己的模组项目。

本教程以 [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733) 为基础。这个功能的完整代码在 GitHub 上，那里还有 FarmDoctor 的其他代码和我的其他项目。

::: tip [Drakeny 的 GitHub](https://github.com/Drakeny?tab=repositories&q=Elin)
[FarmDoctor 仓库](https://github.com/Drakeny/Elin.FarmDoctor)
:::
