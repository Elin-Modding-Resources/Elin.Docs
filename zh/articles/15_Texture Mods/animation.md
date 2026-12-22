---
title: 动画贴图
author: DK
description: 如何为角色和物品制作动画贴图。
date: 2026/4/9 9:00
tags: Texture/Animation
---

# 准备工作

使用独立 `.png` 贴图的角色和物品（`_idRenderData` 列填 `@chara` 或 `@obj`）可以使用动画贴图。

把这两个文件放进模组的 **Texture** 文件夹：

+ `id.png`：水平排列的精灵图集（Sprite Sheet），所有帧排成一行，每帧宽度相同
+ `id.ini`：动画设置

`id` 必须与模组 Excel 表里的 `id` 列完全一致。

![](./assets/boxchicken.png)

## INI 文件

```ini
frame = 6
time = 0.066
```

+ `frame` 是图集里的帧数
+ `time` 是每帧显示的秒数，默认 `0.2`，最小 `0.016`

这个例子是一个 6 帧、帧间隔 66 毫秒的动画。

## 示例mod

<LinkCard t="庭院之主钢管舞" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3711895231" i="/pole.gif" />

<LinkCard t="Lost Case Monster Girl Takeover" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3609895215" i="https://images.steamusercontent.com/ugc/13866943819130003260/AF709B61B8CC0DB914A09239906A08359D2B0316/?imw=5000&imh=5000&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" />

## 变体

动画贴图可以搭配会自动切换的[贴图变体](./variation)，例如雪地变体。每个动画变体都要有自己的 `.ini`，例如 `id_snow.ini`。

## 运行时切换

要让某一个角色换一套贴图（动图或静态图都行），就设置贴图覆盖，id 填 **Texture** 文件夹里另一张贴图的文件名：

```cs
chara.SetSpriteOverride("my_chara_alt");   // my_chara_alt.png，可选同名 .ini 和 .pref
chara.SetSpriteOverride();                 // 恢复原贴图
```

剧情表里用 [`set_sprite`](../10_Source%20Sheets/drama)。

+ `my_chara_alt_snow.png` 会作为它的雪地变体。没有自己的 `.pref` 时沿用角色原来的设置。
+ 覆盖随角色存档，优先于[自定义皮肤](./skins)。
+ 只对 `_idRenderData` 填 `@chara` 的角色生效。使用图集或 PCC 部件的角色（包括所有本体 NPC）在地图上的贴图不会变。
