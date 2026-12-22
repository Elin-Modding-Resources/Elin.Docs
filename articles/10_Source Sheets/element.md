---
title: Element
author: Han
description: Reference for the Element source sheet columns.
date: 2026/6/13 00:00
tags: SourceSheet/Element
---

# Element Sheet

<LinkCard t="SourceGame/Element" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1102059407#gid=1102059407" />

The Element sheet is the first tab of the Game sheet. It holds attributes, skills, feats, spells, abilities, enchantments, mutations and food traits.

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `Element` for `type`, `1000` for `chance`, `100` for `encFactor`, `1` for `mtp`, `LV` and `geneSlot`, `0` for `cost`, `50` for `eleP`, `10` for `charge`, `5` for `radius`. The other columns have no default; empty numbers count as `0`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|int|Unique number of the element. Use a number above `60000`; the game generates IDs up to `51417` for its own spells. If it matches the ID of a base game entry or another mod's entry, the last sheet to load replaces the others.|
|alias|string|Unique text ID. The `aliasX` columns below and the other source sheets refer to the element by this name.|
|name_JP|string|Display name in Japanese.|
|name|string|Display name in English. For a feat whose name changes with its level, write one name per line inside the cell. Other languages use [SourceLocalization.json](./localization).|
|altname_JP|string|Comma-separated Japanese adjectives for this element. Mostly used for magical elements (e.g. Fire: `炎,レッド,燃える,ファイア`).|
|altname|string|Comma-separated English adjectives for this element. Mostly used for magical elements (e.g. Fire: `fire,red,burning,fire`).|
|aliasParent|string|Alias of a parent element. See [aliasParent](#aliasparent) below.|
|aliasRef|string|Alias of a reference element. See [aliasRef](#aliasref) below.|
|aliasMtp|string|Alias of the element that raises this one by a percentage (e.g. `life` is multiplied by `r_life`).|
|parentFactor|float|Percentage of the gained experience that also goes to the `aliasParent` element. The base game uses `20` for skills and `5` for abilities and spells.|
|lvFactor|int|How fast the values given by a race or job grow with character level. `100` adds about 10–15% of the base value per level, `50` adds half of that, `0` adds nothing. An ability or spell with `0` or a blank here gives no experience when used.|
|encFactor|int|How strongly a random enchantment grows with the level of the gear. With `0` it grows only a little and never exceeds `25`.|
|encSlot|string|Equipment this element can appear on as a random enchantment. `all`, `weapon`, `shield` and `global` must be used alone. Otherwise list slots, comma-separated: `head`, `neck`, `torso`, `back`, `arm`, `finger`, `waist`, `foot`. Blank: never appears.|
|mtp|int|Reduces the value of random enchantments: the larger the number, the smaller the values. Resistances use `5`.|
|LV|int|"Level" of this element. See [LV](#lv) below.|
|chance|int|Weight in random selection, for enchantments and for spells on random items. The default is `1000`; lower values are rarer. `0` never appears randomly.|
|value|int|Base price of the spellbooks, scrolls, rods and potions of a spell. For an enchantment, the percentage it adds to the price of the equipment.|
|cost|int[]|Spells: base mana cost, which rises with the spell's level unless `tag` has `noCostInc`. Abilities: stamina cost, which does not rise. Feats: feat points for each level, e.g. `1,1,2`; the last number repeats. The first number also affects the cost of genes and home policies.|
|geneSlot|int|Number of gene slots this element takes up in a gene. `-1` keeps feats and abilities out of genes.|
|sort|int|Position in lists such as the ability list; smaller numbers come first. Blank uses `id`.|
|target|string|For abilities and spells only. See [Target](#target) below.|
|proc|string[]|For abilities and spells only. One or two comma-separated values. See [Proc](#proc) below.|
|type|string|The C# class of this element. Classes in the base game include `Skill`, `Feat`, `Ability`, `Spell`, `Resistance` and `Mutation`; enchantments use `Skill`. For behavior of your own, enter the name of your class, e.g. `MyCustomFeat` or `ActMyCustomAbility`. If the class does not exist, the element loads without that behavior, and no error is shown.|
|group|string|Broad category of the element. See [Group](#group) below.|
|category|string|Category used by the game for lists and random selection: `attribute`, `skill`, `feat`, `ability` (spells too), `enchant`, `resist`, `mutation`, `ether`, `food`, `policy`, `tech`, `landfeat`, `slot`. Use the same value as a similar base game row.|
|categorySub|string|Subcategory. Skills: `weapon`, `combat`, `general`, `stealth`, `labor`, `craft` or `mind`, which decides the trainers that teach the skill. Feats: `general`, `attribute`, `skill` or `special`; if blank, the feat cannot be bought with feat points. Abilities and spells: `attack`, `defense`, `util` or `ability`.|
|abilityType|string[]|For abilities and spells: how the combat AI uses it, e.g. `attack`, `attackArea`, `buff`, `debuff`, `heal`, `summon`. If blank, NPCs and auto combat never use it. To adjust the priority, add two numbers, one for NPCs and one for the player: `buff,0,-100`. Always add both.|
|tag|string[]|Tags, comma-separated. Common ones: `neg` (harmful effect), `noShop` (shops do not sell its items), `noRandomAbility` (NPCs such as adventurers never get it as a random ability), `keepInvisi` (using it does not break invisibility), `innate` (listed as an innate feat, cannot be bought), `noPet` (allies cannot learn it), `hidden` (not shown in lists).|
|thing|string|For spells and Breath abilities: the random items that can contain it. `B` = Spellbook, `S` = Scroll, `R` = Rod, `P` = Potion, `F` = Perfume. Combine letters in any order, e.g. `BSR`. The spaces in base game rows have no effect.|
|eleP|int|For abilities and spells: strength of the elemental status effect (burning, poison and so on), as a percentage of the spell's power.|
|cooldown|int|Cooldown in turns after use, at most `999`. With the tag `CD_npc`, it applies only to NPCs. An element with an `id` above `2147483` gets no cooldown.|
|charge|int|Charges gained each time a spellbook is read. The actual number is random, from half of this value up to the full value, and the Memorization skill raises it. `1` always gives exactly 1.|
|radius|float|Unused. The range of each effect is fixed in the code.|
|max|int|For feats and mutations: the maximum level, at least `1` (e.g. Metal goes up to `999`). Blank counts as `0`, and the feat cannot be bought.|
|req|string[]|For feats: the element required to buy it, followed by the level required for each feat level. `casting` requires the Casting skill at any level. `cooking,10,25` requires Cooking 10 for the first level and 25 for the second.|
|idTrainer|string|Unused. The trainers that teach a skill are decided by `categorySub`.|
|partySkill|int|Unused. Whether an ability affects the whole party is decided by the `target` column (`Party`, `SelfParty`).|
|tagTrainer|string|Unused.|
|levelBonus_JP|string|The Japanese version of `levelBonus`.|
|levelBonus|string|Bonuses at certain levels, shown in the description. See [levelBonus](#levelbonus) below.|
|foodEffect|string[]|What happens when a character eats an item with this element. See [foodEffect](#foodeffect) below.|
|note|string|The game does not read this column. Use it for notes inside the sheet.|
|langAct|string[]|For abilities, not spells: the message shown in the log. See [langAct](#langact) below.|
|detail_JP|string|The details of this element in Japanese.|
|detail|string|The details of this element in English.|
|textPhase_JP|string|The Japanese version of `textPhase`.|
|textPhase|string|Text shown on the character sheet or on the item. See [textPhase](#textphase) below.|
|textExtra_JP|string|The Japanese version of `textExtra`.|
|textExtra|string|The list of effects. See [textExtra](#textextra) below.|
|textInc_JP|string|The Japanese version of `textInc`.|
|textInc|string|The message shown when the element is gained or goes up. See [textInc](#textinc) below.|
|textDec_JP|string|The Japanese version of `textDec`.|
|textDec|string|The opposite of `textInc`: the message shown when the element is lost or goes down. See [textInc](#textinc) below.|
|textAlt_JP|string[]|The Japanese version of `textAlt`.|
|textAlt|string[]|The words shown on items. Required for food traits and for elements with the tag `trait`. See [textAlt](#textalt) below.|
|adjective_JP|string[]|Unused.|
|adjective|string[]|Unused.|

## aliasParent

The `aliasParent` column takes the alias of a parent element. Its meaning depends on the kind of element:

- **Skills, abilities, spells:** the attribute used in their calculations (e.g. Swarm: `DEX`, Bladestorm: `STR`).
- **Magical elements:** the related attribute (e.g. `eleFire`: `MAG`, `eleHoly`: `WIL`).
- **Resistances:** the magical element (e.g. `resFire`: `eleFire`).
- **Mutations:** the opposite mutation (e.g. Lithe Leg: `mutationSpeedN`, which is Twisted Legs).

## aliasRef

The `aliasRef` column takes the alias of a reference element. Its meaning depends on the kind of element:

- **Multipliers** (`r_life`, `r_mana`, `r_DV`, `r_PV`): the element being multiplied.
- **Magical elements** (e.g. `eleFire`): the matching resistance (e.g. `resFire`).
- **Abilities and spells** (e.g. Suicide Bomb): the element of the damage (e.g. `eleImpact`).
- **`mold`** marks the base game's spell templates such as `ball_` and `breathe_`. The game creates one spell per magical element from each of them (`breathe_Fire`, `breathe_Cold` and so on). It does not do this for templates added by mods, so write one row for each element.

## LV

- **Spells:** the item level needed for the spell to appear. A spellbook can only contain spells whose `LV` is not above its item level. Potions, rods and perfumes allow 10 levels more, and scrolls 20. Meteor (`30`) and Earthquake (`20`) are therefore harder to find in low-level shops than Ball spells (`15`). A higher `LV` or `cost` also lowers the player's chance to cast the spell.
- **Enchantments:** the gear level needed for the enchantment to appear. Gear up to 4 levels lower also qualifies, and occasionally gear up to 13 levels lower. Fire Resistance has an `LV` of `1` and can appear on any gear. Cut Resistance and Impact Resistance have a `chance` of `0` and never appear randomly.

## Target

For abilities and spells only. Determines how the action is used:

|Value|Description|
|-|-|
|Self|Used on the caster's position. Activated on click (e.g. Ball spells).|
|Ground|Targets a tile, occupied or not (e.g. Bolt, Arrow and Flare spells).|
|Neighbor|Targets the caster's own or an adjacent tile (e.g. Hand spells).|
|Chara|Targets a character in sight (e.g. Gravity).|
|Party|Affects the entire party (e.g. Absorb Mana).|
|SelfParty|Same as `Self`, but press and hold casts it on the entire party. The Identify spells use this value and identify the whole inventory when held.|
|Select|Targets the caster or another character; press and hold casts it on the entire party (e.g. Healing spells).|
|Enemy|Targets only hostile characters (e.g. Shatter Hex).|

## Proc

For abilities and spells only. The first value is the name of an effect in the game's `EffectId` list, and the second is its parameter. You cannot add names to this list; a name that does not exist causes an exception when the ability is used. An ability with its own effect leaves this column blank and uses a custom class in `type`.

If `abilityType` is `buff`, `buffStats`, `debuffStats`, `hot` or `song`, the second value is required even with a custom class. The combat AI reads it, and a missing value causes an exception in combat.

- `Buff,condition` / `Debuff,condition`: applies a condition from the Stat sheet. Nature's Embrace has `Buff,ConHOT`. The combat AI does not use such an ability on a target that already has the condition.
- `BuffStats,attribute` / `DebuffStats,attribute`: raises or lowers an attribute, e.g. `BuffStats,SPD`.
- `Summon,target`: summons allies. `monster`, `animal`, `fire`, `undead`, `machine`, `dragon`, `fish`, `pawn`, `orc`, `yeek` and `octopus` summon random characters of that kind. Any other value is a character ID, e.g. `Summon,putty`, and summons 1 of that character. A character whose `quality` is `2` or higher cannot be summoned, and the cast fails.
- Effects without a parameter, e.g. `Teleport` or `Heal`.

## Group

Abilities and spells must use `ABILITY` or `SPELL`, or characters cannot use them in `actCombat`. Feats must use `FEAT`, or they cannot be bought with feat points.

|Group|Description|
|-|-|
|ELEMENT|Basic values of items and characters (level, quality, decay)|
|SLOT|Body parts|
|SKILL|Attributes, skills, resistances and magical elements|
|ENC|Enchantments|
|FOOD|Food effects|
|DOMAIN|Domains of religions|
|FEAT|Feats|
|MUTATION|Mutations and ether diseases|
|FACTION|Home skills and land traits (e.g. Fertile)|
|POLICY|Home policies that can be switched on and off (e.g. Weed Pulling Campaign)|
|ABILITY|Abilities (e.g. Bladestorm, Dream Larva; usually cost stamina)|
|SPELL|Spells|

## levelBonus

Bonuses at certain levels, shown in the description. Write one bonus per line inside the cell, as `level,text` or `level,element alias`. The text cannot contain commas. For example, the Shield skill lists bonuses at levels 5 and 10. If this column is blank, no bonuses are shown in any language.

On a home skill, reaching the level also unlocks the element given by its alias. On character skills this is only text, and the bonus itself needs code.

## foodEffect

What happens when a character eats an item with this element. An element with a value here is a food trait.

|Value|Effect|
|-|-|
|`exp,STR,10`|Gives experience in the attribute or skill. Without an alias, the element itself gains it. The number is a multiplier, `4` by default.|
|`pot,STR`|Raises temporary potential. Without an alias, that of the element itself.|
|`poison`|Poisons the eater.|
|`love`|Raises affinity with the player. The eater may also lay an egg or give milk.|
|`gainWeight` / `loseWeight`|Raises or lowers body weight.|
|`karma`|Eaten by a party member, lowers karma by 5. The game does not read the number after it.|

The base game also has `catechin`, `god` and `little`, each made for one food trait. `-` does nothing when eaten, but the element is still shown as a food trait.

## langAct

For abilities, not spells: the message shown in the log when the ability is used on a target. The first value is an ID in the Game language sheet, e.g. `gaze_dim`. An optional second value is an ID in the General language sheet that fills in part of the message, e.g. `spell_hand,attack_fear`.

## textPhase

For feats and mutations: the text shown on the character sheet. For a feat with several levels, write one text per line inside the cell (Alt+Enter in Excel). A typed `\n` is not a line break.

For enchantments: the sentence shown on the item, e.g. `It increases your chance to deliver critical hits.` If this column is blank, a generic sentence is shown in every language, even if `textPhase_JP` is filled in.

## textExtra

The list of effects. Commas separate the entries; write `;` where the text needs a comma. For a feat with several levels, write one line per level inside the cell. Feats show this text to the right of `textPhase` and as a list in the description. Food traits show it after the trait's level in the item description.

Abilities and spells can use these placeholders:

- `#calc`: the damage or healing roll.
- `#ele`: the name of the `aliasRef` element.
- `@ConHOT`: the details of the condition, if it is the whole entry.

## textInc

The message shown when this attribute, skill, feat or mutation is gained or goes up, e.g. when becoming a cannibal. `#1` is the name of the character. If blank, attributes, skills and feats show a generic message, and mutations show their `alias`. For a feat, a blank `textInc` means the generic message in every language, even if `textInc_JP` is filled in.

For mutations with the tag `neg`, `textInc` and `textDec` are swapped: gaining the mutation shows `textDec`. For food traits, the message appears when the player eats the food: `textInc` if the value is positive, `textDec` if it is negative.

## textAlt

The words shown on items for food traits (elements with a `foodEffect`) and for elements with the tag `trait`. **These elements must have this column filled in**, or opening the item's description causes an exception. The entries are, in order:

1. The label. Blank uses `name`.
2. The word for negative values.
3. The words for values `0`–`19`, `20`–`29`, `30`–`39` and so on. The last one covers all higher values.

With only two entries, the second is shown for every value. Example: `Quality,Tarnished,Common Quality,Fair Quality,Fine Quality,Premium Quality,Royal Quality`.
