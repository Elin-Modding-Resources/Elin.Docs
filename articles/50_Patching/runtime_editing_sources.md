---
title: Editing Sources at Runtime
author: Mr Pops Alot
description: Editing Thing and Race sources at runtime using events or Harmony patches.
date: 2025/11/16 21:00
tags: Guide/Patch/C#
---
# Editing Sources at Runtime

Sometimes you want to change a Thing (or a row of another source sheet) only when a certain mod option is enabled, or patch an existing Thing so that it integrates into your mod. You can override the row with an XLSX sheet, but an override replaces the whole row. It conflicts with other mods that override the same row, and it can break the Thing when Noa changes the original.

Editing only the values you need at runtime avoids both problems.

## Editing a Thing

Subscribe to the [`EVENT.SourceImported`](../5_Elin%20API/modutil.md#source) event in `Awake()` and edit the row in the handler. The game publishes this event at startup, after the sheets of the game and **all** mods are imported, so no mod sheet overwrites your edit. You do not need Harmony.

This plugin renames the bone item and changes its price, but only when its mod option is on:

```cs
using BepInEx;
using BepInEx.Configuration;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin
{
    private ConfigEntry<bool> configEditBone = null!;

    private void Awake()
    {
        configEditBone = Config.Bind("General", "EditBone", true, "Rename the bone item. Takes effect after a restart.");
        BaseModManager.SubscribeEvent(EVENT.SourceImported, EditThings);
    }

    private void EditThings()
    {
        if (!configEditBone.Value) return; //Only edit if the option is enabled
        SourceThing.Row row = EMono.sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //the row with the id "bone"
        if (row == null) return; //the game no longer has this id
        //Your changes here
        row.name = "Things"; //Example change, renames the bone item to "Things"
        row.value = 500; //Example change, sets the base price to 500
    }
}
```

Changing the option does not run the handler again, so the change takes effect after the game restarts. See [Custom Configurations](../2_Getting%20Started/Script%20Mods/creating_custom_configurations.md) for more about options.

The event is published again when sources are reloaded, for example with the console command `mod.load_sources`. Assign fixed values as above. Something like `row.value += 100` would add up with each reload.

`name` is the English name. Japanese uses `name_JP`. Other languages use `name_L`, which the game fills from the language pack after the sheets are imported. To change it, edit the row in an [`EVENT.SourceLangSet`](../5_Elin%20API/modutil.md#source) handler.

To change the enchantments or attributes of a Thing, edit `elementMap`, a dictionary from element ID to value. The game has already read the `elements` column by then.

Items from the `Food` and `ThingV` sheets are in `sources.things.rows` as well. `sources.foods.rows` and `sources.thingV.rows` are empty.

## Testing
Set the game language to English and load a save. Open the console from `Esc` > `Other` > `Console`, enter `Cheat` to enable cheats, then spawn the edited item with `Spawn bone`.

![spawning](./assets/Screenshot_20251111_121412.png)
![spawning](./assets/Screenshot_20251111_121421.png)

The name of the Thing was changed to "Things".

If a change does not show up, check that you edited the right row. Some items have two similar ids. For example, the poop that appears at your home base is `_poop`, but there is also a row `poop`.

## Race Editing
Races are edited like Things, with `SourceRace` rows instead of `SourceThing` rows. The attributes, skills and feats of a race are in `elementMap`:

```cs
private void Awake()
{
    BaseModManager.SubscribeEvent(EVENT.SourceImported, () =>
    {
        SourceRace.Row c = EMono.sources.races.rows.Find((SourceRace.Row x) => x.id == "mifu"); //the row with the id "mifu"
        if (c == null) return;
        //Your changes here
        c.elementMap[1512] = 3; //Add Sharp Eye mutation level 3
        c.name = "test race"; //Rename race to "test race"
        c.playable = 1; //Show the race without enabling Extra Races and Classes
    });
}
```

With the game in English, start a new game and open the race list during character creation. The new name, the added Sharp Eye and the `playable` change are all visible.

![](./assets/Screenshot_20251116_204729.png)

## Editing before mod sheets are imported

Use a Harmony prefix on `SourceManager.Init` only when the edit has to be in place before the sheets of mods are imported:

+ You add a new row to `rows`. A row added in an `EVENT.SourceImported` handler cannot be found by its id, because the id lookup is already built.
+ You edit a column that the game converts during the import, such as `elements`, `_idRenderData` or `_tileType`.

The prefix only sees the rows of the base game. If a mod sheet overrides the same row, your edit is lost.

```cs
[HarmonyPatch]
internal class PatchSomeRows
{
    internal static bool Prepare()
    {
        //Only run if HasModConfigOptionEnabled is true.
        return HasModConfigOptionEnabled;
    }

    //These attributes indicate that it is a prefix for SourceManager.Init.
    [HarmonyPrefix]
    [HarmonyPatch(typeof(SourceManager), nameof(SourceManager.Init))]
    internal static void Thingy()
    {
        SourceManager sources = EMono.sources; //all source sheets of the game
        SourceThing.Row row = sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //the row with the id "bone"
        if (row == null) return; //the game no longer has this id
        //Your changes here
        row._idRenderData = "obj_S"; //Example change, draws the bone item slightly higher
    }
}
```

Replace `HasModConfigOptionEnabled` with your own config entry. Harmony only applies the patch when `Prepare` returns `true`. Without a mod option, leave `Prepare` out.

The game calls `SourceManager.Init` after `OnStartCore()` and before `Start()`, so apply the patch in `Awake()` or `OnStartCore()`, after you bind the config entry:

```cs
private void Awake()
{
    Harmony.CreateAndPatchAll(typeof(PatchSomeRows));
}
```

To run after the prefixes that other mods put on the same method, add `[HarmonyPriority(Priority.Low)]` to `Thingy`.
