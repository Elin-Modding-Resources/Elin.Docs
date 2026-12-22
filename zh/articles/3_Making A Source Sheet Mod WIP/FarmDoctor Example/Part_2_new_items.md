---
title: 第 2 部分 - 制作新物品
author: Drakeny
description: 模组制作通用教程 - 第 2 部分
date: 2024/12/09 02:13
tags: Guide/General
---

## 创建新物品并导入表格

第一项工作是加载一个 .xlsx 文件，里面有我们需要的两个物品，以及它们的全部信息和配方。游戏自带的 `ModUtil` 可以完成加载。写代码之前，先复制一份 Noa 为模组作者提供的 [`SourceCard.xlsx`](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=75329941#gid=75329941)，方便我们编辑。

::: info 已清空的源表文件
我也准备了一个文件夹，里面是两个最重要的源表文件，数据已经清空：[空源表文件](https://drive.google.com/drive/folders/1MKagpBHUsW6EAF586jfd17JuyZwXuFPj?usp=drive_link)
:::

::: details 如果想自己清空
在你的副本中，删除每个工作表从第 4 行开始的所有已有数据，保留前 3 行。你自己的数据从第 4 行开始填写。
:::

接下来填写 `Thing` 工作表，先填基因枪。目前只需要关注下面这些列（名称、重量、价值等一看就懂的列略过不提）：
| id | category | sort | \_idRenderData | tiles | factory | components | defMat | detail |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

其他列暂时留空，它们要么用不到，要么后面才会用到。留空的单元格使用第 3 行的默认值。`chance` 的默认值是 1000，游戏会因此随机生成这个物品。如果不想这样，请填 `0`，官方源表里的制作台也是这样填的。所有列的说明见[物品](../../10_Source%20Sheets/thing)页面。
::: details 带 \_JP 后缀的列
带 \_JP 后缀的列是日文文本。如果想让模组支持日语，可以填上。
:::

-   `[string] id`：物品的唯一标识符，创建物品时用的就是它。
-   `[string] category`：物品类别，用于自动整理等功能。
-   `sort`：表里有两个 `sort` 列。第一列只是备注，`item_tool` 填在这一列。第二列才是游戏排序用的数字，留空即可。
-   `[string] _idRenderData`：精灵图在哪个精灵图集上，以及如何摆放。稍后会介绍怎样找到它和 `tiles` 的值。
-   `[int[]] tiles`：精灵图在该图集上的图块编号。
-   `[string[]] factory`：制作该物品的制作台 id。例如杂工的桌子是 `factory_tinker`。
-   `[string[]] components`：配方。填写材料的 id，用英文逗号分隔。某种材料需要多个时，在后面加上 `/n`，n 是需要的数量。例如 `bone/2`
-   `[string] defMat`：物品的默认材质。
-   `[string] detail`：物品描述，显示在提示框里。

| id       | category | sort      | \_idRenderData | tiles | factory       | components         | defMat | detail                                                    |
| -------- | -------- | --------- | -------------- | ----- | ------------- | ------------------ | ------ | --------------------------------------------------------- |
| gene_gun | \_tool   | item_tool | obj_S EQ       | 1030  | genetic_table | ingot,glass,seed/5 | iron   | A Disposable gun used to fire extracted genes onto crops. |

`genetic_table` 是本篇后面要做的制作台。在那之前，可以用控制台测试这把枪。

## 选择精灵图

`obj_S EQ` 和 `1030` 对应的精灵图是 `objS_1030`，也就是一把枪。要自己查找精灵图，请读取任意存档，然后打开：
<br> `Esc > 工具 > 纹理查看器`

![](./Assets/textureviewer.png)

窗口里显示的是一个精灵图集的所有精灵图。点击顶部的标签可以切换到其他图集：

![](./Assets/spritesheets.png)

枪是小型物体，所以在 `objS` 里找。把鼠标悬停在精灵图上，可以看到它的名称，格式是 `objS_(行)(列)`。`objS_` 后面的数字填入 `tiles`，精灵图集填入 `_idRenderData`，写作 `obj_S`。

`obj_S` 后面的 `EQ` 是后缀，用来改变精灵图的绘制位置。`EQ` 代表装备（equipment），手持物品时，精灵图会更靠近角色的手。官方源表里还有其他后缀，例如 `flat` 和 `tall`。下面是这把枪使用不同后缀时的效果：

| 无后缀                       | EQ                         | flat                         | tall                         |
| ---------------------------- | -------------------------- | ---------------------------- | ---------------------------- |
| ![](./Assets/offsetnone.png) | ![](./Assets/offsetEQ.png) | ![](./Assets/offsetflat.png) | ![](./Assets/offsettall.png) |

并不是每个图集都有全部后缀。如果组合不存在，游戏不会报错，而是使用默认设置，并且总是从 `objS` 读取图片。这时其他图集的精灵图会显示成错误的图片，所以请选用官方源表里已有的组合。例如，当前的官方源表里有 `obj tall` 和 `obj_LV tall`，没有 `obj_S tall`。

## 导入表格

把表格保存为 `.xlsx`，放进你的模组文件夹或它的子文件夹。然后打开模组的入口，也就是继承 `BaseUnityPlugin` 的类，添加下面的方法。请确认高亮的两行与你的文件名和工作表名一致：

```cs{4,6}
    public void OnStartCore()
    {
        var dir = Path.GetDirectoryName(Info.Location);
        var excel = dir + "/SourceCard.xlsx";
        var sources = Core.Instance.sources;
        ModUtil.ImportExcel(excel, "Thing", sources.things);
    }
```

-   `Path` 需要在文件顶部加上 `using System.IO;`。
-   `dir` 是模组 dll 所在的文件夹。模组尚未发布时，它是 `<游戏安装目录>/Package/YourModName`。
-   `excel` 是表格的路径。请确认它与**文件名**一致；如果放在子文件夹里，要加上子文件夹。例如 `/MySubfolder/SourceCard.xlsx`
-   `sources` 保存着游戏的全部源数据，这一行不用改。
-   `ModUtil.ImportExcel` 需要以下参数：

    -   **文件**的路径（`excel`）。
    -   文件中**工作表**的名称。空源表文件里有多个工作表，我们只用到“Thing”。要导入更多工作表，就换一个工作表名称，再调用一次 `ModUtil.ImportExcel`。
    -   要导入到哪个 `SourceData`。我们做的是物品，所以是 `sources.things`。

::: tip 不写代码也能导入
`ModUtil.ImportExcel` 仍然可用，但游戏已将它标记为过时，所以编译时会出现警告。游戏也会自动导入模组的 `LangMod/EN` 文件夹里的 xlsx 文件。如果把表格放在那里，就不要再写上面的方法。详见[新手指南：填表制作 Elin 模组](../../2_Getting%20Started/sourcesheet_setup)。
:::

构建模组并启动游戏。用下面的步骤检查枪是否正常：

-   读取存档，打开控制台：`Esc > 其他 > 控制台`
-   输入 `Cheat` 启用作弊。
-   输入 `Spawn` 加物品 id：`Spawn gene_gun`

> [!Caution]警告
> Discord 上至少有两人反映，导入会无缘无故地失败。其中一个文件用 LibreOffice Calc 重新保存后就恢复正常，所以原因可能是 Google 表格导出的 .xlsx。如果你也遇到这种情况，请重新导出，或用其他程序重新保存文件。

枪会出现在你的脚下：
![](./Assets/console.png)

## 添加新的制作台

为制作台添加第二行。填法与枪相同，区别如下：

| id            | category | \_tileType | \_idRenderData | tiles | recipeKey | factory    | components                        | LV  | trait             |
| ------------- | -------- | ---------- | -------------- | ----- | --------- | ---------- | --------------------------------- | --- | ----------------- |
| genetic_table | crafter  | ObjBig     | obj            | 1545  | \*        | workbench2 | #table,#chair,bone/2,fertilizer/5 | 5   | Workbench,farming |

-   `_tileType`：物体在地图上的显示方式。`ObjBig` 会阻止角色从上面走过。不需要这个效果时可以留空。
-   `recipeKey`：`*` 表示配方默认已知。`gene_gun` 也要填上，否则在你通过其他途径学会配方之前，新制作台里不会列出这把枪。
-   `factory`：`workbench2` 是设计台。
-   `components`：`#` 表示类别。`#table` 和 `#chair` 分别接受任意一种属于桌子、椅子类别的物品。
-   `LV`：配方要求的技能等级。技能不足时仍然可以制作，但低 5 级或更多时品质会下降。请回去给 `gene_gun` 也填上，因为留空时按 1 处理。使用哪种技能取决于制作台：设计台使用制造技能，我们自己的制作台使用 `trait` 里指定的技能。
-   `trait`：`Workbench` 让这个物品成为制作台，`farming`（农业）是在这里制作时使用的技能。

构建模组，进入游戏，打开设计台。因为配方设为默认已知，你会立刻学会它。

![](./Assets/learntable.png) ![](./Assets/table.png)

制作这个制作台，或者用 `Spawn genetic_table` 生成一个，然后把它放下。打开它，就会学会枪的配方：

![](./Assets/learngun.png)
![](./Assets/gun.png)

现在完成了两个步骤。[第 3 部分](./part_3_transplanting_enchantments)会把种子的附魔转移到枪上。
