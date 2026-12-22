---
title: 肖像
author: DK
description: 如何为 PC 和 NPC 添加肖像
date: 2026/4/9 15:00
tags: Texture/Portrait
---

# 肖像要求

肖像（Portrait）也叫立绘，是放在[模组包](../2_Getting%20Started/basic_mod)的 `Portrait` 文件夹里的 `.png` 文件。

+ 尺寸：240x320
+ 背景：透明
+ 文件命名：**类别**_**性别**-**名字**.png

类别：
+ **`c`**：默认的角色肖像
+ **`foxfolk`**：狐狸种族肖像（米芙、涅芙）
+ **`guard`**：守卫肖像
+ **`special`**：特殊肖像，例如少女、妹、流放者

性别：
+ **`m`**：男
+ **`f`**：女
+ **`n`**：未知（???），任何性别的角色都可以使用

名字：
+ 建议使用英文字母和数字

## 玩家肖像

添加新的玩家肖像时，可以使用上述任何类别，名字任取，例如 `c_f-myportraits01.png` 或 `special_n-myportraits02.png`。文件名不能与其他肖像重复。

使用随机肖像的 NPC 也会从你添加的 `c`、`guard`、`foxfolk` 肖像里选取。

## NPC 肖像

少部分硬编码的 NPC 只使用特定的肖像。除 `citizen_exile` 外，它们从 ID 包含表中文字的所有肖像里随机选取，所以添加 `special_f-littlegirl_my01.png` 就能让 `shojo` 多一种肖像：

|角色 id|肖像 id|角色名字|
|-|-|-|
|`shojo`|`special_f-littlegirl`|少女|
|`sister`|`special_f-littlesister`|妹|
|`sister_shark`|`special_f-littlesister`|妹鲨|
|`sister_penguin`|`special_f-littlesister`|妹企鹅|
|`imotoroid`|`special_f-littlesister`|妹形机器人|
|`imotoroid_origin`|`special_f-littlesister`|妹|
|`citizen_exile`|`special_n-exile`（不随机）|流放者|

独特 NPC（Unique NPC）使用 `UN_id` 作为肖像 ID，例如菲亚玛是 `UN_fiama`，格温是 `UN_gwen`。

要替换独特 NPC 的肖像，就提供一张肖像 ID 相同的图片。

## 新角色Mod的肖像

<!-- 此标题是 character.md 使用的跳转锚点。 -->

新角色的肖像同样使用 `UN_` 前缀，角色会固定显示这张肖像。

+ **尺寸：** 建议 240x320。使用其他尺寸时保持宽:高=3:4，缩放可能影响图片质量。
+ **背景：** 透明
+ **文件命名：** `UN_id.png`，其中 `id` 是你在[角色源表](../10_Source%20Sheets/character)的 `id` 列里填写的内容

## 头发图层

可选的第二张图，只包含头发。游戏按角色的发色给它染色，再叠在普通肖像上面。本体的 `c`、`foxfolk`、`guard`、`special` 肖像大多带有头发图层，`UN_` 肖像通常没有。你可以给任何肖像添加。

+ **尺寸：** 与普通肖像相同，240x320
+ **背景：** 透明
+ **文件命名：** 肖像 ID 后加 `-overlay`，例如 `c_f-myportraits01-overlay.png` 或 `UN_id-overlay.png`

画法如下，可以参考 `<游戏安装目录>/Package/_Elona/Portrait` 里的图片：

+ 用灰度画头发，位置与普通肖像里的头发重合。白色部分显示为发色，灰色越深，发色越暗，黑色保持黑色。
+ 其余部分留透明。
+ 普通肖像里也要画头发。随机发色是半透明的，下面的头发会透出来。有些界面只显示普通肖像，例如报纸。

使用 [PCC 部件](./pcc)绘制的角色，发色取自头发部件的颜色。其他角色的发色是随机的，同一个角色的发色固定不变。要修改发色，请打开居民告示板，点击居民，选择**编辑外貌**。`shojo` 在你修改发色之后才会显示头发图层。

::: warning 替换带有头发图层的肖像
替换 `c_f-1.png` 这类带有头发图层的本体肖像时，要同时提供自己的 `c_f-1-overlay.png`，否则原来的头发会盖在你的图片上。如果不需要染色，就放一张完全透明的图片。
:::

## 全身立绘

剧情开启[全身立绘](../10_Source%20Sheets/drama#全身立绘)对话框时使用的大图，可选。

+ **尺寸：** 不限，显示时保持原比例。建议使用竖图。
+ **背景：** 透明
+ **文件命名：** 肖像 ID 后加 `-full`，例如 `UN_id-full.png`

同 ID 的普通肖像（如 `UN_id.png`）仍然必须提供。全身立绘上不会叠加头发图层。
