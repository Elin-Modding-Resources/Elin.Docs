---
title: Custom Instrument Tracks
author: DK
description: Add or replace instrument tracks
date: 2025/1/3 01:00
tags: Guide/BGM
---

## Custom Instrument Tracks

First, put a sound file in your mod's `Sound/Instrument` folder.

To replace the track of an in-game instrument, name the file after its Sound ID:

::: details In Game Instruments Sound ID
|Instrument ID|Sound ID|CN|EN|JP|
<!--@include: ./assets/instrument_id.md-->
:::

If you are making a new instrument, use the instrument's ID (Thing ID) as the Sound ID. The `trait` of the [Thing](../10_Source%20Sheets/thing#trait) must be `ToolMusic`, or `ToolMusicBig` for large instruments.

Next, create a metadata JSON with the same name next to the sound file. You can copy this example, which belongs to `cello_prelude.ogg`, and edit it:

::: details cello_prelude.json
<<< ./assets/cello_prelude.json
:::

`type` must be `"BGM"`. Otherwise a new instrument plays the violin track, and a replaced one causes an error when you perform.

Each entry in `parts` is a section of the track, with a `start` time and a `duration` in seconds. When you perform, the parts play in order. A completed part moves on to the next one, and the first part follows the last. A failed part is repeated, and too many mistakes take you back to the first part.

A `start` of `0` is read as the default `0.5`. To play from the very beginning, use `0.01`.

Restart the game after you edit the JSON.
