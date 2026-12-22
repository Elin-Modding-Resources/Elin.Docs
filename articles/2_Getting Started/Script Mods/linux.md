---
title: Building Mods on Linux
author: hi117
description: Instructions for building mods on Linux
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# Building Mods on Linux

::: warning BepInEx
The game runs on Linux through Proton. BepInEx mods do not load there by default. To enable them, add the following to Elin's launch options in Steam:

```
WINEDLLOVERRIDES="winhttp=n,b" %command%
```

Alternatively, [add a `winhttp` DLL override to the game's Proton prefix](https://docs.bepinex.dev/articles/advanced/proton_wine.html).
:::

First, install the .NET SDK for Linux published by Microsoft. Building with the open source Mono packages will result in unexpected behavior or things breaking entirely. On Arch Linux, the required package is `extra/dotnet-sdk`.

Then code your mod as you would on Windows. Most `.csproj` files need to be modified, because the path separator on Linux is `/` instead of `\` and the game is installed in a different location. If you use the [plugin template](./script_mod#c-project), set the `ElinGamePath` environment variable to your Elin folder; its default value only applies on Windows.

To build your mod, run `dotnet build`. With the plugin template, the files are written to `Package/Mod_<project name>` in the Elin folder. In other projects, they are written to `bin/Debug/<target framework>` in the project folder by default. In that case, follow the instructions on creating a [local mod](../basic_mod.md) to make your mod available to Elin.
