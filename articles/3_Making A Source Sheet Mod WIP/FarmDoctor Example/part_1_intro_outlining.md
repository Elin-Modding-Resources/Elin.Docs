---
title: Part 1 - Intro and Outlining
author: Drakeny
description: A Generalist guide on making mods - part 1
date: 2024/12/06 01:01
tags: Guide/General
---

# Making a mod; A generalist walkthrough

::: info
This article is based on the process of adding the Gene transfer feature for [FarmDoctor](https://steamcommunity.com/sharedfiles/filedetails/?id=3366547733).
:::

This is a walkthrough of the steps I took while developing a new feature, from beginning to end. It covers how to work out what the feature needs and which parts of the game have to be patched.

::: warning

This article assumes you already know how to make a basic mod. If you don't, read [Basic Elin Mod Package](../../2_Getting%20Started/basic_mod) and [Setup Script Mod Project](../../2_Getting%20Started/Script%20Mods/script_mod) first.

:::

## Outlining

First, write down what you want to achieve. I want to add a feature to FarmDoctor that transfers enchantments from one plant to another. The tentative steps are:

-   Extract the enchantment from the plant.
-   Store said enchantment somewhere.
-   Reapply the enchantment using the storage we've used.

How this works in-game is up to your own design. I like to keep my changes balanced, so I decided to take the enchantments from seeds instead of from the plants themselves. That way the player has to spend several seeds for each transfer.

Gene guns exist in real life, so a gun will store the enchantment. That also makes the last step easy: shoot the target to apply the enchantment. The gun will be made at a brand new crafting station, which I can reuse for later additions.

::: tip Enchantment
The word `Enchantment` does not appear in the code blocks of this guide. In the code, an enchantment is an `Element`. Elements also cover feats, skills, attributes and more. See [Element](../../10_Source%20Sheets/element).
:::

Now update the steps with these decisions:

-   Add a new crafting station `Thing`.
    -   Choose a sprite for it while we are at it.
-   Add a new craftable `Thing` and set its recipe to use seeds.
    -   Its sprite will be a gun, so we just have to find the correct spritesheet and tile number.
-   Make the new craftable `Thing` inherit the enchantment from the seed ingredients when crafted.
-   Add the ability for our new item to "shoot" plants with their new enchantment.
    -   Add sound and effects for the action.

[Part 2](./Part_2_new_items) starts with the two new items.
