---
title: Race
author: Han
description: Reference for the Race source sheet columns.
date: 2025/9/19 00:00
tags: SourceSheet/Race
---

# Race Sheet

<LinkCard t="SourceChara/Race" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1235488427#gid=1235488427" />

The Race sheet is a tab of the Chara sheet. Switch tabs at the bottom.

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `100` for `vigor` and `food`, `0` for `DV` and `PV`, `3` for `geneCap`, `meat` for `material`, `_meat,20` for `corpse`, `2` for `blood`, `8,50` for `age`. The other columns have no default, and empty numbers count as `0`, so always fill in `life`, `mana`, `SPD` and `height`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the race. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others. Do not use spaces; use snake_case instead, e.g. `mymod_race_naga`.|
|name_JP|string|Name of the race in Japanese.|
|name|string|Name of the race in English. Other languages use [SourceLocalization.json](./localization).|
|playable|int|Whether players can pick this race during character creation. `1`: always. `2`–`6` or blank: only with "Extra Races and Classes" checked on the character creation screen. `7`–`8`: only with "Extended extra races and classes" turned on in the game settings. `9`: never. Adventurers get a random race with a value of `1` or blank.|
|tag|string[]|Tags, comma-separated. See [Tag Reference](#tag-reference) below.|
|life|int|Life. Maximum HP as a percentage; `100` is normal.|
|mana|int|Mana. Maximum MP as a percentage; `100` is normal.|
|vigor|int|Vigor. Maximum stamina (SP) as a percentage; `100` is normal.|
|DV|int|Base DV, which dodges physical attacks (e.g. fairy `25`).|
|PV|int|Base PV, which reduces physical damage (e.g. golem `10`).|
|PDR|int|Physical Damage Reduction, in percent. Negative values increase the damage.|
|EDR|int|Elemental Damage Reduction, in percent. Negative values increase the damage.|
|EP|int|Perfect Evasion: the chance in percent to evade a physical attack, rolled separately from DV.|
|STR/END/DEX/PER/LER/WIL/MAG/CHA/SPD|int|Attributes at level 1, added to the job's column of the same name. All except SPD grow with character level. The normal SPD is `100`.|
|ratio|—|Formula that estimates the strength of the race. The game does not read it, so leave it blank.|
|INT|int|Intelligence. A character with less than `10` cannot open **locked** doors. Unlocked doors have no requirement.|
|martial|int|Level of the Martial Art skill at character level 1.|
|pen|int|Unused.|
|elements|string|Feats, skills and other elements of the race, from the alias column of the [Element sheet](./element), comma-separated. Add `/N` for the level or value (default `1`), e.g. `featUndead/1,meditation/4`. A skill above `1` also starts with `N × 10` extra potential. Every race already has these skills at level 1: Crafting, Lumberjacking, Carpentry, Mining, Gathering, Throwing, Shield, Light Armor, Heavy Armor, Evasion, Meditation, Faith, and all weapon skills except Gun. If you list one of them, your value replaces the 1.|
|skill|string|Unused. The base game keeps notes here. Skills go into `elements`.|
|figure|string|Body parts of the race. See [Figure Reference](#figure-reference) below.|
|geneCap|int|Number of gene slots.|
|material|string|Material of the race. Select from the alias column of the [Material sheet](./material).|
|corpse|string[]|Corpse drop, written as `itemID,chance`. The chance is out of 1500, so the default `_meat,20` is about 1.3%. **Both parts are required**; without the chance, an exception occurs when the character dies.|
|loot|string[]|Extra drops of the race, comma-separated, e.g. `tail_dog/10`. **Every entry needs `/N`**, the chance per mille. The format is the same as `loot` in the [Chara sheet](./character).|
|blood|int|Number of the blood stain the race leaves when hurt. See [Decal](./material#decal) for the numbers. `2` is red blood.|
|meleeStyle|string|Attack type of **unarmed** attacks: `Slash`, `Pierce`, `Blunt`, `Punch`, `Kick`, `Bow`, `Gun`, `Claw`, `Bite`, `Spore`, `Gaze`, `Sting`, `Touch` or `Cane`, not case-sensitive. Blank picks punch or kick at random for each attack. Any other word causes an exception when the character attacks unarmed.|
|castStyle|string|Message shown when the race casts a spell, given as an ID in the Game language sheet. The base game has `castGaze`, `castMachine`, `castSpider`, `castSpill`, `castSpore` and `castTentacle`. Blank shows the normal message.|
|EQ|string[]|Enter `all` to generate equipment for characters of this race. Any value works. The `equip` column of the character and the `equip` and `weapon` columns of the job decide which equipment is generated.|
|sex|int|Unused. Gender is set in the `bio` column of the Chara sheet.|
|age|int[]|Age range of generated characters, as `min,max`. Both numbers are required.|
|height|int|Average height in cm. Generated characters vary by about 20%. Corpses of taller races are heavier. Races shorter than `500` can be caught in webs unless they have the `webfree` tag.|
|breeder|int|Chance to lay an egg or give milk each day as livestock, out of about 2500. With `0` the chance is still 1/2500, although the resident list shows 0.|
|food|string[]|Quality of the meat of this race, in percent. Only the first value is used.|
|fur|string|Shearing yield, written as `itemID/material alias`, e.g. `fiber/wool`. **Both parts are required**; without the material, an exception occurs when the character is sheared. Blank: cannot be sheared.|
|detail_JP|string|Description of the race in Japanese.|
|detail|string|Description of the race in English.|

## Tag Reference

|Tag|Description|
|-|-|
|`human`|Humanoid, including humans. Talks without parentheses. Can appear at slave masters. Affected by Man Bane.|
|`humanSpeak`|Not a humanoid, but talks without parentheses.|
|`animal`|Animal. Can appear at animal tamers and leaves a corpse more often. Affected by Animal Bane.|
|`undead`|Undead. Cannot be detected by telepathy. Affected by Undead Bane.|
|`machine`|Machine. Cannot be detected by telepathy. Affected by Machine Bane. Can be dominated through Favor of the Machine, and strengthened by the Hardware Upgrade enchantment.|
|`horror`|Horror (e.g. yith). Cannot be detected by telepathy.|
|`fish`|Fish. Affected by Fish Bane.|
|`fairy`|Fairy. Affected by Fairy Bane.|
|`god`|God. Affected by God Bane.|
|`dragon`|Dragon. Affected by Dragon Bane.|
|`plant`|Plant. Can be dominated through Favor of the Harvest.|
|`sand`, `water`|Also spawns in sand or water areas. These are [spawn filter tags](./character#the-other-kind-of-tag-spawn-filters). A race with `water` also heads for deep water when idle.|
|`ride`|Good riding aptitude.|
|`noRide`|Bad riding aptitude.|
|`mofu`|Other characters and the player can cuddle it.|
|`sleepBeside`|If it belongs to your faction and is in the same zone, it sometimes comes to sleep beside you.|
|`webfree`|Moves freely through webs.|
|`cat`|Does not make a race count as a cat. Only the race IDs `cat`, `catsister` and `catgod` do.|
|`gelatin`, `insect`, `filth`|No effect.|

## Figure Reference

The `figure` column lists body parts as Japanese characters separated by `|`. A part can repeat, and each repetition adds one more slot: `手|手|指|指` means two hands and two finger slots. Most humanoids in the base game use `頭|首|体|背|手|手|指|指|腕|腰|脚|足|`.

Copy the characters from the table below. Any other character, including the simplified Chinese form such as `头`, is ignored without a warning.

|Character|Body Part|
|-|-|
|`頭`|Head|
|`首`|Neck|
|`体`|Body|
|`背`|Back|
|`手`|Hand|
|`指`|Finger|
|`腕`|Arm|
|`腰`|Waist|
|`脚`|Leg. Does not create a slot, although base game rows contain it|
|`足`|Foot|
