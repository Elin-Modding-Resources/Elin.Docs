---
title: Sam's Notes on _idRenderData
author: SamInJapan
description: How each @obj suffix in _idRenderData places an item in the game, with pictures.
date: 2024/12/20 22:00
tags: Texture/Color
---

# obj _idRenderData

For custom items, the word after `@obj` in the `_idRenderData` column controls how the item is placed in the game, for example `@obj door`.

Here are the ones that display differently from each other (as of 12/20/2024), with examples.

Keywords:
+ **Focus Column:** This is the main column on the ground grid that the item (the light diamond for placing items) is being placed on.
+ **Focus Row:** This is the main row on the ground grid that the item is being placed on.
+ **Object Center (obj center):** These three lines, making a kind of downward arrow, show where the object sits on the ground grid by default, without any suffix.
+ **Clipping Row:** This is the row on the ground grid that clips the edge of the item, giving it the appearance of sitting on the ground. Each row is numbered from the placement down.
+ **Regular:** How the item is placed by default.
+ **Alternate:** How the item displays when you rotate or flip it.

This example uses a 64 x 64 pixel image as a reference.

![pixel_refe](https://i.postimg.cc/XvPC9qq7/ptb.png)

This reference item shows the left, right, and center of the image, as well as a smaller 32x32px grid for showing smaller items, and an offset cube to show the general floor positions.

For reference, Elin uses an angle of 2 pixels horizontally to 1 pixel vertically for the blocks.

## @obj ceil

|ceil|notes|
|-|-|
|![](https://i.postimg.cc/VLv49QZv/r-ceil.png)|![](https://i.postimg.cc/X7PLQHt8/r-ceil-notes.png)|

Obj goes up 2 rows, aligns obj center.

## @obj door

This is one of the most commonly used settings.

![r-door](https://i.postimg.cc/66YYG50F/r-door.gif)

|door-regular|notes|
|-|-|
|![](https://i.postimg.cc/Dwsr52rv/r-door-regular.png)|![](https://i.postimg.cc/HLgQhfzQ/r-door-regular-notes.png)|
|Obj drops down slightly from the focus cell, aligns the obj center with the focus center|**Clips on Row 1**|

|door-alternate|notes|
|-|-|
|![](https://i.postimg.cc/mrfwGcL1/r-door-alternate.png)|![](https://i.postimg.cc/Dzrcf20j/r-door-alternate-notes.png)|
|Obj raises up a bit, aligns obj center with the column to the right of the focus|**Clips on Row 1**|

Overview:

![r-door-both2](https://i.postimg.cc/gJ4qRNv3/r-door-both2.png)

## @obj doorcurtain

|doorcurtain|notes|
|-|-|
|![](https://i.postimg.cc/fyL7vmKp/r-doorcurtain.png)|![](https://i.postimg.cc/D0Mrp0pZ/r-doorcurtain-notes.png)|
|Obj drops down slightly, aligns the obj center with the focus|**Clips on Row 2**|

## @obj doorframe

This placement gave me the most trouble and is the reason I made these notes. I still don't quite understand why it behaves this way.

![r-doorframe](https://i.postimg.cc/sf64gHfr/r-doorframe.gif)

|doorframe|doorframe-alternate|
|-|-|
|![](https://i.postimg.cc/CLRHBCdf/r-doorframe.png)|![](https://i.postimg.cc/7Yj1gCTt/r-doorframe-alt.png)|
|Obj drops by 1 row and moves left by 1 column|Same placement but slightly raised up|
|**Both clip on Row 1**|**Both clip on Row 1**|

## @obj eq

This is designed for handheld items, so it lines up well with the character sprite. It is not normally used for placed objects.

|eq-regular|eq|
|-|-|
|![](https://i.postimg.cc/Twkghh69/r-eq-regular.png)|![](https://i.postimg.cc/PqQms2V0/r-EQ.gif)|
|Obj shifts to the left by 16px and up a little bit|**Both clip on Row 1**|

## @obj flat

|flat|notes|
|-|-|
|![](https://i.postimg.cc/4ymtcZ4T/r-flat.png)|![](https://i.postimg.cc/MZF1SctZ/r-flat-notes.png)|
|Obj drops down to the middle of the focus on both horizontal and vertical|**Clips on Row 1**|

## @obj hangboard

Be aware of where the clipping happens with this one.

|hangboard|hangboard-placement|
|-|-|
|![](https://i.postimg.cc/m21C2b6Y/r-hangboard.gif)|![](https://i.postimg.cc/8CN6HLk4/r-hangboard-placement.png)|

|hangboard-regular|hangboard-alternate|
|-|-|
|![](https://i.postimg.cc/0NnJHrbs/r-hangboard-regular.png)|![](https://i.postimg.cc/Z5k3W111/r-hangboard-alternate.png)|
|Obj shifts to the left by 16px, drops down to sit on Row 2|Obj shifts up slightly but keeps the center the same as regular|
|**Clips on Row 3**|**Clips on Row 1**|

## @obj hangroof

|hangroof-placement|hangroof-notes|
|-|-|
|![](https://i.postimg.cc/j2ww5Xvx/r-hangroof-placement.png)|![](https://i.postimg.cc/FF8k6Ms7/r-hangroof-notes.png)|

![r-hangroof](https://i.postimg.cc/TwPW8GDW/r-hangroof.gif)

|hangroof-regular|hangroof-alternate|
|-|-|
|![](https://i.postimg.cc/mkvcFH6Q/r-hangroof-regular.png)|![](https://i.postimg.cc/d1SZwX2N/r-hangroof-alternative.png)|
|Obj shifts to the left by 1 column, down by 2 rows|Obj shifts to the left by 16px, down by 1 row|
|**Clips on Row 3**|**Clips on Row 2**|

## @obj tall

|tall|notes|
|-|-|
|![](https://i.postimg.cc/zXhHYxVp/r-tall.png)|![](https://i.postimg.cc/RZz6Swtm/r-tal-notesl.png)|
|Obj shifts up by 6px or so|**Clips on Row 1**|

## @obj vine

|vine|notes|
|-|-|
|![vine](https://i.postimg.cc/GmJBH9Py/r-vine.gif)|![](https://i.postimg.cc/XJhqT5WT/r-vine-regular-notes.png)|

|vine-regular|vine-alternate|
|-|-|
|![](https://i.postimg.cc/PqSPQcRf/r-vine-regular.png)|![](https://i.postimg.cc/FKrYcmGn/r-vine-alternate.png)|
|Obj shifts right by 8px or so, and up by 8px or so|Obj shifts left by 8px or so, down by 8px or so|
|**Clips on Row 1**|**Clips on Row 2**|

## Checking Your Own Items

To see where your own item sits on the grid, overlay this image on a screenshot of the game, then adjust your design.

![Sprite](https://i.postimg.cc/FR11WZMy/Sprite-0010a.png)

<style scoped>
.vp-doc h1,
.vp-doc h2,
.vp-doc h3,
.vp-doc h4,
.vp-doc h5,
.vp-doc h6 {
  text-transform: none;
}
</style>
