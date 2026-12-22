---
title: Sprite Customization (Pref)
author: DK
description: Adjust the position, shadow, icon and resolution of a sprite with a .pref file.
date: 2026/4/9 8:00
tags: Texture/Pref
---

# Pref File

A `.pref` file changes how the game displays a sprite. Use it to adjust the sprite's position, its shadow, and the character icons on the resident board and in the Adventure Ranking.

To create one:

1. Create a `.txt` file next to the sprite's `.png`, in the same folder.
2. Rename it to `id.pref`, where `id` is the filename of the sprite. Change the extension from `.txt` to `.pref`.
3. Open it with Notepad or any text editor and fill in the values.

::: tip
You don't need to restart the game to test values. Save the `.pref` file and switch back to the game window, and the new values apply.
:::

`.pref` files work on sprites that have their own `.png`, such as `@chara`, `@obj` and [custom skins](./skins). If your item or character uses a tile from the sprite sheets, add `usePref` to its `tag` column and put `id.pref` in the `Texture` folder. This kind of `.pref` is only read when the game starts.

## File Content

The file uses the INI format. These are all the fields:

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

+ Leave out the fields you don't need. A missing field counts as `0`.
+ Values must be integers. A decimal such as `1.5` is read as `0`.
+ Field names are case-sensitive.
+ A comment starts with `;` and needs its own line. A comment after a value makes that value `0`.
+ A repeated field, or a line that has no `=` and is not a comment, makes the game ignore the whole file.

::: warning Two Defaults Change
A modded item without a `.pref` file has no shadow. With one, a missing `shadow` counts as `0`, the default shadow. Write `shadow = 1` to keep the item without a shadow.

A modded character without a `.pref` file uses `pivotY = -10`. With one, a missing `pivotY` counts as `0` and the character's icons move up. Write `pivotY = -10` to keep them in place.
:::

## Detailed Explanation

For offsets on the map, `1` is one screen pixel at 100% zoom. Positive `x` moves right and positive `y` moves up.

The shadow fields depend on the direction, numbered `0` to `3`. For items, the numbers are the same as in [directional sprites](./variation#directional-sprites). For characters, the sprite is mirrored in directions 1 and 2.

+ `x`, `y` position offset. `x` is mirrored when the sprite is flipped
+ `z` depth offset. A smaller value draws the sprite further to the front
+ `pivotX`, `pivotY` position offset of icons. The same value can move an icon by a different distance in each window. On the resident board, `1` is 1% of the icon size
+ `shadow` ShadowData id (see the section below)
+ `shadowX`, `shadowY` shadow offset in direction 0. Unlike `x` and `y`, positive values move the shadow left and down
+ `shadowRX`, `shadowRY` shadow offset in direction 1
+ `shadowBX`, `shadowBY` shadow offset in direction 2
+ `shadowBRX`, `shadowBRY` shadow offset in direction 3. `@obj` items only use the first two pairs: direction 2 uses `shadowX`, `shadowY` and direction 3 uses `shadowRX`, `shadowRY`. Characters drawn from sprite sheets also only use the first two: directions 0 and 3 use `shadowX`, `shadowY`, and directions 1 and 2 use `shadowRX`, `shadowRY`
+ `height` height of an item, which raises whatever is stacked on top of it. `0` counts as `10`, and a negative value counts as `0`
+ `heightFix` height offset of the text and small icons floating above the sprite
+ `scaleIcon` percentage points added to the icon scale. A negative value makes the icon smaller. It has no effect in the Adventure Ranking
+ `scaleTex` pixel density of the texture, as a percentage of the default (see the section below). `0` and `100` both mean the default
+ `liquidMod` how much deeper the sprite sinks into liquid. Can be negative
+ `liquidModMax` added to the maximum sinking depth, which is `99` by default
+ `hatY` height offset of the hat a character wears. No hat is drawn when it is `0`
+ `equipX`, `equipY` position offset of an item when it is held. `equipX` is mirrored depending on the direction the holder faces. For a character, they move the hat
+ `stackX` x offset of whatever is stacked on top of the item

## High Resolution Sprites

A texture with more pixels normally appears bigger in the game, not sharper. `scaleTex` lets you use a higher resolution texture and keep the size in the game. Set it to the width of the new texture as a percentage of the original width:

```
scaleTex = new width / original width * 100
```

|Original|High resolution|scaleTex|Result|
|-|-|-|-|
|128x256|256x512|200|same size, 2x sharper|
|128x256|512x1024|400|same size, 4x sharper|
|128x128|384x384|300|same size, 3x sharper|

The other position values in your `.pref` stay valid, so you don't need to adjust them again.

::: warning
Enlarge the texture before you set `scaleTex`. With `scaleTex = 200` and the original texture, the sprite is displayed at half size and **floats above the ground**, because it shrinks towards its center.
:::

::: tip
Use whole multiples (`200`, `300`, `400`). With a value such as `150`, some pixels are displayed larger than others and the edges look uneven.
:::

`@obj` items are displayed at twice their pixel size. For them, a 2x texture with `scaleTex = 200` shows one texture pixel per screen pixel at 100% zoom.

## Shadow Data ID

<!--@include: ./assets/shadow_data.md-->

## Example Mods

### Modify Shadow

<LinkCard t="Keeper of Garden Pole Dance" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3711895231" i="/pole.gif" />

This mod changes the shadow with `shadow` in the `.pref` file.

### Small Icons

<LinkCard t="Lost Case Monster Girl Takeover" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3609895215" i="https://images.steamusercontent.com/ugc/13866943819130003260/AF709B61B8CC0DB914A09239906A08359D2B0316/?imw=5000&imh=5000&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" />

This mod uses `pivotX` and `pivotY` in the `.pref` file to move the character icon on the resident board and in the Adventure Ranking.

Before:

![](./assets/PrefExample-before.png)

<p align="center" style="font-size: 14px; color: var(--vp-c-text-3);">Left is the resident board, right is the Adventure Ranking</p>

After:

![](./assets/PrefExample-after.png)

<p align="center" style="font-size: 14px; color: var(--vp-c-text-3);">Left is the resident board, right is the Adventure Ranking</p>

The values for this character:

```ini
pivotX=0
pivotY=-37
```

Note:

* The `.pref` filename, the sprite filename, and the `id` column in the mod's Excel file must all match exactly.
* `pivotX` and `pivotY` affect the resident board and the Adventure Ranking at the same time, so check both when you test values.
