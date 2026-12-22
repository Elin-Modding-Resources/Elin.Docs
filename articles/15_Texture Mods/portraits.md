---
title: Portraits
author: DK
description: How to add portraits for pc and npc.
date: 2026/4/9 15:00
tags: Texture/Portrait
---

# Portrait Spec

Portraits are `.png` files placed in the `Portrait` folder inside your [mod package](../2_Getting%20Started/basic_mod).

+ Size: 240x320
+ Background: Transparent
+ Filename: **category**_**gender**-**name**.png

Categories:
+ **`c`**, default character portraits
+ **`foxfolk`**, Mifu and Nefu race portraits
+ **`guard`**, guard portraits
+ **`special`**, special portraits such as little girl, sister, exile

Genders:
+ **`m`**, male
+ **`f`**, female
+ **`n`**, unknown (???). Characters of any gender can use it

Names:
+ English letters and digits are recommended

## Player Portraits

When adding new player portraits, you can use any category above with any name, such as `c_f-myportraits01.png` or `special_n-myportraits02.png`. Make the filename unique.

NPCs with a random portrait also pick from the `c`, `guard` and `foxfolk` portraits you add.

## NPC Portraits

Some hardcoded NPCs only use certain portraits. Except for `citizen_exile`, they pick one at random from all portraits whose id contains the text in the table, so `special_f-littlegirl_my01.png` adds one more choice for `shojo`:

|Chara id|Portrait id|Name|
|-|-|-|
|`shojo`|`special_f-littlegirl`|little girl|
|`sister`|`special_f-littlesister`|younger sister|
|`sister_shark`|`special_f-littlesister`|younger shark sister|
|`sister_penguin`|`special_f-littlesister`|younger penguin sister|
|`imotoroid`|`special_f-littlesister`|younger sisteroid|
|`imotoroid_origin`|`special_f-littlesister`|younger sister|
|`citizen_exile`|`special_n-exile` (non-random)|exile|

Unique NPCs use `UN_id` as their portrait id. For example, Fiama uses `UN_fiama` and Gwen uses `UN_gwen`.

To replace the portrait of a unique NPC, provide a portrait with the same portrait id.

## Portrait for a New Character Mod

<!-- This header is used as an anchor in character.md. -->

The portrait of a new character also uses the `UN_` prefix. The character then always shows this portrait.

+ **Size:** 240x320 is recommended. For other sizes, keep a width:height ratio of 3:4; scaling may affect image quality.
+ **Background:** Transparent
+ **File Naming:** `UN_id.png`, where `id` is what you entered in the `id` column of the [Character Source Sheet](../10_Source%20Sheets/character)

## Hair Layer

An optional second image that contains only the hair. The game tints it with the character's hair color and draws it on top of the regular portrait. In the base game, most `c`, `foxfolk`, `guard` and `special` portraits have one, while `UN_` portraits usually don't. You can add one to any portrait.

+ **Size:** The same as the regular portrait, 240x320
+ **Background:** Transparent
+ **File Naming:** The portrait id followed by `-overlay`, such as `c_f-myportraits01-overlay.png` or `UN_id-overlay.png`

To draw it, use the files in `<ElinGamePath>/Package/_Elona/Portrait` as a reference:

+ Draw the hair in grayscale, in the same position as in the regular portrait. White areas take on the hair color, darker grays give darker shades of it, and black stays black.
+ Leave everything else transparent.
+ Keep the hair in the regular portrait too. Random hair colors are semi-transparent, so the hair underneath shows through. Some windows, such as the newspaper, only show the regular portrait.

Characters drawn with [PCC parts](./pcc) use the color of their hair part. Other characters get a random hair color that stays the same for that character. To change it, open the resident board, click the resident and choose **Edit Appearance**. `shojo` only shows the hair layer after you change her hair color.

::: warning Replacing a Portrait with a Hair Layer
To replace a base game portrait that has a hair layer, such as `c_f-1.png`, provide your own `c_f-1-overlay.png` as well. Otherwise the original hair is drawn on top of your image. If you don't want any tinting, use a fully transparent image.
:::

## Full Portrait

An optional larger image for dramas that turn on the [full portrait](../10_Source%20Sheets/drama#full-portrait) dialog.

+ **Size:** Any; the aspect ratio is kept. Use a tall image.
+ **Background:** Transparent
+ **File Naming:** The portrait id followed by `-full`, such as `UN_id-full.png`

The regular portrait with the same id, such as `UN_id.png`, is still required. The hair layer is not drawn on the full portrait.
