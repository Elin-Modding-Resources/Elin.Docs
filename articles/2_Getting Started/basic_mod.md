---
title: Basic Elin Mod Package
author: DK
description: What an Elin mod folder contains, what each package.xml field does, and how to upload a mod.
date: 2024/11/6 12:00
tags: Guide/Mod
---

# Elin Mod Package

This page walks through creating a basic example mod and uploading it to the Workshop.

<ModMakerTip kind="package"/>

ModMaker runs in the browser and needs desktop Chrome or Edge. It can also open a mod you already have. You can edit:
+ Characters, races, jobs, talk lines and drama
+ Things, food, recipes, religions and elements
+ Materials, map tiles (Block, Floor, Obj) and zones
+ Sprites, portraits, `.pref` files and the text for each language

If ModMaker has a problem or lacks a feature you need, fill out the source sheets by hand. See [Basic Elin Sheet Modding and You](./sourcesheet_setup).

## Mod Folder

Put the mod you are developing in `<ElinGamePath>/Package/<ModName>`.

To find `<ElinGamePath>`, right click Elin in your Steam library and go to `Properties` > `Installed Files`:
![browse local](./assets/browse.png)

Click `Browse...` and open the `Package` folder. Local mods go here, next to Elin's own core files. Create a new folder for your mod and put all of its contents inside.
![new folder](./assets/new_mod.png)

## Show File Extensions

Windows hides file extensions by default. Turn them on, or you cannot rename files correctly in the steps below.

::: details Windows 10
+ Press `Win` + `E` to open File Explorer.
+ Click the `View` tab.
+ Check `File name extensions`.
:::

::: details Windows 11
+ Press `Win` + `E` to open File Explorer.
+ Click the `View` dropdown.
+ Click `Show` and check `File name extensions`.
:::

You can also change this setting in the `Folder Options` window. To open it from File Explorer, click `Options` in the `View` tab on Windows 10, or `...` > `Options` on Windows 11. In the window, open the `View` tab, uncheck `Hide extensions for known file types` and click `OK`.
![unhide ext](./assets/unhide_ext.png)

## Preview / Thumbnail (preview.jpg)

The preview image is the thumbnail on the Workshop page. Put it in the mod folder and name it `preview.jpg`. Keep it under 1MB, otherwise the upload may fail.
![preview](./assets/preview.png)

## Writing package.xml

`package.xml` describes the mod. Create a new text file in the mod folder and change its name **and extension** to `package.xml`:
![package file](./assets/package_file.png)

Open it with a text editor, not a browser, and fill in the following:
```xml
<?xml version="1.0" encoding="utf-8"?>
<Meta>
  <title>My Elin Mod</title>
  <id>my.veryunique.modid</id>
  <author>Me</author>
  <loadPriority>100</loadPriority>
  <version>0.23.50</version>
  <tags></tags>
  <description>
  </description>
  <builtin>false</builtin>
</Meta>
```

`<id>` and `</id>` are a pair of tags. Write the value between them and keep both. In the text, write `&` as `&amp;` and `<` as `&lt;`. If the file cannot be parsed, the game shows the error and does not start until you fix it.

### title

The title of your mod. It becomes the Workshop title when you upload the mod for the first time.

Changing it later only changes the name shown in the in-game Mod Viewer. To change the Workshop title, edit it on the Workshop page.

Example: `<title>My Elin Mod</title>`

### id

A unique ID that identifies your mod. Choose one that other mods are unlikely to use. When two installed mods have the same ID, the game loads only one of them. A mod without an ID is not loaded and does not appear in the Mod Viewer.

Example: `<id>my.veryunique.modid</id>`

::: danger Updating Mod
Do not change the **`id`** after you publish the mod, not even its upper and lower case. The game finds your Workshop item by this ID, so a changed ID is uploaded as a new mod. If you reuse the ID of another mod you have published, the upload overwrites that mod.
:::

### author

The name of the author. You can write anything here.

Example: `<author>Me, Myself, and I</author>`

### loadPriority

The default position in the load order. Mods with lower numbers load first. Enter an integer from `-999` to `999`; anything that is not an integer counts as the default `100`.

`loadPriority` only matters until the mod is listed in `loadorder.txt`, which is written when you close the Mod Viewer or change anything in it. After that the saved order is used, and changing `loadPriority` has no effect. To move the mod, reorder it in the Mod Viewer. Mods that are not listed yet load after all the listed ones.

Example: `<loadPriority>100</loadPriority>`

### version

The version of Elin that your mod was last confirmed to work with. For EA 23.212, write `0.23.212`. You do not need to update it often.

When a game update makes major changes to modding, mods with a version older than that update are no longer loaded, and the Mod Viewer shows the version they need.

::: warning
This is **not** your mod's version! Set it to your game's version.
:::

Example: `<version>0.23.212</version>`

### tags

Tags for the Workshop, separated by commas (`,`). You can use any tags you like. Official tags also list your mod in the matching Workshop category, where players can find it.

<LinkCard t="Official Tags" u="https://docs.google.com/document/d/e/2PACX-1vR7MjQ_5hAmavFB8iMW6xm7vSYJg_g8I1s8KtvjBO-N_zNATnsmdmyQsmxQ8z9yEpZxNoc-TTdZm8so/pub"/>

Example: `<tags>General,QoL,Utility,My Fun Mods,Use With Caution</tags>` 

### description

The description of your mod. The in-game Mod Viewer shows it, and it becomes the Workshop description when you upload the mod for the first time.

Later uploads do not change the Workshop description. Edit it on the Workshop page.

Example: `<description />` (leave it empty and write the description on the Workshop page)

### builtin

Keep this as `false`. The game does not read it, so you can also leave the tag out.

Example: `<builtin>false</builtin>`

### optional: visibility

Who can see the mod on the Workshop. Possible values:
+ `Public`
+ `Unlisted`
+ `Private`
+ `FriendsOnly`

If you leave this tag out or write anything else, including different upper and lower case, the mod is `Public`. Every upload sets the visibility again, so if you set the mod to private on the Workshop page but leave this tag out, the next update makes it public.

Example: `<visibility>Unlisted</visibility>`

### optional: dependency

Declares another mod that has to be loaded before yours. Write the ID of that mod in the `id` **attribute**. Text between the tags is ignored.

```xml
<dependency id="some.required.mod" />
```

+ Upper and lower case do not matter.
+ Several IDs in one attribute, separated by commas (`,`), mean **any one of them** is enough: `<dependency id="mod.a,mod.b" />`
+ Repeat the element when you need **all** of them:
  ```xml
  <dependency id="mod.a" />
  <dependency id="mod.b" />
  ```
+ The required mod is sorted before yours automatically, so you do not need `loadAfter` for it.
+ When the requirement is not met, your mod is **not loaded**, and the Mod Viewer shows what is missing.

::: warning Do not depend on builtin packages
If you declare a builtin package (`_Elona`, `_Lang_Chinese`, `_ModdingKit`, `Mod_Slot`) as a dependency, your mod never loads. Builtin packages always load before other mods, so you do not need to declare them.
:::

### optional: incompatible

Declares mods that must never be loaded together with yours. The syntax is the same as `dependency`.

```xml
<incompatible id="some.other.mod" />
```

+ Only one of the two mods needs to declare it.
+ The mod that comes first in the load order is loaded. The other one is blocked, and the Mod Viewer shows which mod blocked it.
+ `loadAfter` / `loadBefore` between two incompatible mods have no effect.
+ Builtin packages cannot be declared as incompatible.

### optional: loadAfter / loadBefore

Sorts your mod after or before another mod. Unlike `dependency`, they never stop a mod from loading.

```xml
<loadAfter id="mod.that.loads.first" />
<loadBefore id="mod.that.loads.later" />
```

+ The `id` attribute is written the same way as in `dependency`: separate several IDs with commas, or repeat the element.
+ Mods that are not installed are ignored.
+ Builtin packages cannot be used as a target.

## Upload & Update

You now have an empty mod that does nothing. Launch Elin and open the Mod Viewer from the title screen, or from `Esc` > `Tool` > `Mod Viewer` in a loaded game. Your mod is listed with a `[Local]` prefix because it is in the `Package` folder.

Before uploading, save and close every program that has files of the mod open. For example, the upload fails while a sheet is still open in Excel.

Click your mod, then click `Publish`. The button only appears on `[Local]` mods, and only while Steam is online. On your first upload, the game asks you to agree to the terms of use. Then check the title and ID in the dialog and confirm that you made the mod.

If the mod is not on the Workshop yet, it is **published**. Otherwise the existing Workshop item is **updated**.
![publish](./assets/publish.png)
