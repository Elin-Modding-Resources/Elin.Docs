---
title: Religion
author: DK
description: How to make a custom religion.
date: 2026/5/31 18:00
tags: SourceSheet/Religion
---

# Religion Sheet

<LinkCard t="SourceGame/Religion" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_" />

**When making source sheets, you must copy the first 3 rows of the official source sheet completely and start your data at the 4th row.**

::: details About columns, empty rows and empty cells
**Copy the whole official header row as-is.** Missing columns are filled with empty values, and the game logs a `#source ill-format` warning in Player.log. Reordered columns are matched by header name.

**A row with an empty `id` ends the sheet.** Every row after it is skipped without a warning, so do not separate your data with blank rows.

**An empty cell takes the default value from row 3**: `Faction` for `type`, `100` for `tax`, `50` for `relation`.

You can change row 3 of your own sheet to set defaults for all of its rows.
:::

::: tip Older Mods
Religions made in the older Custom Whatever Loader (CWL) formats still load without CWL: IDs such as `cwl_xxx#minor#cannot`, a religion ID in the `tag` column next to `godArtifact` or `godAbility`, and the files `religion_elements.json` and `religion_offerings.json`. Use the format on this page for new religions.
:::

## Sheet Columns

|Column|Type|Description|
|-|-|-|
|id|string|Unique ID of the religion. It must begin with `custom`, for example `custom_spaghettigod`, otherwise the religion is not added to the game.|
|name_JP|string|Display name in Japanese.|
|name|string|Display name in English. Other languages use [`SourceLocalization`](./localization).|
|name2_JP|string[]|Domain name and short name in Japanese.|
|name2|string[]|Domain name and short name in English, such as `Wind,Lulwy`. Fill in both, or the game throws an error when it needs the missing one.|
|type|string|Write `Religion`. The column has no visible effect.|
|idMaterial|string|Material alias of the altar.|
|faith|string|Unused.|
|domain|string|Unused.|
|tax|int|How much tax residents of this faith pay under the Faith Tax policy, in percent.|
|relation|int|The "Human Relation" value shown in the journal.|
|elements|elements|Bonuses for followers, as `element_alias/value`. They grow with Piety.|
|cat_offer|string[]|IDs from the Category sheet that this god accepts as offerings. Subcategories are included.|
|rewards|string[]|Gifts of the god, given when the player prays. The first entry is the Chara ID of a companion and requires Piety 15. The second is a Thing ID and requires Piety 30. Separate several items with `\|`, such as `black_angel,shirt_wind\|windbow`. Leave it blank for a god without gifts.|
|textType_JP|string|Type of the god in Japanese.|
|textType|string|Type of the god in English, such as `God` or `Goddess`. Also used in some messages.|
|textAvatar|string|Text shown next to "Avatar", such as `176cm 52kg`.|
|detail_JP|string|Description in Japanese.|
|detail|string|Description in English.|
|textBenefit_JP|string|Description of the blessing in Japanese.|
|textBenefit|string|Description of the blessing in English, shown when the player joins at an altar.|
|textPet_JP|string|Unused.|
|textPet|string|Unused.|

Every custom religion uses the C# class `ReligionCustom`. To use your own subclass of it, register it in a script mod after the source sheets are imported:

```cs
using BepInEx;

[BepInPlugin("author.spaghetti", "Spaghetti God", "1.0.0")]
public class SpaghettiPlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => {
			if (ModUtil.TryGetContent<CustomReligionContent>("Religion/custom_spaghettigod", out var content)) {
				content.RegisterCustomReligion(new ReligionSpaghetti());
			}
		});
	}
}

public class ReligionSpaghetti : ReligionCustom {
	// override members of Religion here
}
```

Replace `custom_spaghettigod` with your religion ID. See [ModUtil & Events](../5_Elin%20API/modutil) for more about events.

## Portrait

To give your religion a portrait (optional), put a .png image named after the religion ID directly in the **Texture** folder, such as `custom_spaghettigod.png`. The game scales it to 150×200 pixels.

![](./assets/religion_portrait.png)

## God Talks

The lines of the god go in `LangMod/**/Data/god_talk.xlsx`. The header row holds `id` followed by your religion ID, and the `id` column holds the talk topics. The game skips row 2, so start the topics at row 3. Copy the `id` column from the base game sheet at `<ElinGamePath>/Package/_Elona/Lang/EN/Data/god_talk.xlsx`, where `<ElinGamePath>` is the [folder Elin is installed in](../2_Getting%20Started/basic_mod). If a cell has several lines, the game picks one at random. Without this sheet, the religion still works, but the god says nothing.

![](./assets/god_talk.png)

## Religion Data

Other settings of the religion go in a JSON file named `religion_data.json` in your `LangMod/**/Data/` folder.
```json
{
    "custom_spaghettigod": {
        "CanJoin": true,
        "IsMinorGod": false,
        "NoPunish": false,
        "NoPunishTakeover": false,
        "Artifacts": [
            "my_awesome_weapon",
            "my_awesome_armor"
        ],
        "Elements": [
            "vopal",
            "eleLightning",
            "bane_all",
            "r_life"
        ],
        "GodAbilities": [
            "my_awesome_ability"
        ],
        "OfferingMtp": {
            "spaghetti": 20
        },
        "OfferingValue": {
            "mushroom": "base * 16 + 520 + lv * 3 + rarity * 2"
        }
    },
    "custom_example_religion2": {
        "CanJoin": false
    }
}
```

Omit any field to use its default value.

* `CanJoin`  
  Whether the player can join this religion at an altar. Random altars never belong to a religion that cannot be joined.  
  Default value: `true`  
* `IsMinorGod`  
  Whether this is a minor god. Minor gods are not shown in the religion list of the journal, and random altars never belong to them.  
  Default value: `false`  
* `NoPunish`  
  If `true`, the player is not punished for leaving this religion.  
  Default value: `false`  
* `NoPunishTakeover`  
  If `true`, a follower of another god is not punished for failing to take over an altar of this religion.  
  Default value: `false`  
* `Artifacts`  
  Thing IDs of this religion's artifacts. Include the gift items from `rewards`, and give each of them the `godArtifact` tag in the [Thing](./thing) sheet.  
* `Elements`  
  Aliases of enchantments on these artifacts that apply to every member of the player's faction, and only while the player worships this religion. This is set when the god gives the item as a gift or remakes it at the altar, so an item you spawn yourself does not have it. `DV`, `PV`, `HIT`, `DMG` and `penetration` have no effect in this list.  
* `GodAbilities`  
  Aliases of abilities in the [Element](./element) sheet that belong to this god. Using one of them makes the god say an `ability` line. The Element row also needs the `godAbility` tag.  
* `OfferingMtp`  
  Offering value multipliers for specific Thing IDs. Items listed here are accepted even if their category is not in `cat_offer`. The multiplier has no effect on `_meat`, `meat_marble`, `deadbody` and `dattamono`; use `OfferingValue` for them.  
* `OfferingValue`  
  Offering values for specific Thing IDs, written as an arithmetic expression. The result is the value of the whole stack. Items listed here are also accepted even if their category is not in `cat_offer`.  
  Arguments: `base` (the normal offering value of the whole stack, `0` if the god does not normally accept the item), `lv` (item level), `rarity` (100 per rarity tier: `0` for Normal, `100` for Superior, `400` for Artifact)  

## God Favor

You can add an optional god favor feat, which every follower receives. Copy a favor of the base game, such as `featGod_element1`, in the [Element](./element) sheet and modify it. Give it a new `id`, and set its `alias` to `featGod_` + your religion ID + `1`, for example `featGod_custom_spaghettigod1`.
