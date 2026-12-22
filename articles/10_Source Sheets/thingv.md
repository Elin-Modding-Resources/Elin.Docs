---
title: ThingV
author: DK
description: Derive variants from existing items with the ThingV source sheet, filling in only the columns you change.
date: 2025/1/10 16:30
tags: SourceSheet/Thing
---

# ThingV Sheet

<LinkCard t="SourceCard/ThingV" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit" />

ThingV is in the same file as Thing. Switch tabs at the bottom. Each row of ThingV derives a new item from an existing one. Fill in only the columns you want to change; the rest are taken from the original item.

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

For the rules on missing columns and empty rows, see the top of the [Thing](./thing) page.

::: warning Do not clear row 3
In row 3, the default of `chance`, `value` and `weight` is `-1`, which means "same as the original item". If you clear it, an empty cell in these columns counts as `0`: the item is never generated at random, and its price and weight are `0`.
:::

## ThingV or Thing

|Goal|Use|
|-|-|
|Several similar items made from one item, each with its own ID, name, ingredients or price|ThingV|
|One ID with several looks and everything else the same|The `skins` column of [Thing](./thing)|
|Changing a column that ThingV does not have, such as `size`, `offense` or `range`|[Thing](./thing), with a complete row|

## Original Item (_origin) {#origin}

`_origin` takes only these two kinds of ID:

+ An ID that already appears in the `_origin` column of the official ThingV sheet, such as `chair` (chair), `table` (table), `lamp_table` (table lamp), `pot_plantSmall` (small plant) or `furniture` (furniture).
+ An item you added in your own Thing sheet. Keep both sheets in the same xlsx, with Thing before ThingV.

It cannot be the ID of another variant in the same ThingV sheet.

::: warning The original item is only a template
Once an item is named in `_origin`, it no longer appears itself and cannot be crafted. Wherever its ID is used, such as in shops, drops and save files, the game gives one of its variants.

If you enter a base game item without variants, such as `ring`, every plain ring in the game turns into your variant. To make a new item based on it, copy its whole row from the official Thing sheet into your Thing sheet and give it a new `id`.

When your own Thing row is the template and players should also be able to get the original version, add a ThingV row with only `id` and `_origin` filled in.
:::

If the `components` of a recipe name the original item, any of its variants can be used as the ingredient.

## Sheet Columns

Except for `value` and `recipeKey`, an empty column uses the value of the original item. Leaving a column empty cannot clear that value.

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the new item.|
|_origin|string|ID of the original item. Required. See [above](#origin).|
|name_JP / name|string|Names in Japanese and English. Translate other languages in [SourceLocalization.json](./localization), where the entry is `SourceThing.<id>.name`. A name taken from the original item needs a translation too, or the English name is shown.|
|unit_JP / unit|string|Japanese and English counter words.|
|tiles|int[]|Cell numbers in the sprite sheet that the original item uses. Leave it empty when you use your own PNG, see [Texture](#texture).|
|skins|int[]|Alternate looks, same as `skins` in Thing.|
|parse|string[]|Changes some of the columns that ThingV does not have. See [parse](#parse).|
|vals|string[]|Parameters used by some traits. Usually empty.|
|sort|—|Text label with no effect.|
|trait|string[]|[Trait](./thing#trait) of the item.|
|LV|int|Item level. `0` is the same as empty.|
|chance|int|Weight in random generation. Most original items can be generated at random, so enter `0` to keep the variant out of shops and loot.|
|value|int|Base price. **If empty, the game picks a random value between 1 and 1.5 times the price of the original item.** Fill it in to fix the price.|
|weight|int|Item weight.|
|recipeKey|string[]|How the recipe is learned. **Not taken from the original item.** Empty means it can be learned at random. For the accepted values, see the [Thing](./thing#sheet-columns) page.|
|factory|string[]|[Crafting station](./thing#factory). Enter `none` to make the variant non-craftable.|
|components|string[]|[Crafting ingredients](./thing#components).|
|defMat|string|Default material. To lock the material, enter it here with `!`; a lock on the original item is not kept.|
|category|string|Category of the item.|
|tag|string[]|Tags. If filled in, they replace all tags of the original item, so repeat the ones you want to keep.|
|detail_JP / detail|string|Descriptions in Japanese and English.|

## parse

Write `parse` as `key/value`, separated by commas, e.g. `render/@obj,no_color`. Common keys:

|Key|Matching Thing column|
|-|-|
|`render/@obj`|`_idRenderData`|
|`tiletype/ObjBig`|`_tileType`|
|`alt/2726`|`altTiles`. Separate several numbers with `\|`. Without it, the game shifts the `altTiles` of the original item by the distance between your `tiles` and the original ones.|
|`anime/4/200`|`anime`: number of frames, then milliseconds.|
|`no_color` / `color`|`colorMod`, set to `0` and `100` respectively.|
|`colortype/alt`|`colorType`. `none` uses the main color of the material.|
|`ele/cute/30`|`elements`: element alias, then value. Each entry adds one element, and the elements of the original item are kept. The alias must match the Element sheet exactly, including case.|
|`elec/-150`|`electricity`|
|`extra/window_big`|`idExtra`|
|`ex/amb_clock`|`idActorEx`|
|`sound/glass`|`idSound`|
|`unique`|`quality`, set to `4` (Artifact).|

## Texture {#texture}

+ **Your own PNG**: enter `render/@obj` in `parse` and place the image at `Texture/<id>.png`, where `<id>` is the ID of the variant. Add `no_color` to show the image in its own colors.
+ **Base game sprite sheet**: enter the cell number in `tiles`.

A variant uses the position and shadow settings of the original item, and its own `.pref` file has no effect. To use your own `.pref`, enter `usePref` in `tag`, place `<id>.pref` directly in the `Texture` folder, and add the line `flags = 1` to the file.

## Example

Two new chairs derived from the base game chair. Columns not shown are left empty:

|id|_origin|name_JP|name|tiles|parse|LV|value|recipeKey|factory|components|defMat|
|-|-|-|-|-|-|-|-|-|-|-|-|
|mymod_chair_red|chair|赤い椅子|red chair||render/@obj,no_color|5|400|*|factory_wood|plank/2,texture/1||
|mymod_chair_obsidian|chair|黒曜石の椅子|obsidian chair|1524|||1200||factory_stone|cutstone/4|!obsidian|

+ `mymod_chair_red` uses `Texture/mymod_chair_red.png`. The player learns the recipe by opening the Carpenter's Table.
+ `mymod_chair_obsidian` uses the sprite of the base game stone chair, and its material is always obsidian. Its recipe has to be learned at random.

Both chairs keep the `Chair` trait of the original item, so characters can sit on them.

## Common Mistakes

|Mistake|What happens|
|-|-|
|`_origin` is empty or names an ID that cannot be found|Only this row is not loaded. The other rows of the sheet and the ThingV sheets of other mods load normally. Player.log shows one error for each bad row, `#source failed to import ThingV row '<id>' with _origin '<_origin>'`, followed by the exception. The game caches a sheet after loading it and reads the cache on later launches. The bad row is still not loaded then, but the error usually no longer appears. To see it again, save the xlsx and restart the game.|
|A wrong alias in `ele/`, or a missing `/` and value in `parse`, such as `render` or `ele/cute` on its own|Same as above. Only this row is not loaded, and Player.log shows the same error.|
|A misspelled key in `parse`|The entry is ignored without a warning.|
|A base game item disappears and turns into your variant|The item was entered in `_origin`, see [above](#origin).|
|You added a PNG, but the map still shows the sprite of the original item|`render/@obj` is missing from `parse`.|
|The variant loses the tag effects of the original item|The tags of the original item were not repeated in `tag`.|
