---
title: Add & Replace BGM
author: DK
description: Add or replace in game BGMs
date: 2025/1/3 01:00
tags: Guide/BGM
---

# Elin BGM

The game comes with 100+ BGMs. Each one has a numeric ID and a sound file ID. You can check them out here:

<BgmPlayer />

::: warning BGM Player
If the player is not showing up, try refreshing the page.

We are still working on finding attributions for some materials. If you have any information, please let us know in Elona Discord.
:::

## Replace In-Game BGM

You can replace any background music in the game by placing audio files in the **Custom BGM folder**. In a mod, put them in the mod's `Sound/BGM` folder and follow the same naming rules.

To find which BGM IDs a town or dungeon plays, look it up under **Locations** in the player above.

### Custom Folder

**Folder Location:**
```
%localappdata%Low\Lafrontier\Elin\Custom\Sound\BGM
```

**In-Game Access:**  
Press Esc → **Tool** → **Open My Custom Folder** → find the Sound folder.

### Naming Rules

The filename must be the **BGM ID**, optionally followed by an underscore and any text. The following names are all valid for BGM ID 56:

- `56.ogg`
- `56_myfav.ogg`
- `056.ogg`
- `056_battle_theme.ogg`

MP3 and WAV formats are also accepted, but **OGG** is recommended because it uses less memory.

Only the audio is replaced. Volume and looping stay the same as the original BGM.

> `056 orc01` is the title menu BGM.

## Add New BGM

Put custom BGMs in the mod's `Sound/BGM` folder. Launch the game once to generate a metadata JSON for each file, then set the `id` field in the JSON and restart the game. To make the BGM loop, also add `"loop": -1`. The generated file does not contain this setting.

The folder then looks like this:

```txt
MyMod/
└─ Sound/
   └─ BGM/
      ├─ MySoundFile.json
      └─ MySoundFile.ogg
```

The `id` can be any number that is not used by the game or by other mods. The game uses `1` to `127`, so choose a large number, for example above `1000`. If you leave `id` at `-1`, the game takes the number at the start of the filename, as in the naming rules above. Without such a number, it assigns an ID that can change when other mods are added or removed.

Use this `id` in the [`BGM` drama action](../10_Source%20Sheets/drama), or pick the track in dev mode when you [edit the playlist of a map](../10_Source%20Sheets/zone#edit-the-map).

The sound ID is still the file path without extension, e.g. `BGM/MySoundFile`. Use it to play the BGM in code:

```cs
EClass.Sound.PlayBGM("BGM/MySoundFile");
```

### ID Override

You can also replace an existing BGM by setting `id` to its ID. For example, `"id": 56` replaces `056 orc01`.
