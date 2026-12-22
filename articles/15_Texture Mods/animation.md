---
title: Sprite Animation
author: DK
description: How to make animated sprites for character and items.
date: 2026/4/9 9:00
tags: Texture/Animation
---

# Preparation

Characters and items that use their own `.png` (`@chara` or `@obj` in the `_idRenderData` column) can be animated.

Put these two files in the **Texture** folder of your mod:

+ `id.png`, a horizontal sprite sheet with all frames in one row, each frame the same width
+ `id.ini`, the animation settings

`id` must match the `id` column in the mod's Excel file exactly.

![](./assets/boxchicken.png)

## INI

```ini
frame = 6
time = 0.066
```

+ `frame` is the number of frames in the sprite sheet
+ `time` is how long each frame stays on screen, in seconds. The default is `0.2` and the minimum is `0.016`

This example is an animation with 6 frames at a 66 ms interval.

## Example

<LinkCard t="Keeper of Garden Pole Dance" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3711895231" i="/pole.gif" />

<LinkCard t="Lost Case Monster Girl Takeover" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3609895215" i="https://images.steamusercontent.com/ugc/13866943819130003260/AF709B61B8CC0DB914A09239906A08359D2B0316/?imw=5000&imh=5000&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" />

## Variation

Animated sprites can have [variations](./variation) that switch automatically, such as a snow version. Give each animated variation its own `.ini`, such as `id_snow.ini`.

## Switching at Runtime

To give one character a different sprite, animated or not, set a sprite override. Use the filename of another texture in your **Texture** folder as its id:

```cs
chara.SetSpriteOverride("my_chara_alt");   // my_chara_alt.png, optional .ini and .pref
chara.SetSpriteOverride();                 // back to the normal sprite
```

In drama sheets, use [`set_sprite`](../10_Source%20Sheets/drama).

+ `my_chara_alt_snow.png` works as its snow variation. Without its own `.pref`, the override uses the character's.
+ The override is saved with the character and takes priority over a [custom skin](./skins).
+ It only works on characters with `@chara` in `_idRenderData`. Characters drawn from sprite sheets or PCC parts, including all base game NPCs, keep their sprite on the map.
