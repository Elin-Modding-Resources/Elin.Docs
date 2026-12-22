---
title: Chara
author: DK
description: How to fill in the Chara sheet.
date: 2026/5/2 03:00
tags: SourceSheet/Chara
---

# Chara Sheet

<LinkCard t="SourceChara" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=381811303#gid=381811303" />

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `norland` for `race`, `none` for `job`, `chara` for `category` and `_idRenderData`, `1` for `LV`, `100` for `chance`, `0` for `tiles` and `colorMod`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the Chara. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others. Do not use spaces; use snake_case instead, e.g. `mymod_chara_yajyuu_senpai`.|
|_id|int|Sort value in the creature codex. Can be any integer and does not have to be unique.|
|name_JP|string|In-game name in Japanese.|
|name|string|In-game name in English. Other languages use [SourceLocalization.json](./localization).|
|aka_JP|string|In-game alias/title in Japanese.|
|aka|string|In-game alias/title in English. Other languages use [SourceLocalization.json](./localization).|
|idActor|string[]|Fill this in only if the Chara is drawn with [PCC parts](../15_Texture%20Mods/pcc). `pcc` picks random parts. `pcc,unique,jure` uses the body `pcc_body_jure` from `Actor/PCC/unique`.|
|sort|int|Unused in SourceChara.|
|size|int[]|Tiles occupied by the Chara. Usually blank, which means one tile. `2,2` occupies 2×2 tiles. A Chara with a `size` cannot be pushed, and can only be recruited if `recruitItems` is filled in.|
|_idRenderData|string|Where the sprite comes from. `@chara` uses the texture with the same ID in the **Texture** folder; a modded Chara with its own texture **must** use it. `chara`, `chara_L` and so on use the tile from `tiles` in the game's sprite sheets, which can be changed through **Texture Replace** (limited slots, and another mod may replace the same tile). Blank falls back to `chara`, so a modded Chara without `@chara` shows the wrong sprite.|
|tiles|int[]|Tile IDs in the sprite sheet, or the [skinset](../15_Texture%20Mods/variation#chara-skinsets) of a modded Chara.|
|tiles_snow|int[]|Tile IDs used on snowy maps. A modded Chara uses a [variation](../15_Texture%20Mods/variation) instead.|
|colorMod|int|Color saturation modifier. Mainly used with `100`, which lets a grayscale sprite take the color of `mainElement`. `0` means no tinting.|
|components|string[]|Unused in SourceChara.|
|defMat|string|Material of the Chara, and of its corpse when the corpse is not meat. Select from the alias column of the Material sheet in SourceBlock. Blank uses the material of the race.|
|LV|int|Chara "Danger Level". Affects the danger level at which the Chara can spawn, the cost of hiring or buying it, and the base stats generated from its race and job.|
|chance|int|Weight in random spawns and in the lists of slave masters and animal tamers. Default `100`. `0` keeps the Chara out of all of these.|
|quality|int|Rarity tier; blank counts as `0`. **Use only `0`, `3` or `4`.** `0`: regular. `3`: named monster. The name is shown in `《》`, and fertilized eggs hatch into the same species. `4`: unique character. The name is shown in `『』`, fertilized eggs hatch into chickens, and it is not spawned a second time when a map is regenerated. `3` and `4` cannot be captured with a monster ball or tamed, but can still be recruited through affinity. Any value other than `0` keeps the Chara out of the recruit list, hunting quest targets and the lists of slave masters and animal tamers, and removes the small chance of it spawning as a stronger Legendary version. `1` and `2` are tiers the game assigns by itself during play. Custom adventurers can leave this blank.|
|hostility|string|Attitude toward the player, allies and bystanders: `Enemy`, `Neutral`, `Friend` or `Ally`. Blank counts as `Enemy`. Any other value, such as `Hostile`, causes an exception when the Chara is created. `Neutral`: does not attack unless attacked. `Friend`: attacks anyone hostile to Friend units, and turns on the player and their allies once provoked.|
|biome|string|Has no effect in the base game's biomes. The game checks this column only in a biome without a spawn list, and every base game biome has one. Use [spawn filter tags](#the-other-kind-of-tag-spawn-filters) instead.|
|tag|string[]|Takes [behavior tags](#behavior-tags) (bare words) and [spawn settings](#spawn-setting) (with parentheses). Tags are **case-sensitive**.|
|trait|string[]|The Chara's trait, a `Trait*` C# class written without the `Trait` prefix. **Only the first entry takes effect**; the rest are ignored without a warning. A misspelled name gives an ordinary Chara trait, also without a warning. For adventurers, see [Adventurer](#adventurer).|
|race|string|Select from the ID column of SourceRace. Blank or an unknown ID gives `norland`.|
|job|string|Select from the ID column of SourceJob. Blank or an unknown ID gives `none`.|
|tactics|string|Combat tactics. Select from the ID column of the Tactics sheet. Blank uses the tactics with the same ID as the Chara, then those of its job, then `predator`. An unknown ID causes an exception.|
|aiIdle|string|How the Chara moves while idle. Blank: has a small chance to wander each turn. `stand`: does not wander. `root`: does not wander, and does not follow its owner or the party leader. **Must be lowercase**; any other spelling counts as blank, without a warning.|
|aiParam|int[]|Three values: preferred distance from the enemy, chance per turn to move to that distance, and chance to move a second time (default `100`, rarely used). The first two come from the tactics if left out.|
|actCombat|string[]|Abilities and spells used in combat, from the alias column of SourceElement, comma-separated. Add `/N` for the use chance (default `100`). To cast a buff on the whole party, add `/pt` after the chance (only when the Chara is an ally). Example: `ActThrowPotion/30,SpWeakness,SpSpeedDown,SpWisdom/50/pt`. The game drops an unknown entry and reports a mod error.|
|mainElement|string[]|Main element: `Fire`, `Cold`, `Lightning`, `Darkness`, `Mind`, `Nether`, `Nerve`, `Sound`, `Chaos`, `Poison`, `Holy`, `Cut`, `Acid`, `Impact`, `Magic`, `Ether`, `Void`. Add `/N` to set the element level (default `10`), e.g. `Poison/80`. You may list several, comma-separated; the game picks one at random and raises the Chara's level for stronger elements. **A misspelled element causes an exception when the Chara is created.**|
|elements|string|Passives such as feats and enchantments, from the alias column of SourceElement, comma-separated. Add `/N` for the level or value (default `1`). Values are **added** to those of the race and job, so use a negative value to cancel an inherited one; `0` does nothing. Examples: `invisibility/1` makes the Chara invisible; `antidote/-30` makes its meat poisonous; `antidote/30` makes the meat cure poison, or offsets a racial `-30`. A misspelled entry has no effect; Player.log shows `#element not found`.|
|equip|string|Replaces the equipment template of the job (the `equip` column of the Job sheet). Blank uses the job's. `none` generates no equipment. `archer` adds a bow or crossbow, and `inquisitor` or `gunner` adds a gun. Any other value, such as `warrior`, adds no ranged weapon. Values are **case-sensitive**. A Chara with a value here gets equipment even when the race's `EQ` column is empty.|
|loot|string[]|Extra drops (Thing or ThingV IDs), comma-separated. **Every entry needs `/N`**; an entry without it causes an error when the Chara dies. `N` is per mille. Below 1000, it is the chance to drop one: `medal/500` is 50%. From 1000 up, `N / 1000` items always drop and the remainder is the chance of one more: `medal/3000` is always 3, and `medal/2500` is 2 with a 50% chance of a third. Nothing drops from Charas in the player's faction or in user maps.|
|category|string|Leave blank to use the default `chara`.|
|filter|string[]|Unused in SourceChara.|
|gachaFilter|string[]|Lets the gacha draw this Chara. Accepts only `resident` and `livestock`; both may be listed. The citizen gacha needs `resident`, the livestock gacha needs `livestock`, and the unique gacha needs `resident` and a `quality` of `4`.|
|tone|string|Has no effect. Set the tone in the 5th segment of `bio`.|
|actIdle|string[]|Out-of-combat behavior. If you list several, comma-separated, the game picks one at random each time. Values: `readBook`, `buffMage`, `buffThief`, `buffGuildWatch`, `buffHealer`, `torture_snail`, `janitor`, `cast`, `bartender`, `baker`, `butcher`, `banker`, `fisher`.|
|lightData|string|Color of the light the Chara emits. The base game uses `wisp`, `wisp_bright` and `fireplace` on Charas.|
|idExtra|string|Extra render data. The base game uses `deep_jellyfish` on a Chara.|
|bio|string|Slash-separated values without spaces: `gender` (`m`/`f`/`n`), `age`, `height`, `weight`, `tone` from `chara_tone.xlsx`, `talk` from `chara_talk.xlsx`. Example: `f/51044/152/46/friendly\|私\|あなた`. See [The bio Column](#the-bio-column).|
|faith|string|Religion ID. A Chara with a fixed religion cannot be converted in game. Blank gives a random religion. An unknown ID causes an exception when the Chara is created.|
|works|string[]|Select from the alias column of SourceHobby. Blank gives a random one. An unknown alias is skipped with a mod error.|
|hobbies|string[]|Same as `works`.|
|idText|string|ID of a row in the `CharaText` sheet. Blank uses the row with the same ID as the Chara. See [Barks (Popup)](#barks-popup).|
|moveAnime|string|Move animation. `hop` or blank.|
|factory|string[]|Unused in SourceChara.|
|components|string[]|Duplicate column, unused in SourceChara. When a sheet has two columns with the same name, the **later** one is used.|
|recruitItems|string[]|Item the player must hand over to recruit a Chara whose trait does not allow inviting, such as `UniqueCharaNoJoin`. Written as `itemId/count`; only the first entry is used.|
|detail_JP|string|Unused in SourceChara; can hold notes.|
|detail|string|Unused in SourceChara; can hold notes.|

## The bio Column

```
gender/age/height/weight/tone/talk
```

**You may only drop segments from the end.** A blank `age`, `height` or `weight` in the middle, as in `f////friendly`, causes an exception when the Chara is created.

A blank `gender` depends on whether the rest of the column is filled in:

- **Whole column empty**: everything is random, including gender.
- **Only the first segment empty** (`/17/152/46`): the Chara is **male**. Any value other than `f` or `n` also gives male, including a typo such as `F`.

`age` is an age in years; the game works out the birth year from it. `height` and `weight` are shown in cm and kg.

A human Chara gets a random portrait by default. **Filling in `age` turns this off**, unless the Chara has the `randomPortrait` tag.

The `tone` segment can be split with `|`:

```
toneId|firstPerson|secondPerson
```

`toneId` is an ID from `chara_tone.xlsx`; blank uses `default`. The other two replace the first and second person pronouns in the Chara's lines, **only when the game runs in Japanese**.

To change the biography text shown in the character sheet, use `addBio(ID)` as described in [Biography](#biography).

## Behavior Tags

Tags in the `tag` column without parentheses are behavior tags. The game recognizes the tags below. A misspelled tag has no effect, and nothing is reported.

::: warning This list is shared with items
Some tags only work on items, such as `seed`, `gift`, `currency` and `dish_bonus`. They do nothing on a Chara.
:::

```
important, repeatSwing, nonHold, nonPick, canMelee, boss, currency, randomName,
noDrop, hidden, wilds, neg, replica, seed, rareSeed, gift, ignoreUse,
throwWeapon, throwWeaponEnemy, notHumanMeat, noRandomProduct, suicide, kamikaze,
randomSkin, noPortrait, randomPortrait, rareResource, tourism, staticSkin,
godArtifact, noWish, dish_bonus, dish_fail, random_color, noRandomEnc, noMix,
bigFish, noSkinRecipe, animal, human, undead, machine, horror, fish, fairy, god,
dragon, plant, antiSpider, shield, humanSpeak, throwBall, alwaysDropCorpse,
allowDevour, noRide, ride, allowIngredient, nurse, notMeAgain, fixedMat
```

These tags have the following effects on Charas. `mini`, `maxi` and `water` are not in the list above, but they work the same way.

|Tag|Effect|
|-|-|
|`mini`|Divides the random height by 10.|
|`maxi`|Multiplies the random height by 10.|
|`humanSpeak`|Talks without parentheses, see [Allow Human Speak](#allow-human-speak).|
|`randomPortrait`|Keeps the random portrait even when `bio` has an age.|
|`noPortrait`|Turns off the random portrait.|
|`water`|The Chara heads for deep water when idle and does not wander out of it onto land. This is also a spawn filter tag, see below.|

### The other kind of tag: spawn filters

Random spawns pick Charas from spawn lists (the SpawnList sheet), and spawn lists select Charas by tag. For example:

```
Snow (biome)  →  spawn list c_snow  →  requires tag snow, excludes tag neutral
```

A tag counts whether it is on **the Chara or its race**. The common ones are:

|Tag|Effect|
|-|-|
|`snow`|Joins the spawn pool of snow biomes. Keeps the Chara out of the wilderness and dungeon pools.|
|`sand`|Joins the spawn pool of the sand and water biomes.|
|`water`|Joins the spawn pool of the water biome and underwater zones. Keeps the Chara out of the wilderness and dungeon pools.|
|`randomFish`|Joins the pool of fish that appear in underwater zones.|
|`neutral`|Joins the neutral pool (guests, townsfolk, recruits). Keeps the Chara out of the wilderness, dungeon and snow pools.|
|`pawn`|Joins the pool of the Summon Pawn spell.|

A Chara without any of these tags can still spawn in the wilderness and in dungeons, because those lists only exclude tags. To keep a Chara out of all random spawns, set `chance` to `0`.

A mod can add its own spawn lists with its own tag names.

## Allow Human Speak

To let your character talk without parentheses, add the tag `humanSpeak` in the Chara sheet, or the tag `human` or `humanSpeak` in the Race sheet.

## Spawn Setting

The `tag` column also takes spawn settings, written with parentheses. Use half-width parentheses `()`, and separate tags with a half-width comma `,`. A tag with full-width parentheses is ignored without a warning.

::: warning Format used by CWL mods
Mods made for Custom Whatever Loader (CWL) write these tags with an underscore, such as `addZone_derphy`. The game still reads that format, but use the one below in new mods.
:::

+ `addZone(zoneId@level)`: spawns the Chara in a zone.
+ `addEq(ItemId#Rarity)` / `addEquipment(ItemId#Rarity)`: adds starting equipment.
+ `addThing(ItemId#Count)`: adds starting items.
+ `addFlag(FlagName)` / `addInt(FlagName=1)`: sets a number on the Chara, `1` by default. Scripts read it with `chara.GetInt("FlagName")`.
+ `addFlagValue(FlagName=some_value)` / `addStr(FlagName=some_value)`: sets a text value on the Chara. Scripts read it with `chara.GetStr("FlagName")`.
+ `addBio(BioFileId)` / `addBiography(BioFileId)`: sets the [biography](#biography).
+ `addStock(StockFileId)`: sets the [merchant stock](#merchant-stock).
+ `addDrama(DramaFileId)`: sets the [drama](./drama) file. Without this tag, the game uses the drama file named after the Chara's ID.

All of them except `addZone` and `addBio` are applied when the Chara is created. A Chara that is already in a save does not pick up changes to these tags.

### Zone Spawn

To spawn the character in a zone, add the tag `addZone(zoneId)`. Zone IDs are in the **id** column of [SourceGame/Zone](https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752). Use `@n` for the zone level, or `addZone(*)` for a random town.

For example, `addZone(startSite)` spawns the character in the Meadow, and `addZone(derphy@-1)` spawns it on the first underground level of Derphy.

![spawn_ex](./assets/spawn_chara.png)

Each `addZone` tag spawns one instance of the Chara. For example, `addZone(lumiest),addZone(little_garden),addZone(specwing),addZone(*)` puts one in each of the three zones and one in a random town. Adventurers are the exception and spawn only once, in the first valid zone.

The game places missing characters each time a save is loaded, so this also works for existing saves. A wrong zone ID is reported as a mod error.

### Add Equipment/Thing

You can define the equipment and items your character spawns with. A Chara with any `addEq` or `addThing` tag starts with only the equipment and items you list; the usual random ones are removed.

For equipment, use the tag `addEq(ItemID#Rarity)` or `addEquipment(ItemID#Rarity)`. `Rarity` is one of these:

|Rarity|In-game name|
|-|-|
|`Random`|Rolled by the game's usual equipment generation. Used when you leave out `#Rarity`.|
|`Crude`|Crude|
|`Normal`|Normal|
|`Superior`|Good|
|`Legendary`|Miracle|
|`Mythical`|Godly|
|`Artifact`|Special|

An item whose `quality` in the Thing sheet is not `0` keeps that rarity.

The item is equipped in an empty slot of the matching type. If the character has none, the item is not added, and no error is shown. Bows, guns and other ranged weapons have no slot, so add them with `addThing`.

For example, to give the character a miracle `BS_Flydragonsword` and a random `axe_machine` as main weapons:
```
addEq(BS_Flydragonsword#Legendary),addEq(axe_machine)
```

For items, use the tag `addThing(ItemID#Count)`. Without `#Count`, the character gets `1`.

For example, to add `padoru_gift` x10 and `scroll of ally` x5 to the character:
```
addThing(padoru_gift#10),addThing(1174#5)
```

### Adventurer

To make your character an adventurer that appears on the adventurer ranking list:

1. Set the `trait` column to `AdventurerCustom`.
2. Add an `addZone` tag for the adventurer's home. Without it, the adventurer does not appear.

Adventurers move between towns. To keep yours at home, add the tag `addFlag(StayHomeZone)`.

::: warning Format used by CWL mods
CWL mods use the trait `AdventurerBacker`, which still works. Use `AdventurerCustom` in new mods.
:::

## Merchant Stock

The tag `addStock` gives a character a shop with a stock you define. The character does not need a merchant trait. If it has an ordinary merchant trait such as `Merchant`, your stock replaces the random goods.

Write the stock in a JSON file named `stock_ID.json` and place it in your `LangMod/**/Data/` folder, e.g. `stock_my_cnpc_id.json` or `stock_unique_armor.json`.

`addStock` without an ID uses the character's ID. If the file is not found, the tag does nothing and no error is shown. To combine several stock files, add several tags:
`addStock,addStock(unique_items),addStock(unique_armor)`.

### Stock File

The stock JSON file has this structure:

```json
{
  "Items": [
    {
      "Id": "example_item",
      "Material": "",
      "Num": 1,
      "Restock": true,
      "Type": "Item",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_limited",
      "Material": "granite",
      "Num": 1,
      "Restock": false,
      "Type": "Item",
      "Rarity": "Artifact",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_craftable",
      "Material": "",
      "Num": 1,
      "Restock": false,
      "Type": "Recipe",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "SpShutterHex",
      "Num": 5,
      "Type": "Spell"
    }
  ]
}
```

Field names are not case-sensitive. A field you leave out uses its default value.

* `Items` is the list of items in the stock.
* `Id`  
  The ID of the item (Thing). This field is **required**.  
  For some types it is an element alias, a numeric ID or a name instead. See the type table below.
* `Material`  
  The alias of the material. Leave it blank for the item's default material. Only the types `Item` and `Block` use it.  
  Default value: `""`
* `Num`  
  The number of items. Some types use it for something else, see the type table below. `Cassette`, `Letter`, `Map`, `Plan`, `Recipe`, `RedBook` and `Usuihon` ignore it and always give one.  
  Default value: `1`
* `Lv`  
  The item level. `-1` follows the shop level.  
  Default value: `-1`
* `Restock`  
  Whether the item restocks. `false` makes it a limited item that can only be bought once.  
  Default value: `true`
* `Type`  
  See the type table below.  
  Default value: `Item`
* `Rarity`  
  Replaces the rarity from the Thing sheet, so write `Artifact` for a unique item.  
  Possible values: `Crude`, `Normal`, `Superior`, `Legendary`, `Mythical`, `Artifact`. `Random` is also accepted, but it leaves the item with a rarity below Crude.  
  Default value: `Normal`
* `IdentifyLevel`  
  The initial identification state of the item.  
  Possible values: `Identified`, `RequireSuperiorIdentify`, `KnowQuality`, `Unknown`  
  Default value: `Identified`
* `BlessedState`  
  The blessed state of the item.  
  Possible values: `Doomed`, `Cursed`, `Normal`, `Blessed`  
  Default value: `Normal`
* `PriceCalc`  
  An arithmetic expression that replaces the item price.  
  Arguments: `base` (the price the game would otherwise use), `lv` (item level), `rarity` (item rarity: Crude `-100`, Normal `0`, Superior `100`, Legendary `200`, Mythical `300`, Artifact `400`)  
  Example: `"base * 0.2 + lv * 5"`

If you are not using a code editor, you can use [JSONLint](https://jsonlint.com/) to validate your JSON.

> [!Note]
> `NoCopy`, `NoRandomSocket`, `Sockets`, `MapStr` and `MapInt` have no effect in a stock file. Set them in the `tag` column of the Thing sheet.

### Stock Item Types

|Type|Description|
|-|-|
|Item|An item. `Id` is the Thing ID.|
|Block|A block. `Id` is the block alias.|
|Cassette|A cassette tape. `Id` is the numeric BGM ID. An ID that does not exist gives a random track, without an error.|
|Currency|Currency. `Id` can be `money`, `money2`, `plat`, `medal`, `casino_coin` or `ecopo`. `Num` is the amount.|
|Category|A random item from a category. `Id` is the category ID.|
|Filter|A random item from a spawn list. `Id` is the ID in the SpawnList sheet.|
|Tag|A random item with a tag. `Id` is the tag name.|
|Letter|A letter. `Id` is the name of the txt file in `LangMod/XX/Text/Scroll`.|
|Map|A map. `Id` is not used.|
|Perfume|A perfume. `Id` is the element alias or ID.|
|Plan|A plan. `Id` is the element alias or ID.|
|Potion|A potion. `Id` is the element alias or ID.|
|Recipe|A crafting recipe. `Id` is the recipe ID.|
|RedBook|A book. `Id` is the name of the txt file in `LangMod/XX/Text/Book`.|
|Rod|A rod. `Id` is the element alias or ID. `Num` is the number of charges.|
|Rune|A rune. `Id` is the element alias or ID. `Num` is the enchantment value.|
|RuneFree|A lawless rune. `Id` and `Num` work the same as for `Rune`.|
|Scroll|A scroll. `Id` is the element alias or ID.|
|Skill|A skill book. `Id` is the element alias or ID.|
|Spell|A spellbook. `Id` is the element alias or ID. `Num` is the number of charges.|
|Usuihon|A dojin book. `Id` is the religion ID.|

## Talk & Popups

### Barks (Popup)

Barks are short lines a character says in certain situations. They pop up in a speech bubble above the character's head.

![](./assets/bark.png)

Write barks in the CharaText sheet, and put the ID of that row in the `idText` column of the Chara sheet.

![](./assets/charatext.png)

A cell can hold several lines separated by line breaks; the game picks one at random. Start each line with `"`, `“`, `「`, `*` or `(`, such as `"Meow!"` or `*purr purr*`. A line without one of these only appears in the message log, except in the `dead` column.

|Column|Condition|
|-|-|
|calm|Idle default|
|fov|On sight|
|aggro|In combat|
|dead|Death rattle|
|kill|Kill confirmed|

These columns hold the English lines. Put Japanese lines in the columns with a `_JP` suffix, such as `calm_JP`; an empty one uses the English lines. Other languages use [SourceLocalization.json](./localization).

### Let's Talk

Lines for the **Let's Talk** option go in a `dialog.xlsx` file in your `LangMod/**/Dialog/` folder.

1. Create a sheet named `unique` and copy the first 4 rows from the `unique` sheet of the game's dialog file, `<ElinGamePath>/Package/_Elona/Lang/_Dialog/dialog.xlsx`. `<ElinGamePath>` is the [folder Elin is installed in](../2_Getting%20Started/basic_mod).
2. From the 5th row on, put your character's ID in the `id` column and write the lines in the text columns, separated by line breaks. `text_JP` is Japanese, `text_EN` is English, and `text` is used for other languages.

::: warning
The data starts at the 5th row, not at the 4th as in source sheets.
:::

A Chara with a `quality` of `4` has the **Let's Talk** option only if it has a row in this sheet. The option also needs a Chara that talks without parentheses, see [Allow Human Speak](#allow-human-speak).

![](./assets/unique.png)

## Drama

A drama is a dialog with options and additional actions. It has its own page:

<LinkCard t="Drama System" u="/10_Source Sheets/drama.md" />

## Biography

To give your character a custom biography, use the tag `addBio(ID)` and write a JSON file named `bio_ID.json` in your `LangMod/**/Data/` folder. For example, `addBio(my_chara)` reads `bio_my_chara.json`. Several characters can use the same file. If the file is not found, the tag does nothing and no error is shown.

```json
{
    "BirthDay": 11,
    "BirthMonth": 4,
    "BirthYear": 514,
    "BirthPlace": "Earth",
    "BirthLocation": "village",
    "Mom": "Best Mom",
    "Dad": "Best Dad",
    "Background": "An absolutely normal living being\nBut on Ylva...",
    "FavFood": "mushroom_rare",
    "FavCategory": "food",
    "LikeThing": "stethoscope",
    "LikeHobby": "martial"
}
```

+ `BirthPlace` and `BirthLocation`: shown together as "some BirthLocation in BirthPlace".
+ `FavFood`: ID from the Thing, ThingV or Food sheet.
+ `FavCategory`: ID from the Category sheet. Only categories with a value above `0` in the `gift` column work, such as `food`, `drink`, `booze`, `book`, `furniture` or `instrument`.
+ `LikeThing`: ID from the Thing, ThingV or Food sheet.
+ `LikeHobby`: alias from the Element sheet.

A field you leave out or leave blank keeps its random value. So does a favorite with an invalid ID.

## Portrait and Sprite

### Portrait

Portraits, also known as character art (tachie), are the images shown on the left side of the dialog when you talk to a character.

Put them in the `Portrait` folder of your [mod package](../2_Getting%20Started/basic_mod). For the size and file name, see [Portrait for a New Character Mod](../15_Texture%20Mods/portraits#portrait-for-a-new-character-mod).

### Texture (Sprite)

The sprite is the image of the character on the map.

1. Enter `@chara` in the `_idRenderData` column of the Chara sheet.
2. Name the sprite `ID.png`, where ID is the exact character ID. It is a `.png` image with a transparent background.
3. Put it in the `Texture` folder of your mod package: `<ElinGamePath>/Package/<ModName>/Texture`.

You can also use [animated sprites](../15_Texture%20Mods/animation), [larger canvas sizes](../15_Texture%20Mods/oversized) and [sprite variations](../15_Texture%20Mods/variation) that change with conditions.

### Examples

For portraits and sprites, see the Tiny Mita example:

<LinkCard t="CWL Example: Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />
