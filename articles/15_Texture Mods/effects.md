---
title: Sprite Effects
author: DK
description: Sprite based effect animations.
date: 2026/6/14 21:00
tags: Texture/Effect
---

# Adding Custom Effect

Elin has a list of [prebuilt effects](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md) that you can play with `PlayEffect` or `Effect.Get`. You can also add your own.

## Spritesheet Setup

Your custom effect spritesheet must meet the following requirements:

1. **Format**: All frames of the animation are in a single horizontal row.
2. **Frame Dimensions**: Each frame is a square, such as 32x32, 64x64 or 128x128, so the image width is a multiple of its height.
3. **Location**: Place the spritesheet directly inside the **Texture** folder, not in a subfolder.
4. **Effect ID**: The filename without the extension is the ID of your effect. It must be unique.

::: warning
The first frame is never shown. Leave it blank or repeat the second frame.
:::

For example, to create an effect called `magic_burst`, place `magic_burst.png` in the `Texture` folder. Play it on a character, an item or a `Point` with `PlayEffect("magic_burst")`. To customize a single instance, use `Effect.Get("magic_burst")`, change it, and then call `Play` on it.

## Modifying Effect Templates

To change every later instance of your effect, modify its template once in your plugin class:

```cs
void OnStartCore()
{
    var template = Effect.manager.effects.GetOriginal("magic_burst");
    template.duration = 1f; // length of the whole animation in seconds, 0.5 by default
}
```

Do this in `OnStartCore` or later. In `Awake` your effect cannot be found yet, and it stays unavailable until the game restarts.
