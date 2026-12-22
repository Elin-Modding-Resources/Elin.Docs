---
title: PCC 部件
author: DK
description: 如何创建自定义 PCC 部件
date: 2026/4/19 13:00
tags: Texture/PCC
---

# PCC

玩家的小人图就是 PCC，由衣服、裤子、眼睛等部件叠加而成。除了衣服，你还可以制作人鱼尾、狐狸尾等部件，或者把主角改成史莱姆。坐骑图也是 PCC 图片。

## PCC 画布

PCC 部件是由 4x4 个图块构成的精灵图集（sprite sheet），每个图块 32×48 像素，整张图是 128×192 像素。每一行是一个方向（从上到下依次为正面、左、右、背面），每一列是一帧。

![](./assets/pcc_body_1.png)

## 图层与路径

PCC 部件按以下顺序绘制，后面的图层会盖住前面的：

* hairbk
* mantle
* body
* undie
* boots
* pants
* cloth
* chest
* belt
* glove
* eye
* hair
* subhair
* face
* head
* etc
* mantlebk

`hairbk` 是 `hair` 画在身体后面的部分，`mantlebk` 是 `mantle` 画在其他所有图层前面的部分。

## 图片命名

PCC 部件必须遵循此格式：
`pcc_layer_uniqueId.png`

例子：

* `pcc_face_mypccmod01.png`
* `pcc_cloth_customwardrobe3.png`

`uniqueId` 是独特 ID，必须遵循下列规则：

* 保持唯一以避免冲突。`hairbk` 和 `mantlebk` 例外，要与所属的 `hair` 或 `mantle` 使用相同的 `uniqueId`
* 不包含下划线（`_`）

建议使用英文字母和数字。

## 文件位置

把 PCC 图片放进[模组包](../2_Getting%20Started/basic_mod)的 `Actor/PCC/female` 文件夹，即 `<游戏安装目录>/Package/<ModName>/Actor/PCC/female`。男性角色也用 `female` 文件夹。

## 坐骑

把坐骑图片放进 `Actor/PCC/ride` 文件夹，命名为 `pcc_body_uniqueId.png`。坐骑的图块可以大于 32×48，本体坐骑的图块是 40×60 或更大。

要在游戏里选用这张图，就让坐骑站到拴马桩上，点击它并选择**骑乘皮肤变更**，滑块上显示的是 `uniqueId`。

要调整骑乘者的位置，就在文件名里加上以像素为单位的偏移量：`pcc_body_uniqueId-y-jump-x.png`。

* `y` 抬高骑乘者
* `jump` 每隔一帧再把骑乘者抬高一些
* `x` 在朝左或朝右时把骑乘者向后移
* 可以再加第四个数字，让骑乘者的绘制层次更靠前
* 负数用 `m` 表示，例如 `m2` 是 -2

例如本体有 `pcc_body_3-m2-6-0.png`。前三个偏移量没有写全时，全部按 0 处理。坐骑的 `uniqueId` 里不要使用 `-`。

## 更大画布

游戏会把部件拉伸到身体的画布大小，所以图块不是 32×48 的部件会变形。要使用其他尺寸，请安装 [Variable Sprite Support](https://steamcommunity.com/sharedfiles/filedetails/?id=3369451909) 模组，用法见该模组的描述。

这个模组用于“帽子”等额外追加的部件，无法直接做出“巨人”的躯干。
