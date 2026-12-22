---
title: Chara 角色
author: DK
description: 如何填写角色数据。
date: 2026/5/2 03:00
tags: SourceSheet/Chara
---

# 角色表 (Chara)

<LinkCard t="SourceChara" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=381811303#gid=381811303" />

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`race` 是 `norland`，`job` 是 `none`，`category` 和 `_idRenderData` 是 `chara`，`LV` 是 `1`，`chance` 是 `100`，`tiles` 和 `colorMod` 是 `0`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## 表格解释

|列|类型|描述|
|-|-|-|
|id|文本|角色的唯一 ID。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。不要包含空格，可以用 snake_case 写法，例如 `mymod_chara_yajyuu_senpai`。|
|_id|整数|图鉴中的排序值，可以填任意整数，不必唯一。|
|name_JP|文本|游戏内显示的日文名。|
|name|文本|游戏内显示的英文名。其他语言使用 [SourceLocalization.json](./localization)。|
|aka_JP|文本|游戏内的日文别名/称号。|
|aka|文本|游戏内的英文别名/称号。其他语言使用 [SourceLocalization.json](./localization)。|
|idActor|文本[]|只有用 [PCC 部件](../15_Texture%20Mods/pcc)绘制的角色才填。`pcc` 随机选取部件。`pcc,unique,jure` 使用 `Actor/PCC/unique` 里的身体 `pcc_body_jure`。|
|sort|整数|在 SourceChara 中未使用。|
|size|整数[]|角色占用的图块数。通常留空，表示占一格。`2,2` 占用 2×2 图块。填了 `size` 的角色不能被推开，并且只有填了 `recruitItems` 才能招募。|
|_idRenderData|文本|精灵图的来源。`@chara` 使用 **Texture** 文件夹中 ID 相同的贴图，自带贴图的模组角色**必须**填它。`chara`、`chara_L` 等使用游戏图集中由 `tiles` 指定的图块，这些图块可以通过 **Texture Replace** 替换（插槽有限，其他模组也可能替换同一格）。留空等于 `chara`，所以模组角色不写 `@chara` 时贴图不对。|
|tiles|整数[]|图集中的图块 ID，或模组角色的 [皮肤集](../15_Texture%20Mods/variation#角色皮肤集)。|
|tiles_snow|整数[]|在雪地地图上使用的图块 ID。模组角色改用[贴图变体](../15_Texture%20Mods/variation)。|
|colorMod|整数|颜色饱和度修正。主要填 `100`，让灰度贴图使用 `mainElement` 的颜色。`0` 表示不着色。|
|components|文本[]|在 SourceChara 中未使用。|
|defMat|文本|角色的材质。尸体不是肉时，尸体也使用这个材质。从 SourceBlock 中 Material 工作表的 alias 列选择。留空使用种族的材质。|
|LV|整数|角色的“危险等级”。影响角色能在多高的危险度下生成、雇用或购买的价格，以及由种族和职业算出的基础数值。|
|chance|整数|随机生成的权重，也用于奴隶商人和驯兽师的名单。默认 `100`。填 `0` 则不会出现在这些地方。|
|quality|整数|稀有度等级，留空按 `0` 处理。**只填 `0`、`3` 或 `4`。** `0`：普通。`3`：具名怪物，名字用 `《》` 括起，受精蛋孵出同类。`4`：独特角色，名字用 `『』` 括起，受精蛋只会孵出鸡，地图重新生成时不会重复生成。`3` 和 `4` 都不能用精灵球捕捉，也不能驯服，但可以靠好感度招募。只要不是 `0`，角色就不会出现在招募名单、狩猎任务目标以及奴隶商人和驯兽师的名单里，也不会以小概率生成为更强的 Legendary 个体。`1` 和 `2` 是游戏在运行中自行赋予的等级。自定义冒险者可以留空。|
|hostility|文本|对玩家、盟友和旁观者的态度，可填 `Enemy`、`Neutral`、`Friend`、`Ally`。留空按 `Enemy` 处理。填其他值（如 `Hostile`）会在创建角色时抛出异常。`Neutral`：不被攻击就不会主动攻击。`Friend`：攻击任何对友方单位敌对的目标；被激怒后，也会攻击玩家及其同伴。|
|biome|文本|在本体的生态中没有效果。只有生态没有配置生成清单时游戏才会查看这一列，而本体的生态都配置了清单。请改用[生成过滤标签](#另一类标签-生成过滤)。|
|tag|文本[]|可以填[行为标签](#行为标签)（不带括号）和[生成配置](#生成配置)（带括号）。标签**区分大小写**。|
|trait|文本[]|角色的特性，对应 `Trait*` C# 类，填写时省略 `Trait` 前缀。**只有第一个生效**，其余的会被忽略，没有警告。写错名称时使用普通角色的特性，同样没有警告。冒险者请看[创建冒险者](#创建冒险者)。|
|race|文本|从 SourceRace 的 ID 列中选择。留空或 ID 不存在时使用 `norland`（北地之民）。|
|job|文本|从 SourceJob 的 ID 列中选择。留空或 ID 不存在时使用 `none`。|
|tactics|文本|战斗战术，从 Tactics 工作表的 ID 列中选择。留空时使用与角色 ID 同名的战术，没有则使用与职业同名的战术，再没有则使用 `predator`。ID 不存在会抛出异常。|
|aiIdle|文本|空闲时的移动方式。留空：每回合有小概率随机走动。`stand`：不随机走动。`root`：不随机走动，也不跟随主人和队长。**必须全小写**，其他写法等于留空，没有警告。|
|aiParam|整数[]|三个数值：与敌人保持的距离、每回合移动到该距离的概率、再移动一次的概率（默认 `100`，很少使用）。前两个不填时使用战术的设置。|
|actCombat|文本[]|战斗中使用的能力和魔法，从 SourceElement 的 alias 列中选择，用半角逗号分隔。加 `/N` 设置使用概率（默认 `100`）。要让增益作用于整个队伍，在概率后面再加 `/pt`（仅在角色是友方时有效）。示例：`ActThrowPotion/30,SpWeakness,SpSpeedDown,SpWisdom/50/pt`。游戏会去掉不存在的条目，并显示模组错误。|
|mainElement|文本[]|主元素：`Fire`、`Cold`、`Lightning`、`Darkness`、`Mind`、`Nether`、`Nerve`、`Sound`、`Chaos`、`Poison`、`Holy`、`Cut`、`Acid`、`Impact`、`Magic`、`Ether`、`Void`。加 `/N` 设置元素等级（默认 `10`），例如 `Poison/80`。可以用半角逗号填多个，游戏随机选一个，选中较强的元素时会提高角色的等级。**元素名写错会在创建角色时抛出异常。**|
|elements|文本|专长、附魔等被动效果，从 SourceElement 的 alias 列中选择，用半角逗号分隔。加 `/N` 设置等级或数值（默认 `1`）。数值会与种族和职业的数值**相加**，所以要用负数抵消继承来的效果，填 `0` 没有作用。示例：`invisibility/1` 让角色透明化；`antidote/-30` 让角色的肉带毒；`antidote/30` 让肉可以解毒，或抵消种族的 `-30`。写错的条目没有效果，Player.log 里会出现 `#element not found`。|
|equip|文本|替换职业的装备模板（Job 表的 `equip` 列）。留空使用职业的模板。`none` 不生成任何装备。`archer` 添加弓或弩，`inquisitor` 和 `gunner` 添加枪。其他值（如 `warrior`）不添加远程武器。**区分大小写**。填了这一列的角色，即使种族的 `EQ` 列为空也会生成装备。|
|loot|文本[]|额外掉落物（Thing 或 ThingV 的 ID），用半角逗号分隔。**每一项都要带 `/N`**，漏写会在角色死亡时报错。`N` 是千分比。小于 1000 时是掉落 1 个的概率，`medal/500` 即 50%。1000 及以上时必定掉落 `N / 1000` 个，余数是再多掉 1 个的概率：`medal/3000` 必定掉 3 个，`medal/2500` 掉 2 个，另有 50% 的概率掉第 3 个。玩家阵营的角色不掉落，在用户地图里也不掉落。|
|category|文本|留空，使用默认的 `chara`。|
|filter|文本[]|在 SourceChara 中未使用。|
|gachaFilter|文本[]|让扭蛋可以抽到这个角色。只能填 `resident` 和 `livestock`，可以同时填。居民扭蛋要求有 `resident`，家畜扭蛋要求有 `livestock`，独特扭蛋要求有 `resident` 并且 `quality` 为 `4`。|
|tone|文本|没有效果。语气填在 `bio` 的第 5 段。|
|actIdle|文本[]|非战斗时的行为。用半角逗号填多个时，游戏每次随机选一个。可选值：`readBook`、`buffMage`、`buffThief`、`buffGuildWatch`、`buffHealer`、`torture_snail`、`janitor`、`cast`、`bartender`、`baker`、`butcher`、`banker`、`fisher`。|
|lightData|文本|角色发光的颜色。本体的角色使用了 `wisp`、`wisp_bright`、`fireplace`。|
|idExtra|文本|额外的渲染数据。本体有角色使用了 `deep_jellyfish`。|
|bio|文本|用斜杠分隔的值，不含空格：`gender`（`m`/`f`/`n`）、`age`、`height`、`weight`、来自 `chara_tone.xlsx` 的 `tone`、来自 `chara_talk.xlsx` 的 `talk`。示例：`f/51044/152/46/friendly\|私\|あなた`。详见 [bio 列](#bio-列)。|
|faith|文本|信仰的 ID。固定了信仰的角色在游戏内无法改信。留空则随机。ID 不存在会在创建角色时抛出异常。|
|works|文本[]|从 SourceHobby 的 alias 列中选择。留空则随机一个。alias 不存在的条目会被跳过，并显示模组错误。|
|hobbies|文本[]|与 `works` 相同。|
|idText|文本|`CharaText` 表中的行 ID。留空使用与角色 ID 相同的行。详见[情景气泡](#情景气泡)。|
|moveAnime|文本|移动动画。填 `hop` 或留空。|
|factory|文本[]|在 SourceChara 中未使用。|
|components|文本[]|重复的列，在 SourceChara 中未使用。表里有同名列时，使用**靠后的那一列**。|
|recruitItems|文本[]|特性不允许邀请的角色（如 `UniqueCharaNoJoin`），玩家交出这里的物品才能招募。写作 `物品ID/数量`，只有第一项有效。|
|detail_JP|文本|在 SourceChara 中未使用，可用于备注。|
|detail|文本|在 SourceChara 中未使用，可用于备注。|

## bio 列

```
gender/age/height/weight/tone/talk
```

六段依次是性别、年龄、身高、体重、语气、话题。**只能从末尾开始省略。** 中间的年龄、身高或体重留空（如 `f////friendly`）会在创建角色时抛出异常。

性别留空的结果取决于这一列的其余部分：

- **整列留空**：包括性别在内，全部随机。
- **只有第一段留空**（如 `/17/152/46`）：角色是**男性**。除 `f` 和 `n` 之外的值都得到男性，写错大小写的 `F` 也一样。

年龄填岁数，游戏据此算出出生年。身高和体重以厘米和千克显示。

人类角色默认使用随机肖像。**填了年龄就不再随机**，除非角色带有 `randomPortrait` 标签。

语气一段可以用 `|` 再分成三节：

```
toneId|第一人称|第二人称
```

`toneId` 是 `chara_tone.xlsx` 中的 ID，留空使用 `default`。后两节替换台词里的第一人称和第二人称，**只在游戏语言为日文时生效**。

要修改角色资料里显示的传记，请使用 `addBio(ID)`，详见[自定义传记](#自定义传记)。

## 行为标签

`tag` 列里不带括号的标签是行为标签。游戏能识别下面这些标签。写错的标签没有效果，也不会报错。

::: warning 这份清单与物品共用
`seed`、`gift`、`currency`、`dish_bonus` 等标签只对物品有效，写在角色上没有作用。
:::

```
important, repeatSwing, nonHold, nonPick, canMelee, boss, currency, randomName,
noDrop, hidden, wilds, neg, replica, seed, rareSeed, gift, ignoreUse,
throwWeapon, throwWeaponEnemy, notHumanMeat, noRandomProduct, suicide, kamikaze,
randomSkin, noPortrait, randomPortrait, rareResource, tourism, staticSkin,
godArtifact, noWish, dish_bonus, dish_fail, random_color, noRandomEnc, noMix,
bigFish, noSkinRecipe, animal, human, undead, machine, horror, fish, fairy, god,
dragon, plant, antiSpider, shield, humanSpeak, throwBall, alwaysDropCorpse,
allowDevour, noRide, ride, allowIngredient, nurse, notMeAgain, fixedMat
```

下面这些标签对角色有如下效果。`mini`、`maxi`、`water` 不在上面的清单里，但用法相同。

|标签|效果|
|-|-|
|`mini`|随机生成的身高除以 10。|
|`maxi`|随机生成的身高乘以 10。|
|`humanSpeak`|对话时不使用括号，详见[使用人类对话](#使用人类对话)。|
|`randomPortrait`|即使 `bio` 填了年龄，仍使用随机肖像。|
|`noPortrait`|不使用随机肖像。|
|`water`|空闲时会前往深水，随机走动时不会从深水走上岸。它也是下文的生成过滤标签。|

### 另一类标签：生成过滤

随机生成时，游戏从生成清单（SpawnList 工作表）里抽取角色，清单再按标签筛选角色。例如：

```
Snow（雪地生态）  →  生成清单 c_snow  →  要求标签 snow、排除标签 neutral
```

标签写在**角色或它的种族**上都算数。常见的有：

|标签|作用|
|-|-|
|`snow`|进入雪地生态的生成池。不进入荒野和地下城的生成池。|
|`sand`|进入沙地和水域生态的生成池。|
|`water`|进入水域生态和水下区域的生成池。不进入荒野和地下城的生成池。|
|`randomFish`|进入水下区域的鱼类生成池。|
|`neutral`|进入中立角色的生成池（访客、城镇居民、招募名单）。不进入荒野、地下城和雪地的生成池。|
|`pawn`|进入“召唤棋子”魔法的召唤池。|

不带这些标签的角色仍有可能在荒野和地下城生成，因为那里的清单只排除标签。要让角色不参与任何随机生成，把 `chance` 填为 `0`。

模组可以添加自己的生成清单，并使用自定的标签名。

## 使用人类对话

要让角色对话时不使用括号，在 Chara 表中添加 `humanSpeak` 标签，或在 Race 表中添加 `human` 或 `humanSpeak` 标签。

## 生成配置

`tag` 列还可以填带括号的生成配置。括号用半角 `()`，标签之间用半角逗号 `,` 分隔。用了全角括号的标签会被忽略，没有警告。

::: warning CWL 模组的旧格式
为 Custom Whatever Loader（CWL）制作的模组用下划线书写这些标签，例如 `addZone_derphy`。游戏仍能读取旧格式，但新模组请使用下面的格式。
:::

+ `addZone(zoneId@level)`：把角色生成到区域。
+ `addEq(ItemId#Rarity)` / `addEquipment(ItemId#Rarity)`：添加初始装备。
+ `addThing(ItemId#Count)`：添加初始物品。
+ `addFlag(FlagName)` / `addInt(FlagName=1)`：在角色上设置一个数字，默认为 `1`。脚本用 `chara.GetInt("FlagName")` 读取。
+ `addFlagValue(FlagName=some_value)` / `addStr(FlagName=some_value)`：在角色上设置一段文本。脚本用 `chara.GetStr("FlagName")` 读取。
+ `addBio(BioFileId)` / `addBiography(BioFileId)`：设置[传记](#自定义传记)。
+ `addStock(StockFileId)`：设置[商人库存](#自定义商人库存)。
+ `addDrama(DramaFileId)`：设置[剧情](./drama)文件。没有这个标签时，使用与角色 ID 同名的剧情文件。

除 `addZone` 和 `addBio` 外，这些标签都在创建角色时生效。存档里已有的角色不会随标签的修改而变化。

### 自动生成到区域

要把角色生成到某个区域，添加标签 `addZone(zoneId)`。区域 ID 见 [SourceGame/Zone](https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752) 的 **id** 列。用 `@n` 指定区域层级，用 `addZone(*)` 生成到随机城镇。

例如，`addZone(startSite)` 把角色生成到原野，`addZone(derphy@-1)` 生成到特尔斐的地下一层。

![img](./assets/spawn_chara.png)

每个 `addZone` 标签生成一个角色。例如，`addZone(lumiest),addZone(little_garden),addZone(specwing),addZone(*)` 会在指定的三个区域和一个随机城镇各生成一个。冒险者例外，只在第一个有效的区域生成一次。

每次读取存档时，游戏都会补上缺少的角色，所以对已有的存档也有效。区域 ID 写错时，游戏会显示模组错误。

### 添加初始装备/物品

你可以指定角色生成时自带的装备和物品。只要写了 `addEq` 或 `addThing`，角色初始就只有你列出的装备和物品，原本随机生成的会被移除。

装备使用标签 `addEq(ItemID#Rarity)` 或 `addEquipment(ItemID#Rarity)`，`Rarity` 取以下之一：

|Rarity|游戏内名称|
|-|-|
|`Random`|按游戏常规的装备生成规则随机。省略 `#Rarity` 时使用它。|
|`Crude`|粗制品|
|`Normal`|凡品|
|`Superior`|优质品|
|`Legendary`|奇迹|
|`Mythical`|神器|
|`Artifact`|特殊物品|

Thing 表中 `quality` 不为 `0` 的物品保持表中的稀有度。

装备会放进对应部位的空槽位。角色没有这样的槽位时，装备不会添加，也不会报错。弓、枪等远程武器没有对应槽位，请用 `addThing` 添加。

例如，把奇迹的 `BS_Flydragonsword` 和随机的 `axe_machine` 作为角色的主要武器：
```
addEq(BS_Flydragonsword#Legendary),addEq(axe_machine)
```

物品使用标签 `addThing(ItemID#Count)`。省略 `#Count` 时为 `1` 件。

例如，为角色添加 `padoru_gift` x10 和 `援军卷轴` x5：
```
addThing(padoru_gift#10),addThing(1174#5)
```

### 创建冒险者

要让角色成为冒险者，并出现在冒险者排行中：

1. `trait` 列填写 `AdventurerCustom`。
2. 添加一个 `addZone` 标签，作为冒险者的居住地。没有这个标签，冒险者不会出现。

冒险者会在城镇之间移动。要让他留在居住地，添加标签 `addFlag(StayHomeZone)`。

::: warning CWL 模组的旧格式
CWL 模组使用的特性是 `AdventurerBacker`，现在仍然有效。新模组请使用 `AdventurerCustom`。
:::

## 自定义商人库存

标签 `addStock` 让角色开设商店，出售你指定的商品。角色不需要商人特性。如果角色带有 `Merchant` 这类普通商人特性，你的库存会取代随机商品。

库存写在名为 `stock_ID.json` 的 JSON 文件里，放在 `LangMod/**/Data/` 文件夹中，例如 `stock_my_cnpc_id.json` 或 `stock_unique_armor.json`。

`addStock` 不带 ID 时使用角色 ID。找不到文件时，标签不起作用，也不会报错。要组合多个库存文件，就写多个标签：
`addStock,addStock(unique_items),addStock(unique_armor)`。

### 库存结构

库存 JSON 文件的结构如下：

```json
{
  "Items": [
    {
      "Id": "example_item",
      "Material": "",
      "Num": 1,
      "Restock": true,
      "Type": "Item",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_limited",
      "Material": "granite",
      "Num": 1,
      "Restock": false,
      "Type": "Item",
      "Rarity": "Artifact",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_craftable",
      "Material": "",
      "Num": 1,
      "Restock": false,
      "Type": "Recipe",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "SpShutterHex",
      "Num": 5,
      "Type": "Spell"
    }
  ]
}
```

字段名不区分大小写。省略的字段使用默认值。

* `Items` 是库存物品的列表。
* `Id`  
  物品（Thing）的 ID，**必填**。  
  部分类型在这里填元素别名、数字 ID 或名称，见下文的类型表。
* `Material`  
  材质的 alias。留空使用物品的默认材质。只对 `Item` 和 `Block` 类型有效。  
  默认值：`""`
* `Num`  
  物品数量。部分类型有其他含义，见下文的类型表。`Cassette`、`Letter`、`Map`、`Plan`、`Recipe`、`RedBook`、`Usuihon` 会忽略它，固定为 1 件。  
  默认值：`1`
* `Lv`  
  物品等级。`-1` 表示跟随商店等级。  
  默认值：`-1`
* `Restock`  
  物品是否补货。`false` 表示限量，只能购买一次。  
  默认值：`true`
* `Type`  
  见下文的类型表。  
  默认值：`Item`
* `Rarity`  
  会替换 Thing 表中的稀有度，所以独特物品要写 `Artifact`。  
  可选值：`Crude`、`Normal`、`Superior`、`Legendary`、`Mythical`、`Artifact`。也可以填 `Random`，但物品的稀有度会比粗制品更低。  
  默认值：`Normal`
* `IdentifyLevel`  
  物品的初始鉴定状态。  
  可选值：`Identified`、`RequireSuperiorIdentify`、`KnowQuality`、`Unknown`  
  默认值：`Identified`
* `BlessedState`  
  物品的祝福状态。  
  可选值：`Doomed`、`Cursed`、`Normal`、`Blessed`  
  默认值：`Normal`
* `PriceCalc`  
  替换物品价格的算术表达式。  
  参数：`base`（游戏原本计算出的价格）、`lv`（物品等级）、`rarity`（物品稀有度：Crude `-100`、Normal `0`、Superior `100`、Legendary `200`、Mythical `300`、Artifact `400`）  
  示例：`"base * 0.2 + lv * 5"`

如果你没有使用代码编辑器，可以用 [JSONLint](https://jsonlint.com/) 检查 JSON 格式。

> [!Note]
> `NoCopy`、`NoRandomSocket`、`Sockets`、`MapStr`、`MapInt` 写在库存文件里没有效果，请在 Thing 表的 `tag` 列里设置。

### 库存物品类型

|Type|说明|
|-|-|
|Item|物品。`Id` 是 Thing 的 ID。|
|Block|方块。`Id` 是方块的 alias。|
|Cassette|盒式磁带。`Id` 是 BGM 的数字 ID。ID 不存在时会变成一首随机 BGM，不会报错。|
|Currency|货币。`Id` 可以是 `money`、`money2`、`plat`、`medal`、`casino_coin`、`ecopo`。`Num` 是金额。|
|Category|某个类别中的随机物品。`Id` 是类别的 ID。|
|Filter|某个生成清单中的随机物品。`Id` 是 SpawnList 工作表中的 ID。|
|Tag|带有某个标签的随机物品。`Id` 是标签名。|
|Letter|信件。`Id` 是 `LangMod/XX/Text/Scroll` 中的 txt 文件名。|
|Map|地图。不使用 `Id`。|
|Perfume|香水。`Id` 是元素别名或 ID。|
|Plan|计划书。`Id` 是元素别名或 ID。|
|Potion|药水。`Id` 是元素别名或 ID。|
|Recipe|制作配方。`Id` 是配方的 ID。|
|RedBook|书。`Id` 是 `LangMod/XX/Text/Book` 中的 txt 文件名。|
|Rod|魔法杖。`Id` 是元素别名或 ID。`Num` 是充能次数。|
|Rune|卢恩。`Id` 是元素别名或 ID。`Num` 是附魔数值。|
|RuneFree|无法卢恩。`Id` 和 `Num` 的用法与 `Rune` 相同。|
|Scroll|卷轴。`Id` 是元素别名或 ID。|
|Skill|技能书。`Id` 是元素别名或 ID。|
|Spell|魔法书。`Id` 是元素别名或 ID。`Num` 是充能次数。|
|Usuihon|同人志。`Id` 是信仰的 ID。|

## 对话 & 气泡

### 情景气泡

情景气泡是角色在特定情况下说的短台词，以气泡形式显示在头顶。

![](./assets/bark.png)

台词写在 CharaText 表中，再把该行的 ID 填入 Chara 表的 `idText` 列。

![](./assets/charatext.png)

一格里可以写多行台词，用换行分隔，游戏随机选一行。每行以 `"`、`“`、`「`、`*` 或 `(` 开头，例如 `"喵！"` 或 `*呼噜呼噜*`。不以这些符号开头的台词只出现在消息日志里，不显示气泡（`dead` 列除外）。

|列|情景|
|-|-|
|calm|平常时|
|fov|出现在视野中时|
|aggro|进入战斗时|
|dead|死亡时|
|kill|击杀单位时|

上面的列填写英文台词。日文台词填在带 `_JP` 后缀的列，例如 `calm_JP`，留空时使用英文台词。其他语言使用 [SourceLocalization.json](./localization)。

### 来聊天吧

**来聊天吧** 选项的台词写在 `dialog.xlsx` 文件里，放在 `LangMod/**/Dialog/` 文件夹中。

1. 新建名为 `unique` 的工作表，从游戏的对话文件 `<游戏安装目录>/Package/_Elona/Lang/_Dialog/dialog.xlsx` 的 `unique` 工作表中复制前 4 行。
2. 从第 5 行开始，在 `id` 列填角色 ID，在文本列填台词，用换行分隔多句。`text_JP` 是日文，`text_EN` 是英文，`text` 用于其他语言。

::: warning
数据从第 5 行开始，与源表的第 4 行不同。
:::

`quality` 为 `4` 的角色必须在这张表里有对应的行，才会出现 **来聊天吧** 选项。角色还必须对话时不使用括号，详见[使用人类对话](#使用人类对话)。

![](./assets/unique.png)

## 剧情

剧情是带有选项和附加动作的对话，说明在单独的页面里：

<LinkCard t="剧情系统" u="/10_Source Sheets/drama.md" />

## 自定义传记

要给角色写自定义传记，使用标签 `addBio(ID)`，并在 `LangMod/**/Data/` 文件夹中放一个名为 `bio_ID.json` 的 JSON 文件。例如，`addBio(my_chara)` 读取 `bio_my_chara.json`。多个角色可以使用同一个文件。找不到文件时，标签不起作用，也不会报错。

```json
{
    "BirthDay": 11,
    "BirthMonth": 4,
    "BirthYear": 514,
    "BirthPlace": "地球",
    "BirthLocation": "咩咩村",
    "Mom": "最棒的母亲",
    "Dad": "最棒的爹地",
    "Background": "背景故事",
    "FavFood": "mushroom_rare",
    "FavCategory": "food",
    "LikeThing": "stethoscope",
    "LikeHobby": "martial"
}
```

+ `BirthPlace` 和 `BirthLocation`：合起来显示为“`BirthPlace` 的 `BirthLocation`”。
+ `FavFood`：Thing、ThingV 或 Food 表中的 ID。
+ `FavCategory`：Category 表中的 ID。只有 `gift` 列大于 `0` 的类别有效，例如 `food`、`drink`、`booze`、`book`、`furniture`、`instrument`。
+ `LikeThing`：Thing、ThingV 或 Food 表中的 ID。
+ `LikeHobby`：Element 表中的 alias。

省略或留空的字段保留随机生成的值。喜好填了无效的 ID 时也一样。

## 肖像与贴图

### 肖像

肖像也叫立绘，是与角色对话时显示在对话框左侧的图片。

肖像放在[模组包](../2_Getting%20Started/basic_mod)的 `Portrait` 文件夹中。尺寸和文件名见[新角色Mod的肖像](../15_Texture%20Mods/portraits#新角色mod的肖像)。

### 贴图（Sprite）

贴图（精灵图，Sprite）是角色在地图上的图像。

1. 在 Chara 表的 `_idRenderData` 列填入 `@chara`。
2. 准备一张透明背景的 `.png` 图片，命名为 `ID.png`，ID 与角色 ID 完全一致。
3. 把图片放进模组包的 `Texture` 文件夹：`<游戏安装目录>/Package/<ModName>/Texture`。

你还可以使用[动画贴图](../15_Texture%20Mods/animation)、[更大的画布](../15_Texture%20Mods/oversized)，以及随条件变化的[贴图变体](../15_Texture%20Mods/variation)。

### 示例

肖像和贴图可以参考 Tiny Mita 示例：

<LinkCard t="CWL 示例：Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />