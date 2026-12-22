---
title: Modding Cheatsheet
author: Drakeny
description: File locations, source sheet links and common tasks for modders.
date: 2024/12/8 2:53
tags: Cheatsheet
---

# Cheatsheet

`<ElinGamePath>` on this page is the folder that opens when you right click Elin in Steam and go to `Properties` > `Installed Files` > `Browse...`.

## File Locations

### Game Log (Player.log)

> [!Important] %localappdata%low/Lafrontier/Elin/Player.log
> You can also open this folder from the game: `Esc` > `Config` > `Other` > `Open error log`.
>
> If someone asks you for Player.log, send them the entire file instead of copying the text.

### Graphical assets

#### PCC related

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Actor/PCC
> Parts of the player's sprite, also known as the PCC.

#### Object/Character/Blocks/etc Sprites {#sprites}

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Texture
> To see all spritesheets in the game, open `Esc` > `Tool` > `Texture Viewer`. Point at a sprite to see its spritesheet name and tile number, such as `objC_2115`.
>
> For characters in the base game, the tile number is the value in the `tiles` column of the `Chara` sheet.

#### Portraits {#portrait}

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Portrait

### Game Data

Elin keeps most of its game data in **Source Sheets**.

For detailed instructions on Source Sheets, see the `Source Sheets` section in the Menu.

#### Source Game

> [!Important] Contains the sheets:
> `Element`, `Calc`, `Stat`, `Check`, `Faction`, `Religion`, `Zone`, `ZoneAffix`, `Quest`, `Area`, `HomeResource`, `Research` and `Person`.
> <LinkCard t="SourceGame.xlsx" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_"/>

#### Source Chara

> [!Important] Contains the sheets:
> `Chara`, `CharaText`, `Tactics`, `Race`, `Job` and `Hobby`.
> <LinkCard t="SourceChara.xlsx" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn"/>

#### Source Card

> [!Important] Contains the sheets:
> `Thing`, `ThingV`, `Food`, `Recipe`, `SpawnList`, `Category`, `Collectible` and `KeyItem`.
> <LinkCard t="SourceCard.xlsx" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z"/>

#### Source Block

> [!Important] Contains the sheets:
> `GlobalTile`, `Block`, `Floor`, `Obj`, `Deco`, `CellEffect` and `Material`.
> <LinkCard t="SourceBlock.xlsx" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v"/>

#### Exporting Source Sheets Manually

The game can export the source sheet data of your current version as CSV files:

1. Right click Elin in Steam and click `Properties`.
2. Enter `-exportsource` in `Launch Options`.
3. Launch the game. The CSV files appear in `<ElinGamePath>/SourceExport/<game version>`.

The export also contains the rows added by your enabled mods. To get only the base game data, disable all mods and restart the game first. `Uncheck All` in the [Mod Viewer](#mod-viewer) disables them with one click.

::: details Troubleshooting
If the export fails, disable all mods and restart the game.

If text appears garbled in Excel, see [Opening CSV UTF-8 files correctly in Excel](https://support.microsoft.com/Excel/opening-csv-utf-8-files-correctly-in-excel).
:::

### Mod Files

#### Mod Viewer

> [!Important] Esc > Tool > Mod Viewer
> You can also open it from the title screen.
>
> Click a mod, then click `Open in explorer` to find its files.
>
> Mods with `[Local]` in front of their name are local mods in `<ElinGamePath>/Package`.
>
> Mods subscribed from the Workshop are in `steamapps/workshop/content/2135150` of the same Steam library.

## Common Tasks

### Add/Replace a portrait

> [!Important] To add a new portrait:
> Create a subfolder called `Portrait` in your mod folder and put your portrait image in it. The file name has to follow the naming rules:
>
> <LinkCard t="Portrait" u="/articles/15_Texture%20Mods/portraits" />

> [!Important] To replace a portrait:
> Create a subfolder called `Portrait` in your mod folder and put your image in it, with the same file name as the portrait you want to replace.
>
> For example, `Portrait/UN_adv_gaki.png` replaces the portrait of the adventurer Gaki.

### Replace a Sprite

Sprites are the small images that the game uses to draw characters, items and map tiles.

> [!Important] To replace a sprite in your own game:
> 1. Open `Esc` > `Tool` > `Texture Viewer`. Middle-click to zoom, and hold the left button and drag to move around.
> 2. Find the sprite and note its name, such as `objC_2115`, which is the adventurer Gaki.
> 3. Name your new image `objC_2115.png` and drag the file from its folder onto the game window.
>
> To start from the original image, click the sprite and choose `Create Replacement`. The image is saved to `%localappdata%low/Lafrontier/Elin/User/Texture Replace`, where you can edit it.

> [!Important] To replace a sprite in your mod:
> Create a subfolder called `Texture Replace` in your mod folder and put the image in it. Name it after the spritesheet and tile number of the sprite, which you can find in the [Texture Viewer](#sprites).
>
> For example, `Texture Replace/objC_2115.png` replaces the sprite of the adventurer Gaki.

For the complete content, see the `Texture Mods` section in the Menu.  <!--Menu=总目录=メニュー。Texture Mods=贴图模组=テクスチャ Mod-->

### Force update game and mods

Even with auto-update enabled, Steam sometimes skips mod updates or misses files during an update, which can cause bugs. **Verify integrity of game files** to force an update of Elin and your mods:

1. Close the game.
2. In Steam, right click Elin and go to `Properties` > `Installed Files` > `Verify integrity of game files`.
3. Wait until the progress bar completes.

When you run into a strange bug, try this first.

### Making a mod

To create a mod folder, fill in `package.xml` and upload the mod, see [Elin Mod Package](./basic_mod). That page also introduces [ModMaker](https://modmaker.elin-modding.net/), a browser-based editor for Elin mods.

To fill out source sheets by hand, see [Basic Elin Sheet Modding and You](./sourcesheet_setup) and the `Making A Source Sheet Mod` section in the Menu.
