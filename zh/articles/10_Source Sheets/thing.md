---
title: Thing 物品
author: SamInJapan
description: Thing 源表列参考。
date: 2025/1/10 16:00
tags: SourceSheet/Thing
---

# 物品表 (Thing)

<LinkCard t="SourceCard/Thing" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=654432269#gid=654432269" />

**制作源表时，必须完整复制官方源表的前 3 行，并将你的数据从第 4 行开始录入。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`category` 是 `other`，`components` 是 `log`，`defMat` 是 `oak`，`LV` 和 `range` 是 `1`，`sort`、`value` 和 `colorMod` 是 `100`，`chance` 和 `weight` 是 `1000`，`unit_JP` 是 `個`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

要从一件物品派生多件相似的新物品，每件只改几列，请用 [ThingV](./thingv) 工作表，不用复制整行。

## 表格列

|列|类型|描述|
|-|-|-|
|id|文本|物品的唯一 ID。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。|
|name_JP|文本|日文名称。留空时，日文界面也使用 `name`。|
|name|文本|英文名称。其他语言使用 [SourceLocalization.json](./localization)。|
|unknown_JP|文本|物品未鉴定时显示的日文名称。**只有填了这一列，物品生成时才是未鉴定状态**，所以要和 `unknown` 一起填（优质品及以上的装备总是未鉴定）。`#randomBook`、`#randomSpellBook`、`#randomPotion`、`#randomScroll`、`#randomRod` 会随机选取该类物品的名称。|
|unit_JP|文本|物品的日文量词。参见下方 [Unit JP](#unit-jp)。|
|unit|文本|物品的英文量词。参见下方 [Unit](#unit)。|
|unknown|文本|物品未鉴定时显示的英文名称。`#random...` 的写法与 `unknown_JP` 相同。|
|naming|文本|材质在名称中的显示方式。留空 = 只显示物品名；`m` = 材质 + 物品名；`ms` = 与 `m` 相同，但只在材质不是默认材质时显示；`ma` = 只显示材质名，用于原材料。|
|category|文本|物品的分类，用于自动整理、商店和配方菜单。必须是 `Category` 表中的 ID，ID 不存在会让游戏在随机生成物品时报错。|
|sort|整数|在建造菜单页签里的位置，数字小的排在前面。表里有两个 `sort` 列，数字填在第二个。第一个存放文字标签，没有作用，但不要删掉。|
|_tileType|文本|物品在地图上的占位方式。参见下方 [Tile Type](#tile-type)。留空等于 `Obj`。填了不存在的类型时也使用 `Obj`，并输出错误日志。|
|_idRenderData|文本|贴图的来源，以及物品在地面上的摆放方式。参见下方 [idRenderData](#idrenderdata)。|
|tiles|整数[]|图集中的格子编号，与 Texture Replace 文件名里的编号相同。使用 `@obj` 时不用填。填多个编号时依次是各个旋转方向：正面 → 正面翻转 → 背面 → 背面翻转。负数表示水平翻转。例如：`123,-123,456,-456`。|
|altTiles|整数[]|另一种状态使用的格子编号：设备开启时，或容器没有上锁且为空时。|
|anime|整数[]|`帧数,毫秒[,循环[,音效]]`，即动画的帧数和每帧毫秒数。`_idRenderData` 是 `@obj` 时留空，改用[动画贴图](../15_Texture%20Mods/animation)。|
|skins|整数[]|可选外观，一个数字对应一种。数字是该外观的格子与 `tiles` 中的格子相差多少。建造菜单和制作菜单会列出包括基础外观在内的所有外观。`_idRenderData` 是 `@obj` 时，外观来自[贴图变体](../15_Texture%20Mods/variation)（`_skin1`、`_skin2`……），但这里仍要为每种外观填一个数字，例如 `1,2`。|
|size|整数[]|大型物体占用的格子数：`宽度,高度`。|
|colorMod|整数|材质颜色对贴图的染色强度，默认 `100`。填 `0` 则按原图显示。|
|colorType|文本|用哪种颜色染色：留空（材质的主颜色）、`alt`（材质的替代颜色）、`random`（随机）、`dye/材质`（用该材质染色，例如 `dye/obsidian`）。|
|recipeKey|文本[]|配方的获取方式。`*` = 玩家打开制作台时就会学会；`-` = 不会随机学到；商店类型名（`Starter`、`StarterEx`、`Farris`、`Loytel` 等）= 由该类型的商人出售配方。留空 = 可以随机学到。|
|factory|文本[]|制作该物品的制作台。参见下方 [Factory](#factory)。|
|components|文本[]|制作材料。参见下方 [Components](#components)。|
|disassemble|文本[]|未使用。拆解物品得到的是 `components` 的第一项，拆解装备则得到其材质对应的原料物品（[材质表](./material)的 `thing` 列）。|
|defMat|文本|默认材质，从 Material 表的 alias 列中选择。制作出的物品使用第一项材料的材质。加前缀 `!`（如 `!oak`）可以锁定材质。材质不存在时使用 `granite`，并输出错误日志。|
|tierGroup|文本|随机生成物品时使用的材质组：`metal` 或 `leather`。游戏从组里随机选材质，生成等级越高，越可能出现高级材质。留空或 `quality` 为 `4` 时，固定使用 `defMat`。|
|value|整数|基础价格（奥伦）。|
|LV|整数|物品等级。随机生成的等级足够高时才会出现该物品。也是制作所需的技能等级。|
|chance|整数|随机生成的权重，包括商店进货和战利品。填 `0` 则不会出现在这些地方。|
|quality|整数|稀有度：`-1` Crude（粗制品）、`1` Superior（优质品）、`2` Legendary（奇迹）、`3` Mythical（神器）、`4` Artifact（特殊物品）。填 `0` 或留空时，装备的稀有度随机，其他物品是 Normal（凡品）。`2` 和 `3` 在名称前显示 ☆，`4` 显示 ★。只有 `4` 会直接使用 `offense` 和 `defense` 里填的数值，参见下方[攻击与防御数值](#攻击与防御数值)。|
|HP|整数|未使用。所有物品的 HP 都是 100。|
|weight|整数|物品重量。例如：种子 = `30`、魔法杖 = `500`、床 = `4500`、三角钢琴 = `85000`。|
|electricity|整数|负值表示消耗电力（例如显示器 = `-10`），正值表示发电。|
|trait|文本[]|物品的特性。参见下方 [Trait](#trait)。|
|elements|文本|技能、附魔等加成，填 `Element` 表的 alias，用半角逗号分隔。加 `/N` 设置数值（默认 `1`），例如 `lumberjack/4,critical/30`。稀有度低于特殊物品的武器和防具，数值会随机浮动，参见 [Tags](#tags) 里的 `fixedElement`。|
|range|整数|远程武器的最佳距离（格数）。在其他距离上，命中和伤害都会下降。例如：短弓 = `1`、长弓 = `3`、电磁炮 = `5`。|
|attackType|文本|武器类型：`Blunt`、`Bow`、`Cane`、`Claw`、`Gun`、`Pierce`、`Punch`、`Slash`。|
|offense|整数[4]|`骰子数,骰面,命中加成,伤害加成`。参见下方[攻击与防御数值](#攻击与防御数值)。|
|substats|整数[]|只使用第一个值，作为穿透。|
|defense|整数[2]|`DV,PV`。参见下方[攻击与防御数值](#攻击与防御数值)。|
|lightData|文本|发光预设。参见下方 [Light Data](#light-data)。|
|idExtra|文本|随物品一起绘制的额外图形的 ID。|
|idToggleExtra|文本|只在物品开启时显示的额外图形的 ID，例如火焰。|
|idActorEx|文本|物体周围的环境音。参见下方 [Ambient Effects](#ambient-effects)。|
|idSound|文本|放置、掉落或破坏物品时使用的音效组，代替材质自己的音效，例如 `glass`、`money`、`paper`。|
|tag|文本[]|内置行为标签。参见下方 [Tags](#tags)。|
|workTag|文本|爱好或工作在 Hobby 表中的 `workTag` 与此相同的角色，会到这件物品旁边做事。本体使用了 `Write`。|
|filter|文本[]|供生成清单（`SpawnList` 表）筛选物品用的标签。官方表填有 `fish`、`gacha`、`supply` 等，但官方的生成清单都没有用到它们。|
|roomName_JP|文本[]|`roomName` 的日文版。留空时，日文界面也使用 `roomName`。|
|roomName|文本[]|放了该物品的房间可能得到的房间名，用半角逗号分隔。例如：`Bedroom` 或 `Kitchen,Dining Room`。|
|detail_JP|文本|日文的物品描述。留空时，日文界面也使用 `detail`。|
|detail|文本|英文的物品描述，在游戏里显示在属性信息上方。|

## Unit JP

`unit_JP` 列是物品的日文量词，只影响日文界面。

|汉字|读音|用于|
|-|-|-|
|塊|katamari|块状物|
|振り|furi|刀剑等近战武器|
|対|tsui|成对的物品，如手套|
|台|dai|机器、家具、大型乐器|
|挺|chō|枪、弓|
|発|hatsu|弹药|
|本|hon|细长的物品|
|枚|mai|纸张等扁平的物品|
|粒|tsubu|谷粒、种子、小石子|
|巻|kan|卷轴|
|冊|satsu|书|
|錠|jō|药片|
|隻|seki|船|
|束|taba|成捆的物品|
|体|tai|雕像、人偶、尸体|
|袋|fukuro|袋装物品|
|張|hari|帐篷|
|杯|hai|杯装物品|
|匹|hiki|小动物、鱼|
|品|hin|菜肴|

## Unit

`unit` 列是英文量词。填 `pair` 时，物品名显示为 “a pair of ...”。不需要量词的物品留空。

官方表中使用了这些值：

|值|值|值|
|-|-|-|
|bottle|box|bucket|
|bundle|can|chunk|
|feather|gift box|grand cross|
|grimoire|handful|letter|
|painting|pair|piece|
|pinch|poster|pot|
|rod|set|signboard|
|spellbook|staff|statue|
|syringe|tree|tuft|
|whip|whistle||

## Tile Type

`_tileType` 列控制物品在地图上的占位方式。常用类型：

|类型|行为|
|-|-|
|ObjBig|阻挡移动。|
|ObjHuge|阻挡移动和视线。|
|Door|需要墙壁；作为门/开口使用。|
|Slope|可上下通行的坡道。|
|Stairs|与 Slope 类似，渲染与建造规则不同。|
|Paint|需要附着在墙上。|
|WallHang|需要附着在墙上。|
|Window|格子靠后的两侧（屏幕上的左上或右上）至少有一侧有墙。|

## idRenderData

`_idRenderData` 列控制贴图的来源、物品在地面上的摆放方式和裁剪方式。

### `@obj` — 自定义纹理（非替换）

用于自带贴图的物品：
- 文件名必须与 `id` 完全一致。
- 使用小写的 `.png` 扩展名。
- 直接放在模组的 `Texture` 文件夹里，或者放在 `Texture/Item` 里。游戏不会查找其他子文件夹。

游戏按图片的实际尺寸把整张图居中摆放。要改变摆放方式，可以加后缀，例如 `@obj flat`、`@obj tall`。

还可以写成 `@obj#其他物品ID`，使用另一件物品的 pref（偏移、缩放、阴影等设置）。它必须是本体物品，或比你的物品先载入的物品，例如你表中更靠前的行。否则你的物品不会载入。

### `obj` — 纹理替换

用于通过 Texture Replace 绘制的物品。它会占用纹理查看器里的一个格子，其他模组也可能替换同一格：
- 文件名格式：`obj_tileID`（例如 `objS_5032`）。
- 使用小写的 `.png` 扩展名。
- 放在模组的 `Texture Replace` 文件夹中。

::: tip 新增的 Block / Floor / Obj 行不需要槽位号
Block、Floor、Obj、Deco、CellEffect 表里的行可以自带 PNG，参见[纹理替换与瓦片贴图](/zh/articles/15_Texture%20Mods/replacement)。
:::

### 雪地变体

|类型|非替换 (`@obj`)|替换 (`obj`)|
|-|-|-|
|普通|`ID.png`|`obj_123.png`|
|雪地|`ID_snow.png`|`objSnow_123.png`|
|小型|—|`objS_456.png`|
|小型雪地|—|`objSSnow_456.png`|

<LinkCard t="Sam 的 _idRenderData 笔记" u="/zh/articles/15_Texture%20Mods/sam_id_render_data" />

## Factory

`factory` 列定义在哪里制作该物品，只使用第一个值。玩家不能制作的物品请留空。

常用的制作台：

|游戏内名称|值|
|-|-|
|简易制造|`self`|
|制作台|`workbench`|
|杂工的桌子|`factory_tinker`|
|设计台|`workbench2`|
|立牌工坊|`factory_sign`|
|木工的桌子|`factory_wood`|
|铁匠的桌子|`factory_metal`|
|铁砧|`anvil`|
|机械工的桌子|`machinebench`|
|石工的桌子|`factory_stone`|
|玻璃工的桌子|`factory_glass`|
|装饰台|`factory_accessory`|
|织布机|`loom`|
|笔记工具|`tool_writting`| <!-- 游戏内的 ID 就是两个 t -->
|厨师机|`stove`|

## Components

`components` 列定义制作材料，用半角逗号分隔。第一项材料的材质就是成品的材质。

|语法|含义|示例|
|-|-|-|
|`id`|需要这个 ID 的物品。|`log`|
|`/N`|需要 N 个物品，默认 `1`。|`log/2`|
|`@标签`|物品的材质必须带有该标签（Material 表的 `tag` 列）。|`chunk@snow/10` → 10 个雪块。|
|`\|`|“或”，任选其一。第一个选项的数量对所有选项生效，所以 `\|` 后面只写 ID。|`rock/2\|ingot` → 2 个岩石或 2 个锭。|
|`#分类`|该分类的任意物品。|`#book` → 任意一本书。|
|`+`|可选材料，不放也能制作。|`+rune` → 可以放一枚卢恩。|
|`$`|成品染成这项材料的颜色。第一项材料不需要加。|`log/4,$dye/4`|

只有 `+` 可以加在其他前缀之前，例如 `+#book` 或 `+$dye`；`$` 与 `#` 不能同时使用。

`components` 留空或只填一个 `-` 都表示 1 根原木。想让物品不可制作，请把 `factory` 留空。

### 示例

**井：** `rock/10,rope/3,log/2`
→ 10 个岩石、3 条结实的绳子、2 根原木。

**镰刀：** `rock/2|ingot,string/1,stick/1`
→ 2 个岩石或 2 个锭、1 条细绳、1 根棒。

**书架：** `plank/4,#book,#book`
→ 4 块厚板、任意 2 本书。

## Trait

`trait` 列定义物品的特性，用半角逗号分隔：第一段是特性名，后面各段是特性的参数。特性对应名为 `Trait<特性名>` 的 C# 类。特性名区分大小写，名称不存在时，物品没有特殊行为。

容器的写法：

```
Container,宽,高,背景图片,idContainer
```

`背景图片` 可以填 `default`、`backpack`、`chest`、`pouch`、`pouchS`、`transparent`、`basket`、`crate`、`toolbelt`、`barrel`、`jewelbox`、`safe`、`modern`、`casino`、`chest_magic`、`grimoire`、`bookshelf`、`quiver`。

`idContainer` 填物品、分类或生成清单的 ID。游戏生成这个容器时，会往里面放一两件对应的物品。不填则放入装备、卷轴、金钱等普通战利品。玩家制作出的容器一开始是空的。

|示例|含义|
|-|-|
|`Fridge,5,4,chest,meal`|冰箱：宽 5 × 高 4 的容器，宝箱背景，生成时放入 `meal` 分类的物品。|
|`Beekeep,2,2,crate,honey`|蜂箱：2×2 的容器，木箱背景，生成时放入蜂窝。|
|`ChestPractice,7,5,crate`|训练用宝箱：宽 7 × 高 5 的容器，木箱背景，生成时是空的。|

其他常见特性的参数：

|示例|含义|
|-|-|
|`Workbench,blacksmith`|制作台；所需技能（默认 `handicraft`）。|
|`Light`|放置型光源，没有参数。颜色和半径来自 `lightData` 预设。|
|`LightSource,4`|装备型光源；发光半径。|
|`ToolRangeGun,12,4`|枪械；弹药上限（默认 `12`）、装填回合数（默认 `4`）。|
|`Harvest,gathering,1`|可以采集；所需技能、技能等级。|
|`Drink,DrinkWater,10`|可以饮用；效果 ID（默认 `Drink`）、强度（默认 `100`）。|
|`Altar,machine`|祭坛；信仰 ID（默认随机）。|
|`RecipeCat,food`|随机学会一个配方的配方卷轴；配方分类（默认不限）。|

`Harvest` 和 `LightSource` 的参数必须填全，表里其他特性的参数可以省略。

## 攻击与防御数值

`offense` 是四个值：`骰子数,骰面,命中加成,伤害加成`。`2,8,5,4` 表示 2d8、+5 命中、+4 伤害。`defense` 是两个值：`DV,PV`。

**只有 `quality` 为 `4`（特殊物品）时，游戏才直接使用这些数值。** 其他情况下，除骰子数外，游戏都会按材质和稀有度重新计算，并带有少量随机。公式里的 `dice`、`atk`、`dmg`、`dv`、`pv` 是[材质表](./material)里的列：

|数值|大致结果|
|-|-|
|骰面|`骰面 × dice ÷ 基准值`|
|命中加成|`命中加成 × atk × 9 ÷ 基准值`|
|伤害加成|`伤害加成 × dmg × 5 ÷ 基准值`|
|DV|`DV × dv × 7 ÷ 基准值`|
|PV|`PV × pv × 9 ÷ 基准值`|

基准值：Crude 是 150，Normal 是 120，Superior 是 100，Legendary 及以上是 80。调整普通装备时，这两列要和 `defMat`、`quality` 一起调。

## Light Data

`lightData` 列设置发光的颜色和半径，只能填下面这些值。填其他值，绘制物品时会报错。

|值|
|-|
|`altar_machine`|
|`bonfire`|
|`candle_small`|
|`core_zone`|
|`fireplace`|
|`fridge`|
|`gacha`|
|`general`|
|`grave_dagger`|
|`illumination`|
|`klin`| <!-- 游戏侧拼写如此 -->
|`lamp_love`|
|`lamp_sun`|
|`lamp_table`|
|`light_floor`|
|`light_spot`|
|`light_stand`|
|`light_wall`|
|`lulu_broken`|
|`wisp`|
|`wisp_bright`|

## Ambient Effects

`idActorEx` 列定义物体周围的环境音。常用的值：

|值|效果|
|-|-|
|`amb_boat`|船只环境音。|
|`amb_crowd`|人群嘈杂声。|
|`amb_fire`|火焰噼啪声。|
|`amb_fountain`|喷泉水声。|
|`amb_smelter`|熔炉声。|

## Tags

`tag` 列填内置行为标签。部分标签：

|标签|效果|
|-|-|
|`exotic`|由商店类型为 `GeneralExotic` 的商人出售。|
|`godArtifact`|视为信仰的神器。参见[自定义信仰](./religion)。|
|`noWish`|无法通过许愿获得。|
|`tourism`|摆放后增加据点的观光价值。|
|`rareResource`|物品说明里标为稀有的制造材料。|
|`throwWeapon`|标记为专用投掷武器（自动攻击时投掷，享受投掷加成）。想让武器投出后飞回，请在 `elements` 列添加 `throwReturn` 元素。|
|`noCopy`|只在 `elements` 含有 `purity`（纯度）时有效，而 `purity` 本身就会让替你复制物品的商人（如凯特尔）无法复制它。要禁止复制，请在 `elements` 里添加 `purity/10`，这也会提高价格。|
|`noShop`|不会出现在商店的随机库存里。|
|`fixedElement`|`elements` 的数值按填写的值生效。|
|`randomElement`|`elements` 的数值随机浮动。|
|`randomSkin`|生成时从 `skins` 里随机选一种外观。|
|`noSkinRecipe`|制作菜单只提供基础外观。|
|`forceRarity`|生成时把稀有度设为 `quality` 列的值。分类是 `ammo`、`toolbelt`、`lightsource` 的物品只填 `quality` 时仍是凡品，要加上这个标签。`quality` 为 `0` 或留空时，装备固定为凡品，不再随机。|
|`noRestock`|没有作用。想让商品只能买一次，请在[商人库存](./character#自定义商人库存)里填 `"Restock": false`。|
|`addFlag(FlagName)`|在物品上设置数字 `1`。脚本用 `thing.GetInt("FlagName")` 读取。|
|`addInt(FlagName=5)`|在物品上设置一个数字。脚本用 `thing.GetInt("FlagName")` 读取。|
|`addStr(FlagName=some_value)`|在物品上设置一段文本，文本里不能有半角逗号。脚本用 `thing.GetStr("FlagName")` 读取。|

## 导入远程武器数据

远程武器的射击次数、特效和音效可以自定义，写在 `LangMod/**/Data/` 文件夹里名为 `EffectSetting.guns.json` 的 JSON 文件中。

```json
{
    "biubiu_gun": {
        "Num": 1,
        "Delay": 0.1,
        "IdEffect": "gunfire",
        "IdSprite": "ranged_gun",
        "IdSound": "attack_gun",
        "IdSoundEject": "bullet_drop",
        "Eject": true,
        "FirePos": {
            "x": 0.23,
            "y": 0.04
        },
        "FireFromMuzzle": false,
        "CaneColor": "",
        "CaneColorBlend": false,
        "ForceLaser": false,
        "ForceRail": false
    }
}
```

`biubiu_gun` 是你的远程武器的 ID，区分大小写。`Num` 等属性名不区分大小写。填现有武器的 ID 会覆盖那件武器的数据。没有写数据的武器，按种类使用本体的 `gun`、`bow` 或 `cane` 这一条。

游戏中现有的枪械数据：
::: details Gun Data
<<< ./assets/guns.json
:::

+ `Num` 是每次攻击的射击次数。
+ `Delay` 是两次射击之间的间隔，单位为秒。
+ `IdEffect` 是[枪口特效的 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md)，可以使用[自定义特效](../15_Texture%20Mods/effects)，默认是 `gunfire`。弓和法杖不显示枪口特效。
+ `IdSprite` 是投射物贴图的名称，可以是游戏中的贴图，也可以是你放在 **Texture** 文件夹中的贴图。发射激光束的武器不使用它。
+ `IdSound` 是射击音效的 ID，可以使用[自定义声音](../20_Sound%20Mods/0_sound)。
+ `IdSoundEject` 是弹壳弹出音效的 ID，可以使用[自定义声音](../20_Sound%20Mods/0_sound)。
+ `Eject` 决定是否弹出弹壳，包括动画和音效。
+ `FirePos` 是枪口特效相对于武器中心的偏移，只对用 [PCC 部件](../15_Texture%20Mods/pcc)绘制的角色有效。
+ `FireFromMuzzle` 设为 `true` 时，投射物和激光束从 `FirePos` 指定的枪口位置发出。默认从角色的位置发出。它同样只对用 PCC 部件绘制的角色有效。
+ `CaneColor` 是法杖（特性 `ToolRangeCane`）投射物的颜色，写作 `RRGGBB`。留空则使用法杖元素的颜色。
+ `CaneColorBlend` 把 `CaneColor` 与法杖元素的颜色混合。
+ `ForceLaser` 让枪械发射激光束。带有 `ToolRangeGunEnergy` 特性的枪械不需要填。
+ `ForceRail` 把激光束换成电磁炮的光束，只对发射激光束的枪械有效。

想用默认值的属性可以省略，默认值就是第一个示例里的值。覆盖现有武器时，省略的属性同样使用这些默认值，所以要保留的值请从上面那件武器的数据里抄过来。

这些默认值适合枪械。弓和法杖还要参照上面的 `bow` 和 `cane` 填写 `IdSprite`、`IdSound` 和 `Eject`。

一个文件里可以写任意多件武器，用半角逗号分隔：

```json
{
    "biubiu_gun": {
        "Num": 3
    },
    "rainbow_wand": {
        "IdSprite": "ranged_cane",
        "IdSound": "attack_cane",
        "Eject": false,
        "CaneColor": "FF66CC"
    }
}
```

### 指定插槽

远程武器生成时会带有随机插槽。要添加自己的插槽，请在 Thing 表的 `tag` 列填写 `addSocket`（空插槽）或 `addSocket(附魔alias)`（带附魔的插槽）。例如 `addSocket,addSocket,addSocket(bane_god)` 会添加两个空插槽和一个带“神特攻”附魔的插槽。

加上 `noRandomSocket` 标签，会先移除随机插槽。它必须和至少一个 `addSocket` 一起使用。
