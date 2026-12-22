---
title: Material
author: DK
description: Reference for the Material source sheet columns.
date: 2026/6/14 21:00
tags: SourceSheet/Material
---

# Material Sheet

<LinkCard t="SourceBlock/Material" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit?gid=580505110#gid=580505110" />

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `chunk` for `thing`, `2` for `decal`, `6` for `ramp`, `1` for `defFloor`, `defBlock`, `hardness` and `quality`, `1000` for `chance`, and `100` for `weight`, `value` and `dice`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|int|Unique numeric ID of the material. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others. Pick a large, distinctive number.|
|alias|string|Unique material alias, used to refer to the material in other sheets, such as the `defMat` column of the Thing sheet.|
|name_JP|string|Display name in Japanese.|
|name|string|Display name in English. Other languages use [`SourceLocalization`](./localization).|
|category|string|Material category. The base game uses `gem`, `soil`, `wood`, `ore`, `fiber`, `rock`, `crystal`, `water`, `grass`, `skin`, `organic` and `bone`. Metal and leather are not categories. They are values of the `groups` column.|
|tag|string[]|Tags for special behaviors. Use `addColorMain(RRGGBBAA)` and `addColorAlt(RRGGBBAA)` to set the colors of a custom material. See [Custom Material](#custom-material) below.|
|thing|string|ID of the raw-material item of this material. You get it, for example, by dismantling equipment made of the material or by digging on the world map.|
|goods|string[]|Unused.|
|minerals|string[]|Unused.|
|decal|int|ID of the decal/blood overlay. `0` means none. See [Decal](#decal).|
|decay|int|How fast items made of this material rot. `0` means they do not rot.|
|grass|int|Unused.|
|defFloor|int|ID of the default floor in the Floor sheet.|
|defBlock|int|ID of the default block in the Block sheet.|
|edge|int|Unused.|
|ramp|int|ID of the ramp block in the Block sheet.|
|idSound|string|Impact sound ID. Custom sounds go in the `Sound/Material/` folder.|
|soundFoot|string|Footstep sound ID. Custom sounds go in the `Sound/Footstep/` folder.|
|hardness|int|Material hardness. Affects work speed when mining or processing, and several combat formulas.|
|groups|string[]|Groups the material belongs to when the game picks a random material for equipment: `metal`, `leather`, or both as `metal,leather`. Leave it blank to keep the material out of these picks.|
|tier|int|Tier within the group, from `0` to `7`. Random picks only use tiers `0` to `4`.|
|chance|int|Weight for random picks among materials of the same tier. `0` keeps the material out of them.|
|weight|int|Weight multiplier in percent applied to the item's base weight (`100` = unchanged).|
|value|int|Affects the price of the item. `100` leaves the price unchanged. The difference from `100` counts double for equipment and half for other items.|
|quality|int|Material quality. Added to the total quality of the item, which determines its power.|
|atk|int|Factor for the hit bonus of equipment. `10` to `13` roughly keeps the value written in the Thing sheet on Normal equipment. See the formulas in [Offense and Defense](./thing#offense-and-defense), which also apply to the four columns below.|
|dmg|int|Factor for the damage bonus of equipment. `18` to `24` roughly keeps the original value.|
|dv|int|Factor for the DV of equipment. `13` to `17` roughly keeps the original value.|
|pv|int|Factor for the PV of equipment. `10` to `13` roughly keeps the original value.|
|dice|int|Factor for the dice faces of equipment, the second value of `offense`. `120` to `144` roughly keeps the original value.|
|bits|string[]|`fire` makes items of this material fireproof, `acid` makes them acidproof. Use `fire,acid` for both.|
|elements|elements|Element bonuses for items made of this material, as `element_alias/value`, such as `resFire/2,nutrition/2`. Enchantments such as `resFire` only apply to equipment.|
|altName|string[]|Name prefix for equipment made of this material. The first entry is used for identified Legendary and Mythical equipment. An optional second entry replaces the material name on other equipment.|
|altName_JP|string[]|Same as `altName`, in Japanese.|

## Custom Material

Define the colors of a custom material in the `tag` column. A material without color tags still loads, but its colors are black. If you define only one of the two colors, the other one is black.

The tags only work for new materials. They cannot recolor the materials of the base game.

### Color Tags

Use `addColorMain(color_hex)` and `addColorAlt(color_hex)` to define the main and alternate colors. The older names `addCol_Main` and `addCol_Alt` still work. Tag names are case-sensitive.

The color format is **RRGGBBAA** (8 hex digits):
- **RR**: Red (`00`–`ff`)
- **GG**: Green (`00`–`ff`)
- **BB**: Blue (`00`–`ff`)
- **AA**: Alpha/opacity (`00`–`ff`)

For example:
```
addColorMain(ffff00ff),addColorAlt(ff0000ff)
```

This sets the main color to yellow (fully opaque) and the alternate color to red (fully opaque).

::: warning Color Format
The color hex string is case-insensitive and must not begin with `#` or `0x`.
:::

## Decal

![](./assets/decals.png)

Numbers start at `2` in the top left. Each row holds two decals, one in the left half and one in the right half. The 1st row is `2` and `3`, the 2nd row is `4` and `5`, and so on.
