---
title: Tile (Block / Floor / Obj)
author: DK
description: Reference for the Block, Floor, Obj, Deco and CellEffect source sheets - the map tiles - and how to make them buildable, growable and textured without code.
date: 2026/9/6 18:30
tags: SourceSheet/Tile
---

# Tile Sheets (Block / Floor / Obj / Deco / CellEffect)

<LinkCard t="SourceBlock (Block / Floor / Obj / Deco / CellEffect / Material)" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit" />

The five tile sheets share most of their columns. Everything that is part of a map cell (a wall, a floor, a crop, a carpet, a decoration, a liquid effect) is a row in one of them.

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

Restart the game after editing the xlsx. Texture PNGs reload when you switch back to the game window, as long as the image size stays the same.

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3 of your own sheet.** If row 3 is empty too, `_tileType` stays empty and the row never shows in the build menu, `category` falls back to `obj`, and so on.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## IDs and Aliases

Use an `id` between **256 and 65535**. The base game uses 0–255, and a larger id makes save files bigger.

+ When two mods use the same id, the one loaded later replaces the other's row.
+ `alias` is required and must be unique. It is used by everything that refers to the row by name: the texture file name, `defBlock` / `bridgeBlock` / `autoFloor`, and translations. Prefix it with your mod name.

## Shared Columns

|Column|Type|Description|
|-|-|-|
|id|int|Unique numeric id, see above.|
|alias|string|Unique name, see above.|
|name_JP / name|string|Names in Japanese and English. If `name_JP` is blank, the game uses `name` in Japanese too (except on CellEffect rows). For other languages see [Localization](#localization).|
|sort|int|Position inside the build menu tab; lower numbers come first. Blank = the number after the previous row, which for a mod usually lands among the base game rows. Use a number above `2100` to put your rows at the end.|
|reqHarvest|string[]|`skill,level` needed to remove it. The skill is `mining`, `digging`, `gathering` or `lumberjack`.|
|hp|int|Obj only: toughness. More hp means it takes longer to harvest or remove.|
|_tileType|string|Tile type. Block: `Block`, `Wall`, `WallOpen`, `Fence`, `FenceClosed`, `HalfBlock`, `Slope`, `Stairs`, `Pillar`, `BlockDeco`, … Floor: `Floor`, `FloorWater`, `FloorWaterShallow`, `FloorWaterDeep`, `Bridge`, … Obj: `Obj`, `ObjBig`, `ObjHuge`, `Tree`, `Road`, `Chasm`, `WallMount`, `WallHang`, `Roof`, `Door`, `ObjWater`, … Deco: `FloorDeco`. CellEffect: `Liquid`, which does not make a new row a liquid; the game only treats ids `1`, `2` and `4` as liquids. A typo hides the row from the build menu, and an error is logged.|
|_idRenderData|string|How the tile is drawn. It also decides the cell size: Block empty / `block_thin` / `fence` / `halfblock` (64×64), Floor empty / `floor_obj` (64×48), Obj `obj` (64×64), `obj_S` / `obj_S flat` (32×32), `obj_L` / `obj_LV` (80×64), Deco `floor_deco` (64×48). Do not leave it empty on Deco rows, or they are drawn from the 32×32 `objS` sheet.|
|tiles|int[]|Cell numbers in the sprite sheet (`row*100+column`, the numbers the Texture Viewer shows). Leave it empty when you ship `Texture/<Table>/<alias>.png`; the game fills it in. A negative number flips the picture horizontally.|
|anime|int[]|Animation. Floor: `frames,ms`. CellEffect: `frames,ms[,loop]`. The other sheets ignore it.|
|snowTile|int|Block: keep the default (roof snow caps). Obj: `>0` hides the object under snow and shows a snow floor variant instead.|
|colorMod|int|How strongly the material color tints the art. `100` = tinted like the base game, `0` = shown exactly as painted (use `0` for hand-painted crops).|
|colorType|string|Block / Obj: `alt` tints with the material's second color instead of its main one.|
|value|int|Base value.|
|LV|int|Crafting skill level needed.|
|recipeKey|string[]|`*` = learned automatically when the player opens the matching workbench; `-` = never learned at random; a shop type name (`Starter`, `Loytel`, …) = sold there as a recipe.|
|factory|string[]|Item id of the workbench: `factory_wall`, `factory_block`, `factory_floor`, `workbench`, or `tool_carving` for pillars. `self` = quick craft, `x` = never listed, `none` = not craftable. An id that is not an item disables the recipe.|
|components|string[]|Ingredients: `id[/count]`; `,` between ingredients; `\|` for alternatives; `id@tag` requires a material with that tag (`chunk@soil/1`); `$` marks the ingredient that gives the color; `#` names a category; `+` marks optional. Empty or `-` = one log. A malformed entry removes the recipe. See [Components](./thing#components).|
|defMat|string|Material alias used for the icon and for map generation. `!alias` locks the material. What the player builds takes the material of the first ingredient.|
|category|string|Build menu tab: `wall`, `fence` → Wall; `foundation` → Foundation; `floor`, `floor_field`, `floor_deco` → Floor; `obj` → Map Obj; `deco` → Deco. Unknown values fall back to `obj`.|
|tag|string[]|Flags, see [Tags](#tags).|
|detail_JP / detail|string|Description text.|

### Tags

|Tag|Sheet|Effect|
|-|-|-|
|`noFloor`|Floor|No recipe for the floor itself.|
|`noBridge`|Floor|No platform recipe, see [Floor](#floor).|
|`noSnow`|Floor|Stays visible while it snows.|
|`noTransition`|Floor|No transition graphics from the blocks next to it.|
|`beach`, `snowtile`, `nonGradient`|Floor|Copy them from a similar official row.|
|`autotile`|Obj|The picture changes with the neighbouring cells, see [One cell per frame](/articles/15_Texture%20Mods/replacement#one-cell-per-frame-strips).|
|`seed`|Obj|Has seeds, see [Growth](#growth).|
|`rareSeed`|Obj|Keeps the plant out of random seeds.|
|`crime`|Obj|Harvesting it is a crime.|
|`flood`, `undersea`|Obj|Counts as watered while it stands in shallow water.|
|`dyeable`|Obj|A dyed seed grows into a dyed plant.|
|`hiddenRecipe`|Any|The recipe is never learned at random.|
|`oneblock_only`|Any|The recipe is only learned at random in Survival mode (the `One Block (Test)` prologue).|

### Block

|Column|Type|Description|
|-|-|-|
|idThing|string|Item that the player crafts and places, and gets back when the block is removed: `block`, `wall`, `fence`, `pillar` or `ramp`.|
|roof|int|Default roof style of a house whose walls use this block, `0`–`5`.|
|autoFloor|string|`HalfBlock`: alias of the floor drawn on its top. Also the floor that map generation puts under the block. A blank or unknown alias gives a `HalfBlock` a soil top.|
|concrete|bool|Not used.|
|transparent|bool|`1` = the floor under the block is still drawn. Use it for blocks you can see through.|
|transition|int[]|Transition graphics the block draws on the floor in front of it: first cell, number of cells. `-1` = none.|
|soundFoot|string|Footstep sound id.|

### Floor

|Column|Type|Description|
|-|-|-|
|defBlock|string|Alias of the block drawn below the floor where the ground is raised. An unknown alias gives an empty block.|
|bridgeBlock|string|Alias of the pillar block drawn under platforms made of this floor (`pillar31`). An unknown alias gives an empty block.|
|edge|int|Shoreline graphics. `0` = none; the base game uses `3`, `4` and `5`.|
|autotile|int|Edge graphics drawn where this floor meets another one. `0` = none; copy the number from a similar official row.|
|autotileBrightness|float|Makes the edge graphics brighter (positive) or darker (negative).|
|autotilePriority|int|Not used.|
|soundFoot|string|Footstep sound id (`wood`, `dirt`, `carpet`, …).|
|idBiome|string|Biome of the cells with this floor, e.g. `Sand`, `Snow`, `Water`. Blank = the biome of the zone. It must be an existing id; **an unknown one stops the game from starting**.|

Every floor row with a `factory` other than `x` also gets a recipe for a platform, crafted at the platform workshop (`factory_platform`). Use the `noBridge` tag to turn it off.

The Deco sheet has the same columns except `defBlock` and `bridgeBlock`.

### Obj

|Column|Type|Description|
|-|-|-|
|_growth|string[]|`Class,stageFrame,harvestFrame,harvestThing,maxCount`. See [Growth](#growth).|
|costSoil|int|Soil cost when planted. `10` is shown as 1 in the game.|
|objType|string|`resource`, `crop`, `tree`, `plant`. Only `crop` has an effect (seeds can gain food traits); the others are labels.|
|vals|string[]|`vals[0]` = seed icon, a number from the seed item's `skins` list. `0` is the base look.|
|valType|string|No effect; leave it blank.|
|matCategory|string|Material categories, e.g. `ore`, `gem`, `wood`. Map generation picks a random material from them.|
|chance|int|Weight in random seeds, and how often the plant drops a seed (rows with `seed` in `tag`).|
|idRoof|int|Only for `_tileType` = `Roof`: numeric id of the Block row paired with this roof (`_tileType` = `Rooftop`).|

## Build Menu

A Block / Floor / Obj row shows up in the build menu when all of these hold:

1. `_tileType` is a real tile type (not empty, not `Marker`);
2. `factory` is a workbench item id (`factory_wall`, `factory_block`, `factory_floor`, `workbench`, `tool_carving`) or `self`, not `x` / `none`;
3. the player knows the recipe. With `recipeKey` = `*` it is learned when the player opens that workbench. Otherwise it can be learned by removing a tile of the same kind, at random, or from a recipe bought in a shop (`recipeKey` = a shop type name);
4. `category` matches the tab you are looking at.

## Growth {#growth}

`_growth = Class,stageFrame,harvestFrame,harvestThing,maxCount` turns an Obj into a crop, tree or weed. `Class` is the growth type: `Crop`, `Wheat`, `Rice`, `Tree`, `Weed`, `Flower`, `Herb`, `Rose`, `Cactus`, `Cha`, `Kinoko`, `Berry`, `Pasture`, `Seaweed`, … With an unknown class the row does not grow, and a warning is logged.

+ **Stages**: the plant moves through its stages over time; for most types the last stage is withered.
+ **Harvest** gives `harvestThing` (an item id, or `#category` for a random item of that category), 1 to `maxCount` pieces. Digging the plant up usually drops the last entry of `components`.
+ **Seeds** need no item row of their own: the base game `seed` item remembers which Obj it plants. Add `seed` to `tag`, set `vals` to a seed icon and `chance` to the weight in random seeds. Set `objType` to `crop` if the seeds should be able to gain food traits.
+ **Textures**: draw the stages as one strip in `Texture/Obj/<alias>.png` and write `stageFrame` / `harvestFrame` as frame numbers in that strip, counting from 0. The frame layout for each class is in [Texture Replace & Tile Textures](/articles/15_Texture%20Mods/replacement#growth). If you use Texture Replace slots instead, they are slot numbers.

Minimal wheat-style crop with a 7-frame strip:

|id|alias|name_JP|name|_growth|costSoil|objType|vals|tag|_idRenderData|colorMod|components|defMat|
|-|-|-|-|-|-|-|-|-|-|-|-|-|
|3006|mymod_wheat|麦|my wheat|`Wheat,0,5,wheat,2`|30|crop|2|seed|obj|0|grass|grass|

## Materials

Materials are a separate sheet and have no texture of their own; see [Material](/articles/10_Source%20Sheets/material). A new ore only needs a Material row with `category` = `ore`, `tier`, `chance` and a color tag. The base game ore vein uses it and tints itself.

## Localization

`name` / `name_JP` cover English and Japanese. Other languages use [SourceLocalization.json](./localization). Tile rows are listed there by `alias`, for example `SourceBlock.mymod_wall.name`.
