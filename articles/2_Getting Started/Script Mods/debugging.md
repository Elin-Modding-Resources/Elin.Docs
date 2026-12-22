---
title: Debug Your Plugin
author: DK
description: Some methods to debug your plugin at runtime.
date: 2024/11/26 12:02
tags: Guide/Debugging/C#
---

# Debug Your Plugin

This page covers three ways to see what your plugin is doing while the game runs: stepping through the code in a debugger, inspecting objects in the game, and writing logs.

## Attach Debugger

You'll need a debug build of the MonoBleedingEdge runtime to replace the release version packaged with Elin.

<a :href="withBase('/mono-2.0-bdwgc.dll')" download>mono-2.0-bdwgc.dll</a>

> Built for Unity 2021.3.45f1-mbe. Use it with the current version of Elin.

Close the game, then replace `Elin\MonoBleedingEdge\EmbedRuntime\mono-2.0-bdwgc.dll` with the downloaded file.

::: warning Backup First
Make a copy of the original file before replacing it.
:::

Launch Elin, then attach a debugger to it at `127.0.0.1:55555`. In Rider, open `Run` > `Attach to Unity Process`, click `Add player address manually` and enter this address:
![port](./assets/port.png)

You can now set breakpoints in your plugin code and step into or over each line. To hit breakpoints in code that runs early, start the debugger before launching Elin.
![bp](./assets/breakpoint.png)

::: info Build Configuration
Build your plugin with the Debug configuration, and keep the generated `.pdb` file next to the plugin's `.dll`. The PDB must be in the portable format, which is the default in the plugin template.
:::

## Unity Explorer

With Unity Explorer, you can inspect and modify all C# instances (including Unity objects) at runtime.

<LinkCard t="Unity Explorer at Steam Workshop" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496"/>

## Manual Logging

Every plugin has a `Logger` that writes to both `Player.log` and the BepInEx console. To use it from the rest of your project, wrap it in a static method:

<<< ../assets/mod_entry.cs#logger_snippet

You can then log from anywhere in the project:
```cs
MyElinMod.Log($"This is {114}th attempts!");
```

You can also use Unity's `Debug.Log`, which writes to `Player.log` without any prefix.

<script setup>
import { withBase } from 'vitepress'
</script>

