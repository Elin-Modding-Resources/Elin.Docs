---
title: Zone 区域
author: DK
description: 如何填写区域表和制作地图。
date: 2026/6/16 01:00
tags: SourceSheet/Zone
---

# 区域表 (Zone)

<LinkCard t="SourceGame/Zone" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_" />

**制作源表时，必须完整复制官方源表的前三行，从第四行开始录入你的数据。**

::: details 关于列、空行和空格子
**把官方表头整行原样复制过来。** 缺少的列会填成空值，游戏会在 Player.log 里输出 `#source ill-format` 警告。列顺序打乱时，游戏按表头名对应。

**`id` 留空的行会让整张表到此为止。** 它之后的所有行都不会载入，也没有警告，所以不要用空行给数据分组。

**空格子使用第 3 行的默认值**：`type` 是 `Zone`，`LV` 是 `1`，`chance` 是 `100`，`idBiome` 是 `Plain`，`dev` 是 `0`，`image` 是 `default`。

你可以修改自己表中的第 3 行，为表里的所有行设置默认值。
:::

## 表格列

|列|类型|描述|
|-|-|-|
|id|文本|区域的唯一 ID。与本体条目或其他模组条目的 ID 相同时，最后加载的表会覆盖其他表。不要包含空格，可以用 snake_case 写法，例如 `mymod_zone_funk_house`。|
|parent|文本|上级区域的 ID。填 `ntyris` 把区域放到北提里斯。这一列只在**开新游戏**时创建区域。参见[让区域出现在世界地图上](#让区域出现在世界地图上)。|
|name_JP|文本|日文名称。|
|name|文本|英文名称。其他语言使用 [SourceLocalization.json](./localization)。|
|type|文本|区域的 C# 类名。可以用现有的 Zone 类，也可以用自己 DLL 里的类。参见[自定义区域类型](#自定义区域类型)。|
|LV|整数|区域的危险度。区域内各楼层的危险度是 `顶层区域危险度 + abs(lv) - 1`。|
|chance|整数|抽取随机地点时的权重，只和 `random` 标签一起使用。|
|faction|文本|区域所属阵营的 ID，从 SourceGame 的 Faction 工作表中选择，例如 `palmia`。留空等于 `wilds`。|
|value|整数|区域在家园排行中的价值。只有价值大于 `0` 且 `lv` 为 `0` 的区域参与排名。|
|idProfile|文本|区域配置文件 ID，决定**随机生成**的地图是什么样子。区域加载地图文件时不使用这一列。参见[区域配置文件](#区域配置文件)。|
|idFile|文本[]|地图文件名，不带 `.z`。只使用第一个元素。找不到文件时随机生成地图。参见[游戏如何查找地图文件](#游戏如何查找地图文件)。|
|idBiome|文本|生态 ID。必须是游戏里已有的 ID，填错会报错。地图文件里设置的生态优先于这一列。|
|idGen|文本|未使用。|
|idPlaylist|文本|内置播放列表的名称，例如 `Dungeon` 或 `Underground`。这里不能填模组添加的播放列表。留空时，`lv` 不为 `0` 的区域使用 `Underground`，`lv` 为 `0` 的随机地图使用 `Day`。地图文件里保存的播放列表优先，其中可以包含模组添加的 BGM。参见[编辑地图](#编辑地图)。|
|tag|文本[]|标签，用逗号分隔。参见[标签参考](#标签参考)。|
|costSkyTravel|整数|生存模式（开局的序幕选“单方块（测试）”）中，用飞艇舵前往该区域所需的旅空券数量。只有大于 `0` 的区域才会作为固定地点出现在飞艇舵的目的地里。|
|cost|整数|未使用。|
|dev|整数|区域的初始发展度。|
|image|文本|区域选择界面显示的图片，可以填 `default`、`forest`、`hill`、`plain`、`snow`。不支持自定义图片。|
|pos|整数[]|在世界地图上的位置，格式为 `x,y,图标ID`。**三个值都要填**，只填两个会报错。留空时区域位于 `-1000,-1000`，在世界地图之外。参见[世界图标ID](#世界图标id)。|
|questTag|文本[]|区域内随机任务的权重，每一项写成 `标签/权重`，例如 `deliver/7,food/8`。填 `0` 禁用该类任务，没有列出的类型权重为 `1`。标签有 `deliver`、`supply`、`food`、`escort`、`monster`、`war`、`farm`、`music`。只对 `lv` 为 `0`、类继承自 `Zone_Town` 的区域生效。区域属于玩家阵营后不使用这一列。|
|textFlavor_JP|文本|玩家在世界地图上走到该区域时显示的消息（日文）。留空时显示带区域名的通用消息。|
|textFlavor|文本|同一条消息的英文。其他语言使用 [SourceLocalization.json](./localization)。|
|detail_JP|文本|区域的描述（日文）。|
|detail|文本|区域的描述（英文）。其他语言使用 [SourceLocalization.json](./localization)。|

## 标签参考

|标签|描述|
|-|-|
|`addMap`|读档时，如果存档里没有这个区域就创建它，所以对已有存档也生效。要在标签里指定上级区域，写成 `addMap(ntyris)`，旧写法 `addMap_ntyris` 也可以。参见[让区域出现在世界地图上](#让区域出现在世界地图上)。用以上任意一种写法，区域都能在 `idFile` 为空时加载模组里的地图文件。参见[游戏如何查找地图文件](#游戏如何查找地图文件)。|
|`random`|区域可以作为世界地图上的随机地点出现，按 `chance` 加权。|
|`debug`|只有开启开发模式时，区域才会在新游戏中创建，或被抽为随机地点。对 `addMap` 不起作用。|
|`closed`|不能从世界地图进入该区域，玩家会看到“它被神秘的力量封印了。”。该区域也不能快速旅行，不会成为配送任务的目的地，在世界地图上显示封闭标记。|
|`return`|玩家到访过之后，可以把该区域选为归还目的地。多层区域的目的地是已创建的最深一层。生存模式里只能选择奈菲亚。|
|`light`|夜晚时，该区域在世界地图上会亮灯。|
|`tech`|该区域内商人的库存使用科技风格的背景。|
|`iconFlag`|该区域在世界地图上始终显示旗帜，不显示 `pos` 里的图标。`pos` 仍然要写满三个值。|

## 世界图标ID

`pos` 列的图标 ID 是游戏图块集中世界地图图标的编号。把鼠标悬停在下方图块上，可以看到每个图标的 ID。

不支持自定义图标。

::: details 图块查看器
<TilesetViewer src="/assets/world.png" />
:::

要查 `x,y` 坐标，先在世界地图上走到那一格，再在[游戏内控制台](../5_Elin%20API/scripting#控制台)执行 `mod.pos`。

## 自定义区域类型

在 DLL 里定义一个类，继承 `Zone` 或它的任意子类：

```cs
public class Zone_MyFunkHouse : Zone_Civilized
{
    // overrides
}
```

在 `type` 列填类名，例如 `Zone_MyFunkHouse`，不需要写命名空间。**类名找不到时不会报错**，游戏会改用普通的 `Zone`。所以自己的代码完全没有执行时，先检查拼写。

可以重写的成员：

|成员|用途|
|-|-|
|`OnVisitNewMapOrRegenerate()`|地图生成、导入或重新生成之后执行。可以用它调整手工制作的地图。|
|`OnActivate()`|玩家每次进入该区域时执行。|
|`GetNewZoneID(int level)`|新楼层使用的区域行 ID。参见[多层区域](#多层区域)。|
|`StartLV`|新建区域的 `lv`。默认 `0`，继承自 `Zone_Dungeon` 的类是 `-1`。|
|`IDGenerator`|返回非 null 值时，用地牢生成器生成地图。|
|`IdProfile` / `IdBiome` / `IDPlayList`|覆盖源表中的同名列。|

## 创建地图

noa 原话：
> 所有地图的创建——比如放置NPC、家具，铺设方块——完全在游戏内的建造模式（开发模式）中进行。地图完成后，我使用 F1 键的 "Export Map" 功能导出。然后在 SourceGame.xlsx 的 Zone 表中复制一个已有的区域条目，修改 id、name、type、pos 等字段，并将 idFile 设为我刚导出的地图文件名。基本上，向游戏中添加新地图就只有这些步骤。

原话里的 “Export Map” 在当前版本中叫 `Export Zone`。

### 进入开发模式

在[游戏内控制台](../5_Elin%20API/scripting#控制台)执行 `mod.elin_dev`，或者用 `-dev` 参数启动游戏。`mod.elin_dev false` 关闭开发模式。这两条控制台命令都会保存并重新载入当前存档。

### 编辑地图

开发模式下，在任何区域都能打开建造模式。最简单的做法是先添加自己的区域行，填好 `idFile`、`pos` 和 `addMap` 标签，重启游戏后读档，进入该区域。还没有对应的地图文件时，它是一张随机地图。建造模式中可以用这些按键：

|按键|作用|
|-|-|
|`F1`（开发模式）|打开调试命令列表，导出命令就在里面。|
|`F2`（开发模式）|用地图文件重新生成该区域。可以用它确认游戏能找到你的 `.z`。没有导出的地形和家具改动会丢失。找不到文件时，地图不会变化。|
|`K` / `L`（复制工具）|导出 / 导入**地图片段**（`.mp`），也就是可以粘贴到其他地图里的矩形区块。它不能当作区域地图使用。|

::: warning
在建造模式之外，`F2` 是另一个调试功能，会改动你的存档。
:::

要设置音乐，在区域里使用留声机（`record`）编辑播放列表。开发模式下，列表会显示所有曲目，包括[模组添加的 BGM](../20_Sound%20Mods/2_bgm)。即使没有编辑过，导出的地图也包含区域当前的播放列表，并且它会取代 `idPlaylist`。导出前先确认音乐。

### 导出地图

按 `F1`，使用下面的命令：

|命令|结果|
|-|-|
|`Export Zone`|写入 `<游戏安装目录>/Package/_Elona/Map/<idFile>.z`，并把同名旧文件复制到 `Map/Backup/`。`<idFile>` 取自你当前所在区域的那一行。`lv` 不为 `0` 的楼层会在文件名后加上 `_F<lv>`。**导出前先填好 `idFile`**，否则文件名是 `_new.z`，游戏不会加载它。在官方区域里使用这条命令，会覆盖官方的地图文件。|
|`Export Zone(Dialog)`|同样的导出，由你选择保存路径，例如自己模组的 `Maps` 文件夹。|
|`Import Zone(Dialog)`|把所选的 `.z` 登记为一个区域，并在你脚下放一个月门。这个月门不通往该区域，仍会随机打开一张在线地图，所以不能用这条命令预览地图。|

::: warning 只有玩家创造物会被导出
方块、地板、物件、桥、屋顶等地形总会导出。**物品和角色只有在 `isPlayerCreation` 为真时才会导出。** 地图生成器或调试生成命令放下的东西不会导出。

在建造模式里摆放的家具带有这个标记，角色通常没有。要在导出前给地图上的所有对象加上标记，在脚本模组里执行下面的代码，或者在[游戏内控制台](../5_Elin%20API/scripting#控制台)用 `cs.eval` 执行：

```cs
foreach (var t in EClass._map.things) t.isPlayerCreation = true;
foreach (var c in EClass._map.charas) c.isPlayerCreation = true;
```

队伍成员、冒险者等全局角色不会导出。
:::

::: details .z 文件里有什么
`.z` 是一个 zip 压缩包，可以打开它检查导出的内容：
+ `blocks`、`floors`、`objs`、`heights`、`bridges`、`roofBlocks` 等：地形
+ `map`：地图设置，例如尺寸、生态、室内标记、天气和播放列表
+ `export`：导出的物品和角色
+ `meta`：名称、id、tag 以及导出时的游戏版本
+ `Texture Replace/`：该区域的贴图替换（如果有）
:::

### 游戏如何查找地图文件

玩家第一次进入某个区域时，游戏按这个顺序查找：

1. `<游戏安装目录>/Package/_Elona/Map/<文件名>.z`。`<文件名>` 是 `idFile`，`lv` 不为 `0` 的楼层再加上 `_F<lv>`。跳过 `_new.z`。
2. 已启用的模组，前提是填了 `idFile`，或者该行带有 `addMap` 标签。依次尝试这些路径：
   + `Maps/<文件名>.z`
   + `Maps/Zone_<id>@<lv>.z`
   + `Map/<文件名>.z`
   + `Map/Zone_<id>@<lv>.z`
3. 都找不到时，按 `idProfile` 随机生成地图。

`Zone_<id>@<lv>` 是区域的*全名*。用全名作文件名，再加上 `addMap` 标签，就可以不填 `idFile`。

多个模组里有相同的路径时，使用最后加载的模组。

::: warning
`Package/_Elona/Map/` 里的文件优先于模组里的文件。测试模组时，把导出到那里的文件删掉或改名。
:::

### 打包进你的模组

把导出的 `.z` 放进模组包根目录下的 `Maps` 文件夹。放在 `Map` 文件夹里也能加载，但这些文件还会出现在月门的已保存地图列表里。

```
MyMod/
├─ package.xml
├─ SourceGame.xlsx        (你的 Zone 行)
└─ Maps/
   ├─ mymod_funk_house.z
   └─ mymod_funk_house_F-1.z
```

::: tip 已访问过的区域会保留自己的副本
第一次进入之后，地图就存进了存档，再修改 `.z` 不会影响这个存档里的地图。测试时开一个新存档，或者在建造模式里按 `F2`。

类继承自 `Zone_Civilized` 的区域，在距离上次导入至少 30 个游戏日之后，玩家进入时会重新导入地图文件。不需要这样时，重写 `ShouldRegenerate` 并返回 `false`。

按 `F2` 和这种重新导入都会保留区域里已有的角色，只添加新角色。要测试移动、修改或删除过的角色，开一个新存档。
:::

## 让区域出现在世界地图上

创建区域有两种方式。两种都要填 `pos`，并且上级区域必须是 `ntyris`，区域才会一直显示在世界地图上。

**`parent` 只对新游戏生效。** 开新游戏时，游戏从 `world` 行开始，凡是 `parent` 指向已创建区域的行都会创建出来。带 `debug` 标签的行只在开发模式下创建。已有存档里不会出现这个区域。

**`addMap` 对新游戏和已有存档都生效。** 每次读档时，游戏检查该区域是否存在，不存在就创建它，并按 `pos` 放到世界地图上。上级区域取下面第一个填了的值：

1. 标签里的值，例如 `addMap(ntyris)`
2. `parent` 列
3. `ntyris`

上级区域可以写 `<id>`，也可以写 `Zone_<id>@<lv>` 这样的全名。上级区域不存在时，不会创建该区域，并显示模组错误。

::: warning
`pos` 必须写满三个值，并指向一个空闲的格子。没有 `pos` 的区域在世界地图之外，玩家看不到，也走不到。
:::

## 多层区域

### 楼层与地图文件

放在世界地图上的区域是*顶层区域*，各个楼层是它的直接子区域。`lv` 为 `0` 表示地表，负数表示地下，正数表示空中。

默认情况下，所有楼层都使用顶层区域的那一行数据。地图文件用 `_F<lv>` 后缀区分：

```
Maps/mymod_dungeon.z        →  lv  0
Maps/mymod_dungeon_F-1.z    →  lv -1
Maps/mymod_dungeon_F-2.z    →  lv -2
Maps/mymod_dungeon_F1.z     →  lv  1   （天空层）
```

全名写法同理：`Maps/Zone_mymod_dungeon@-1.z`。

没有地图文件的楼层会随机生成。只有地牢生成器会放置继续向下的楼梯。要手工制作入口层，再随机生成下面的多个楼层，使用继承自 `Zone_Dungeon` 的类。参见[地牢类](#地牢类)。

### 楼梯

特性为 `StairsDown` 的楼梯通往 `lv - 1`，`StairsUp` 通往 `lv + 1`。`MineEntrance` 和 `Manhole` 与 `StairsDown` 相同。楼层还不存在时，会在玩家走楼梯时创建。如果顶层区域本身从 `lv` `-1` 开始，从那里向上的楼梯通往世界地图。

新楼层使用顶层区域的那一行数据。某一层需要用另一行数据时，例如不同的名称、类型或阵营，在顶层区域的类里重写 `GetNewZoneID`：

```cs
public override string GetNewZoneID(int level)
{
    if (level == -5) return "mymod_dungeon_boss";
    return base.GetNewZoneID(level);
}
```

::: tip 通常不需要手动摆返回楼梯
玩家走楼梯时，游戏会在目标楼层的同一坐标上建好返回的楼梯。如果那一格已经有方向合适的楼梯或 `StairsLocked` 物品，或者任意一侧楼层的类使用地牢生成器（`IDGenerator`），就不会建。
:::

还有两种特性可以在楼层之间移动玩家：

+ `Elevator`：玩家从顶层区域和已存在的楼层中选择。
+ `Teleporter`：通往刻有相同 id 的另一个传送器。先找同一张地图上的，再找其他区域里的。刻上的 id 不会保存在 `.z` 里。随模组发布的地图要改用参数，参见[通往另一个区域](#通往另一个区域)。

### 地牢类

继承自 `Zone_Dungeon` 的类使用地牢生成器，与其他区域有这些区别：

+ 区域从 `lv` `-1` 开始，所以第一个地图文件是 `mymod_dungeon_F-1.z`。
+ 游戏不会自动建返回楼梯。每个有地图文件的楼层都要手动摆好向上和向下的楼梯。
+ 随机生成的楼层里，向下的楼梯是锁住的，玩家打不开。重写 `LockExit` 可以解锁。
+ 填了 `idFile` 时，随机生成的楼层怪物较少且不会再刷新，也没有矿脉和神龛。重写 `idExport`，让这些楼层返回空字符串。

下面的例子中，`lv` `-1` 是手工地图，再往下到 `lv` `-5` 都是随机生成：

```cs
public class Zone_MyDungeon : Zone_Dungeon
{
    // 只有 lv -1 使用地图文件
    public override string idExport => lv == -1 ? base.idExport : "";

    // 向下的楼梯不上锁
    public override bool LockExit => false;

    // 最深一层没有向下的楼梯
    public override int MinLv => -5;
}
```

### 通往另一个区域

要通往当前区域楼层以外的区域，在[物品](./thing#trait)的 `trait` 列里，把参数写在特性名后面：

|位置|含义|
|-|-|
|1|目标区域的 ID。|
|2|目标 `lv`，默认 `0`。|
|3|只用于 `Teleporter`：标记 id。玩家到达时，会出现在目标区域中 id 相同的传送器旁边。随模组发布的地图里，目标传送器的 id 要写在它自己参数的第 3 个位置。|

结果因特性而异：

+ `Teleporter,mymod_funk_house,0` 通往北提里斯中已存在的那个区域，例如你放在世界地图上的区域。区域不存在时什么都不会发生。
+ `StairsDown,mymod_funk_house,0` 会创建该区域的一个独立副本，只能从这部楼梯进入。副本里的楼梯不能再创建新的楼层或区域。

::: warning 单个已放置物品的参数
游戏里没有编辑单个已放置物品参数的界面。可以定义一个专用的物品行，把参数写在 `trait` 列里；也可以在导出前用脚本模组给 `c_editorTraitVal` 赋值。`c_editorTraitVal` 只写参数，例如 `mymod_funk_house,0`，它会保存在 `.z` 里。

地图文件不会记住导出时楼梯通往哪个区域。导入之后，目的地由参数或楼层决定。
:::

## 区域配置文件

`idProfile` 只对随机生成地图的区域有意义。留空时，`lv < 0` 使用 `Underground`，`lv > 0` 使用 `Sky`，大陆上的地表区域使用世界地图上那一格的配置。

内置配置有 `Default`、`Dungeon`、`DungeonForest`、`DungeonWater`、`DungeonFactory`、`DungeonDead`、`DungeonCursedManor`、`Lesimas`、`Mine`、`Sky`、`Underground`、`U_Hill`、`U_Plain`、`U_PlainSmall`、`U_Seaside`、`U_Snow`、`U_Valley`、`Random`、`Random/I_Harvest`、`Random/R_Plain`、`Random/R_Forest`、`Random/R_Forest_cherry`、`Random/R_Mountain`、`Random/R_Shore`、`Random/R_Snow`、`Random/R_Water`、`Random/R_Undersea`。模组不能通过源表新增配置。

## 排错

|现象|可能原因|
|-|-|
|区域加载的是随机地图，而不是你的地图|`idFile` 与文件名不一致；文件不在 `Maps/` 里；`idFile` 为空，但文件名不是 `Zone_<id>@<lv>.z` 或该行没有 `addMap` 标签；或者该区域在本存档中已经访问过。|
|区域加载的是旧版地图|`Package/_Elona/Map/` 里还留着同名的导出文件，或者该区域在本存档中已经访问过。|
|自定义的 `Zone` 子类没有生效|`type` 拼写有误，或者 DLL 没有加载，游戏改用了普通的 `Zone`。|
|世界地图上什么都没有|`pos` 为空；或者存档是在添加这一行之前创建的，而该行没有 `addMap` 标签。|
|区域存在但进不去|该行带有 `closed` 标签。|
|导入的地图里没有 NPC 和家具|导出地图时，它们没有设置 `isPlayerCreation`。|
|某一行之后的数据全都没有加载|中间有一行的 `id` 是空的。|
|使用楼梯或传送器时只提示“什么都没发生…”|传送器的目标区域不存在，或者楼梯位于[另一部楼梯创建的副本](#通往另一个区域)里。|
