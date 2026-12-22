---
title: PCC Part
author: DK
description: How to create custom PCC parts
date: 2026/4/19 13:00
tags: Texture/PCC
---

# PCC

The player's sprite is a PCC, made of layered parts such as clothes, pants and eyes. Besides clothes, you can make parts such as a mermaid tail or a fox tail, or turn the player into a slime. Mounts are also PCC images.

## PCC Canvas

A PCC part is a sprite sheet of 4x4 tiles, each 32×48 pixels, so the whole image is 128×192. Each row is a direction (front, left, right and back, from top to bottom), and each column is a frame.

![](./assets/pcc_body_1.png)

## Layers & Path

PCC parts are drawn in this order. Later layers cover earlier ones:

* hairbk
* mantle
* body
* undie
* boots
* pants
* cloth
* chest
* belt
* glove
* eye
* hair
* subhair
* face
* head
* etc
* mantlebk

`hairbk` is the part of `hair` that is drawn behind the body. `mantlebk` is the part of `mantle` that is drawn in front of everything else.

## Naming

PCC parts must follow this format:
`pcc_layer_uniqueId.png`

Examples:

* `pcc_face_mypccmod01.png`
* `pcc_cloth_customwardrobe3.png`

The `uniqueId` must:

* be unique to avoid conflicts. The exceptions are `hairbk` and `mantlebk`, which use the same `uniqueId` as the `hair` or `mantle` they belong to
* not contain underscores (`_`)

English letters and digits are recommended.

## File Location

Place PCC files in the `Actor/PCC/female` folder inside your [mod package](../2_Getting%20Started/basic_mod): `<ElinGamePath>/Package/<ModName>/Actor/PCC/female`. The folder is always `female`, for male characters too.

## Mounts

Place mount images in the `Actor/PCC/ride` folder and name them `pcc_body_uniqueId.png`. Mounts can use tiles larger than 32×48. The mounts of the base game use 40×60 and larger.

To choose the image in the game, place the mount on a hitching post, click it and select **Change Mount Skin**. The slider shows the `uniqueId`.

To adjust the position of the rider, add offsets in pixels to the filename: `pcc_body_uniqueId-y-jump-x.png`.

* `y` raises the rider
* `jump` raises the rider further on every second frame
* `x` moves the rider backwards when facing left or right
* An optional fourth number draws the rider further to the front
* Write a negative number with `m`, such as `m2` for -2

For example, the base game has `pcc_body_3-m2-6-0.png`. Without the first three offsets, they all count as 0. Don't use `-` in the `uniqueId` of a mount.

## Oversized Canvas

The game stretches a part to the canvas of the body, so a part with tiles other than 32×48 looks distorted. To use other sizes, install the [Variable Sprite Support](https://steamcommunity.com/sharedfiles/filedetails/?id=3369451909) mod and see its description.

The mod is for added parts such as hats. It cannot turn the body itself into a giant.
