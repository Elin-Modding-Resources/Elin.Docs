---
title: Custom Configurations
author: Discoded
description: Creating custom configs
date: 2024/12/1 01:00
tags: Guide/Script/Config
---

# Overview

Config entries let players change how your mod behaves. BepInEx saves them to a file, and players can also edit them on the mod's [config page](../../5_Elin%20API/modconfig.md) in the game.

<LinkCard t="BepInEx Using Configuration Files" u="https://docs.bepinex.dev/v6.0.0-pre.1/articles/dev_guide/plugin_tutorial/4_configuration.html"/>

## BaseUnityPlugin

Add `using BepInEx.Configuration;`, then declare a public variable in your plugin class:

`public static ConfigEntry<bool> configTestName = null!;`

Bind it in your `Awake()` function:

```c#
configTestName = Config.Bind(
    "General.Toggles", // Section where the config will show
    "configName", // The name that will show in the .cfg
    true,  // Default value
    "Config Description"); // Description
```

If a plugin binds its first entry in `Start()`, the game does not generate a config page for it.

This example uses a `bool`, but a config can also be an `int` or a `string`. You can declare as many configuration variables as you need.

Full:
```c#
using BepInEx;
using BepInEx.Configuration;
using HarmonyLib;

[BepInPlugin("username.test_mod", "testMod", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin
{
    public static ConfigEntry<bool> configTestName = null!;

    private void Awake()
    {
        configTestName = Config.Bind("General.Toggles",
                                    "configName",
                                    true,
                                    "Config Description");
        var harmony = new Harmony("username.test_mod");
        harmony.PatchAll();
    }
}
```

## Using the config variable

In your patch class, read the config with `ExamplePlugin.configTestName.Value`. In this example, the Kick action cannot be used while the config is `true`:

```c#
using System;
using HarmonyLib;

[HarmonyPatch]
internal class KickPatch
{
    [HarmonyPrefix, HarmonyPatch(typeof(ActKick), nameof(ActKick.CanPerform), new Type[] { })]
    public static bool CanPerform(ActKick __instance)
    {
        bool theVariable = ExamplePlugin.configTestName.Value;
        if (theVariable) {
            return false;
        }
        return true;
    }
}
```

## Config file location

The config file is in `Steam\steamapps\common\Elin\BepInEx\config`. It is named after the plugin GUID, here `username.test_mod.cfg`, and is generated the first time the game runs with the mod installed.

`username.test_mod.cfg`:
```TOML
## Settings file was created by plugin testMod v1.0.0
## Plugin GUID: username.test_mod

[General.Toggles]

## Config Description
# Setting type: Boolean
# Default value: true
configName = true
```
