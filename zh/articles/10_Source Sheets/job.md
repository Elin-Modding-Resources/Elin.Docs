---
title: Job 职业
author: Han
description: 职业表各列的参考文档。
date: 2025/12/11 00:00
tags: SourceSheet/Job
---

# 职业表 (Job)

<LinkCard t="SourceChara/Job" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1273461943#gid=1273461943" />

职业表是 Chara 表的一个标签页，在底部切换。

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`domain` 是 `eleFire,eleCold,eleLightning`。其他列没有默认值，数字列留空等于 `0`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## 列说明

|列|类型|描述|
|-|-|-|
|id|文本|职业的唯一 ID。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。不要包含空格，可以用 snake_case 写法，例如 `mymod_job_baker`。|
|name_JP|文本|职业的日文名称。|
|name|文本|职业的英文名称。其他语言使用 [SourceLocalization.json](./localization)。|
|playable|整数|创建角色时玩家能否选择这个职业。`1`：始终可选。`2`–`6` 或留空：在创建角色的界面勾选“追加种族与职业”后可选。`7`–`8`：在游戏设置中开启“增加更多种族与职业”后可选。`9`：不可选。冒险者从值为 `4` 或更低的职业中随机获得一个。|
|STR/END/DEX/PER/LER/WIL/MAG/CHA/SPD|整数|与种族的同名列相加的数值。|
|ratio|—|估算职业强度的公式。游戏不读取，留空即可。|
|elements|文本|职业自带的专长和技能，从[元素表](./element)的 alias 列中选择，用半角逗号分隔。加 `/N` 设置等级（默认 `1`），例如 `weaponSword/6,tactics/4,featWarrior/2`。|
|weapon|文本[]|武器**分类**，用半角逗号分隔。游戏为角色生成装备时随机选一个，例如 `sword,axe,blunt,polearm,scythe`。这里填 `Category` 表中的 ID，不能填物品 ID，填了不存在的分类会在创建角色时抛出异常。只有会生成装备的角色才用到这一列，即种族的 `EQ` 列或角色的 `equip` 列不为空。|
|equip|文本|职业的远程武器。`archer` 添加弓或弩，`inquisitor` 和 `gunner` 添加枪。`none` 不生成任何装备，`weapon` 列里的武器也不生成。其他值（如 `warrior`）不添加远程武器。**区分大小写**。|
|domain|文本|玩家初始的专业领域，填魔法元素的 alias，例如 `eleFire,eleCold,eleLightning`。**至少填 3 个**，不足 3 个时，更改专业领域的窗口会抛出异常。留空使用第 3 行的默认值。NPC 的专业领域只显示在角色信息窗口里，没有效果。|
|detail_JP|文本|职业的日文说明。|
|detail|文本|职业的英文说明。|
