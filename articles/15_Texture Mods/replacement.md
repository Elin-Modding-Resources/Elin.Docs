---
title: Texture Replace & Tile Textures
author: DK
description: Two ways to bring your own tile art into the game - repainting an existing slot, or giving a new Block/Floor/Obj row its own PNG.
date: 2026/9/6 18:00
tags: Texture/Replace
---

# Texture Replace and Tile Textures

Map tiles (blocks, floors, objects, decorations, cell effects) are drawn from a few big sprite sheets. Each sheet is divided into equal cells, and the `tiles` column of a source row says which cell to draw. There are two ways to add your own art:

|Method|Folder|Use it for|
|-|-|-|
|**Texture Replace**|`Texture Replace/<sheet>_<slot>.png`|Repainting a cell that already exists: a base game tile, item or NPC sprite.|
|**Tile Textures**|`Texture/<Table>/<alias>.png`|Art for **new** Block / Floor / Obj / Deco / CellEffect rows. The game finds a free cell for you at startup.|

::: warning Do not use Texture Replace for new rows
Two mods that pick the same slot overwrite each other without any warning. If a game update starts using that slot, the new base game tile shows your picture. New rows should always use the `Texture/<Table>/` folder described below.
:::

## Texture Replace

Put the files in the `Texture Replace` folder of your mod, named `<sheet>_<slot>.png` (lowercase `.png`).

|Sheet|Cell size|Used by|
|-|-|-|
|`block`, `blockSnow`|64×64|Block rows (walls, blocks, pillars); CellEffect rows with an empty `_idRenderData`|
|`floor`, `floorSnow`|64×48|Floor rows; Deco rows with `floor_deco`; Obj rows with `floor_obj` / `obj road`|
|`obj`, `objSnow`|64×64|Obj rows with `obj` / `obj wheat` (most crops); CellEffect rows with `effect_default`; items|
|`objS`, `objSSnow`|32×32|Obj rows with `obj_S` / `obj_S flat` (flowers, herbs, mushrooms, weeds); items|
|`objL`, `objLSnow`|80×64|Obj rows with `obj_L` / `obj_LV` (trees, tall objects); items|
|`roof`|96×80|Block and Obj rows with `roof` (house roofs)|
|`objC`, `objCL`, `objCLL`|128×128, 128×256, 256×256|Characters with `chara`, `chara_L`, `chara_LL` (see [Character](/articles/10_Source%20Sheets/character))|

The names in the last column are `_idRenderData` values.

+ **Slot number**: `row * 100 + column`, counted from the top-left cell of the sheet. It is the number in a row's `tiles` column, and the number the Texture Viewer shows (Esc → Tool → Texture Viewer).
+ **Original image**: click a cell in the Texture Viewer and choose **Create Replacement**. The game saves the cell, already named correctly, to `%localappdata%low\Lafrontier\Elin\User\Texture Replace`. Edit it and move it to your mod.
+ **Image size**: any multiple of the cell size. A bigger image starts at the slot's top-left corner and covers the cells to the right of it and **below** it.
+ **Snow**: the `...Snow` sheets are drawn on top of the normal ones while the tile is under snow. If you change the shape of `block_1234.png`, also provide a matching `blockSnow_1234.png`.
+ An edited file reloads when you switch back to the game window. A new file in your mod needs a restart.

## Tile Textures for New Rows

Give the row an `alias`, leave its `tiles` column empty (or at the default `0`), and put the PNG in `Texture/<Table>/<alias>.png`:

```txt:no-line-numbers
Mod_MyTiles/
  package.xml
  LangMod/EN/mytiles.xlsx          ← sheets named Block / Floor / Obj / Material ...
  Texture/
    Block/
      mymod_wall.png               ← 64×256: wall + low wall + 2 pillar rows (see Walls)
      mymod_wall_snow.png          ← optional snow version, same size
    Floor/
      mymod_floor.png              ← 64×48
    Obj/
      mymod_statue.png             ← 64×64
      mymod_path.png               ← 1024×48: 16 autotile edge shapes (floor_obj)
      mymod_wheat.png              ← 448×64: 7 growth frames
```

+ `<Table>` is `Block`, `Floor`, `Obj`, `Deco` or `CellEffect`. Upper and lower case do not matter for folder and file names.
+ The file name must be the row's `alias`. Put `<alias>_snow.png` next to it for the snow version.
+ The image must be a multiple of the cell size for that row (table above; the row's `_idRenderData` decides it, e.g. `obj_S flat` → 32×32, `obj_LV` → 80×64). Otherwise the game skips it and logs a `#tile` warning.
+ The image can be up to 4 cells tall and as wide as the sheet: 32 cells for `block` and `floor`, 64 for `obj` and `objS`, 24 for `objL`.
+ At startup the game picks a free spot in the sheet, pastes your image there and fills in `tiles`. When a sheet is full, the game makes it bigger. Cells used by `Texture Replace` files are never given away.

::: tip Cell numbers are not saved
Cells are handed out fresh every launch. Saves only remember your row **id**, so installing or removing other mods never breaks a map. Do not write a cell number into `tiles` yourself.
:::

### Drawing inside the cell

Elin is drawn in a 2:1 isometric view. Each kind of tile has its own shape and anchor point inside the cell; a plain square looks oversized and half sunk into the ground. The easiest way to get it right is to export a base game cell of the same kind with **Create Replacement** (see above) and repaint it. The numbers below are measured on the base game sheets, pixel rows counted from the top of the cell:

![](./assets/tile_cells.png)

**The ground footprint is a 60×30 diamond.** Neighbouring tiles sit 30 px apart horizontally and 15 px vertically, so that is the only diamond that tiles the grid without seams. Going down one row, the shape must get exactly 4 px narrower or wider. A diamond with a different slope (62×34, say) leaves diagonal strips of ground showing between tiles.

::: warning Ground objects: extend the two back edges only
The floor of the cell in **front** is always drawn over your tile, so the outer few pixels along the two front edges (bottom-left, bottom-right) are covered whatever you draw; keep fine detail away from them. The two **back** edges (top-left, top-right) are never covered, and the grass under a path or field shows through the seam there.

For a ground object that should join up with its neighbours, extend a back edge outwards by about 5 px only where the same tile continues on that side, and keep every other edge exactly on the diamond. If you extend all four sides, the outline breaks and the tiles no longer look joined. Keep the two extensions apart at the top corner: extend each edge only across the neighbour it faces, never into the cell diagonally behind.
:::

::: tip A carpet is a floor, not an object
A ground object cannot hide the grass it lies on. Every cell's floor is drawn in front of the objects of the cells behind it, and grass blades reach far into the cell behind, so they land in the middle of a rug as well as on its edge. All base game carpets are Floor rows; the autotile objects are roads, tracks, lines and borders. Put anything that should look like a solid covering on the Floor sheet, and keep autotile objects for paths.
:::

|Cell|What goes where|
|-|-|
|**Floor** 64×48, and flat objects on `floor_obj`|The **60×30 diamond** centred at (32, 25), rows 10–40. Base game floors draw that footprint plus about 5 px along the two front edges, and nothing past it on the back edges. Plank-style floors draw the top face a few rows lower and add a lip of thickness below it; that is an art style, not a requirement.|
|**Solid block** 64×64 (`_idRenderData` empty)|An isometric cube filling the whole cell: the top diamond plus the two visible sides.|
|**Thin wall** `block_thin` 64×64|The wall is a slab standing on the **back-left edge** of the diamond and uses only the **left 38 px** (x 0–37, rows 1–62); the right side stays empty. The other direction is mirrored by the game, so draw one direction only. The four rows, top to bottom: wall / low wall (from row 16) / corner pillar (x 25–39, from row 12) / low corner pillar (from row 28).|
|**Object** `obj` 64×64|Bottom-anchored and centred: the feet sit near the bottom of the cell (rows 57–63 in the base game). **Flat things lying on the ground** (paths, moss, fallen leaves) should use `floor_obj` instead, which lives on the floor sheet (64×48) with exactly the floor geometry, like the base game moss and flower fields.|
|**Small object** `obj_S flat` 32×32|Bottom-anchored (rows 27–30) and centred; flowers, herbs, mushrooms and weeds use it.|
|**Tall object** `obj_LV` 80×64 × 2 rows|The tree is centred on the **border between the two cells**: the trunk base sits in the **upper half of the bottom cell** (base game palulu tree: rows 0–28, the 36 rows below stay empty) and the canopy in the lower half of the top cell (rows 27–63). A harvest frame (fruit) goes in the same place in the bottom cell.|

### One cell per frame: strips

A PNG wider than one cell is a **strip**: every cell is one frame. What the frames mean depends on the row:

|Row|Frames mean|
|-|-|
|Plain row|Variants. The game picks one by direction, like base game rows with several `tiles` values.|
|Floor with an `anime` column|Animation frames. `anime` = `frames,ms`.|
|CellEffect|The game draws the first frame. With an `anime` column, the strip is the animation: `anime` = `frames,ms[,loop]`. `loop` is the length of one cycle, counted in frames; if it is larger than `frames`, the first frame is shown for the rest of the cycle. An image narrower than 8 cells works, but logs a `#tile` warning.|
|Obj with `autotile` in `tag`|The 16 edge shapes of a path or field. The frame number is the sum of the sides that have **no** neighbour of the same object: 1 back, 2 right, 4 front, 8 left. Frame 0 is surrounded on all four sides, frame 15 stands alone. On screen, left is the top-left edge, back the top-right, right the bottom-right and front the bottom-left. Ground objects use `_idRenderData` = `floor_obj` (64×48 frames).|
|Obj with `_growth`|Growth stages, see below.|

The `anime` column does nothing on Block, Obj and Deco rows; leave it empty there.

### Walls and fences: extra rows below

+ **Wall** types in `_tileType` use four cells stacked vertically. From top to bottom: the wall, the **low wall** (shown when walls are lowered), the **corner pillar** and the **low corner pillar**.
+ **Fence** types are never lowered and use two cells: the fence, then the corner pillar.
+ **Pillar** uses two cells: the pillar, then the piece drawn under platforms.

### Tall objects: one row above

Objects drawn with `obj_LV` (trees and other tall objects) use one extra cell **above** the base cell. Make the image 2 rows tall: trunk in the bottom row, canopy in the top row. The exact positions are in *Drawing inside the cell* above.

### Growth strips (crops, trees, weeds) {#growth}

For rows with a `_growth` column (`_growth = Class,stageFrame,harvestFrame,harvestThing,maxCount`) the strip holds the growth stages. **`stageFrame` and `harvestFrame` are frame numbers in your strip**, counting from 0.

|`_growth` class|Stage frames|Harvest frame|Example `_growth`|
|-|-|-|-|
|`Crop`, `Berry`, `Flower`, `SunFlower`, `Herb`|4 (the first stage uses the game's shared sprout image)|optional, 1 frame|`Crop,0,4,carrot,2` → 5 frames|
|`Plant`|4 (same as above)|none|`Plant,0`|
|`Rose`, `Cactus`, `Cha`|5|optional, 1 frame|`Rose,0,5,flower,1` → 6 frames|
|`Pasture`, `Seaweed`|5|none (write `0`)|`Pasture,0,0,pasture,1`|
|`Kinoko`|4|none (write `0`)|`Kinoko,0,0,#mushroom`|
|`Wheat`, `Rice`|5|required, **2 frames**: with grain, then harvested|`Wheat,0,5,wheat,2` → 7 frames|
|`Tree`, `TreeFeywood`|5 (the first two stages share frame 0), **2 rows tall**|optional, 1 frame|`Tree,0,5,apple,3` → 6 frames × 2 rows|
|`Weed`|5 frames; the 3rd one is the picture used in menus|—|`Weed,0`|
|`Deco`, `TreeCoralwood`|frames are variants, no stages|—|`Deco,0`|

+ The harvest frame is shown while the plant is ready to harvest. For `Berry`, `Cactus` and trees it is drawn on top of the ripe stage, so draw only the fruit. For the others it replaces the ripe stage, so draw the whole plant.
+ Without a harvest frame the plant is never ready to harvest. `Flower`, `SunFlower`, `Herb`, `Rose` and `Cha` still give `harvestThing` when you remove a ripe plant; `Crop`, `Berry`, `Cactus` and trees do not.
+ `harvestThing` is the item you get (an item id, or `#category` for a random item of that category); `maxCount` is the most you can get at once. `Kinoko`, `Pasture` and `Seaweed` ignore `harvestThing`: they always give a random mushroom, pasture and deep seaweed.
+ The menu icon is picked for you: trees show frame 2, other plants show the harvest frame if there is one, otherwise the ripe stage.
+ Trees need `_idRenderData` = `obj_LV` and `_tileType` = `Tree`. Small flowers and weeds use `obj_S flat`.
+ If the strip has too few frames, the missing stages show whatever is in the next cells, which can be another mod's picture. The game logs a `#tile` warning with the number of frames it needs.

See [Tile Sheets](/articles/10_Source%20Sheets/tile#growth) for the other columns a crop needs.

### Snow

Snow art is drawn **on top of** the normal art while the tile is under snow (outdoors, in winter or in a snowy area). A tile without a `_snow.png` keeps its normal look.

+ **Block, Obj**: add `<alias>_snow.png` if you want a snowy version. It must be the same size as the normal image, extra rows and frames included; otherwise the game ignores it. An Obj row with `snowTile` > 0 is hidden under snow instead.
+ **Floor**: under snow, outdoor floors are replaced by the snow floor unless the row has `noSnow` in `tag`. A `_snow.png` only matters for floors with `noSnow`.

### Live editing

Tile PNGs also reload when you switch back to the game window. **Do not change the image size** while the game runs: the space was reserved at startup, and a bigger file would spill into the cells next to it until you restart.
