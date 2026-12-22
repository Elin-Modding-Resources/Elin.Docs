---
title: Sprite Canvas Size
author: DK
description: Tips for creating sprites larger than 128x128
date: 2026/4/9 13:00
tags: Texture/Variation
---

# Sprite Canvas Size

If the default 128x128 canvas is too small for your drawing, use a larger one. The width and height can be any size.

The game positions a sprite by the center of its canvas, so extend the canvas equally on all sides and keep the drawing in the center:

|**128x128**|**256x256**|
|-|-|
|![](./assets/128c.png)|![](./assets/256c.png)|

If the icon or avatar is out of place, for example on the resident board, adjust `pivotX`, `pivotY` and `scaleIcon` in the [pref file](./pref).

::: tip Same Size, Higher Resolution
A larger canvas makes the sprite take up more space in the game. To keep the size and only raise the resolution, enlarge the whole image and set [`scaleTex`](./pref#high-resolution-sprites) in the pref file. For example, a 256x256 texture with `scaleTex = 200` appears as large as a 128x128 one, but sharper.
:::

> 256 Art by Veila
