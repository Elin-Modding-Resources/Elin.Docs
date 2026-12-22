---
title: Religion 信仰
author: DK
description: 如何创建自定义信仰。
date: 2026/5/31 18:00
tags: SourceSheet/Religion
---

# 信仰表 (Religion)

<LinkCard t="SourceGame/Religion" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_" />

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`type` 是 `Faction`，`tax` 是 `100`，`relation` 是 `50`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

::: tip 旧模组
用旧的 Custom Whatever Loader（CWL）格式制作的信仰不需要 CWL 也能加载，包括 `cwl_xxx#minor#cannot` 这样的 ID、`tag` 列里和 `godArtifact` 或 `godAbility` 写在一起的信仰 ID，以及 `religion_elements.json` 和 `religion_offerings.json` 文件。新的信仰请使用本页的格式。
:::

## 表格解释

|列名|类型|说明|
|-|-|-|
|id|string|信仰的唯一 ID，必须以 `custom` 开头，例如 `custom_spaghettigod`，否则信仰不会加入游戏。|
|name_JP|string|日文显示名称。|
|name|string|英文显示名称。其他语言使用 [`SourceLocalization`](./localization)。|
|name2_JP|string[]|领域名称和简称（日文）。|
|name2|string[]|领域名称和简称（英文），例如 `Wind,Lulwy`。两个都要填，否则游戏用到缺少的那个时会报错。|
|type|string|填 `Religion`。这一列没有可见的效果。|
|idMaterial|string|祭坛的材质别名。|
|faith|string|未使用。|
|domain|string|未使用。|
|tax|int|启用“信仰税”政策时，信仰该神的居民缴纳的税额，以百分比表示。|
|relation|int|日志里显示的“与人类的关系”数值。|
|elements|elements|信徒获得的加成，格式为 `元素别名/数值`，随“虔诚”提高。|
|cat_offer|string[]|该神接受的供品类别，填 Category 表中的 ID，子类别也算在内。|
|rewards|string[]|神明的礼物，玩家祈祷时获得。第一个值是同伴的 Chara ID，需要“虔诚”达到 15。第二个值是 Thing ID，需要“虔诚”达到 30。有多件物品时用 `\|` 分隔，例如 `black_angel,shirt_wind\|windbow`。没有礼物的神留空。|
|textType_JP|string|神明的类型（日文）。|
|textType|string|神明的类型（英文），例如 `God` 或 `Goddess`，部分消息也会用到。|
|textAvatar|string|信仰详情里“化身”一项显示的文本，例如 `176cm 52kg`。|
|detail_JP|string|神明的介绍（日文）。|
|detail|string|神明的介绍（英文）。|
|textBenefit_JP|string|祝福的说明（日文）。|
|textBenefit|string|祝福的说明（英文），玩家在祭坛皈依时显示。|
|textPet_JP|string|未使用。|
|textPet|string|未使用。|

所有自定义信仰都使用 C# 类 `ReligionCustom`。要使用它的自定义子类，需要在脚本模组中等源表导入后再注册：

```cs
using BepInEx;

[BepInPlugin("author.spaghetti", "Spaghetti God", "1.0.0")]
public class SpaghettiPlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => {
			if (ModUtil.TryGetContent<CustomReligionContent>("Religion/custom_spaghettigod", out var content)) {
				content.RegisterCustomReligion(new ReligionSpaghetti());
			}
		});
	}
}

public class ReligionSpaghetti : ReligionCustom {
	// 在这里重写 Religion 的成员
}
```

把 `custom_spaghettigod` 换成你的信仰 ID。事件的用法见 [ModUtil 与事件](../5_Elin%20API/modutil)。

## 肖像

信仰可以有自定义肖像（可选）：在 **Texture** 文件夹中直接放一张 .png 图片，文件名与信仰 ID 相同，例如 `custom_spaghettigod.png`。游戏会把它缩放为 150×200 像素。

![](./assets/religion_portrait.png)

## 神对话

神明的台词写在 `LangMod/**/Data/god_talk.xlsx` 里。表头行填 `id` 和你的信仰 ID，`id` 列填台词的话题。游戏会跳过第 2 行，话题从第 3 行开始填。`id` 列从本体的表格 `<游戏安装目录>/Package/_Lang_Chinese/Lang/CN/Data/god_talk.xlsx` 复制。一个格子里有多行台词时，游戏随机选一行。没有这张表时信仰仍然正常运作，只是神明不会说话。

![](./assets/god_talk.png)

## 信仰数据

信仰的其他设置写在 `LangMod/**/Data/` 文件夹下的 JSON 文件中，文件名为 `religion_data.json`。
```json
{
    "custom_spaghettigod": {
        "CanJoin": true,
        "IsMinorGod": false,
        "NoPunish": false,
        "NoPunishTakeover": false,
        "Artifacts": [
            "my_awesome_weapon",
            "my_awesome_armor"
        ],
        "Elements": [
            "vopal",
            "eleLightning",
            "bane_all",
            "r_life"
        ],
        "GodAbilities": [
            "my_awesome_ability"
        ],
        "OfferingMtp": {
            "spaghetti": 20
        },
        "OfferingValue": {
            "mushroom": "base * 16 + 520 + lv * 3 + rarity * 2"
        }
    },
    "custom_example_religion2": {
        "CanJoin": false
    }
}
```

省略的字段使用默认值。

* `CanJoin`  
  玩家是否可以在祭坛加入该信仰。随机祭坛不会属于不能加入的信仰。  
  默认值：`true`  
* `IsMinorGod`  
  是否为次级神明。次级神明不会显示在日志的信仰列表里，随机祭坛也不会属于次级神明。  
  默认值：`false`  
* `NoPunish`  
  填 `true` 时，玩家离开该信仰不会受到惩罚。  
  默认值：`false`  
* `NoPunishTakeover`  
  填 `true` 时，其他神的信徒夺取该信仰的祭坛失败后不会受到惩罚。  
  默认值：`false`  
* `Artifacts`  
  该信仰的神器的 Thing ID 列表。`rewards` 里作为礼物的物品也要列在这里，并在 [Thing](./thing) 表里为每件物品添加 `godArtifact` 标签。  
* `Elements`  
  这些神器上的附魔别名列表。列出的附魔对玩家阵营的所有成员生效，并且只在玩家信仰该神时生效。神明赠送或在祭坛重铸物品时才会设置这个效果，所以自己生成的物品没有它。`DV`、`PV`、`HIT`、`DMG` 和 `penetration` 写在这里不起作用。  
* `GodAbilities`  
  属于该神的能力在 [Element](./element) 表中的别名列表。使用这些能力时，神明会说 `ability` 话题的台词。对应的 Element 行还需要 `godAbility` 标签。  
* `OfferingMtp`  
  特定 Thing ID 的供品价值倍率。列在这里的物品即使类别不在 `cat_offer` 中也会被接受。倍率对 `_meat`、`meat_marble`、`deadbody` 和 `dattamono` 不起作用，这些物品请用 `OfferingValue`。  
* `OfferingValue`  
  特定 Thing ID 的供品价值，用算术表达式书写，结果是整组物品的价值。列在这里的物品即使类别不在 `cat_offer` 中也会被接受。  
  参数：`base`（整组物品原本的供品价值，该神原本不接受的物品为 `0`）、`lv`（物品等级）、`rarity`（每级稀有度 100：凡品为 `0`，优质品为 `100`，特殊物品为 `400`）  

## 神之加护

可以为信仰添加加护专长（可选），所有信徒都会获得它。在 [Element](./element) 表中复制一个本体的加护（如 `featGod_element1`）来修改，填一个新的 `id`，并把 `alias` 设为 `featGod_` + 你的信仰 ID + `1`，例如 `featGod_custom_spaghettigod1`。
