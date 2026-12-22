---
title: Job
author: Han
description: Reference for the Job source sheet columns.
date: 2025/12/11 00:00
tags: SourceSheet/Job
---

# Job Sheet

<LinkCard t="SourceChara/Job" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1273461943#gid=1273461943" />

The Job sheet is a tab of the Chara sheet. Switch tabs at the bottom.

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `eleFire,eleCold,eleLightning` for `domain`. The other columns have no default; empty numbers count as `0`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the job. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others. Do not use spaces; use snake_case instead, e.g. `mymod_job_baker`.|
|name_JP|string|Name of the job in Japanese.|
|name|string|Name of the job in English. Other languages use [SourceLocalization.json](./localization).|
|playable|int|Whether players can pick this job during character creation. `1`: always. `2`–`6` or blank: only with "Extra Races and Classes" checked on the character creation screen. `7`–`8`: only with "Extended extra races and classes" turned on in the game settings. `9`: never. Adventurers get a random job with a value of `4` or lower.|
|STR/END/DEX/PER/LER/WIL/MAG/CHA/SPD|int|Values added to the race's column of the same name.|
|ratio|—|Formula that estimates the strength of the job. The game does not read it, so leave it blank.|
|elements|string|Feats and skills of the job, from the alias column of the [Element sheet](./element), comma-separated. Add `/N` for the level (default `1`), e.g. `weaponSword/6,tactics/4,featWarrior/2`.|
|weapon|string[]|Weapon **categories**, comma-separated. The game picks one at random when it generates the character's equipment, e.g. `sword,axe,blunt,polearm,scythe`. Enter IDs from the `Category` sheet, not item IDs; an unknown category causes an exception when the character is created. The column only works for characters that generate equipment, which requires a value in the race's `EQ` column or the character's `equip` column.|
|equip|string|Ranged weapon of the job. `archer` adds a bow or crossbow, and `inquisitor` or `gunner` adds a gun. `none` generates no equipment at all, including what the `weapon` column lists. Any other value, such as `warrior`, adds no ranged weapon. Values are **case-sensitive**.|
|domain|string|Domains the player starts with, as aliases of magical elements, e.g. `eleFire,eleCold,eleLightning`. **List at least 3**; with fewer, the window for changing domains causes an exception. Blank uses the default value from row 3. For NPCs, the domains are only shown in the character window and have no effect.|
|detail_JP|string|Description of the job in Japanese.|
|detail|string|Description of the job in English.|
