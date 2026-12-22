---
title: 速查手册
author: Drakeny
description: 模组制作者常用的文件位置、源表链接和操作方法。
date: 2024/12/8 2:53
tags: Cheatsheet
---

# 速查手册

本页的 `<游戏安装目录>`，指在 Steam 里右键点击 Elin，选择 `属性` > `已安装文件` > `浏览...` 后打开的文件夹。

## 文件位置

### 游戏日志（Player.log）

> [!Important] %localappdata%low/Lafrontier/Elin/Player.log
> 你也可以从游戏内打开这个文件夹：`Esc` > `设置` > `其他` 分页 > `打开报错记录`。
>
> 若有人向你索要 Player.log，请把整个文件发给他，不要复制文本。

### 图形资源

#### PCC 相关

<!-- prettier-ignore -->
> [!Important] &lt;游戏安装目录&gt;/Package/_Elona/Actor/PCC
> 主角小人图的各个部件，即 PCC。

#### 物品/角色/方块/其他的精灵图（Sprite） {#sprites}

<!-- prettier-ignore -->
> [!Important] &lt;游戏安装目录&gt;/Package/_Elona/Texture
> 要在游戏内查看所有精灵图集，请打开 `Esc` > `工具` > `纹理查看器`。把鼠标指向一张精灵图，可以看到它的图集名称和图块编号，例如 `objC_2115`。
>
> 对 Elin 本体的角色来说，图块编号就是 `Chara` 表 `tiles` 列里的值。

#### 肖像 {#portrait}

<!-- prettier-ignore -->
> [!Important] &lt;游戏安装目录&gt;/Package/_Elona/Portrait

### 游戏数据

Elin 用**源表**记录大部分游戏数据。

关于源表的详细说明，请移步总目录的 `源表` 分区。

#### Source Game

> [!Important] 包含以下工作表：
> `Element`、`Calc`、`Stat`、`Check`、`Faction`、`Religion`、`Zone`、`ZoneAffix`、`Quest`、`Area`、`HomeResource`、`Research` 和 `Person`。
> <LinkCard t="SourceGame.xlsx" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_"/>

#### Source Chara

> [!Important] 包含以下工作表：
> `Chara`、`CharaText`、`Tactics`、`Race`、`Job` 和 `Hobby`。
> <LinkCard t="SourceChara.xlsx" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn"/>

#### Source Card

> [!Important] 包含以下工作表：
> `Thing`、`ThingV`、`Food`、`Recipe`、`SpawnList`、`Category`、`Collectible` 和 `KeyItem`。
> <LinkCard t="SourceCard.xlsx" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z"/>

#### Source Block

> [!Important] 包含以下工作表：
> `GlobalTile`、`Block`、`Floor`、`Obj`、`Deco`、`CellEffect` 和 `Material`。
> <LinkCard t="SourceBlock.xlsx" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v"/>

#### 手动导出源表的方法

游戏可以把当前版本的源表数据导出为 CSV 文件：

1. 在 Steam 里右键点击 Elin，点击 `属性`。
2. 在 `启动选项` 里输入 `-exportsource`。
3. 启动游戏。CSV 文件会出现在 `<游戏安装目录>/SourceExport/<游戏版本号>`。

导出结果也包含已启用的模组添加的数据行。如果只要本体数据，请先关闭所有模组并重启游戏，[Mod 查看器](#mod查看器)里的 `全部取消勾选` 可以一键关闭。

::: details 故障排查
若导出失败，请关闭所有模组后重启游戏。

若在 Excel 里显示乱码，请看[在 Excel 中正确打开 CSV UTF-8 文件](https://support.microsoft.com/zh-CN/Excel/opening-csv-utf-8-files-correctly-in-excel)。
:::

### mod文件

#### mod查看器

> [!Important] Esc > 工具 > Mod查看
> 也可以从标题画面打开。
>
> 点击一个模组，再点击 `打开文件位置`，即可找到它的文件。
>
> 名字前面带有 `[Local]` 的，是位于 `<游戏安装目录>/Package` 的本地模组。
>
> 从创意工坊订阅的模组，位于同一个 Steam 库的 `steamapps/workshop/content/2135150` 文件夹。

## 常见操作

### 添加/替换一个肖像

> [!Important] 添加新肖像：
> 在你的模组文件夹中创建一个名为 `Portrait` 的子文件夹，放入新的肖像图片。文件名需要符合命名规则：
>
> <LinkCard t="肖像" u="/zh/articles/15_Texture%20Mods/portraits" />

> [!Important] 替换 Elin 本体的肖像：
> 在你的模组文件夹中创建一个名为 `Portrait` 的子文件夹，放入新图片，文件名与要替换的肖像相同。
>
> 例如，`Portrait/UN_adv_gaki.png` 会替换冒险者牙姬的肖像。

### 替换精灵图（Sprite）

精灵图是游戏用来绘制角色、物品和地图图块的小图。

> [!Important] 在自己的游戏里替换精灵图：
> 1. 打开 `Esc` > `工具` > `纹理查看器`。按下中键缩放，按住左键拖动画面。
> 2. 找到目标精灵图，记下它的名称，例如 `objC_2115`，即冒险者牙姬。
> 3. 将新图片命名为 `objC_2115.png`，再把文件从文件夹拖到游戏窗口上。
>
> 如果想在原图上修改，请点击该精灵图，选择 `创建替换图`。图片会保存到 `%localappdata%low/Lafrontier/Elin/User/Texture Replace`，你可以在那里编辑它。

> [!Important] 在你的模组里替换精灵图：
> 在你的模组文件夹中创建一个名为 `Texture Replace` 的子文件夹，放入新图片。用目标精灵图的图集名称和图块编号命名，两者都可以在[纹理查看器](#sprites)中找到。
>
> 例如，`Texture Replace/objC_2115.png` 会替换冒险者牙姬的精灵图。

完整内容，请移步总目录的 `贴图模组` 分区阅读。<!--Menu=总目录=メニュー。Texture Mods=贴图模组=テクスチャ Mod--> 

### 强制更新游戏与mod

即使开启了自动更新，Steam 有时也没有更新你的模组，或者更新时缺少文件，这可能导致 bug。你可以**验证游戏文件的完整性**，强制更新 Elin 和模组：

1. 关闭游戏。
2. 在 Steam 里右键点击 Elin，选择 `属性` > `已安装文件` > `验证游戏文件的完整性`。
3. 等待进度条完成。

遇到奇怪的 bug 时，请先试试这个方法。

### 制作mod

创建模组文件夹、填写 `package.xml` 和上传模组的步骤，请看 [Elin 模组包](./basic_mod)。那一页也介绍了在浏览器里运行的模组编辑器 [ModMaker](https://modmaker.elin-modding.net/)。

手动填写源表的方法，请看[新手指南：填表制作 Elin 模组](./sourcesheet_setup)和总目录的 `制作源表模组` 分区。
