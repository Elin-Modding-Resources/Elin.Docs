---
title: Part 2 - Making new items
author: Drakeny
description: A Generalist guide on making mods - part 2
date: 2024/12/09 02:13
tags: Guide/General
---

## Creating new Items and importing sheets

The first job is to load an .xlsx file with the two items we need, along with all of their information and their recipes. The game's own `ModUtil` can do that. Before we move to code, make a copy of the [`SourceCard.xlsx`](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=75329941#gid=75329941) that Noa provides for modders, so we can edit it.

::: info Emptied source files
I also keep a folder with the two most significant source files already emptied: [Empty Source files](https://drive.google.com/drive/folders/1MKagpBHUsW6EAF586jfd17JuyZwXuFPj?usp=drive_link)
:::

::: details If you'd like to do it yourself:
In your copy, delete all existing data from row 4 onwards in every sheet. Keep the first 3 rows. Your own data starts at row 4.
:::

Now fill out the `Thing` sheet, starting with the gene gun. These are the only columns we need to worry about right now (I omit the obvious ones like name, weight and value):
| id | category | sort | \_idRenderData | tiles | factory | components | defMat | detail |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

Leave the other columns empty for now. We either don't need them or will use them later. An empty cell takes the default value from row 3. For `chance` that is 1000, which lets the game generate the item at random. To prevent that, enter `0`, as the original sheet does for its crafting stations. The [Thing](../../10_Source%20Sheets/thing) page describes all of them.
::: details \_JP affixed columns
Columns with the \_JP suffix hold the Japanese text. Fill them in if you want your mod to support Japanese.
:::

-   `[string] id`: The unique identifier of the item, used to create an instance of it.
-   `[string] category`: The item category, used for things like auto-dumping.
-   `sort`: The sheet has two `sort` columns. The first one is only a note, and this is where `item_tool` goes. The second one is the number the game sorts by. Leave it empty.
-   `[string] _idRenderData`: Which spritesheet the sprite is on and how it is placed. We'll learn how to find this and `tiles` in a bit.
-   `[int[]] tiles`: The tile number of the sprite on that spritesheet.
-   `[string[]] factory`: The id of the crafting station that makes the item. E.g. `factory_tinker` for the tinker's table.
-   `[string[]] components`: The recipe. List the ids of the ingredients, separated by commas. If the recipe needs more than 1 of an ingredient, append `/n`, n being the number required. E.g. `bone/2`
-   `[string] defMat`: The default material of the item.
-   `[string] detail`: The item description that shows up in the tooltip.

| id       | category | sort      | \_idRenderData | tiles | factory       | components         | defMat | detail                                                    |
| -------- | -------- | --------- | -------------- | ----- | ------------- | ------------------ | ------ | --------------------------------------------------------- |
| gene_gun | \_tool   | item_tool | obj_S EQ       | 1030  | genetic_table | ingot,glass,seed/5 | iron   | A Disposable gun used to fire extracted genes onto crops. |

`genetic_table` is the crafting station we'll make later in this part. Until then we can test the gun with the console.

## Choosing a sprite

`obj_S EQ` and `1030` stand for the sprite `objS_1030`, which is a gun. To find a sprite yourself, load any save and open:
<br> `Esc > Tool > Texture Viewer`

![](./Assets/textureviewer.png)

The window shows all the sprites of one spritesheet. The tabs at the top switch to the other spritesheets:

![](./Assets/spritesheets.png)

A gun is a small object, so look on `objS`. Hover over a sprite to see its name, which reads `objS_(row)(column)`. The number after `objS_` goes into `tiles`, and the spritesheet goes into `_idRenderData` as `obj_S`.

The `EQ` after `obj_S` is a suffix that changes where the sprite is drawn. `EQ` stands for equipment and moves the sprite closer to the character's hands when it is held. The original sheet uses several other suffixes, such as `flat` and `tall`. Here is our gun with different suffixes:

| Nothing                      | EQ                         | flat                         | tall                         |
| ---------------------------- | -------------------------- | ---------------------------- | ---------------------------- |
| ![](./Assets/offsetnone.png) | ![](./Assets/offsetEQ.png) | ![](./Assets/offsetflat.png) | ![](./Assets/offsettall.png) |

Not every spritesheet has every suffix. If a combination does not exist, the game shows no error and uses its default setting, which always reads from `objS`. A sprite from another spritesheet then turns into the wrong picture, so pick a combination that the original sheet already uses. For example, the current sheet uses `tall` with `obj` and `obj_LV`, but not with `obj_S`.

## Importing the sheet

Save the spreadsheet as `.xlsx` and put it in your mod folder, or in a subfolder of it. Then go to the entry point of your mod, the class that inherits from `BaseUnityPlugin`, and add the following method. Check that the highlighted lines match your file and sheet names:

```cs{4,6}
    public void OnStartCore()
    {
        var dir = Path.GetDirectoryName(Info.Location);
        var excel = dir + "/SourceCard.xlsx";
        var sources = Core.Instance.sources;
        ModUtil.ImportExcel(excel, "Thing", sources.things);
    }
```

-   `Path` needs `using System.IO;` at the top of the file.
-   `dir` is the folder that contains your mod's dll. While the mod is unreleased, that is `<ElinGamePath>/Package/YourModName`, where `<ElinGamePath>` is the [folder Elin is installed in](../../2_Getting%20Started/basic_mod).
-   `excel` is the path to the spreadsheet. Make sure it matches the _FILE_ name, and add the subfolder if you use one. E.g. `/MySubfolder/SourceCard.xlsx`
-   `sources` holds all the source data of the game. Leave this line as it is.
-   `ModUtil.ImportExcel` expects:

    -   The path to the _FILE_ (`excel`).
    -   The name of a _SHEET_ within the file. The empty source files contain several sheets, and we only use "Thing". To import more sheets, call `ModUtil.ImportExcel` again with another sheet name.
    -   The `SourceData` to import into. Ours is a thing, so `sources.things`.

::: tip Importing without code
`ModUtil.ImportExcel` still works, but the game marks it as obsolete, so the compiler shows a warning. The game also imports the xlsx files in the `LangMod/EN` folder of your mod on its own. If you put the spreadsheet there, leave out the method above. See [Basic Elin Sheet Modding and You](../../2_Getting%20Started/sourcesheet_setup).
:::

Build the mod and start the game. To check that the gun is working:

-   Load a save and open the console: `Esc > Other > Console`
-   Enter `Cheat` to enable cheats.
-   Enter `Spawn` followed by the item id: `Spawn gene_gun`

> [!Caution]Warning
> At least two people on the Discord have reported that the import failed for no apparent reason. Re-saving one of those files with LibreOffice Calc fixed it, so the .xlsx export of Google Sheets may be the cause. If this happens to you, export the file again or re-save it with another program.

The gun appears at your feet:
![](./Assets/console.png)

## Adding a new crafting table

Add a second row for the crafting table. Fill it in like the gun, with these differences:

| id            | category | \_tileType | \_idRenderData | tiles | recipeKey | factory    | components                        | LV  | trait             |
| ------------- | -------- | ---------- | -------------- | ----- | --------- | ---------- | --------------------------------- | --- | ----------------- |
| genetic_table | crafter  | ObjBig     | obj            | 1545  | \*        | workbench2 | #table,#chair,bone/2,fertilizer/5 | 5   | Workbench,farming |

-   `_tileType`: How the object is displayed on the map. `ObjBig` stops characters from walking over it. If you don't want that, leave it empty.
-   `recipeKey`: `*` means that the recipe is always known. Set it for `gene_gun` as well, otherwise the new table won't list the gun until you learn its recipe some other way.
-   `factory`: `workbench2` is the drafting table.
-   `components`: `#` stands for a category. `#table` and `#chair` accept any item categorized as a table or a chair.
-   `LV`: The skill level the recipe asks for. A lower skill doesn't block crafting, but the quality drops if it is 5 or more levels short. Go back and set it for `gene_gun` too, because an empty cell counts as 1. Which skill is used depends on the crafting station: the drafting table uses Crafting, and our own table uses the skill we set in `trait`.
-   `trait`: `Workbench` makes the item a crafting station, and `farming` is the skill used for crafting at it.

Build the mod, go in game and open a drafting table. You learn the recipe right away because it is set to always known.

![](./Assets/learntable.png) ![](./Assets/table.png)

Craft the table, or spawn it with `Spawn genetic_table`, and place it down. Opening it teaches you the recipe for the gun:

![](./Assets/learngun.png)
![](./Assets/gun.png)

That's two steps done. In [part 3](./part_3_transplanting_enchantments) we transfer the enchantments of the seeds to the gun.
