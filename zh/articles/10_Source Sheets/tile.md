---
title: Tile 瓦片
author: DK
description: Block、Floor、Obj、Deco、CellEffect 五张地图瓦片源表的列参考。
date: 2026/9/6 18:30
tags: SourceSheet/Tile
---

# 瓦片表 (Block / Floor / Obj / Deco / CellEffect)

<LinkCard t="SourceBlock (Block / Floor / Obj / Deco / CellEffect / Material)" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit" />

五张瓦片表的大部分列是共用的。组成地图格子的东西，包括墙、地板、作物、地毯、装饰和液体效果，都是其中某张表里的一行。

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

改完 xlsx 后要重启游戏才会生效。贴图 PNG 只要图片尺寸不变，切回游戏窗口时就会重载。

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用你自己这张表第 3 行的默认值。** 如果第 3 行也是空的，`_tileType` 就没有值，这一行不会出现在建造菜单里；`category` 会变成 `obj`，其他列也有类似的问题。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## ID 与 alias

`id` 请用 **256–65535**。0–255 由本体使用，更大的 id 会让存档变大。

+ 两个模组用了同一个 id 时，后加载的会覆盖先加载的那一行。
+ `alias` 必须填写，并且不能重复。按名字引用这一行的地方都要用到它：贴图文件名、`defBlock` / `bridgeBlock` / `autoFloor`、翻译。请加上你的模组名作为前缀。

## 共用列

|列|类型|描述|
|-|-|-|
|id|整数|唯一的数字 id，见上文。|
|alias|文本|唯一的名字，见上文。|
|name_JP / name|文本|日文名称和英文名称。`name_JP` 留空时，日文界面也使用 `name`（CellEffect 表除外）。其他语言见[本地化](#本地化)。|
|sort|整数|在建造菜单页签里的位置，数字小的排在前面。留空 = 上一行的数字加一，模组的行通常会因此混在本体的行中间。想排到最后，请填大于 `2100` 的数字。|
|reqHarvest|文本[]|拆除它需要的 `技能,等级`。技能是 `mining`、`digging`、`gathering` 或 `lumberjack`。|
|hp|整数|只对 Obj 有效：坚固程度。hp 越高，采集或拆除越久。|
|_tileType|文本|瓦片类型。Block：`Block`、`Wall`、`WallOpen`、`Fence`、`FenceClosed`、`HalfBlock`、`Slope`、`Stairs`、`Pillar`、`BlockDeco` 等。Floor：`Floor`、`FloorWater`、`FloorWaterShallow`、`FloorWaterDeep`、`Bridge` 等。Obj：`Obj`、`ObjBig`、`ObjHuge`、`Tree`、`Road`、`Chasm`、`WallMount`、`WallHang`、`Roof`、`Door`、`ObjWater` 等。Deco：`FloorDeco`。CellEffect：`Liquid`，但填了它，新增的行也不会变成液体，游戏只把 id 为 `1`、`2`、`4` 的行当作液体。拼错时，该行不会出现在建造菜单里，并输出错误日志。|
|_idRenderData|文本|瓦片的绘制方式，同时决定格子尺寸：Block 留空 / `block_thin` / `fence` / `halfblock`（64×64），Floor 留空 / `floor_obj`（64×48），Obj `obj`（64×64）、`obj_S` / `obj_S flat`（32×32）、`obj_L` / `obj_LV`（80×64），Deco `floor_deco`（64×48）。Deco 行不要留空，否则会使用 32×32 的 `objS` 图集。|
|tiles|整数[]|图集里的格子编号（`行*100+列`，就是纹理查看器显示的数字）。放了 `Texture/<表名>/<alias>.png` 就留空，游戏会自己填。负数表示水平翻转。|
|anime|整数[]|动画。Floor：`帧数,毫秒`。CellEffect：`帧数,毫秒[,循环]`。其他表忽略这一列。|
|snowTile|整数|Block：保持默认（屋顶积雪）。Obj：`>0` 时，下雪后不显示该物件，改为显示一种雪地地面。|
|colorMod|整数|材质颜色对贴图的染色强度。`100` = 和本体一样染色，`0` = 按原图显示（手绘作物请用 `0`）。|
|colorType|文本|Block / Obj：`alt` 用材质的替代颜色染色，不用主颜色。|
|value|整数|基础价值。|
|LV|整数|需要的制作技能等级。|
|recipeKey|文本[]|`*` = 玩家打开对应的制作台时自动学会；`-` = 不会随机学到；商店类型名（`Starter`、`Loytel` 等）= 在那里出售配方。|
|factory|文本[]|制作台的物品 id：`factory_wall`、`factory_block`、`factory_floor`、`workbench`，柱子用 `tool_carving`。`self` = 简易制造，`x` = 永不列出，`none` = 不可制作。填的不是物品 id 时，配方不可用。|
|components|文本[]|材料：`id[/数量]`；`,` 分隔多种材料；`\|` 表示任选其一；`id@标签` 要求材质带有该标签（`chunk@soil/1`）；`$` 标记决定颜色的材料；`#` 表示分类；`+` 表示可选。留空或 `-` = 一根原木。格式写错时，配方会被移除。参见 [Components](./thing#components)。|
|defMat|文本|图标和地图生成使用的材质 alias。`!alias` 锁定材质。玩家建造的成品使用第一项材料的材质。|
|category|文本|建造菜单页签：`wall`、`fence` → 墙壁；`foundation` → 地基；`floor`、`floor_field`、`floor_deco` → 地板；`obj` → 地表杂物；`deco` → 装饰。未知的值按 `obj` 处理。|
|tag|文本[]|标签，见[标签](#标签)。|
|detail_JP / detail|文本|说明文字。|

### 标签

|标签|表|效果|
|-|-|-|
|`noFloor`|Floor|地板本身没有配方。|
|`noBridge`|Floor|没有平台配方，见 [Floor](#floor)。|
|`noSnow`|Floor|下雪时仍然可见。|
|`noTransition`|Floor|不显示旁边方块的过渡图形。|
|`beach`、`snowtile`、`nonGradient`|Floor|照抄相近的官方行。|
|`autotile`|Obj|图形随相邻格子变化，见[一格一帧](/zh/articles/15_Texture%20Mods/replacement#一格一帧-条带)。|
|`seed`|Obj|有种子，见[生长](#growth)。|
|`rareSeed`|Obj|不会出现在随机种子里。|
|`crime`|Obj|采集它是犯罪。|
|`flood`、`undersea`|Obj|长在浅水里时视为已浇水。|
|`dyeable`|Obj|染过色的种子会长出染色的植物。|
|`hiddenRecipe`|通用|配方不会随机学到。|
|`oneblock_only`|通用|只有在生存模式（开局的序幕选“单方块（测试）”）里才会随机学到配方。|

### Block

|列|类型|描述|
|-|-|-|
|idThing|文本|玩家制作和放置的物品，拆除方块时也得到它：`block`、`wall`、`fence`、`pillar` 或 `ramp`。|
|roof|整数|用这种方块作墙的房屋默认使用的屋顶样式，`0`–`5`。|
|autoFloor|文本|`HalfBlock`：顶面使用的地板 alias。地图生成放置方块时，也会在下面铺这种地板。留空或 alias 不存在时，`HalfBlock` 的顶面是土地板。|
|concrete|布尔|未使用。|
|transparent|布尔|`1` = 仍然绘制方块下面的地板，用于能透视的方块。|
|transition|整数[]|方块在前方地板上显示的过渡图形：起始格、格数。`-1` = 无。|
|soundFoot|文本|脚步声 id。|

### Floor

|列|类型|描述|
|-|-|-|
|defBlock|文本|地面高起时，在地板下方绘制的方块 alias。alias 不存在时使用空方块。|
|bridgeBlock|文本|用这种地板搭平台时，平台下方柱子的方块 alias（`pillar31`）。alias 不存在时使用空方块。|
|edge|整数|岸边的图形。`0` = 无；本体使用 `3`、`4`、`5`。|
|autotile|整数|与其他地板相接时绘制的边缘图形。`0` = 无；照抄相近官方行的数字。|
|autotileBrightness|小数|让边缘图形变亮（正数）或变暗（负数）。|
|autotilePriority|整数|未使用。|
|soundFoot|文本|脚步声 id（`wood`、`dirt`、`carpet` 等）。|
|idBiome|文本|铺了这种地板的格子所属的生态，例如 `Sand`、`Snow`、`Water`。留空 = 使用区域的生态。必须是已有的 id，**填错会让游戏无法启动**。|

`factory` 不为空也不是 `x` 的地板行还会附带一个平台配方，在平台工坊（`factory_platform`）制作。不需要时加 `noBridge` 标签。

Deco 表的列与 Floor 相同，只是没有 `defBlock` 和 `bridgeBlock`。

### Obj

|列|类型|描述|
|-|-|-|
|_growth|文本[]|`类型,阶段帧,收获帧,收获物,最大数量`，见[生长](#growth)。|
|costSoil|整数|种植时消耗的肥沃度。填 `10`，游戏里显示为 1。|
|objType|文本|`resource`、`crop`、`tree`、`plant`。只有 `crop` 有实际作用（种子可以获得食物特性），其余只是标注。|
|vals|文本[]|`vals[0]` = 种子图标，即种子物品 `skins` 列表里的序号，`0` 是基础外观。|
|valType|文本|没有作用，留空即可。|
|matCategory|文本|材质类别，例如 `ore`、`gem`、`wood`。地图生成时从这些类别里随机选材质。|
|chance|整数|随机种子的权重，也影响植物掉落种子的频率（`tag` 含 `seed` 的行）。|
|idRoof|整数|只用于 `_tileType` = `Roof`：与这种屋顶配套的 Block 行（`_tileType` = `Rooftop`）的数字 id。|

## 建造菜单

Block / Floor / Obj 行满足以下全部条件才会出现在建造菜单：

1. `_tileType` 是真实的瓦片类型（不为空，不是 `Marker`）；
2. `factory` 是制作台的物品 id（`factory_wall`、`factory_block`、`factory_floor`、`workbench`、`tool_carving`）或 `self`，不是 `x` / `none`；
3. 玩家已学会该配方。`recipeKey` = `*` 时，玩家打开那个制作台就会学会；否则可以在拆除同类瓦片时学会、随机学会，或在商店购买配方（`recipeKey` = 商店类型名）；
4. `category` 对应你正在看的页签。

## 生长 {#growth}

`_growth = 类型,阶段帧,收获帧,收获物,最大数量` 能把一个 Obj 变成作物、树或杂草。`类型` 是生长类型：`Crop`、`Wheat`、`Rice`、`Tree`、`Weed`、`Flower`、`Herb`、`Rose`、`Cactus`、`Cha`、`Kinoko`、`Berry`、`Pasture`、`Seaweed` 等。类型写错时该行不会生长，并输出警告日志。

+ **阶段**：植物会随时间推进阶段；大多数类型的最后一个阶段是枯萎。
+ **收获**得到 `收获物`（物品 id，或 `#分类` 表示该分类的随机物品），1 到 `最大数量` 个。铲掉植物通常会掉落 `components` 的最后一项。
+ **种子**不需要单独的物品行：本体的 `seed` 物品会记住它种的是哪个 Obj。往 `tag` 加 `seed`，`vals` 填种子图标，`chance` 填随机种子的权重。想让种子能获得食物特性，就把 `objType` 设为 `crop`。
+ **贴图**：把各阶段画成一张条带图，放在 `Texture/Obj/<alias>.png`，`阶段帧` / `收获帧` 填条带里的帧号（从 0 起）。各类型的帧排布见[纹理替换与瓦片贴图](/zh/articles/15_Texture%20Mods/replacement#growth)。如果你用的是纹理替换槽位，这两项就是槽位号。

使用 7 帧条带的最小小麦类作物：

|id|alias|name_JP|name|_growth|costSoil|objType|vals|tag|_idRenderData|colorMod|components|defMat|
|-|-|-|-|-|-|-|-|-|-|-|-|-|
|3006|mymod_wheat|麦|my wheat|`Wheat,0,5,wheat,2`|30|crop|2|seed|obj|0|grass|grass|

## 材质

材质是单独一张表，自己没有贴图；见[材质](/zh/articles/10_Source%20Sheets/material)。新矿石只需要一行 Material：`category` = `ore`、`tier`、`chance` 和颜色标签。本体的矿脉会自动使用它并染色。

## 本地化

`name` / `name_JP` 覆盖英语和日语，其他语言使用 [SourceLocalization.json](./localization)。瓦片行在里面按 `alias` 列出，例如 `SourceBlock.mymod_wall.name`。
