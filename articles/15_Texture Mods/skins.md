---
title: Custom Skins
author: DK
description: How to add custom skins
date: 2026/7/14 00:00
tags: Texture/Skin
---

# Skin Folder

To use a texture from the Skin folder, open the resident board in the game, click a resident and choose **Change Skin**. This changes only that NPC. Other NPCs of the same type keep their texture. Residents drawn with [PCC parts](./pcc) don't have this option.

+ **Location:** See the [Location section](#skin-folder-location) below
+ **Size:** 128×128 or 128×256
+ **Background:** Transparent
+ **File type:** png
+ **Filename:** skinname.png
  + skinname is the custom name you choose (the part of the filename before .png). There's no format requirement, but using English letters and numbers is recommended to prevent strange bugs. Don't rename the file once it's in use: characters remember their skin by filename.

You can add a [snow variation](./variation#snow-variation) by putting `skinname_snow.png` next to it.

Skins can be animated too: put an `.ini` with the same name next to the png. See [Sprite Animation](./animation).

## Location {#skin-folder-location}

You can store them locally:

+ **Location:** `%localappdata%low\Lafrontier\Elin\Custom\Skin`
+ **How to open:** In-game, press Esc → Tool → Open My Custom Folder → find the Skin folder

You can also use them as a mod:

+ **Location:** `<ElinGamePath>/Package/<ModName>/Skin`. This also requires the usual [mod package](../2_Getting%20Started/basic_mod) files.

## Compatibility

If you use the Texture Expand mod / Provisional TextureExpand mod (hereafter "TE"):

+ For characters configured with TE, using the resident board's **Change Skin** feature may cause bugs
+ You can write your own TE rule instead. See the manual included with the TE mod for details