---
title: Material 材质
author: DK
description: Material 源表列参考。
date: 2026/6/14 21:00
tags: SourceSheet/Material
---

# 材质表 (Material)

<LinkCard t="SourceBlock/Material" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit?gid=580505110#gid=580505110" />

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`thing` 是 `chunk`，`decal` 是 `2`，`ramp` 是 `6`，`defFloor`、`defBlock`、`hardness` 和 `quality` 是 `1`，`chance` 是 `1000`，`weight`、`value` 和 `dice` 是 `100`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## 表格列

|列|类型|描述|
|-|-|-|
|id|整数|材质的唯一数字 ID。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。请选一个足够大、不容易重复的数字。|
|alias|文本|材质别名，不能重复。其他表格用它引用材质，例如 Thing 表的 `defMat` 列。|
|name_JP|文本|日文显示名称。|
|name|文本|英文显示名称。其他语言请使用 [`SourceLocalization`](./localization)。|
|category|文本|材质类别。本体使用的值有 `gem`、`soil`、`wood`、`ore`、`fiber`、`rock`、`crystal`、`water`、`grass`、`skin`、`organic`、`bone`。金属和皮革不是类别，它们是 `groups` 列的值。|
|tag|文本[]|特殊行为标签。用 `addColorMain(RRGGBBAA)` 和 `addColorAlt(RRGGBBAA)` 设置自定义材质的颜色。参见下方[自定义材质](#自定义材质)。|
|thing|文本|该材质对应的原料物品 ID。例如分解该材质的装备，或在世界地图上挖掘时，会得到这个物品。|
|goods|文本[]|未使用。|
|minerals|文本[]|未使用。|
|decal|整数|贴花/血迹的 ID，`0` 表示没有。参见 [Decal](#decal)。|
|decay|整数|用该材质制作的物品的腐烂速度，`0` 表示不腐烂。|
|grass|整数|未使用。|
|defFloor|整数|默认地板在 Floor 表中的 ID。|
|defBlock|整数|默认方块在 Block 表中的 ID。|
|edge|整数|未使用。|
|ramp|整数|斜坡方块在 Block 表中的 ID。|
|idSound|文本|撞击音效 ID。自定义音效放在 `Sound/Material/` 文件夹中。|
|soundFoot|文本|脚步声 ID。自定义音效放在 `Sound/Footstep/` 文件夹中。|
|hardness|整数|材质硬度，影响挖掘和加工的速度，以及多处战斗公式。|
|groups|文本[]|游戏为装备随机抽选材质时，该材质所属的组：`metal`、`leather`，两者都属于时写 `metal,leather`。留空则不参与这类抽选。|
|tier|整数|组内的层级，从 `0` 到 `7`。随机抽选只使用 `0` 到 `4`。|
|chance|整数|在同一层级的材质中随机抽选的权重。填 `0` 则不会被抽到。|
|weight|整数|重量百分比乘数，乘在物品基础重量上（`100` = 不变）。|
|value|整数|影响物品价格，`100` 表示不变。与 `100` 的差值对装备按两倍计算，对其他物品按一半计算。|
|quality|整数|材质品质。会加到物品的总品质上，总品质决定物品的强度。|
|atk|整数|装备命中加成的系数。填 `10` 到 `13` 时，凡品装备大致保持 Thing 表里写的数值。公式见[攻击与防御数值](./thing#攻击与防御数值)，下面四列也适用。|
|dmg|整数|装备伤害加成的系数。填 `18` 到 `24` 时大致保持原值。|
|dv|整数|装备 DV 的系数。填 `13` 到 `17` 时大致保持原值。|
|pv|整数|装备 PV 的系数。填 `10` 到 `13` 时大致保持原值。|
|dice|整数|装备骰面（`offense` 的第二个值）的系数。填 `120` 到 `144` 时大致保持原值。|
|bits|文本[]|`fire` 让该材质的物品防火，`acid` 让它们耐酸。两者都要时写 `fire,acid`。|
|elements|元素|该材质的物品获得的元素加成，格式为 `元素别名/数值`，例如 `resFire/2,nutrition/2`。`resFire` 这样的附魔只对装备生效。|
|altName|文本[]|该材质的装备使用的名字前缀。第一个值用于已鉴定的 Legendary（奇迹）和 Mythical（神器）装备。第二个值可以不填，填了会在其他装备上代替材质名。|
|altName_JP|文本[]|同 `altName`，日文。|

## 自定义材质

自定义材质的颜色在 `tag` 列中定义。没有颜色标签的材质也能加载，但颜色是黑色。两种颜色只定义了一种时，另一种是黑色。

这些标签只对新材质有效，不能改变本体材质的颜色。

### 颜色标签

用 `addColorMain(color_hex)` 和 `addColorAlt(color_hex)` 定义材质的主颜色和替代颜色。旧标签名 `addCol_Main` 和 `addCol_Alt` 仍然有效。标签名区分大小写。

颜色格式为 **RRGGBBAA**（8 位十六进制）：
- **RR**：红色（`00`–`ff`）
- **GG**：绿色（`00`–`ff`）
- **BB**：蓝色（`00`–`ff`）
- **AA**：Alpha/不透明度（`00`–`ff`）

示例：
```
addColorMain(ffff00ff),addColorAlt(ff0000ff)
```

这会把主颜色设为黄色，替代颜色设为红色，两者都完全不透明。

::: warning 颜色格式
颜色的十六进制字符串不区分大小写，不能以 `#` 或 `0x` 开头。
:::

## Decal

![](./assets/decals.png)

编号从左上角的 `2` 开始。每行有两种贴花，左半边和右半边各一种。第 1 行是 `2` 和 `3`，第 2 行是 `4` 和 `5`，依此类推。
