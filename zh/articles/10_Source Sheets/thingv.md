---
title: ThingV 物品变体
author: DK
description: 用 ThingV 工作表从已有物品派生变体，只填要改的列。
date: 2025/1/10 16:30
tags: SourceSheet/Thing
---

# 物品变体表 (ThingV)

<LinkCard t="SourceCard/ThingV" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit" />

ThingV 与 Thing 在同一个文件里，在底部切换。ThingV 的每一行都从一件已有物品派生出一件新物品。你只填要改的列，其他列沿用原物品。

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

关于缺列和空行的规则，见[物品表](./thing)开头。

::: warning 不要清空第 3 行
第 3 行里 `chance`、`value`、`weight` 的默认值是 `-1`，表示沿用原物品。清空后，这三列留空等于 `0`：物品不会随机生成，价格和重量也是 `0`。
:::

## 选择 ThingV 或 Thing

|需求|做法|
|-|-|
|从一件物品做出多件相似的物品，各有自己的 ID、名称、材料或价格|ThingV|
|同一个 ID 有多种外观，其他都相同|[Thing](./thing) 的 `skins` 列|
|修改 ThingV 没有的列，例如 `size`、`offense`、`range`|[Thing](./thing)，填写完整的一行|

## 原物品 (_origin) {#origin}

`_origin` 只填以下两种 ID：

+ 官方 ThingV 工作表的 `_origin` 列里已有的 ID，例如 `chair`（椅子）、`table`（桌子）、`lamp_table`（台灯）、`pot_plantSmall`（小盆栽）、`furniture`（家具）。
+ 你在自己的 Thing 工作表里新增的物品。两张工作表要放在同一个 xlsx 里，Thing 排在 ThingV 前面。

不能填同一张 ThingV 工作表里其他变体的 ID。

::: warning 原物品只作模板
物品被 `_origin` 引用后，自己不再出现，也不能制作。商店、掉落物、存档等用到它的 ID 时，游戏都会给出它的一个变体。

如果填 `ring`（戒指）这类没有变体的本体物品，游戏里的普通戒指都会变成你的变体。想基于它做新物品，请把它在官方 Thing 表里的整行复制到你的 Thing 表，再换成新的 `id`。

用自己的 Thing 行作模板时，如果玩家也要能得到原来的样子，请在 ThingV 里加一行，只填 `id` 和 `_origin`。
:::

配方的 `components` 里写原物品的 ID 时，它的任何变体都可以用作材料。

## 表格列

除 `value` 和 `recipeKey` 外，留空的列都沿用原物品。留空不能清除原物品的值。

|列|类型|描述|
|-|-|-|
|id|文本|新物品的唯一 ID。|
|_origin|文本|原物品的 ID，必填。见[上文](#origin)。|
|name_JP / name|文本|日文名称和英文名称。其他语言在 [SourceLocalization.json](./localization) 里翻译，条目名是 `SourceThing.<id>.name`。沿用原物品的名称时也要翻译，否则显示英文名称。|
|unit_JP / unit|文本|日文量词和英文量词。|
|tiles|整数[]|格子编号，取自原物品使用的图集。使用自己的 PNG 时留空，见[贴图](#texture)。|
|skins|整数[]|可选外观，与 Thing 的 `skins` 相同。|
|parse|文本[]|修改 ThingV 没有的部分列。见 [parse](#parse)。|
|vals|文本[]|部分特性使用的参数。一般留空。|
|sort|—|文字标签，没有作用。|
|trait|文本[]|物品的[特性](./thing#trait)。|
|LV|整数|物品等级。填 `0` 等于留空。|
|chance|整数|随机生成的权重。原物品多半会随机生成，不想让变体出现在商店和战利品里，请填 `0`。|
|value|整数|基础价格。**留空时，游戏在原物品价格的 1 到 1.5 倍之间随机取一个值**，要固定价格就自己填。|
|weight|整数|物品重量。|
|recipeKey|文本[]|配方的获取方式。**不沿用原物品**，留空等于可以随机学到。可填的值见[物品表](./thing#表格列)。|
|factory|文本[]|[制作台](./thing#factory)。不想让变体可以制作，请填 `none`。|
|components|文本[]|[制作材料](./thing#components)。|
|defMat|文本|默认材质。要锁定材质，请在这里填带 `!` 的材质，原物品的锁定不会沿用。|
|category|文本|物品的分类。|
|tag|文本[]|标签。填写后会替换原物品的全部标签，要保留的标签也要写上。|
|detail_JP / detail|文本|日文描述和英文描述。|

## parse

`parse` 填 `项目/值`，多项用半角逗号分隔，例如 `render/@obj,no_color`。常用的项目：

|项目|对应的 Thing 列|
|-|-|
|`render/@obj`|`_idRenderData`|
|`tiletype/ObjBig`|`_tileType`|
|`alt/2726`|`altTiles`。多个编号用 `\|` 分隔。不填时，游戏按 `tiles` 与原物品相差的格数移动原物品的 `altTiles`。|
|`anime/4/200`|`anime`，依次是帧数和毫秒数。|
|`no_color` / `color`|`colorMod`，分别设为 `0` 和 `100`。|
|`colortype/alt`|`colorType`。填 `none` 则使用材质的主颜色。|
|`ele/cute/30`|`elements`，依次是元素 alias 和数值。每项加一个元素，原物品的元素仍然保留。alias 必须与元素表里的完全一致，区分大小写。|
|`elec/-150`|`electricity`|
|`extra/window_big`|`idExtra`|
|`ex/amb_clock`|`idActorEx`|
|`sound/glass`|`idSound`|
|`unique`|`quality`，设为 `4`（特殊物品）。|

## 贴图 {#texture}

+ **自己的 PNG**：在 `parse` 里填 `render/@obj`，把图片放在 `Texture/<id>.png`，`<id>` 是变体自己的 ID。要按原图的颜色显示，再加上 `no_color`。
+ **本体图集**：在 `tiles` 里填格子编号。

变体的位置和阴影沿用原物品的设置，自己的 `.pref` 文件不会生效。要使用自己的 `.pref`，请在 `tag` 里填 `usePref`，把 `<id>.pref` 直接放进 `Texture` 文件夹，并在文件里加一行 `flags = 1`。

## 示例

从本体的椅子派生两把新椅子，没有列出的列都留空：

|id|_origin|name_JP|name|tiles|parse|LV|value|recipeKey|factory|components|defMat|
|-|-|-|-|-|-|-|-|-|-|-|-|
|mymod_chair_red|chair|赤い椅子|red chair||render/@obj,no_color|5|400|*|factory_wood|plank/2,texture/1||
|mymod_chair_obsidian|chair|黒曜石の椅子|obsidian chair|1524|||1200||factory_stone|cutstone/4|!obsidian|

+ `mymod_chair_red` 使用 `Texture/mymod_chair_red.png`。玩家打开木工的桌子就会学会配方。
+ `mymod_chair_obsidian` 使用本体石制椅子的贴图，材质固定为黑曜石。配方要随机学到。

两把椅子都沿用原物品的 `Chair` 特性，可以坐。

## 常见错误

|错误|表现|
|-|-|
|`_origin` 留空，或填了找不到的 ID|只有这一行不载入，表里的其他行和其他模组的 ThingV 工作表都正常载入。Player.log 为每个出错的行输出一条错误 `#source failed to import ThingV row '<id>' with _origin '<_origin>'`，下面是异常内容。游戏载入工作表后会写入缓存，之后启动时读取缓存。这时出错的行仍然不载入，但通常不再报错。重新保存 xlsx 后再启动，就能再次看到报错。|
|`parse` 的 `ele/` 里 alias 写错，或漏写 `/` 和后面的值，例如只写 `render` 或 `ele/cute`|与上一条相同。只有这一行不载入，Player.log 输出同样的错误。|
|`parse` 的项目名写错|该项被忽略，没有提示。|
|本体物品消失，变成了你的变体|该物品被填进了 `_origin`，见[上文](#origin)。|
|放了 PNG，地图上仍是原物品的贴图|`parse` 里没有填 `render/@obj`。|
|变体丢失了原物品的标签效果|`tag` 里没有写上原物品的标签。|
