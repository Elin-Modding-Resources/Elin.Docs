---
title: Thing
author: SamInJapan
description: Reference for the Thing source sheet columns.
date: 2025/1/10 16:00
tags: SourceSheet/Thing
---

# Thing Sheet

<LinkCard t="SourceCard/Thing" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=654432269#gid=654432269" />

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `other` for `category`, `log` for `components`, `oak` for `defMat`, `1` for `LV` and `range`, `100` for `sort`, `value` and `colorMod`, `1000` for `chance` and `weight`, `個` for `unit_JP`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

To derive several similar items from one item and change only a few columns in each, use the [ThingV](./thingv) sheet instead of copying whole rows.

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the item. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others.|
|name_JP|string|Name in Japanese. If blank, the game uses `name` in Japanese too.|
|name|string|Name in English. Other languages use [SourceLocalization.json](./localization).|
|unknown_JP|string|Japanese name shown while the item is unidentified. **The item only starts out unidentified if this column is filled in**, so fill it in together with `unknown`. (Equipment of Superior rarity or above always starts out unidentified.) `#randomBook`, `#randomSpellBook`, `#randomPotion`, `#randomScroll` and `#randomRod` pick a random name of that kind.|
|unit_JP|string|Japanese counter word for the item. See [Unit JP](#unit-jp) below.|
|unit|string|English counter word for the item. See [Unit](#unit) below.|
|unknown|string|English name shown while the item is unidentified. Takes the same `#random...` values as `unknown_JP`.|
|naming|string|How the material appears in the name. Blank = item name only; `m` = material + item name; `ms` = same as `m`, but only when the material is not the default one; `ma` = material name only, used for raw materials.|
|category|string|Category of the item, used by Auto Dump, shops and recipe menus. Must be an ID from the `Category` sheet; an unknown ID causes errors when the game generates random items.|
|sort|int|Position inside the build menu tab; lower numbers come first. The sheet has two `sort` columns. Write the number in the second one. The first one holds text labels and has no effect, but do not delete it.|
|_tileType|string|How the item occupies the map. See [Tile Type](#tile-type) below. Blank means `Obj`. An unknown value also gives `Obj`, and an error is logged.|
|_idRenderData|string|Where the sprite comes from and how the item sits on the ground. See [idRenderData](#idrenderdata) below.|
|tiles|int[]|Cell number in the sprite sheet, the same number used in Texture Replace file names. Not needed with `@obj`. Several numbers are the rotation directions: front → front reversed → back → back reversed. A negative number flips the picture. E.g. `123,-123,456,-456`.|
|altTiles|int[]|Cell numbers used in the alternate state: a device that is switched on, or a container that is unlocked and empty.|
|anime|int[]|`frames,ms[,loop[,sound]]`: number of frames and milliseconds per frame. If `_idRenderData` is `@obj`, leave this empty and use [Sprite Animation](../15_Texture%20Mods/animation).|
|skins|int[]|Alternate looks, one number per look. The number is the distance from the cell in `tiles` to the cell of that look. The build and craft menus list every look, including the base one. If `_idRenderData` is `@obj`, the looks come from [Sprite Variations](../15_Texture%20Mods/variation) (`_skin1`, `_skin2`, …), but you still need one number per look here, e.g. `1,2`.|
|size|int[]|Number of cells a large object covers: `width,height`.|
|colorMod|int|How strongly the material color tints the sprite. The default is `100`. Use `0` to show the sprite exactly as painted.|
|colorType|string|Which color tints the sprite: blank (main color of the material), `alt` (second color of the material), `random`, or `dye/material` (dyed with that material, e.g. `dye/obsidian`).|
|recipeKey|string[]|How the recipe is learned. `*` = known as soon as the player opens the crafting station; `-` = never learned at random; a shop type name (`Starter`, `StarterEx`, `Farris`, `Loytel`, …) = sold as a recipe by merchants of that shop type. Blank = can be learned at random.|
|factory|string[]|Crafting station where the item is made. See [Factory](#factory) below.|
|components|string[]|Crafting ingredients. See [Components](#components) below.|
|disassemble|string[]|Not used. Dismantling an item gives the first entry of `components`; equipment gives the raw-material item of its material instead (the `thing` column of the [Material](./material) sheet).|
|defMat|string|Default material, from the alias column of the Material sheet. A crafted item takes the material of its first ingredient instead. Prefix it with `!` (e.g. `!oak`) to lock the material. An unknown material gives `granite`, and an error is logged.|
|tierGroup|string|Material group for randomly generated items: `metal` or `leather`. The game picks a random material from the group, and better ones appear as the generation level rises. Blank, or `quality` = `4`: always `defMat`.|
|value|int|Base price in orens.|
|LV|int|Item level. Randomly generated items need a high enough level to include this item. Also the crafting skill level required.|
|chance|int|Weight in random generation, including shop stock and loot. `0` keeps the item out of all of these.|
|quality|int|Rarity: `-1` Crude, `1` Superior (Good), `2` Legendary (Miracle), `3` Mythical (Godly), `4` Artifact (Special). With `0` or blank, equipment gets a random rarity and other items are Normal. `2` and `3` put ☆ in front of the name, `4` puts ★. Only `4` uses `offense` and `defense` as written, see [Offense and Defense](#offense-and-defense) below.|
|HP|int|Not used. Every item has 100 HP.|
|weight|int|Item weight. E.g. seed = `30`, rod = `500`, bed = `4500`, grand piano = `85000`.|
|electricity|int|Negative values consume electricity (e.g. monitor = `-10`), positive values produce it.|
|trait|string[]|Special behavior. See [Trait](#trait) below.|
|elements|string|Skills, enchantments and other bonuses: aliases from the `Element` sheet, comma-separated. Add `/N` for the value (default `1`), e.g. `lumberjack/4,critical/30`. On weapons and armor below Artifact the game randomizes the values, see `fixedElement` in [Tags](#tags).|
|range|int|Best distance in tiles for ranged weapons. Accuracy and damage drop at other distances. E.g. short bow = `1`, long bow = `3`, railgun = `5`.|
|attackType|string|Weapon type: `Blunt`, `Bow`, `Cane`, `Claw`, `Gun`, `Pierce`, `Punch`, `Slash`.|
|offense|int[4]|`diceCount,diceFaces,hitBonus,damageBonus`. See [Offense and Defense](#offense-and-defense) below.|
|substats|int[]|Only the first value is used, as penetration.|
|defense|int[2]|`DV,PV`. See [Offense and Defense](#offense-and-defense) below.|
|lightData|string|Light emission preset. See [Light Data](#light-data) below.|
|idExtra|string|ID of extra graphics drawn with the item.|
|idToggleExtra|string|ID of extra graphics shown only while the item is switched on, such as a flame.|
|idActorEx|string|Ambient sound around the object. See [Ambient Effects](#ambient-effects) below.|
|idSound|string|Sound set used instead of the material's own when the item is placed, dropped or broken, such as `glass`, `money` or `paper`.|
|tag|string[]|Built-in behavior flags. See [Tags](#tags) below.|
|workTag|string|Characters whose hobby or work has the same `workTag` in the Hobby sheet go to this item to do it. The base game uses `Write`.|
|filter|string[]|Labels that a spawn list (the `SpawnList` sheet) can select items by. The official sheet uses `fish`, `gacha`, `supply` and others, but no official spawn list checks them.|
|roomName_JP|string[]|Japanese version of `roomName`. If blank, the game uses `roomName` in Japanese too.|
|roomName|string[]|Names that a room containing this item can be given, comma-separated. E.g. `Bedroom` or `Kitchen,Dining Room`.|
|detail_JP|string|Item description in Japanese. If blank, the game uses `detail` in Japanese too.|
|detail|string|Item description in English, shown above the stats in-game.|

## Unit JP

The `unit_JP` column is the Japanese counter word for the item. It only affects the game in Japanese.

|Character|Reading|Used for|
|-|-|-|
|塊|katamari|lumps|
|振り|furi|swords and other melee weapons|
|対|tsui|pairs, such as gloves|
|台|dai|machines, furniture, large instruments|
|挺|chō|guns, bows|
|発|hatsu|ammo|
|本|hon|long, thin objects|
|枚|mai|sheets, flat objects|
|粒|tsubu|grains, seeds, pebbles|
|巻|kan|scrolls|
|冊|satsu|books|
|錠|jō|pills|
|隻|seki|boats|
|束|taba|bundles|
|体|tai|statues, dolls, corpses|
|袋|fukuro|bags|
|張|hari|tents|
|杯|hai|cups|
|匹|hiki|small animals, fish|
|品|hin|dishes|

## Unit

The `unit` column is the English counter word. With `pair`, the item reads "a pair of ...". Leave it blank if the item does not need one.

These values appear in the official sheet:

|Value|Value|Value|
|-|-|-|
|bottle|box|bucket|
|bundle|can|chunk|
|feather|gift box|grand cross|
|grimoire|handful|letter|
|painting|pair|piece|
|pinch|poster|pot|
|rod|set|signboard|
|spellbook|staff|statue|
|syringe|tree|tuft|
|whip|whistle||

## Tile Type

The `_tileType` column controls how the item occupies the map. Common types:

|Type|Behavior|
|-|-|
|ObjBig|Blocks movement.|
|ObjHuge|Blocks movement and sight.|
|Door|Requires a wall; acts as a door/opening.|
|Slope|Ramp that can be traversed up/down.|
|Stairs|Like Slope with different rendering and build rules.|
|Paint|Requires a wall to attach to.|
|WallHang|Requires a wall to attach to.|
|Window|Requires a wall on one of the two back sides of the cell (top-left or top-right on screen).|

## idRenderData

The `_idRenderData` column controls where the sprite comes from, how the item sits on the ground, and how it is clipped.

### `@obj` — Custom Texture (Non-Replacement)

Used for items that come with their own texture:
- The file name must match the `id` exactly.
- Use the lowercase `.png` extension.
- Place it directly in the `Texture` folder of your mod, or in `Texture/Item`. Other subfolders are not searched.

The game centers the image according to its actual size. To change the placement, add a suffix, such as `@obj flat` or `@obj tall`.

You may also write `@obj#otherItemId` to use the pref (offset, scale, shadow and so on) of another item. It must be a base game item or an item that loads before yours, such as an earlier row in your sheet. Otherwise the game does not load your item.

### `obj` — Texture Replacement

Used for items drawn with Texture Replace. They take up a cell in the Texture Viewer, and another mod may replace the same cell:
- File name format: `obj_tileID` (e.g. `objS_5032`).
- Use the lowercase `.png` extension.
- Place it in the `Texture Replace` folder of your mod.

::: tip New Block / Floor / Obj rows do not need a slot
Rows in the Block, Floor, Obj, Deco and CellEffect sheets can bring their own PNG. See [Texture Replace & Tile Textures](/articles/15_Texture%20Mods/replacement).
:::

### Snow Variants

|Type|Non-Replacement (`@obj`)|Replacement (`obj`)|
|-|-|-|
|Regular|`ID.png`|`obj_123.png`|
|Snow|`ID_snow.png`|`objSnow_123.png`|
|Small|—|`objS_456.png`|
|Small Snow|—|`objSSnow_456.png`|

<LinkCard t="Sam's Notes on _idRenderData" u="/articles/15_Texture%20Mods/sam_id_render_data" />

## Factory

The `factory` column defines where the item is crafted. Only the first value is used. Leave it blank if the player cannot craft the item.

Common stations:

|In-Game Name|Value|
|-|-|
|Quick Craft|`self`|
|Workbench|`workbench`|
|Tinker's Table|`factory_tinker`|
|Drafting Table|`workbench2`|
|Signboard Workshop|`factory_sign`|
|Carpenter's Table|`factory_wood`|
|Blacksmith's Table|`factory_metal`|
|Anvil|`anvil`|
|Machine Table|`machinebench`|
|Mason's Table|`factory_stone`|
|Glassmaker's Table|`factory_glass`|
|Accessory Table|`factory_accessory`|
|Loom|`loom`|
|Writing Tool|`tool_writting`| <!-- sic: double t, matches the game id -->
|Cooker|`stove`|

## Components

The `components` column defines crafting ingredients, separated by commas. The material of the first ingredient becomes the material of the result.

|Syntax|Meaning|Example|
|-|-|-|
|`id`|Requires the item with this ID.|`log`|
|`/N`|Requires N items. Default `1`.|`log/2`|
|`@tag`|The material of the item must have this tag (the `tag` column of the Material sheet).|`chunk@snow/10` → 10 chunks of snow.|
|`\|`|"Or": choose one of the options. The number of the first option applies to all of them, so write only the ID after `\|`.|`rock/2\|ingot` → 2 stones or 2 ingots.|
|`#category`|Any item of that category.|`#book` → any book.|
|`+`|Optional ingredient; the item can be crafted without it.|`+rune` → a rune may be added.|
|`$`|The result is dyed with the color of this ingredient. Not needed on the first ingredient.|`log/4,$dye/4`|

Only the `+` prefix can be put in front of another prefix, e.g. `+#book` or `+$dye`; `$` and `#` cannot be combined.

A blank `components` column and a single `-` both mean one log. To make an item non-craftable, leave `factory` blank instead.

### Examples

**Well:** `rock/10,rope/3,log/2`
→ 10 stones, 3 tight ropes, 2 logs.

**Sickle:** `rock/2|ingot,string/1,stick/1`
→ 2 stones OR 2 ingots, 1 string, 1 stick.

**Bookshelf:** `plank/4,#book,#book`
→ 4 planks, 2 books of your choice.

## Trait

The `trait` column defines special behavior. It is a comma-separated list: the first entry is the trait name, and the rest are its parameters. A trait is a C# class named `Trait<name>`. The name is case-sensitive, and an unknown name gives an item without special behavior.

For containers, use this format:

```
Container,width,height,backgroundImage,idContainer
```

`backgroundImage` is one of `default`, `backpack`, `chest`, `pouch`, `pouchS`, `transparent`, `basket`, `crate`, `toolbelt`, `barrel`, `jewelbox`, `safe`, `modern`, `casino`, `chest_magic`, `grimoire`, `bookshelf`, `quiver`.

`idContainer` is the ID of an item, a category or a spawn list. When the game generates the container, it puts one or two of these inside. Without it, the container gets general loot such as equipment, scrolls and money. Containers crafted by the player start empty.

|Example|Meaning|
|-|-|
|`Fridge,5,4,chest,meal`|Fridge: 5 wide × 4 tall container with chest background, generated with items of the `meal` category inside.|
|`Beekeep,2,2,crate,honey`|Beehive: 2×2 container with crate background, generated with honeycombs inside.|
|`ChestPractice,7,5,crate`|Practice chest: 7 wide × 5 tall container with crate background, generated empty.|

Parameters of some other common traits:

|Example|Meaning|
|-|-|
|`Workbench,blacksmith`|Workbench; required skill (default `handicraft`).|
|`Light`|Placed light source; takes no parameters. Color and radius come from the `lightData` preset.|
|`LightSource,4`|Equippable light source; light radius.|
|`ToolRangeGun,12,4`|Gun; max ammo (default `12`), reload turns (default `4`).|
|`Harvest,gathering,1`|Can be harvested; required skill, skill level.|
|`Drink,DrinkWater,10`|Drinkable; effect ID (default `Drink`), power (default `100`).|
|`Altar,machine`|Altar; religion ID (random by default).|
|`RecipeCat,food`|Recipe scroll that teaches a random recipe; recipe category (any by default).|

`Harvest` and `LightSource` need all of their parameters. The parameters of the other traits above can be left out.

## Offense and Defense

`offense` holds four values: `diceCount,diceFaces,hitBonus,damageBonus`. `2,8,5,4` means 2d8, +5 hit, +4 damage. `defense` holds two: `DV,PV`.

**These numbers are only used as written when `quality` is `4` (Artifact).** Otherwise the game recalculates everything except `diceCount` from the material and the rarity, with some randomness. The columns on the right side of the formulas are in the [Material](./material) sheet:

|Value|Approximate result|
|-|-|
|Dice faces|`diceFaces × dice ÷ baseline`|
|Hit bonus|`hitBonus × atk × 9 ÷ baseline`|
|Damage bonus|`damageBonus × dmg × 5 ÷ baseline`|
|DV|`DV × dv × 7 ÷ baseline`|
|PV|`PV × pv × 9 ÷ baseline`|

The baseline is 150 for Crude, 120 for Normal, 100 for Superior, and 80 for Legendary and above. When you tune ordinary equipment, adjust these columns together with `defMat` and `quality`.

## Light Data

The `lightData` column sets the color and radius of the light. The value must be one of these; any other value causes an error when the item is drawn.

|Value|
|-|
|`altar_machine`|
|`bonfire`|
|`candle_small`|
|`core_zone`|
|`fireplace`|
|`fridge`|
|`gacha`|
|`general`|
|`grave_dagger`|
|`illumination`|
|`klin`| <!-- sic: game-side spelling -->
|`lamp_love`|
|`lamp_sun`|
|`lamp_table`|
|`light_floor`|
|`light_spot`|
|`light_stand`|
|`light_wall`|
|`lulu_broken`|
|`wisp`|
|`wisp_bright`|

## Ambient Effects

The `idActorEx` column defines the ambient sound around the object. Common values:

|Value|Effect|
|-|-|
|`amb_boat`|Boat ambiance.|
|`amb_crowd`|Crowd noise.|
|`amb_fire`|Fire crackling.|
|`amb_fountain`|Fountain sounds.|
|`amb_smelter`|Smelter sounds.|

## Tags

The `tag` column assigns built-in behavior flags. A partial list:

|Tag|Effect|
|-|-|
|`exotic`|Sold by merchants of the shop type `GeneralExotic`.|
|`godArtifact`|Treated as a god artifact. See [Religion](./religion).|
|`noWish`|Cannot be obtained via wishing.|
|`tourism`|Raises the tourism value of your base when placed.|
|`rareResource`|Described as a rare crafting ingredient.|
|`throwWeapon`|Marks a dedicated throwing weapon (thrown on auto-attack, throwing bonuses apply). To make it return after being thrown, add the `throwReturn` element in `elements`.|
|`noCopy`|Only works if `elements` contains `purity`, which already keeps merchants who copy items for you (such as Kettle) from copying it. To make an item uncopyable, add `purity/10` to `elements`; this also raises its price.|
|`noShop`|Not included in the random stock of shops.|
|`fixedElement`|The values in `elements` are used as written.|
|`randomElement`|The values in `elements` are randomized.|
|`randomSkin`|Gets a random look from `skins` when generated.|
|`noSkinRecipe`|The craft menu only offers the base look.|
|`forceRarity`|Sets the rarity to the value of the `quality` column when the item is generated. Items in the categories `ammo`, `toolbelt` and `lightsource` stay Normal if you only fill in `quality`, so they need this tag. With `quality` at `0` or blank, equipment is always Normal instead of random.|
|`noRestock`|Has no effect. To sell an item only once, set `"Restock": false` in the [merchant stock](./character#merchant-stock).|
|`addFlag(FlagName)`|Sets the number `1` on the item. Scripts read it with `thing.GetInt("FlagName")`.|
|`addInt(FlagName=5)`|Sets a number on the item. Scripts read it with `thing.GetInt("FlagName")`.|
|`addStr(FlagName=some_value)`|Sets a text value on the item. The text cannot contain commas. Scripts read it with `thing.GetStr("FlagName")`.|

## Ranged Weapon

The number of shots, effects and sounds of a ranged weapon can be customized in a JSON file named `EffectSetting.guns.json` in your `LangMod/**/Data/` folder.

```json
{
    "biubiu_gun": {
        "Num": 1,
        "Delay": 0.1,
        "IdEffect": "gunfire",
        "IdSprite": "ranged_gun",
        "IdSound": "attack_gun",
        "IdSoundEject": "bullet_drop",
        "Eject": true,
        "FirePos": {
            "x": 0.23,
            "y": 0.04
        },
        "FireFromMuzzle": false,
        "CaneColor": "",
        "CaneColorBlend": false,
        "ForceLaser": false,
        "ForceRail": false
    }
}
```

`biubiu_gun` is the ID of your ranged weapon and is case-sensitive. Property names such as `Num` are not. Using the ID of an existing weapon overrides that weapon's data. A weapon without an entry uses the `gun`, `bow` or `cane` entry of the base game, depending on its type.

The game's existing gun data:
::: details Gun Data
<<< ./assets/guns.json
:::

+ `Num` is the number of shots fired per attack.
+ `Delay` is the time between shots in seconds.
+ `IdEffect` is the [ID of the muzzle effect](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md). You may use a [custom effect](../15_Texture%20Mods/effects). The default is `gunfire`. Bows and canes do not show it.
+ `IdSprite` is the name of the projectile texture: a texture in the game or in your **Texture** folder. Weapons that fire a laser beam do not use it.
+ `IdSound` is the ID of the firing sound. You may use a [custom sound](../20_Sound%20Mods/0_sound).
+ `IdSoundEject` is the ID of the shell eject sound. You may use a [custom sound](../20_Sound%20Mods/0_sound).
+ `Eject` determines whether shells are ejected, with the animation and the sound.
+ `FirePos` is the offset of the muzzle effect from the center of the weapon. It only applies to characters drawn with [PCC parts](../15_Texture%20Mods/pcc).
+ `FireFromMuzzle` set to `true` makes projectiles and laser beams start at the muzzle position given in `FirePos`. By default they start at the position of the character. It also only applies to characters drawn with PCC parts.
+ `CaneColor` is the projectile color of a cane (trait `ToolRangeCane`), written as `RRGGBB`. Leave it blank to use the color of the cane's element.
+ `CaneColorBlend` mixes `CaneColor` with the color of the cane's element.
+ `ForceLaser` makes the gun fire a laser beam. Guns with the trait `ToolRangeGunEnergy` do so without it.
+ `ForceRail` changes the laser beam to the railgun beam. It only works on guns that fire a laser beam.

You can leave out any value you want to keep at its default. The defaults are the values in the first example. They also apply when you override an existing weapon, so copy the values you want to keep from its entry above.

The defaults suit guns. For a bow or a cane, set `IdSprite`, `IdSound` and `Eject` as well, as in the `bow` and `cane` entries above.

The file can hold any number of weapons, separated by commas:

```json
{
    "biubiu_gun": {
        "Num": 3
    },
    "rainbow_wand": {
        "IdSprite": "ranged_cane",
        "IdSound": "attack_cane",
        "Eject": false,
        "CaneColor": "FF66CC"
    }
}
```

### Gun Sockets

Ranged weapons get random sockets when generated. To add your own, put `addSocket` (empty socket) or `addSocket(enchant_alias)` (socket with an enchantment) in the `tag` column of the Thing sheet. For example, `addSocket,addSocket,addSocket(bane_god)` adds 2 empty sockets and 1 socket with the enchantment God Bane.

Add the `noRandomSocket` tag to remove the random sockets first. It only works together with at least one `addSocket`.
