---
title: Setup Script Mod Project
author: DK
description: How to set up a basic C# script project with Elin.
date: 2024/11/26 12:01
tags: Guide/Script
---

# Script Mods

Script mods are class libraries written in C# and loaded into the game by BepInEx. To make one, you need the following tools:

## Code Editor/IDE

Pick one:

+ [Visual Studio Code](https://code.visualstudio.com/)
+ [Visual Studio](https://visualstudio.microsoft.com/)
+ [JetBrains Rider](https://www.jetbrains.com/rider/) (free for non-commercial use)

You also need the [.NET SDK](https://dotnet.microsoft.com/download) to build mods. The project template below requires version 10.0 or later.

## Decompiler

Before you can modify game code, you need to find the code to modify. Use a .NET decompiler to browse it. The decompiling built into your IDE is not enough on its own, so install one of these:

+ [ILSpy](https://github.com/icsharpcode/ILSpy/releases)
+ [dnSpyEx](https://github.com/dnSpyEx/dnSpy)
+ [dotPeek](https://www.jetbrains.com/decompiler/)

If you are using dnSpyEx, turn off the metadata token and RVA display. You won't need that information.

Open `Elin/Elin_Data/Managed/Elin.dll` in the decompiler and load its dependencies from the same folder. You can then browse the game source code, search for constants, and analyze usages.

## C# Project

If you are already familiar with C# and BepInEx or Unity modding, you can skip to [Debugging](./debugging).

Follow the README to install the template, create a project and build it:

<LinkCard t="Elin Plugin Template" u="https://github.com/gottyduke/Elin.Plugins/tree/master/PluginTemplate#readme"/>

## Basic Plugin

A script mod is a BepInEx plugin. Its entry point looks like this:

<<< ../assets/mod_entry.cs#plugin_snippet

`Guid` must be unique among all mods. Here it is the same as the mod ID in `package.xml`.

After you build the project and launch the game, the message appears in the BepInEx console and in `%localappdata%low\Lafrontier\Elin\Player.log`. The console is off by default.

::: details Enable BepInEx Console
Open the BepInEx config file at `Elin\BepInEx\config\BepInEx.cfg` and change the following:
```ini
[Logging.Console]

## Enables showing a console for log output.
# Setting type: Boolean
# Default value: false
Enabled = true
```
:::

## Script Events

Add any of these methods to your plugin class to run code while the game starts. They are listed in the order they are called:

+ `void Awake()`: Unity event, called as soon as your plugin is loaded. Most setup can be done here.
+ `void OnStartCore()`: Elin event, called after **all** plugins are loaded and before source sheets are imported. Use it for code that depends on other plugins.
+ `void Start()` or `IEnumerator Start()`: Unity event, called after the source sheets of the game and all mods are imported. **Do not** load source sheets here or later.
