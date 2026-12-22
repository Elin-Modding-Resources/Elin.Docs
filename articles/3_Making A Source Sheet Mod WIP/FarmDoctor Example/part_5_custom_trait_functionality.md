---
title: Part 5 - Custom trait and Functionality
author: Drakeny
description: A Generalist guide on making mods - Part 5
date: 2024/12/15 22:20
tags: Guide/General
---

# Part 5 - Custom trait and Functionality

In this last part the gun gets the ability to shoot. It checks that the target is a plant and applies the enchantment that the gun carries. At the end we add sound and visual effects.

## Creating a new Trait

A trait is the class that gives an item its behavior. Create a new .cs file named after our trait, `TraitGeneGun.cs`, with a class of the same name. Derive it from `TraitTool`, because the gun is a tool and tools can't be stacked.

```cs
class TraitGeneGun : TraitTool
{
}
```

Then go to the Thing sheet and put `GeneGun` in the `trait` column of `gene_gun`, without the "Trait" part.

## Adding functionality

I recommend reading the base classes of the things we've been working with, such as `Card`, `Thing` and `Trait`. They explain a fair chunk of how the game works. In `Trait` you'll find the method we need to override now:

```cs
public override void TrySetHeldAct(ActPlan p)
```

It adds the actions that are available while the item is held. The first thing to do here is to make sure the target can grow, which means that it has a `GrowSystem`. The gun should also only work on our own territory:

```cs
class TraitGeneGun : TraitTool
{
    public override void TrySetHeldAct(ActPlan p)
    {
        if (p.pos.cell.growth == null || !EClass._zone.IsPCFaction) return;
    }
}
```

Now add the action itself below that line with [TrySetAct()](https://elin-modding-resources.github.io/Elin-Decompiled/classActPlan.html#ae4547e83c1eaea57c11c2991b0752987). So that we can already test it in game, the action only destroys the gun for now:

```cs
p.TrySetAct("Shoot Gene", delegate
{
    if (owner.c_charges <= 0) // we never gave the item any charges, so this is 0 by default
    {
        EClass.pc.Say("spellbookCrumble", owner);
        owner.Destroy();
    }
    return false;
}, this.owner, CursorSystem.IconRange, 1);
```

Hold the gun and point at a tree next to you:

![Shoot!](Assets/shoot.png)
![Begone](Assets/dispose.png)

Next, apply the enchantments to the target. The enchantments of a plant are stored on the seed it was planted with, so a plant that wasn't planted from a seed has nowhere to put them. Instead of checking `growth`, get the seed with `TryGetPlant` and return if there is none. Then remove the existing food traits from the target and add the ones from our gun. The body of `TrySetHeldAct` becomes:

```cs
Thing targetPlant = p.pos.cell.TryGetPlant()?.seed;
if (targetPlant == null || !EClass._zone.IsPCFaction) return;
Thing gun = owner.Thing;

p.TrySetAct("Shoot Gene", delegate
{
    foreach (int k in targetPlant.elements.dict.Keys.ToList()) // ToList needs using System.Linq;
    {
        if (targetPlant.elements.dict[k].IsFoodTrait)
        {
            targetPlant.elements.dict.Remove(k);
        }
    }
    foreach (int k in gun.elements.dict.Keys)
    {
        if (gun.elements.dict[k].IsFoodTrait)
        {
            targetPlant.elements.dict.Add(k, gun.elements.dict[k]);
        }
    }

    if (owner.c_charges <= 0)
    {
        EClass.pc.Say("spellbookCrumble", owner);
        owner.Destroy();
    }
    return false;
}, this.owner, CursorSystem.IconRange, 1);
```

Don't leave out the `ToList()` in the first loop. Removing entries from a dictionary while looping over its own keys throws an exception.

To test the gun, we are going to sacrifice this beautiful +20 apple tree.

::: tip Inspecting a planted seed
I'm inspecting the seed of a tree that is already planted and grown. This is not possible in the base game. It is a feature of [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733).
:::

|             Before             |             After             |
| :----------------------------: | :---------------------------: |
| ![alt text](Assets/before.png) | ![alt text](Assets/after.png) |

The tree now has the enchantment of the gun: CHA Potency went from Lv.7 to Lv.2.

## Polish

To find out how to play sounds and effects, open your decompiler (or [Elin Decompiled](https://elin-modding-resources.github.io/Elin-Decompiled/)) and search for "play". I already knew one place that uses them, because FarmDoctor patches `TraitFertilizer`:

```cs
PlaySound("mutation");
PlayEffect("mutation");
```

These fit the plant. Searching for "gun" also turns up a sound and an effect for the gun. Add all four right before the `if (owner.c_charges <= 0)` check:

```cs
gun.PlayEffect("bullet").Emit(1);
gun.PlaySound("attack_gun");
targetPlant.PlaySound("mutation");
targetPlant.PlayEffect("mutation");
```

One more thing. While we hold the gun, a small action tooltip appears:
![Shoot!](Assets/shoot.png)
It should also tell the player which enchantment the gun contains before they shoot.

## The final touch

`TrySetAct` creates an `Act`, so the text is probably made in the `Act` class. A quick search there lands us on [`GetTextSmall(Card c)`](https://elin-modding-resources.github.io/Elin-Decompiled/classAct.html#ac7b2338760bdf4f253e1591ebcd3ce92). Postfix it and change `__result`, which needs the `ref` keyword because we assign a new value to it. The card `c` can be null, so check for that. Also return if the item isn't our gene gun, so that nothing else is affected. As before, the patch goes in a class marked with `[HarmonyPatch]`:

```cs
[HarmonyPostfix, HarmonyPatch(typeof(Act), "GetTextSmall")]
public static void GetTextSmall(Card c, ref string __result)
{
    if (c == null || c.trait is not TraitGeneGun) return;

    foreach (int k in c.elements.dict.Keys)
    {
        Element e = c.elements.dict[k];
        if (e.IsFoodTrait)
        {
            int level = e.Value / 10;
            level = (e.Value < 0) ? (level - 1) : (level + 1);
            __result = "<size=28>" + c.Name + ": Lv." + level + " " + e.source.GetText("textExtra") + "</size>";
        }
    }
}
```

![finish](Assets/done.png)

All steps are complete. I hope this guide helps you start, continue or finish your own modding project.

The guide is based on [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733). The complete code of this feature is on GitHub, along with the rest of FarmDoctor and my other projects.

::: tip [Drakeny's github](https://github.com/Drakeny?tab=repositories&q=Elin)
[FarmDoctor repo](https://github.com/Drakeny/Elin.FarmDoctor)
:::
