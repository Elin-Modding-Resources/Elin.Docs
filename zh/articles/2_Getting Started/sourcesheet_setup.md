---
title: 新手指南：填表制作 Elin 模组
author: Han
description: 创建基础 Elin 源表模组的简短教程。
date: 2026/06/11 00:00
tags: Guide/General
---

# 简介

大部分 Elin 模组不需要编程。

创建一个[模组包](./basic_mod)，再按正确的格式填写 xlsx 文件（Excel 表格），你就可以向 Elin 添加角色、物品等各种内容。

本页介绍如何准备这些文件。每一列该填什么，请移步总目录的 `源表` 分区。<!--Menu=总目录=メニュー-->

## 示例模组设置

完整的文件夹结构如下。模组文件夹本身（Mod Package）、`package.xml` 和 `preview.jpg` 是必需的，其他用不到的文件夹可以省略：

![img](./assets/mod_package_layout.png)

**LangMod** 文件夹包含以语言代码命名的子文件夹。刚开始时，你只需要从 `EN` 和 `JP` 中选一个。

把你的 xlsx 文件直接放进所选的语言文件夹，它们就是你的源表。所有源表要放在同一个语言文件夹里，因为游戏只从其中一个读取源表。

## 源表 (Source Sheets)

Elin 的官方源表在导航栏**源表**的下拉菜单里：

![img](./assets/elin_sources.png)

::: details 如果找不到这个按钮
如果屏幕较小，或者缩放比例太大，这个按钮可能会被隐藏。请点击汉堡菜单（三条横线），找到**源表**。
![](./assets/hamburger_menu.png)
:::

这些文件由开发者上传，供模组制作者参考。每个文件包含多个工作表（sheet），打开文件后可以在底部看到。

::: warning 不要复制官方的数据行
不要把官方源表已有的数据行留在你的源表里。`id` 相同的行会覆盖官方的行。
:::

你需要一个能编辑 xlsx 文件的程序，例如 Microsoft Excel、LibreOffice Calc 或 Google 表格。

为你的模组新建一个 xlsx 文件。根据需要添加工作表（点击 + 按钮），并在底部重命名（右键点击），让每个名称都与官方工作表的名称一致，例如 `Chara`、`Race`、`Job`。

|Excel|LibreOffice|
|-|-|
|![](./assets/0_ExcelSheets.png)|![](./assets/1_LibreOfficeCalc.png)|

支持的游戏数据工作表（`SourceData`）：
```txt:no-line-numbers
Chara, CharaText, Tactics, Race, Job, Hobby
Thing, ThingV, Food, Recipe, SpawnList, Category, Collectible, KeyItem
Element, Calc, Stat, Check, Faction, Religion, Zone, ZoneAffix, Quest, Area, HomeResource, Research, Person
GlobalTile, Block, Floor, Obj, Deco, CellEffect, Material
```

支持的文本工作表（`SourceLang`）：
```txt:no-line-numbers
General, Game, List, Word, Note
```

这些是**工作表名称**，不是文件名。使用其他名称的工作表会被跳过。

文件名可以自己取，例如 `MyMod.xlsx`。请使用英文字母和数字，不要使用汉语。以 `.` 开头或包含 `~` 的文件会被游戏跳过。

你可以把所有工作表放在一个 xlsx 文件里，也可以拆分到多个 xlsx 文件。

## 数据行

从同名的官方工作表中，把前 3 行复制到你自己的工作表里。请确保复制了整行。
![](./assets/3_CopyHeaderRows.png)

+ **第 1 行**是表头，即每一列的名称。不要更改此行。  
+ **第 2 行**是每一列的数据类型。  
+ **第 3 行**是默认值，该列的单元格留空时使用。  
+ **第 4 行**开始填写你自己的数据。

数据行之间不要留空行。游戏读到第一列为空的行时，就会停止读取这个工作表。

`dialog.xlsx` 不是源表，它的数据从第 5 行开始。用法请看[角色](../10_Source%20Sheets/character)页面。

## 快速总结

### Lang
- 玩家看到的文字，从日志到 UI 元素都在这里。如果你不打算编写代码，可能不需要在这里做太多修改。计划添加大量新内容的模组制作者应该熟悉这个文件。

### SourceCard
- Thing - 物品。
- [ThingV](../10_Source%20Sheets/thingv) - 已有物品的变体，例如家具变体。
- Food - 食物及其属性。
- Recipe - 制作配方。
- SpawnList - 生成列表，决定商店出售哪些物品、哪些区域生成哪些怪物。
- Category - 物品类别。
- Collectible - 垃圾物品，主要用于装饰或任务。
- KeyItem - 重要物品。

### SourceChara
- Chara - 角色。
- CharaText - 情景气泡。角色在某些情景下（例如进入战斗时）说的台词，以气泡形式显示在头顶。
- Tactics - 战斗 AI。决定每种战术风格在回合中采取各种行动的权重。
- Race - 角色种族。
- Job - 角色职业，也称为 Class。
- Hobby - 角色的爱好和工作。每个角色至少各有一个。

### SourceGame
- Element - 主能力、技能、专长、魔法和能力。
- Calc - 魔法和能力的骰子计算。
- Stat - 状态，例如增益和减益效果。
- Check - 技能检定的设置，可以不用管。
- Faction - 游戏阵营。这部分大多是硬编码（写死在程序里）的。
- Religion - 游戏宗教（神的信仰）。
- Zone - 区域数据。
- ZoneAffix - 为随机奈菲亚的名称添加的形容词。
- Quest - 任务数据，例如名称、描述和发布者。
- Area - 可用的房间类型。
- HomeResource - 据点的各项数值。
- Research - 许可证书和奖励。
- Person - 显式定义的剧情角色（Actor）。不是必须使用的。

### SourceBlock
- GlobalTile - 世界地图上使用的图块，以及从该图块进入的区域类型。不包括放置在地图上的地点，例如城市、地牢和奈菲亚。
- Block - 方块、墙壁、屋顶、楼梯，用于建造。
- Floor - 地板。
- Obj - 物体。
- Deco - 装饰图块（墙面/地面装饰）。
- CellEffect - 应用于图块的额外效果。
- Material - 游戏中可用的材质。

列参考：Block / Floor / Obj / Deco / CellEffect 见[瓦片](/zh/articles/10_Source%20Sheets/tile)，材质见[材质](/zh/articles/10_Source%20Sheets/material)。

## 除日语英语外的其他语言

### 前置知识

源表的文本列是成对的，每种语言一列。以 `name_JP` 和 `name` 为例：
+ 带有 `_JP` 后缀的是日文列。
+ 无后缀的是英文列，但也可以当作翻译列使用。

### 例子

以中文 `CN` 为例，创建一个 `CN` 文件夹。

1. 在 `EN` 或 `JP` 文件夹之一填写源表，然后复制到 `CN` 文件夹。这里复制的是你自己的源表，不是官方源表。
2. 翻译有 `_JP` 列配对的无后缀列。不要改动表头、日文列和其他列，即使其中有英文单词，那些也是数据。
3. 如果 `CN` 文件夹里已有 `SourceLocalization.json`，先退出游戏，备份并删除这个文件。否则其中已有的文本会保留，你在源表里写的翻译不会导出。
4. 把结果导出为 `SourceLocalization.json` 翻译文件，然后删除 `CN` 文件夹中的源表。如何导出 `json`，详见[翻译](../10_Source%20Sheets/localization)页面。

你也可以先导出 `SourceLocalization.json` 文件，再直接在 `json` 文件里翻译。
