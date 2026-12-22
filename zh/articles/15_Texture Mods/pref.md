---
title: 贴图渲染自定义（Pref）
author: DK
description: 用 .pref 文件调整贴图的位置、阴影、图标和分辨率。
date: 2026/4/9 8:00
tags: Texture/Pref
---

# Pref 文件

`.pref` 文件用来调整贴图在游戏里的显示效果，包括贴图位置、阴影，以及居民告示板和冒险者排行里的角色图标。

创建方法：

1. 在贴图 `.png` 所在的文件夹里新建一个 `.txt` 文本文件。
2. 把它重命名为 `id.pref`，`id` 是贴图的文件名，后缀由 `.txt` 改为 `.pref`。
3. 用记事本或其他文本编辑器打开，填写数值。

::: tip 提示
测试数值时无需重启游戏。保存 `.pref` 文件后切回游戏窗口，新数值就会生效。
:::

`.pref` 文件对自带 `.png` 的贴图有效，例如 `@chara`、`@obj` 和[自定义皮肤](./skins)。如果物品或角色用的是图集里的图块，就在它的 `tag` 列加上 `usePref`，并把 `id.pref` 放进 `Texture` 文件夹。这种 `.pref` 只在游戏启动时读取。

## 文件内容

文件采用 INI 格式，全部字段如下：

```ini
x = 0
y = 0
z = 0
pivotX = 0
pivotY = 0
shadow = 0
shadowX = 0
shadowY = 0
shadowRX = 0
shadowRY = 0
shadowBX = 0
shadowBY = 0
shadowBRX = 0
shadowBRY = 0
height = 0
heightFix = 0
scaleIcon = 0
scaleTex = 100
liquidMod = 0
liquidModMax = 0
hatY = 0
equipX = 0
equipY = 0
stackX = 0
```

+ 用不到的字段可以省略，省略的字段按 `0` 处理。
+ 数值只能是整数，`1.5` 这样的小数会被读成 `0`。
+ 字段名区分大小写。
+ 注释以英文分号 `;` 开头，必须单独占一行。写在数值后面会让该数值变成 `0`。
+ 同一字段写了两次，或者有一行既没有 `=` 也不是注释，整个文件都会失效。

::: warning 有两个默认值会变
模组物品没有 `.pref` 文件时不显示阴影。有 `.pref` 但没写 `shadow` 时，`shadow` 按 `0`（默认阴影）处理。不想要阴影就写上 `shadow = 1`。

模组角色没有 `.pref` 文件时，`pivotY` 是 `-10`。有 `.pref` 但没写 `pivotY` 时按 `0` 处理，角色图标会上移。想保持原位就写上 `pivotY = -10`。
:::

## 详细说明

地图上的位置偏移以 100% 缩放下的 1 个屏幕像素为单位，`x` 为正时向右移，`y` 为正时向上移。

阴影字段按朝向区分，朝向的编号是 `0` 到 `3`。物品的编号与[方向性贴图](./variation#方向性贴图)相同，角色在朝向 1 和 2 时贴图是翻转的。

+ `x`, `y` 位置偏移量。贴图翻转时 `x` 的方向也会翻转
+ `z` 前后层次偏移量，数值越小越靠前
+ `pivotX`, `pivotY` 图标的位置偏移量。同一数值在不同界面里移动的距离可能不同，在居民告示板上 `1` 是图标尺寸的 1%
+ `shadow` 阴影数据 ID（见下面章节）
+ `shadowX`, `shadowY` 朝向 0 的阴影偏移量。与 `x`、`y` 相反，数值为正时阴影向左、向下移
+ `shadowRX`, `shadowRY` 朝向 1 的阴影偏移量
+ `shadowBX`, `shadowBY` 朝向 2 的阴影偏移量
+ `shadowBRX`, `shadowBRY` 朝向 3 的阴影偏移量。`@obj` 物品只用前两组：朝向 2 用 `shadowX`、`shadowY`，朝向 3 用 `shadowRX`、`shadowRY`。使用图集的角色也只用前两组：朝向 0 和 3 用 `shadowX`、`shadowY`，朝向 1 和 2 用 `shadowRX`、`shadowRY`
+ `height` 物品的高度，决定叠在它上面的东西抬高多少。`0` 按 `10` 处理，负数按 `0` 处理
+ `heightFix` 贴图上方悬浮的文字和小图标的高度偏移量
+ `scaleIcon` 图标缩放比例增减的百分点，负数会缩小图标。对冒险者排行里的图标无效
+ `scaleTex` 贴图的像素密度，以默认密度的百分比表示（见下面章节）。`0` 和 `100` 都表示默认
+ `liquidMod` 贴图在液体中下沉深度的增减量，可为负
+ `liquidModMax` 下沉深度上限的增减量，默认上限是 `99`
+ `hatY` 角色所戴帽子的高度偏移量，为 `0` 时不显示帽子
+ `equipX`, `equipY` 物品被手持时的位置偏移量，`equipX` 的方向随持有者的朝向翻转。用在角色上时，移动的是角色戴的帽子
+ `stackX` 叠在该物品上面的东西的 X 轴偏移量

## 高清贴图

像素更多的贴图在游戏里通常只会变大，不会变清晰。`scaleTex` 可以让高分辨率贴图保持原来的显示尺寸，填新贴图宽度相当于原贴图宽度的百分比：

```
scaleTex = 新贴图宽度 / 原贴图宽度 * 100
```

|原始素材|高清版|scaleTex|结果|
|-|-|-|-|
|128x256|256x512|200|尺寸不变，清晰度 2 倍|
|128x256|512x1024|400|尺寸不变，清晰度 4 倍|
|128x128|384x384|300|尺寸不变，清晰度 3 倍|

`.pref` 里其他的位置数值继续有效，不用重新调整。

::: warning
先放大贴图，再设置 `scaleTex`。如果仍用原贴图却设置 `scaleTex = 200`，贴图会缩小一半，**还会浮空**，因为它是向中心缩小的。
:::

::: tip
建议使用整数倍率（`200`、`300`、`400`）。用 `150` 这样的数值时，像素显示得大小不一，边缘会不均匀。
:::

`@obj` 物品以两倍像素尺寸显示。对这类物品，2 倍大小的贴图配 `scaleTex = 200`，在 100% 缩放下贴图像素与屏幕像素一一对应。

## 阴影数据 ID

<!--@include: ./assets/shadow_data.md-->

## 示例mod

### 修改影子渲染

<LinkCard t="庭院之主钢管舞" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3711895231" i="/pole.gif" />

此mod在 `.pref` 文件里用 `shadow` 修改了影子。

### 小图标

<LinkCard t="Lost Case Monster Girl Takeover" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3609895215" i="https://images.steamusercontent.com/ugc/13866943819130003260/AF709B61B8CC0DB914A09239906A08359D2B0316/?imw=5000&imh=5000&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" />

此mod在 `.pref` 文件里用 `pivotX` 和 `pivotY` 调整了角色在居民告示板和冒险者排行里的图标位置。

修正前：

![](./assets/PrefExample-before.png)

<p align="center" style="font-size: 14px; color: var(--vp-c-text-3);">左侧为居民告示板，右侧为冒险者排行</p>

修正后：

![](./assets/PrefExample-after.png)

<p align="center" style="font-size: 14px; color: var(--vp-c-text-3);">左侧为居民告示板，右侧为冒险者排行</p>

此角色使用的数值：

```ini
pivotX=0
pivotY=-37
```

注意：

* `.pref` 的文件名、贴图的文件名、模组 Excel 表里的 `id` 列，三者必须完全一致。
* `pivotX` 和 `pivotY` 同时影响居民告示板和冒险者排行，测试数值时要兼顾两处。
