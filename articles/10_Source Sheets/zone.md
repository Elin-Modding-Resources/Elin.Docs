---
title: Zone
author: DK
description: How to fill in the Zone sheet and make maps.
date: 2026/6/16 01:00
tags: SourceSheet/Zone
---

# Zone Sheet

<LinkCard t="SourceGame/Zone" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_" />

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `Zone` for `type`, `1` for `LV`, `100` for `chance`, `Plain` for `idBiome`, `0` for `dev`, `default` for `image`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the zone. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others. Do not use spaces; use snake_case instead, e.g. `mymod_zone_funk_house`.|
|parent|string|ID of the parent zone. Use `ntyris` to put the zone in North Tyris. This column only creates zones in a **new game**. See [Placing the Zone on the World Map](#placing-the-zone-on-the-world-map).|
|name_JP|string|Zone name in Japanese.|
|name|string|Zone name in English. Other languages use [SourceLocalization.json](./localization).|
|type|string|C# class name of the zone. Use an existing Zone class or one from your own DLL. See [Custom Zone Type](#custom-zone-type).|
|LV|int|Danger level of the zone. Floors of the zone use `top zone danger level + abs(lv) - 1`.|
|chance|int|Weight when the game picks a random site. Only used together with the `random` tag.|
|faction|string|ID of the faction the zone belongs to, from the Faction sheet in SourceGame, e.g. `palmia`. Blank means `wilds`.|
|value|int|Value of the zone in the Home Ranking list. Only zones with a value above `0` at `lv` `0` are ranked.|
|idProfile|string|Zone profile ID. It decides how a **randomly generated** map is built and is ignored when the zone loads a map file. See [Zone Profiles](#zone-profiles).|
|idFile|string[]|File name of the map, without `.z`. Only the first entry is used. If no file is found, a random map is generated. See [Where the game looks for the map file](#where-the-game-looks-for-the-map-file).|
|idBiome|string|Biome ID. Use one that exists in the game; an unknown ID causes an error. A biome set inside the map file takes priority over this column.|
|idGen|string|Unused.|
|idPlaylist|string|Name of a built-in playlist, e.g. `Dungeon` or `Underground`. Playlists added by mods cannot be used here. Blank means `Underground` for zones whose `lv` is not `0`, and `Day` for random maps at `lv` `0`. A playlist saved in the map file takes priority, and it can contain BGM added by mods. See [Edit the map](#edit-the-map).|
|tag|string[]|Comma-separated tags. See [Tag Reference](#tag-reference).|
|costSkyTravel|int|Number of skyfarer tickets the airship helm charges for travelling to this zone in Survival mode (the `One Block (Test)` prologue). Only zones with a value above `0` can appear as fixed destinations of the helm.|
|cost|int|Unused.|
|dev|int|Initial development of the zone.|
|image|string|Picture shown in the zone selection UI: `default`, `forest`, `hill`, `plain` or `snow`. Custom images are not supported.|
|pos|int[]|Position on the world map, as `x,y,icon ID`. **Fill in all three values**; two values cause an error. Blank places the zone at `-1000,-1000`, outside the world map. See [World Icon ID](#world-icon-id).|
|questTag|string[]|Weights of the random quests offered in the zone, each written as `tag/weight`, e.g. `deliver/7,food/8`. `0` disables a type, and types you do not list have a weight of `1`. The tags are `deliver`, `supply`, `food`, `escort`, `monster`, `war`, `farm` and `music`. Only used by zones whose class derives from `Zone_Town`, at `lv` `0`. Ignored once the zone belongs to the player's faction.|
|textFlavor_JP|string|Message shown when the player steps on the zone on the world map, in Japanese. Blank shows a generic message with the zone name.|
|textFlavor|string|The same message in English. Other languages use [SourceLocalization.json](./localization).|
|detail_JP|string|Description of the zone in Japanese.|
|detail|string|Description of the zone in English. Other languages use [SourceLocalization.json](./localization).|

## Tag Reference

|Tag|Description|
|-|-|
|`addMap`|Creates the zone whenever a save that does not have it is loaded, so it also works on existing saves. To set the parent in the tag, write `addMap(ntyris)`; the older form `addMap_ntyris` also works. See [Placing the Zone on the World Map](#placing-the-zone-on-the-world-map). With any of these forms, the zone can also load a map file from your mod while `idFile` is empty. See [Where the game looks for the map file](#where-the-game-looks-for-the-map-file).|
|`random`|The zone can be picked as a random site on the world map, weighted by `chance`.|
|`debug`|The zone is only created in a new game, or picked as a random site, while dev mode is on. It does not stop `addMap`.|
|`closed`|The zone cannot be entered from the world map; the player sees "A mysterious power holds it under seal." It is also excluded from fast travel and delivery quests, and marked as closed on the world map.|
|`return`|The zone can be chosen as a Return destination after the player has visited it. In a multi-level zone, the destination is the deepest floor created so far. In Survival mode only Nefia can be chosen.|
|`light`|The zone is lit up on the world map at night.|
|`tech`|Merchant inventories in the zone use a tech-style background.|
|`iconFlag`|The world map always shows a flag for the zone instead of the icon from `pos`. `pos` still needs all three values.|

## World Icon ID

The icon ID in the `pos` column is the number of a world map icon in the game's tileset. Hover over the tileset below to see the ID of each icon.

Custom icons are not supported.

::: details Tileset Viewer
<TilesetViewer src="/assets/world.png" />
:::

To find the `x,y` coordinates, stand on the tile on the world map and run `mod.pos` in the [in-game console](../5_Elin%20API/scripting#console).

## Custom Zone Type

Define a class in your DLL that derives from `Zone` or any of its subclasses:

```cs
public class Zone_MyFunkHouse : Zone_Civilized
{
    // overrides
}
```

Write the class name in the `type` column, e.g. `Zone_MyFunkHouse`. The namespace is not needed. **An unknown name does not raise an error.** The game creates a plain `Zone` instead, so check the spelling first if your code never runs.

Members you can override:

|Member|Purpose|
|-|-|
|`OnVisitNewMapOrRegenerate()`|Runs after the map has been generated, imported or regenerated. Use it to adjust a hand-made map.|
|`OnActivate()`|Runs every time the player enters the zone.|
|`GetNewZoneID(int level)`|ID of the zone row used for a new floor. See [Multi-Level Zones](#multi-level-zones).|
|`StartLV`|The `lv` of a newly created zone. `0` by default, `-1` for classes derived from `Zone_Dungeon`.|
|`IDGenerator`|Return a non-null value to generate the map with the dungeon generator.|
|`IdProfile` / `IdBiome` / `IDPlayList`|Override the sheet columns of the same name.|

## Creating a Map

noa's original quote:
> All map creation—such as placing NPCs, furniture, and laying out blocks—is done entirely within the in-game build mode (using dev mode). Once the map is complete, I export it using the F1 key's "Export Map" function. Then, in the Zone sheet of SourceGame.xlsx, I copy an existing zone entry, modify fields like id, name, type, and pos, and set the idFile to the filename of the map I just exported. Basically, that's all I do to add a new map to the game.

"Export Map" is called `Export Zone` in the current game.

### Enter dev mode

Run `mod.elin_dev` in the [in-game console](../5_Elin%20API/scripting#console), or launch the game with the `-dev` argument. `mod.elin_dev false` turns dev mode off. Both console commands save and reload the current game.

### Edit the map

In dev mode you can open build mode in any zone. The simplest way is to add your row with `idFile`, `pos` and the `addMap` tag first, restart the game, load a save and enter the zone. It opens as a random map until a file for it exists. These keys work while build mode is active:

|Key|Action|
|-|-|
|`F1` (dev mode)|Opens the debug command list, which contains the export commands.|
|`F2` (dev mode)|Regenerates the zone from its map file. Use it to check that the game finds your `.z`. Terrain and furniture changes you have not exported are lost. Nothing changes if no file is found.|
|`K` / `L` (copy tool)|Exports / imports a **map piece** (`.mp`), a rectangular part of a map that you can paste into other maps. It cannot be used as a zone map.|

::: warning
Outside build mode, `F2` runs a different debug action that changes your save.
:::

To set the music, use a gramophone (`record`) in the zone and edit its playlist. In dev mode the list shows every track, including [BGM added by mods](../20_Sound%20Mods/2_bgm). The exported map contains the current playlist of the zone even if you never edited it, and that playlist replaces `idPlaylist`. Check the music before you export.

### Export the map

Press `F1` and use one of these commands:

|Command|Result|
|-|-|
|`Export Zone`|Writes to `<ElinGamePath>/Package/_Elona/Map/<idFile>.z` and copies the previous file of that name into `Map/Backup/`. `<ElinGamePath>` is the [folder Elin is installed in](../2_Getting%20Started/basic_mod). `<idFile>` comes from the row of the zone you are in. For any floor other than `0`, `_F<lv>` is added to the file name. **Fill in `idFile` before exporting**; without it the file is named `_new.z`, which the game never loads. In an official zone this command overwrites the official map file.|
|`Export Zone(Dialog)`|The same export, but you choose the path, for example the `Maps` folder of your mod.|
|`Import Zone(Dialog)`|Registers the chosen `.z` as a zone and drops a moongate at your feet. The moongate does not lead to that zone; it opens a random online map as usual. You cannot preview a map with this command.|

::: warning Only player creations are exported
Terrain such as blocks, floors, objects, bridges and roofs is always exported. **Things and characters are only exported when their `isPlayerCreation` flag is set.** Anything placed by the map generator or a debug spawn command is left out.

Furniture you build in build mode has the flag. Characters usually do not. To flag everything on the map before exporting, run this code from a script mod or with `cs.eval` in the [in-game console](../5_Elin%20API/scripting#console):

```cs
foreach (var t in EClass._map.things) t.isPlayerCreation = true;
foreach (var c in EClass._map.charas) c.isPlayerCreation = true;
```

Global characters, such as party members and adventurers, are never exported.
:::

::: details What is inside a .z file
A `.z` is a zip archive. You can open it to check what was exported:
+ `blocks`, `floors`, `objs`, `heights`, `bridges`, `roofBlocks` and similar: terrain
+ `map`: map settings such as size, biome, indoor flag, weather and playlist
+ `export`: the exported things and characters
+ `meta`: name, id, tag and the game version used for the export
+ `Texture Replace/`: the texture replacements of the zone, if any
:::

### Where the game looks for the map file

When the player enters a zone for the first time, the game looks in this order:

1. `<ElinGamePath>/Package/_Elona/Map/<file>.z`. `<file>` is `idFile`, plus `_F<lv>` for any floor other than `0`. `_new.z` is skipped.
2. The active mods, if `idFile` is filled in or the row has an `addMap` tag. These paths are tried in order:
   + `Maps/<file>.z`
   + `Maps/Zone_<id>@<lv>.z`
   + `Map/<file>.z`
   + `Map/Zone_<id>@<lv>.z`
3. If nothing is found, a random map is generated from `idProfile`.

`Zone_<id>@<lv>` is the *full name* of the zone. With this file name and an `addMap` tag, you can leave `idFile` empty.

If several mods contain the same path, the mod loaded last is used.

::: warning
The file in `Package/_Elona/Map/` comes before the one in your mod. Delete or rename your exported file there when you test the mod.
:::

### Ship it in your mod

Put the exported `.z` in a folder named `Maps` at the root of your mod package. Files in `Map` also load, but they are listed as saved maps in the moongate as well.

```
MyMod/
├─ package.xml
├─ SourceGame.xlsx        (your Zone rows)
└─ Maps/
   ├─ mymod_funk_house.z
   └─ mymod_funk_house_F-1.z
```

::: tip A visited zone keeps its own copy
After the first visit the map is stored in the save, and changes to your `.z` no longer show up there. While testing, start a new save or press `F2` in build mode.

Zones whose class derives from `Zone_Civilized` import the file again when the player enters at least 30 in-game days after the last import. Override `ShouldRegenerate` to return `false` if you do not want this.

Both `F2` and this import keep the characters that are already in the zone and only add new ones. To test characters you moved, changed or removed, start a new save.
:::

## Placing the Zone on the World Map

There are two ways to create the zone. Both need `pos`, and the parent must be `ntyris` for the zone to stay on the world map.

**`parent` works in new games only.** When a new game is created, the game starts from the `world` row and creates every row whose `parent` is a zone it has already created. Rows tagged `debug` are skipped unless dev mode is on. Existing saves do not get the zone.

**`addMap` works in new games and existing saves.** Each time a save is loaded, the game checks whether the zone exists. If not, it creates the zone and puts it on the world map at `pos`. The parent is taken from the first of these that is filled in:

1. the value in the tag, e.g. `addMap(ntyris)`
2. the `parent` column
3. `ntyris`

The parent can be an `<id>` or a full name such as `Zone_<id>@<lv>`. If the parent does not exist, the zone is not created and a mod error is shown.

::: warning
`pos` must contain three values and point to a free tile. A zone without `pos` is outside the world map, so the player cannot see it or walk to it.
:::

## Multi-Level Zones

### Floors and map files

A zone placed on the world map is a *top zone*, and its floors are its direct children. `lv` is `0` on the surface, negative underground and positive in the sky.

By default every floor uses the same sheet row as the top zone. Map files are told apart by the `_F<lv>` suffix:

```
Maps/mymod_dungeon.z        →  lv  0
Maps/mymod_dungeon_F-1.z    →  lv -1
Maps/mymod_dungeon_F-2.z    →  lv -2
Maps/mymod_dungeon_F1.z     →  lv  1   (sky level)
```

The full name works the same way: `Maps/Zone_mymod_dungeon@-1.z`.

A floor without a map file is generated randomly. Only the dungeon generator adds stairs that lead further down. To make the entrance by hand and generate several floors below it, use a class derived from `Zone_Dungeon`. See [Dungeon classes](#dungeon-classes).

### Stairs

Stairs with the trait `StairsDown` lead to `lv - 1`, and `StairsUp` leads to `lv + 1`. `MineEntrance` and `Manhole` work like `StairsDown`. If the floor does not exist yet, it is created when the player takes the stairs. If the top zone itself starts at `lv` `-1`, the stairs up from there lead to the world map.

New floors use the sheet row of the top zone. To use another row for a floor, for example with a different name, type or faction, override `GetNewZoneID` in the class of the top zone:

```cs
public override string GetNewZoneID(int level)
{
    if (level == -5) return "mymod_dungeon_boss";
    return base.GetNewZoneID(level);
}
```

::: tip You usually do not need to place the return stairs
When the player takes stairs, the game builds the matching stairs back at the same coordinates on the destination floor. It does not do this if that tile already has matching stairs or a `StairsLocked` object, or if the class of either floor uses the dungeon generator (`IDGenerator`).
:::

Two more traits move the player between floors:

+ `Elevator`: the player chooses from the top zone and its existing floors.
+ `Teleporter`: leads to another teleporter engraved with the same id. Teleporters on the same map are used first, then those in other zones. An engraved id is not saved in the `.z`. In a map you ship, use parameters instead. See [Linking to a different zone](#linking-to-a-different-zone).

### Dungeon classes

Classes derived from `Zone_Dungeon` use the dungeon generator and behave differently from other zones:

+ The zone starts at `lv` `-1`, so its first map file is `mymod_dungeon_F-1.z`.
+ Return stairs are not built for you. Place the stairs up and down by hand on every floor that has a map file.
+ The stairs down on generated floors are locked, and the player cannot open them. Override `LockExit` to open them.
+ While `idFile` is filled in, generated floors have fewer monsters, no respawns, and no ore veins or shrines. Override `idExport` to return an empty string for those floors.

This example has a hand-made floor at `lv` `-1` and generated floors down to `lv` `-5`:

```cs
public class Zone_MyDungeon : Zone_Dungeon
{
    // only lv -1 uses a map file
    public override string idExport => lv == -1 ? base.idExport : "";

    // stairs down are not locked
    public override bool LockExit => false;

    // the deepest floor has no stairs down
    public override int MinLv => -5;
}
```

### Linking to a different zone

To lead to a zone that is not a floor of the current zone, add parameters after the trait name in the `trait` column of a [Thing](./thing#trait):

|Position|Meaning|
|-|-|
|1|ID of the target zone.|
|2|Target `lv`. Default `0`.|
|3|`Teleporter` only: a marker id. The player arrives next to the teleporter in the target zone that has the same id. In a map you ship, set that id in position 3 of the target teleporter's own parameters.|

The result depends on the trait:

+ `Teleporter,mymod_funk_house,0` leads to the zone that exists in North Tyris, such as the one you placed on the world map. Nothing happens if the zone does not exist.
+ `StairsDown,mymod_funk_house,0` creates a separate copy of the zone that is only reached from these stairs. Stairs inside that copy cannot create further floors or zones.

::: warning Parameters of a placed object
The game has no editor for the parameters of a single placed object. Use a Thing row of its own with the parameters in the `trait` column, or set `c_editorTraitVal` from a script mod before exporting. `c_editorTraitVal` contains only the parameters, e.g. `mymod_funk_house,0`, and is saved in the `.z`.

A map file does not remember which zone its stairs led to when you exported it. After import, the destination comes from the parameters or the floor number.
:::

## Zone Profiles

`idProfile` only matters for zones that generate their map randomly. When it is blank, the game uses `Underground` for `lv < 0`, `Sky` for `lv > 0`, and the profile of the world map tile for a surface zone in a region.

The built-in profiles are `Default`, `Dungeon`, `DungeonForest`, `DungeonWater`, `DungeonFactory`, `DungeonDead`, `DungeonCursedManor`, `Lesimas`, `Mine`, `Sky`, `Underground`, `U_Hill`, `U_Plain`, `U_PlainSmall`, `U_Seaside`, `U_Snow`, `U_Valley`, `Random`, `Random/I_Harvest`, `Random/R_Plain`, `Random/R_Forest`, `Random/R_Forest_cherry`, `Random/R_Mountain`, `Random/R_Shore`, `Random/R_Snow`, `Random/R_Water` and `Random/R_Undersea`. Mods cannot add new ones from a sheet.

## Troubleshooting

|Symptom|Likely cause|
|-|-|
|The zone loads a random map instead of yours|`idFile` does not match the file name; the file is not in `Maps/`; `idFile` is empty, and the file is not named `Zone_<id>@<lv>.z` or the row has no `addMap` tag; or the zone was already visited in this save.|
|The zone loads an old version of your map|An exported file with the same name is still in `Package/_Elona/Map/`, or the zone was already visited in this save.|
|Your custom `Zone` subclass never runs|The name in `type` is misspelled or your DLL is not loaded, and the game created a plain `Zone`.|
|Nothing appears on the world map|`pos` is empty, or the save was created before you added the row and the row has no `addMap` tag.|
|The zone exists but cannot be entered|The row has the `closed` tag.|
|NPCs and furniture are missing from the imported map|`isPlayerCreation` was not set on them when you exported the map.|
|Rows after a certain point were never loaded|A row has an empty `id`.|
|Using stairs or a teleporter only shows "Nothing seems to happen..."|The target zone of the teleporter does not exist, or the stairs are inside a copy created by [another staircase](#linking-to-a-different-zone).|
