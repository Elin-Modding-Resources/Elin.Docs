---
title: Basic Elin Sheet Modding and You
author: Han
description: A short tutorial for creating basic Elin mods with source sheets.
date: 2026/06/11 00:00
tags: Guide/General
---

# Introduction

Most Elin mods need no coding.

By creating a [Mod Package](./basic_mod) and filling out xlsx files in the right format, you can add characters, items and many other things to Elin.

This page covers how to set up the files. For what to write in each column, see the `Source Sheets` section in the Menu.

## Example Mod Setup

The complete folder structure is shown below. The mod folder itself (Mod Package), `package.xml` and `preview.jpg` are required. Leave out any other folder you don't use:

![img](./assets/mod_package_layout.png)

The **LangMod** folder contains subfolders named after language codes. To get started you only need one of them, either `EN` or `JP`.

Put your xlsx files directly in the language folder you choose. These are your Source Sheets. Keep all of them in the same language folder, because the game reads Source Sheets from only one.

## Source Sheets

The official Elin sheets are in the **Sources** dropdown on the nav bar:

![img](./assets/elin_sources.png)

::: details If you can't find it
If your screen is small or your zoom level is too high, this button might be hidden. Click the hamburger menu (three horizontal lines) to find **Sources**.
![](./assets/hamburger_menu.png)
:::

These files are uploaded by the developer for modders to reference. Each file contains multiple sheets, listed at the bottom when you open it.

::: warning Do not copy official data rows
Do not keep official data rows in your own Source Sheet. A row with the same `id` replaces the official one.
:::

You need a program that can edit xlsx files, such as Microsoft Excel, LibreOffice Calc or Google Sheets.

Create an xlsx file for your mod. Add new sheets as needed (click the + button) and rename them at the bottom (right click), so that each name matches an official sheet name, such as `Chara`, `Race` or `Job`.

|Excel|LibreOffice|
|-|-|
|![](./assets/0_ExcelSheets.png)|![](./assets/1_LibreOfficeCalc.png)|

Supported sheets for game data (`SourceData`):
```txt:no-line-numbers
Chara, CharaText, Tactics, Race, Job, Hobby
Thing, ThingV, Food, Recipe, SpawnList, Category, Collectible, KeyItem
Element, Calc, Stat, Check, Faction, Religion, Zone, ZoneAffix, Quest, Area, HomeResource, Research, Person
GlobalTile, Block, Floor, Obj, Deco, CellEffect, Material
```

Supported sheets for text (`SourceLang`):
```txt:no-line-numbers
General, Game, List, Word, Note
```

These are **sheet names**, not file names. Sheets with any other name are skipped.

You can choose the file name yourself, such as `MyMod.xlsx`. Use English letters and digits. The game skips files whose name starts with `.` or contains `~`.

You may put all sheets into a single xlsx file, or split them into multiple xlsx files.

## Data Rows

In your own sheet, copy the first 3 rows from the official sheet of the same name. Make sure you copy the whole rows.
![](./assets/3_CopyHeaderRows.png)

+ **1st row** is the header, which names each column. Don't change this.  
+ **2nd row** is the type of value each column takes.  
+ **3rd row** is the default value, used when you leave a cell in that column empty.  
+ **4th row** is where your own data starts.

Do not leave an empty row between data rows. The game stops reading a sheet at the first row whose first column is empty.

`dialog.xlsx` is not a Source Sheet, and its data starts on the 5th row. See [Chara](../10_Source%20Sheets/character) for how to use it.

## Quick Summary

### Lang
- The text that players see, from the log to UI elements. If you aren't planning to code, you likely do not need to do much here. Modders who plan to add extensive new content should get used to this file.

### SourceCard
- Thing - Items.
- [ThingV](../10_Source%20Sheets/thingv) - Variants of existing items, such as furniture variants.
- Food - Food items and their stats.
- Recipe - Crafting recipes.
- SpawnList - Lists of what shops stock and which monsters spawn in which areas.
- Category - Item categories.
- Collectible - Junk items, mostly for decoration or quests.
- KeyItem - Key items.

### SourceChara
- Chara - Characters.
- CharaText - Lines that pop up in a speech bubble above a character's head in certain situations, such as when entering combat.
- Tactics - Combat AI. Weights that decide which actions each tactic style takes in a turn.
- Race - Character races.
- Job - Character jobs, also called classes.
- Hobby - Hobbies and work of characters. Each character has at least one of each.

### SourceGame
- Element - Attributes, skills, feats, spells and abilities.
- Calc - Dice calculation for spells and abilities.
- Stat - Conditions, such as buffs and debuffs.
- Check - Skill check settings. You can ignore this sheet.
- Faction - Factions of the game. This part is heavily hardcoded.
- Religion - Religions of the game.
- Zone - Zone data.
- ZoneAffix - Adjectives added to the names of random Nefias.
- Quest - Quest data, such as the name, description and quest giver.
- Area - Possible room types.
- HomeResource - Stats of a home base.
- Research - Licenses and rewards.
- Person - Drama actors that are defined explicitly. Optional.

### SourceBlock
- GlobalTile - Tiles used on the world map, and the kind of zone you enter from them. This does not include locations placed on the map, such as cities, dungeons and Nefias.
- Block - Blocks, walls, roofs and stairs for building.
- Floor - Floors.
- Obj - Objects.
- Deco - Decoration tiles (wall/floor decorations).
- CellEffect - Extra effects applied to a tile.
- Material - Materials available in the game.

Column references: [Tile](/articles/10_Source%20Sheets/tile) for Block / Floor / Obj / Deco / CellEffect, [Material](/articles/10_Source%20Sheets/material) for materials.

## Languages Other Than Japanese and English

### Before You Begin

In source sheets, text columns come in pairs, one for each language. Take `name_JP` and `name` as an example:
+ The column with the `_JP` suffix is the Japanese column.
+ The column without a suffix is the English column, but it can also be used as the translation column.

### Example

Taking Chinese (`CN`) as an example, create a `CN` folder.

1. Fill out your source sheet in either the `EN` or `JP` folder, and then copy it to the `CN` folder. Copy your own source sheet, not the official one.
2. Translate the columns without a suffix that have a `_JP` partner. Do not change the header, the Japanese columns or any other columns, even if they contain English words. Those are data.
3. If the `CN` folder already has a `SourceLocalization.json`, exit the game, back the file up and delete it. Otherwise the texts already in it are kept and your translations in the sheet are not exported.
4. Export the result as a `SourceLocalization.json` translation file, then delete the source sheet in the `CN` folder. For how to export the `json`, see the [Translation](../10_Source%20Sheets/localization) page.

Alternatively, you can export the `SourceLocalization.json` file first and translate it directly in the `json` file.
