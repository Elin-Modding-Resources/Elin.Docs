---
title: Element 元素
author: Han
description: 元素表各列的参考文档。
date: 2026/6/13 00:00
tags: SourceSheet/Element
---

# 元素表 (Element)

<LinkCard t="SourceGame/Element" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1102059407#gid=1102059407" />

元素表是 Game 表的第一个标签页，存放主能力、技能、专长、魔法、能力、附魔、突变和食物特性。

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`type` 是 `Element`，`chance` 是 `1000`，`encFactor` 是 `100`，`mtp`、`LV` 和 `geneSlot` 是 `1`，`cost` 是 `0`，`eleP` 是 `50`，`charge` 是 `10`，`radius` 是 `5`。其他列没有默认值，数字列留空等于 `0`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## 列说明

|列|类型|描述|
|-|-|-|
|id|整数|元素的唯一数字 ID。请用大于 `60000` 的数字，游戏给自己的魔法自动生成的 ID 最大到 `51417`。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。|
|alias|文本|唯一的文本 ID。下面的各个 `aliasX` 列和其他源表都用它引用元素。|
|name_JP|文本|日文显示名称。|
|name|文本|英文显示名称。专长每一级的名称不同时，在单元格里每行写一个。其他语言使用 [SourceLocalization.json](./localization)。|
|altname_JP|文本|该元素的日文形容词，用半角逗号分隔。主要用于魔法元素，例如火焰的 `炎,レッド,燃える,ファイア`。|
|altname|文本|该元素的英文形容词，用半角逗号分隔。主要用于魔法元素，例如火焰的 `fire,red,burning,fire`。|
|aliasParent|文本|父元素的 alias。参见下方 [aliasParent](#aliasparent)。|
|aliasRef|文本|引用元素的 alias。参见下方 [aliasRef](#aliasref)。|
|aliasMtp|文本|按百分比提高本元素的那个元素的 alias，例如 `life` 受 `r_life` 影响。|
|parentFactor|小数|获得的经验中，同时分给 `aliasParent` 元素的百分比。本体的技能填 `20`，能力和魔法填 `5`。|
|lvFactor|整数|种族和职业提供的数值随角色等级成长的速度。`100` 表示每级增加基础值的 10–15% 左右，`50` 减半，`0` 不成长。能力和魔法填 `0` 或留空时，使用它们不会获得经验。|
|encFactor|整数|随机附魔的数值随装备等级成长的幅度。填 `0` 时只会小幅成长，最高 `25`。|
|encSlot|文本|该元素能作为随机附魔出现在哪些装备上。`all`、`weapon`、`shield`、`global` 只能单独填写。也可以列出部位，用半角逗号分隔：`head`、`neck`、`torso`、`back`、`arm`、`finger`、`waist`、`foot`。留空则不会出现。|
|mtp|整数|降低随机附魔的数值，填得越大，数值越小。抗性填 `5`。|
|LV|整数|元素的“等级”。参见下方 [LV](#lv)。|
|chance|整数|随机抽取时的权重，用于附魔和随机物品里的魔法。默认 `1000`，数值越低越稀有。填 `0` 则不会随机出现。|
|value|整数|对魔法，是它的魔法书、卷轴、魔法杖和药水的基础价格。对附魔，是它让装备价格提高的百分比。|
|cost|整数[]|魔法：基础玛那消耗，随魔法等级提高，除非 `tag` 里有 `noCostInc`。能力：精力消耗，不会提高。专长：每一级需要的专长点，例如 `1,1,2`，超出时沿用最后一个数。第一个数还影响基因和据点政策的花费。|
|geneSlot|整数|该元素在基因里占用的基因槽数量。填 `-1` 时，专长和能力不会出现在基因里。|
|sort|整数|在能力列表等列表中的位置，数字小的排在前面。留空使用 `id`。|
|target|文本|仅限能力和魔法。参见下方 [Target](#target)。|
|proc|文本[]|仅限能力和魔法。填一个值，或用半角逗号分隔的两个值。参见下方 [Proc](#proc)。|
|type|文本|元素的 C# 类。本体的类有 `Skill`、`Feat`、`Ability`、`Spell`、`Resistance`、`Mutation` 等，附魔用 `Skill`。要实现自己的行为，填你自己的类名，例如 `MyCustomFeat` 或 `ActMyCustomAbility`。类不存在时，元素仍会载入，但没有这个类的行为，也不会报错。|
|group|文本|元素的大类。参见下方 [Group](#group)。|
|category|文本|游戏在列表和随机抽取中使用的分类：`attribute`、`skill`、`feat`、`ability`（魔法也填它）、`enchant`、`resist`、`mutation`、`ether`、`food`、`policy`、`tech`、`landfeat`、`slot`。照着本体中类似的行填。|
|categorySub|文本|子分类。技能填 `weapon`、`combat`、`general`、`stealth`、`labor`、`craft` 或 `mind`，它决定哪种训练师教授这项技能。专长填 `general`、`attribute`、`skill` 或 `special`，留空则不能用专长点购买。能力和魔法填 `attack`、`defense`、`util` 或 `ability`。|
|abilityType|文本[]|仅限能力和魔法。战斗 AI 按它决定怎么使用，例如 `attack`、`attackArea`、`buff`、`debuff`、`heal`、`summon`。留空则 NPC 和自动战斗都不会使用。要调整优先度，在后面加两个数，依次用于 NPC 和玩家：`buff,0,-100`。两个数必须都填。|
|tag|文本[]|标签，用半角逗号分隔。常用的有：`neg`（有害效果）、`noShop`（商店不出售对应物品）、`noRandomAbility`（冒险者等 NPC 不会随机获得）、`keepInvisi`（使用后不解除透明化）、`innate`（列为先天专长，不能购买）、`noPet`（同伴学不到）、`hidden`（不在列表中显示）。|
|thing|文本|仅限魔法和吐息类能力。哪些随机物品能带有它：`B` = 魔法书，`S` = 卷轴，`R` = 魔法杖，`P` = 药水，`F` = 香水。字母可以任意组合，例如 `BSR`。本体行里的空格没有作用。|
|eleP|整数|仅限能力和魔法。附带的元素状态（燃烧、中毒等）的强度，填占魔法威力的百分比。|
|cooldown|整数|使用后的冷却回合数，最多 `999`。带有 `CD_npc` 标签时只对 NPC 生效。`id` 大于 `2147483` 的元素没有冷却。|
|charge|整数|每次读魔法书获得的充能数。实际数量在这个值的一半到全额之间随机，背诵技能可以提高它。填 `1` 时固定获得 1。|
|radius|小数|未使用。各种效果的范围在代码里固定。|
|max|整数|仅限专长和突变。最高等级，至少填 `1`，例如“金属”可以到 `999`。留空等于 `0`，这个专长就无法购买。|
|req|文本[]|仅限专长。购买所需的元素，后面依次是每一级专长要求的等级。`casting` 要求会咏唱技能，等级不限。`cooking,10,25` 表示第一级要求烹饪 10，第二级要求 25。|
|idTrainer|文本|未使用。技能由哪种训练师教授，取决于 `categorySub`。|
|partySkill|整数|未使用。能力是否作用于全队，由 `target` 列（`Party`、`SelfParty`）决定。|
|tagTrainer|文本|未使用。|
|levelBonus_JP|文本|`levelBonus` 的日文版本。|
|levelBonus|文本|达到特定等级时的加成，显示在说明里。参见下方 [levelBonus](#levelbonus)。|
|foodEffect|文本[]|角色吃下带有该元素的物品时发生的效果。参见下方 [foodEffect](#foodeffect)。|
|note|文本|游戏不读取这一列，可以用来写备注。|
|langAct|文本[]|仅限能力，对魔法无效。在消息栏显示的消息。参见下方 [langAct](#langact)。|
|detail_JP|文本|元素的日文说明。|
|detail|文本|元素的英文说明。|
|textPhase_JP|文本|`textPhase` 的日文版本。|
|textPhase|文本|角色信息窗口或物品说明里显示的文字。参见下方 [textPhase](#textphase)。|
|textExtra_JP|文本|`textExtra` 的日文版本。|
|textExtra|文本|效果列表。参见下方 [textExtra](#textextra)。|
|textInc_JP|文本|`textInc` 的日文版本。|
|textInc|文本|获得该元素或它的数值上升时显示的消息。参见下方 [textInc](#textinc)。|
|textDec_JP|文本|`textDec` 的日文版本。|
|textDec|文本|与 `textInc` 相反，失去该元素或它的数值下降时显示的消息。参见下方 [textInc](#textinc)。|
|textAlt_JP|文本[]|`textAlt` 的日文版本。|
|textAlt|文本[]|物品上显示的词。食物特性和带 `trait` 标签的元素必须填写。参见下方 [textAlt](#textalt)。|
|adjective_JP|文本[]|未使用。|
|adjective|文本[]|未使用。|

## aliasParent

`aliasParent` 列填父元素的 alias，含义随元素的种类而定：

- **技能、能力、魔法：** 参与计算的主能力（例如群击填 `DEX`，斩击无双填 `STR`）。
- **魔法元素：** 对应的主能力（例如 `eleFire` 填 `MAG`，`eleHoly` 填 `WIL`）。
- **抗性：** 对应的魔法元素（例如 `resFire` 填 `eleFire`）。
- **突变：** 相反的突变（例如“柔韧的腿”填 `mutationSpeedN`，即“扭曲的腿”）。

## aliasRef

`aliasRef` 列填引用元素的 alias，含义随元素的种类而定：

- **倍率**（`r_life`、`r_mana`、`r_DV`、`r_PV`）：受倍率影响的元素。
- **魔法元素**（例如 `eleFire`）：对应的抗性（例如 `resFire`）。
- **能力和魔法**（例如自爆）：伤害的元素（例如 `eleImpact`）。
- **`mold`**：标记本体的魔法模板，例如 `ball_` 和 `breathe_`。游戏用每个模板为所有魔法元素各生成一个魔法（`breathe_Fire`、`breathe_Cold` 等）。模组添加的模板不会这样生成，需要为每种元素各写一行。

## LV

- **魔法：** 出现所需的物品等级。魔法书只会带有 `LV` 不高于物品等级的魔法。药水、魔法杖和香水放宽 10 级，卷轴放宽 20 级。因此在低等级的商店里，陨石（`30`）和地震（`20`）比“之球”类魔法（`15`）更难遇到。`LV` 或 `cost` 越高，玩家施放的成功率也越低。
- **附魔：** 出现所需的装备等级。装备等级低 4 级以内也能出现，偶尔低 13 级也可以。火焰抗性的 `LV` 是 `1`，可以出现在任何装备上。出血抗性和冲击抗性的 `chance` 是 `0`，不会随机出现。

## Target

仅限能力和魔法。决定它的使用方式：

|值|描述|
|-|-|
|Self|在施法者自己的位置使用，点击即可发动（例如“之球”类魔法）。|
|Ground|以一个格子为目标，有没有角色都可以（例如光线、箭、爆闪类魔法）。|
|Neighbor|以自己所在或相邻的格子为目标（例如“之手”类魔法）。|
|Chara|以视野内的角色为目标（例如重力场）。|
|Party|作用于整个队伍（例如魔力提取）。|
|SelfParty|与 `Self` 相同，但长按可以对整个队伍施放。鉴定类魔法使用这个值，长按时鉴定所有持有物品。|
|Select|以自己或其他角色为目标，长按可以对整个队伍施放（例如治疗类魔法）。|
|Enemy|只能以敌对角色为目标（例如破咒）。|

## Proc

仅限能力和魔法。第一个值是游戏 `EffectId` 列表里的效果名，第二个值是它的参数。这个列表不能添加新名称，填了不存在的名称，使用能力时会抛出异常。效果由自己编写的能力把这一列留空，并在 `type` 填自定义类。

`abilityType` 是 `buff`、`buffStats`、`debuffStats`、`hot` 或 `song` 时，即使用自定义类也必须填第二个值。战斗 AI 会读取它，缺少时会在战斗中抛出异常。

- `Buff,状态` / `Debuff,状态`：附加 Stat 表中的状态。“自然的拥抱”填的是 `Buff,ConHOT`。目标已有该状态时，战斗 AI 不会再对它使用。
- `BuffStats,主能力` / `DebuffStats,主能力`：提高或降低主能力，例如 `BuffStats,SPD`。
- `Summon,目标`：召唤同伴。`monster`、`animal`、`fire`、`undead`、`machine`、`dragon`、`fish`、`pawn`、`orc`、`yeek`、`octopus` 会随机召唤该类角色。其他值是角色 ID，例如 `Summon,putty`，召唤 1 个该角色。`quality` 为 `2` 或更高的角色召唤不出来，施法会失败。
- 没有参数的效果，例如 `Teleport` 和 `Heal`。

## Group

能力和魔法必须填 `ABILITY` 或 `SPELL`，否则角色无法在 `actCombat` 中使用。专长必须填 `FEAT`，否则不能用专长点购买。

|Group|描述|
|-|-|
|ELEMENT|物品和角色的基本数值（等级、品质、腐烂等）|
|SLOT|身体部位|
|SKILL|主能力、技能、抗性和魔法元素|
|ENC|附魔|
|FOOD|食物效果|
|DOMAIN|信仰的领域|
|FEAT|专长|
|MUTATION|突变和以太病|
|FACTION|据点技能和土地的特质（例如肥沃）|
|POLICY|可以开关的据点政策（例如拔草条令）|
|ABILITY|能力（例如斩击无双、梦虫，通常消耗精力）|
|SPELL|魔法|

## levelBonus

达到特定等级时的加成，显示在说明里。在单元格里每行写一条，格式是 `等级,文字` 或 `等级,元素 alias`，文字里不能有半角逗号。例如盾技能列出了 5 级和 10 级的加成。这一列留空时，任何语言都不显示加成。

据点技能达到该等级时，还会解锁 alias 对应的元素。角色技能只显示文字，加成本身需要用代码实现。

## foodEffect

角色吃下带有该元素的物品时发生的效果。填了这一列的元素就是食物特性。

|值|效果|
|-|-|
|`exp,STR,10`|获得该主能力或技能的经验。不写 alias 则由元素自身获得。数字是倍率，默认 `4`。|
|`pot,STR`|提高临时潜能。不写 alias 则提高元素自身的。|
|`poison`|让食用者中毒。|
|`love`|提高对玩家的好感度，食用者还可能产蛋或产奶。|
|`gainWeight` / `loseWeight`|增加或减少体重。|
|`karma`|队伍成员吃下时，善恶值降低 5。游戏不读取后面的数字。|

本体还有 `catechin`、`god`、`little`，各自只为一种食物特性设计。填 `-` 时吃下没有效果，但元素仍会作为食物特性显示。

## langAct

仅限能力，对魔法无效。对目标使用能力时在消息栏显示的消息。第一个值是 Game 语言表里的 ID，例如 `gaze_dim`。第二个值可选，是 General 语言表里的 ID，用来填入消息的一部分，例如 `spell_hand,attack_fear`。

## textPhase

对专长和突变，是角色信息窗口里显示的文字。专长有多个等级时，在单元格里每行写一级的文字（Excel 中按 Alt+Enter 换行）。直接输入的 `\n` 不会换行。

对附魔，是物品说明里显示的句子，例如 `It increases your chance to deliver critical hits.` 这一列留空时，任何语言都显示通用句子，只填 `textPhase_JP` 不起作用。

## textExtra

效果列表。半角逗号分隔各条效果，文字里需要逗号时写 `;`。专长有多个等级时，在单元格里每行写一级的内容。专长的这段文字显示在 `textPhase` 右侧，也会在说明里逐条列出。食物特性的这段文字显示在物品说明中，位于特性等级之后。

能力和魔法可以使用以下占位符：

- `#calc`：伤害或治疗的骰子数值。
- `#ele`：`aliasRef` 元素的名称。
- `@ConHOT`：状态的详细说明，需要单独作为一条。

## textInc

获得该主能力、技能、专长、突变，或它的数值上升时显示的消息，例如变成食人者时。`#1` 是角色的名字。留空时，主能力、技能和专长显示通用消息，突变显示它的 `alias`。专长的 `textInc` 留空时，任何语言都显示通用消息，只填 `textInc_JP` 不起作用。

带 `neg` 标签的突变，`textInc` 和 `textDec` 互换：获得突变时显示 `textDec`。食物特性的消息在玩家吃下食物时显示，数值为正显示 `textInc`，为负显示 `textDec`。

## textAlt

食物特性（填了 `foodEffect` 的元素）和带 `trait` 标签的元素在物品上显示的词。**这两类元素必须填写这一列**，否则打开物品说明时会抛出异常。各项依次是：

1. 标签名。留空使用 `name`。
2. 数值为负时的词。
3. 数值在 `0`–`19`、`20`–`29`、`30`–`39` 等各档时的词，最后一项用于所有更高的数值。

只有两项时，任何数值都显示第二项。示例：`Quality,Tarnished,Common Quality,Fair Quality,Fine Quality,Premium Quality,Royal Quality`。
