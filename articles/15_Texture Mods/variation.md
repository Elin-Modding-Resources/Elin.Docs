---
title: Sprite Variations
author: DK
description: How to add directional sprites, skinsets, snow variations and custom states.
date: 2026/4/9 9:00
tags: Texture/Variation
---

# Variation Is Not Mandatory

To add a variation, put a suffix at the end of your sprite filename. The game uses a variation when its file exists and its condition is met; otherwise it uses the base sprite.

For example, when `id` is `doorframe_arch`:

+ `doorframe_arch.png`
+ `doorframe_arch_snow.png`
+ `doorframe_arch_dir0.png`
+ `doorframe_arch_dir0_snow.png`
+ `doorframe_arch_skin1_snow.png`
+ `doorframe_arch_skin1_dir3_snow.png`
+ ...

Variations work on characters, items, [custom skins](./skins) and [animated sprites](./animation). For characters and items, `_idRenderData` in the source sheet must start with `@`, such as `@chara` or `@obj`. With any other value the map keeps drawing the sprite sheet, and your texture only shows up in menus.

::: warning Don't Forget the Base Sprite
Even if you provide variations, you still need to provide a base sprite, `myCustomID.png`.
:::

## Chara Skinsets

Skinsets give characters with the same ID different looks. The files come in pairs, one for male and one for non-male (female and ???), and each new character gets a random pair. Counting starts from 0: even numbers are male, odd numbers are non-male.

There is no limit to how many pairs you can define.

### When Character Gender Is Random

**Example 1: Single Skinset Pair**

To give the character `ninja` one sprite for male and another for non-male, put `0,1` into the `tiles` column in the Excel, then provide `ninja_skin0.png` and `ninja_skin1.png`.

**Example 2: Multiple Skinset Pairs**

To give an NPC 6 variations (3 images for male and 3 images for non-male):
+ Provide sprites `_skin0` to `_skin5`.
+ Put `0,1,2,3,4,5` into the `tiles` column in the Excel.

### When Character Gender Is Fixed to One Type

A male character still only uses the even numbers, and a non-male character only the odd ones. List two numbers in `tiles` for each look, and provide only the files for that gender.

For example, to give a character three random looks, put `0,1,2,3,4,5` into the `tiles` column of the Excel. Provide `_skin0`, `_skin2` and `_skin4` if the character is male, or `_skin1`, `_skin3` and `_skin5` if not.

### Note

In C#, `idSkin` sets the skin number of a character. It only works when the `tiles` column has more than one entry. `0` keeps the random pick described above, unless the character has the `staticSkin` tag; with the tag, `0` means `_skin0`. To switch a single character's sprite at runtime, use a [sprite override](./animation#switching-at-runtime) instead.

## Item Skins

An item can have several looks. The base sprite is the first one; name the others `id_skin1.png`, `id_skin2.png` and so on.

You also need to put one number per extra look into the `skins` column of the [Thing](../10_Source%20Sheets/thing) sheet, e.g. `1,2` for `_skin1` and `_skin2`. The game only uses how many numbers there are, not their values.

The build and craft menus then list every look, including the base one. Add the `randomSkin` tag to give the item a random look when it is generated.

## Directional Sprites

Directional sprites are for items that can be rotated, mostly furniture. You can provide up to 4 directional variations with `id_dir0.png`, `id_dir1.png`, `id_dir2.png`, and `id_dir3.png`. The directions are front, front reversed, back, and back reversed. A direction without a file uses the base sprite.

On the map, the game mirrors the picture for directions 1 and 3. To add a back view, provide `id_dir2.png` and a copy of it named `id_dir3.png`.

Characters always use the sprite for direction 0, and the game mirrors it when they turn. Files for other directions have no effect on them.

## Snow Variation

Provide `id_snow.png` to change the sprite while the character or item is on a snow-covered tile: outdoors, in winter or in a snowy area.

## Suffix Order

The variations above can be combined in any order: `id_snow_skin1.png` and `id_skin1_snow.png` are the same to the game.

When several files match, the game uses the first one in this list:

+ `_skinN_dirN_snow`
+ `_skinN_dirN`
+ `_skinN_snow`
+ `_skinN`
+ `_dirN_snow`
+ `_dirN`
+ `_snow`
+ the base sprite

## Custom States

A mod can add its own states, such as a combat sprite. Register a suffix and a rule once when your mod loads:

```cs
SpriteReplacer.states.Add(("_combat", c => c.Chara?.IsInCombat == true));
```

While the rule holds, `id_combat.png` replaces the normal sprite. Add `id_combat.ini` to animate it. The suffix combines with the other variations in any order, such as `id_combat_snow.png` or `id_skin1_combat.png`.

+ Only one state applies at a time. When several rules hold, the earliest entry in `states` wins, so use `states.Insert(0, ...)` for a state that should beat the others.
+ Rules run every frame for anything on screen that has a matching file, and also when an icon is drawn, possibly for a character on another map. Keep them cheap and free of side effects. A rule that throws counts as false and is logged once.
+ A state uses the `.pref` of the base sprite.

For anything a rule can't express, patch `GetSpriteData(int dir = 0, bool snow = false)` so it returns the `SpriteData` you want drawn. Patch `Card.GetSpriteData` for items and `Chara.GetSpriteData` for characters. Static and animated standalone textures both use the result.
