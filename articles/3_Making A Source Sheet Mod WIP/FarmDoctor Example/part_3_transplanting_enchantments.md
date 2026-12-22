---
title: Part 3 - Transplanting enchantments
author: Drakeny
description: A Generalist guide on making mods - Part 3
date: 2024/12/10 12:13
tags: Guide/General
---

# Part 3 - Transplanting enchantments

Crafted items inherit enchantments from their ingredients, but there may be restrictions on which ones are inherited. To find out, craft the gun using some seeds with enchantments.

::: tip
I suggest cheating the materials in to save time. The two tools I use most are [YK Testing Tool](https://steamcommunity.com/sharedfiles/filedetails/?id=3365678112) and [Unity Explorer](https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496&searchtext=unity). Unity Explorer lets you look inside objects while the game is running, which we'll do at the end of this part.
:::

Get the materials for the gene gun and make sure the seeds have an enchantment. I'll be using these:
![](./Assets/seed.png)

Put them into the recipe at our crafting table:
![](./Assets/noenccraft.png)

The product doesn't have the enchantment, so not every enchantment is inherited. I suspected this because I already knew the `Element` class. Open your decompiler of choice or [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/) (courtesy of yours truly) and search for the `Element` class. Among its properties you'll find this:

[IsFoodTrait](https://elin-modding-resources.github.io/Elin-Decompiled/classElement.html#a716329ae199c949c792979d0be1ffaec)

If you read the code that references it, you'll see that crafting only passes these elements on to products such as food, drinks and seeds. Our gun is a tool, so it gets nothing.

Next we have to find where and how items are crafted, so we can patch it.

## Finding our target method

The "Craft" button on the crafting window has to call the crafting code at some point. To find the class of a UI window, search for classes that have "Layer" in their name. Here that is [`LayerCraft`](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html). Now find out what the button calls.

The button calls [OnClickCraft](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a209d122805d09c7b140dccc89c9d047f). It doesn't craft anything directly. It only creates an `AI_UseCrafter` and hands it to the player character. Keep that name in mind and look at the rest of the class. [RefreshProduct](https://elin-modding-resources.github.io/Elin-Decompiled/classLayerCraft.html#a2c6414e8cab7664c6aef5a050e70fff1), despite its name, calls `recipe.Craft()`:

```cs
foreach (Recipe.Ingredient ingredient in recipe.ingredients)
{
    if (ingredient.thing != null)
    {
        list.Add(ingredient.thing);
    }
}
Thing thing = recipe.Craft(BlessedState.Normal, sound: false, list, null, model: true); // [!code focus]
thing.SetNum(inputNum.Num);
if (thing.sockets != null)
{
    thing.sockets.Clear();
}
```

Follow it to [`Recipe.Craft()`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipe.html#ac02871547f61b1b6ac605f8e32030463). This method is virtual, and one of the methods that reference it is `AI_UseCrafter.Run()`, the same `AI_UseCrafter` as in `OnClickCraft`. We're on the right track, and a small postfix patch will confirm it.

A patch only runs after Harmony has been told to apply it. If your plugin class doesn't do that yet, add it to `Awake()`. The patches below also use a static `Log`, so set it there too:

```cs
[BepInPlugin("your.unique.modguid", "My Elin Mod", "1.0.0")]
public class Plugin : BaseUnityPlugin
{
    internal static ManualLogSource Log; // needs using BepInEx.Logging;

    private void Awake()
    {
        Log = Logger;
        new Harmony("your.unique.modguid").PatchAll(); // needs using HarmonyLib;
    }

    // OnStartCore() from part 2 stays here
}
```

Then add the patch:

```cs
[HarmonyPatch]
public class ItemCrafting
{
    [HarmonyPostfix, HarmonyPatch(typeof(Recipe), "Craft")]
    public static void Craft()
    {
        Plugin.Log.LogMessage("We crafting boys!"); //This is BepInEx logger
    }
}
```

Build it, go in-game, craft the gun and check the BepInEx console. Nothing shows up. `Craft()` is virtual, so a subclass may override it, and then our patch on `Recipe` never runs. There is only one override: [`RecipeCard.Craft`](https://elin-modding-resources.github.io/Elin-Decompiled/classRecipeCard.html#a90e5d744f49ca9e50e8912ef9fbd3f4c). Change `typeof(Recipe)` to `typeof(RecipeCard)` and try again:

![We Crafting boys!](./Assets/found.png)

This is the method we want. Next we check that the gun really isn't inheriting the enchantment, and then make sure it receives it.

::: info
`We crafting boys!` is logged multiple times. One of the logs is the actual item being crafted. The others are "ghost" items crafted for display on the crafting window.
:::

## Transplanting the enchantment

The crafted item is the return value of `Craft()`, which Harmony gives us as `__result`. Keep the `[HarmonyPostfix, ...]` line of the patch and replace the method below it, so that it logs all elements of the item:

```cs{1,5}
public static void Craft(Thing __result)
{
    foreach (int k in __result.elements.dict.Keys)
    {
        Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + __result.elements.dict[k].FullName);
    }
}
```

And that gives us:
![Confirmed](./Assets/notraitoncraft.png)

The enchantment isn't there, so we add it ourselves. The ingredients are in the parameter `List<Thing> ings`. We only want the seeds, and the `trait` column of the original SourceCard spreadsheet tells us how to recognize them: seeds have the trait `Seed`, which is the class `TraitSeed` in the code. Skip every ingredient without `TraitSeed`, log what you find, and copy the enchantment to the gun. The method runs for every recipe in the game, so first return if the product isn't our gun:

```cs{1,3,7,15}
public static void Craft(Thing __result, List<Thing> ings) // List needs using System.Collections.Generic;
{
    if (__result.id != "gene_gun") return;

    ings.ForEach(x =>
    {
        if (x.trait is not TraitSeed) return;
        Plugin.Log.LogMessage("Ingredient: " + x.InspectName);

        foreach (int k in x.elements.dict.Keys)
        {
            Plugin.Log.LogMessage("Key: " + k + " [Value]Element: " + x.elements.dict[k].FullName);
            if (!__result.elements.dict.ContainsKey(k))
            {
                __result.elements.dict.Add(k, x.elements.dict[k]);
            }
        }
        Plugin.Log.LogMessage("---------------------");
    });
}
```

![Correct](./Assets/rightenc.png)
The log shows the right ingredient and the right element, and there are no errors.

![NoEnchant](./Assets/uinoenc.png)
The tooltip of the crafted gun still doesn't show the enchantment. But if we inspect the gun with Unity Explorer, we can see that element 447 is there.
![inspecting gun](./Assets/ueinspect.png)

The transplant works. What's left is to patch the UI so that the enchantment shows up, which we do in [part 4](./part_4_fixing_ui).
