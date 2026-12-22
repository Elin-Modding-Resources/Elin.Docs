---
title: New Sound
author: DK
description: Add new sounds from file
date: 2025/1/3 01:00
tags: Guide/BGM
---

# Custom Sound

Put sound files in the `Sound` folder of your mod. The supported formats are `mp3`, `ogg` and `wav`, and the filename without extension is the sound ID.

## Metadata

The first time a sound is played, the game generates a metadata JSON with the same name next to the sound file. For files in the `BGM` folder, this happens when the game starts. Edit the JSON to change settings such as `volume`. The changes apply on the next game launch.

The generated file leaves out settings that are `0` or `false`, such as `loop`. Add a setting yourself to change it. For the setting names, see `cello_prelude.json` in [Custom Instrument Tracks](./1_instrument).

If the JSON has a syntax error, the game overwrites it with the default one, so keep a copy of your edits.

A setting whose default is not `0` or `false` cannot be set to `0` or `false`. The game ignores the value and uses the default. For example, `"volume": 0` still plays at the default `0.5`. Use a small number such as `0.01` instead.

## Prefix ID

Subdirectories in the `Sound` folder become prefixes of the ID. For example, the sound ID of `Sound/Instrument/flute.ogg` is `Instrument/flute`.

Two folders have extra rules:

+ `BGM` is for background music. See [Add & Replace BGM](./2_bgm).
+ `Instrument` is for instrument performances. See [Custom Instrument Tracks](./1_instrument).

## Replace In-Game Sound

You can override an in-game sound by using the same ID.

For example, chickens use the sound ID `Animal/Chicken/chicken`. To replace this sound, name your file `chicken` and put it in your mod's `Sound/Animal/Chicken/` folder.

### Custom Folder

You can also replace sounds without making a mod by putting the files in the Custom folder, with the same subdirectories as in a mod.

**Folder Location:**
```
%localappdata%Low\Lafrontier\Elin\Custom\Sound
```

**In-Game Access:**  
Press Esc → **Tool** → **Open My Custom Folder** → find the Sound folder.

## Using In Code

For example, this file has the sound ID `clown_horn`:

```txt
MyMod/
└─ Sound/
   └─ clown_horn.wav
```

Play the sound by its ID:

```cs
EClass.pc.PlaySound("clown_horn"); // <- Card.PlaySound
SE.Play("clown_horn");
```
