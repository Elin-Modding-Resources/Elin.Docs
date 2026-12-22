---
title: 自定义皮肤
author: DK
description: 如何添加自定义皮肤（自定义文件夹内，Skin文件夹）
date: 2026/7/14 00:00
tags: Texture/Skin
---

# Skin文件夹

要使用 Skin 文件夹里的贴图，请在游戏内打开居民告示板，点击居民，选择**改变贴图**。这只会改变这一个 NPC，同类的其他 NPC 不受影响。使用 [PCC 部件](./pcc)绘制的居民没有这个选项。

+ **位置：** 见下文[位置章节](#skin-folder-location)
+ **尺寸：** 128×128 或 128×256
+ **背景：** 透明
+ **文件类型：** png
+ **文件命名：** skinname.png
  + skinname 是你自定义的名字（就是文件名里 .png 前面的部分），没有格式要求，但建议使用英文和数字命名，以防止出现奇怪的 bug。皮肤用上之后不要再改文件名，角色是按文件名记住皮肤的。

在旁边放一张 `skinname_snow.png`，就可以添加[雪地变体](./variation#雪地变体)。

皮肤也可以是动图：在 png 旁边放一个同名的 `.ini` 即可，详见[动画贴图](./animation)。

## 位置 {#skin-folder-location}

可以存放在本地：

+ **位置：** `%localappdata%low\Lafrontier\Elin\Custom\Skin`
+ **打开方式：** 游戏内按 Esc → 工具 → 打开自定义文件夹 → 找到 Skin 文件夹

也可以做成模组使用：

+ **位置：** `<游戏安装目录>/Package/<ModName>/Skin`。需要准备[模组包](../2_Getting%20Started/basic_mod)的必需文件。

## 兼容性

如果你使用了 Texture Expand 模组或 Provisional TextureExpand 模组（以下简称 TE）：

+ 对有 TE 设置的角色使用居民告示板的**改变贴图**功能，可能会出 bug
+ 你可以改为自己写一段 TE 规则，详情请阅读 TE 模组附带的说明书

<!--翻译表
本文位置章节打开方式中，按钮翻译为：
工具=Tool=ツール，
打开自定义文件夹=Open My Custom Folder=差し替えフォルダを開く
-->
<!--翻译表2
居民告示板（一种游戏内家具）：
居民告示板=resident board=住人掲示板
改变贴图（居民告示板里的按钮）：
改变贴图=Change Skin=スキンを変更
-->
<!--
居民告示板的改变贴图，只是一种改变贴图的方式，游戏有多种改变贴图的方式。
-->