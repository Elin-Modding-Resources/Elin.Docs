---
title: Elin基础Mod包
author: DK
description: Elin 模组文件夹的内容、package.xml 各字段的填法，以及上传模组的步骤。
date: 2024/11/6 12:00
tags: Guide/Mod
---

# Elin 模组包 （Mod Package）

本文介绍如何创建一个基础示例模组，并上传到创意工坊。

<ModMakerTip kind="package"/>

ModMaker 在浏览器里运行，需要桌面版 Chrome 或 Edge，也可以打开已有的模组。可以编辑：
+ 角色、种族、职业、台词与剧情
+ 物品、食物、配方、信仰与元素
+ 材质、瓦片（Block、Floor、Obj）与区域
+ 精灵图、肖像、`.pref` 文件和各语言文本

当 ModMaker 出现问题，或缺少你需要的功能时，可以手动填写源表，详情请看[新手指南：填表制作 Elin 模组](./sourcesheet_setup)。

## Mod文件夹

把你正在开发的模组放在 `<游戏安装目录>/Package/<ModName>` 文件夹下。

要找到 `<游戏安装目录>`，在 Steam 库中右键点击 Elin，选择 `属性` > `已安装文件`：
![browse local](./assets/browse.png)

点击 `浏览...`，打开 `Package` 文件夹。本地模组都放在这里，Elin 自身的核心文件也在其中。为你的模组新建一个文件夹，模组的所有内容都放在里面。
![new folder](./assets/new_mod.png)

## 显示文件扩展名

Windows 默认隐藏文件扩展名。请先让它显示，否则后面的步骤里无法正确重命名文件。

::: details Windows 10
+ 按 `Win` + `E` 打开文件资源管理器。
+ 点击 `查看` 选项卡。
+ 勾选 `文件扩展名`。
:::

::: details Windows 11
+ 按 `Win` + `E` 打开文件资源管理器。
+ 点击 `查看` 下拉菜单。
+ 点击 `显示`，勾选 `文件扩展名`。
:::

也可以在“文件夹选项”窗口里改这个设置。在文件资源管理器里，Windows 10 点击 `查看` 选项卡里的 `选项`，Windows 11 点击 `...` > `选项`，就能打开这个窗口。在窗口里切换到 `查看` 选项卡，取消勾选 `隐藏已知文件类型的扩展名`，再点击 `确定`。
![unhide ext](./assets/unhide_ext.png)

## 预览图 / 缩略图 （preview.jpg）

预览图是创意工坊页面的缩略图。把它放在模组文件夹里，命名为 `preview.jpg`。大小请控制在 1MB 以下，否则上传可能失败。
![preview](./assets/preview.png)

## 编写 package.xml

`package.xml` 用于描述模组。在模组文件夹中新建一个文本文件，把它的**名称和扩展名**改为 `package.xml`：
![package file](./assets/package_file.png)

用文本编辑器打开它（不要用浏览器），填写以下内容：
```xml
<?xml version="1.0" encoding="utf-8"?>
<Meta>
  <title>模组的标题</title>
  <id>my.veryunique.modid</id>
  <author>作者名字</author>
  <loadPriority>100</loadPriority>
  <version>0.23.50</version>
  <tags></tags>
  <description>
  </description>
  <builtin>false</builtin>
</Meta>
```

`<id>` 与 `</id>` 是一对标签，值写在两者之间，两个标签都要保留。文本里的 `&` 要写成 `&amp;`，`<` 要写成 `&lt;`。如果文件无法解析，游戏会显示错误并停止启动，修好后才能进入。

### title

模组的标题。首次上传时，它会成为创意工坊的标题。

之后再改这里，只会改变游戏内 Mod 查看器显示的名字。要改创意工坊的标题，请到创意工坊页面修改。

例子： `<title>My Elin Mod</title>`

### id

用来识别模组的唯一 ID，请选一个不容易与其他模组重复的。如果已安装的两个模组 ID 相同，游戏只会加载其中一个。没有填写 ID 的模组不会加载，也不会出现在 Mod 查看器里。

例子： `<id>my.veryunique.modid</id>`

::: danger 更新模组时
发布后不要更改模组的 **`id`**，大小写也不要改。游戏靠这个 ID 找到你在创意工坊的物品，改了就会作为新模组上传。如果填了你已发布的另一个模组的 ID，上传会覆盖那个模组。
:::

### author

作者名称，可以随意填写。

例子： `<author>Me, Myself, and I</author>`

### loadPriority

模组的默认加载顺序，数字越小越先加载。请填 `-999` 到 `999` 之间的整数，填的不是整数时按默认值 `100` 处理。

`loadPriority` 只在模组被记入 `loadorder.txt` 之前有效。关闭 Mod 查看器，或在里面做任何改动时，游戏都会写入这个文件。之后以保存的顺序为准，再改 `loadPriority` 没有效果；要移动模组的位置，请在 Mod 查看器里调整顺序。尚未记入的模组排在所有已记入的模组之后。

例子： `<loadPriority>100</loadPriority>`

### version

最后一次确认模组可用时的 Elin 游戏版本。EA 23.212 写作 `0.23.212`。不需要频繁更新。

当游戏更新对模组机制做出重大改动时，版本号早于该更新的模组不再加载，Mod 查看器会显示需要的版本。

::: warning
这**不是**你的模组版本号！请填写你的游戏版本。
:::

例子： `<version>0.23.212</version>`

### tags

创意工坊的标签，多个标签用英文逗号（`,`）分隔。标签可以随意取名。使用官方标签时，模组还会出现在创意工坊的对应分类里，玩家可以按分类找到它。

<LinkCard t="官方标签" u="https://docs.google.com/document/d/e/2PACX-1vR7MjQ_5hAmavFB8iMW6xm7vSYJg_g8I1s8KtvjBO-N_zNATnsmdmyQsmxQ8z9yEpZxNoc-TTdZm8so/pub"/>

例子： `<tags>General,QoL,Utility,My Fun Mods,Use With Caution</tags>` 

### description

模组的描述。游戏内的 Mod 查看器会显示它。首次上传时，它会成为创意工坊的描述。

之后的上传不会改变创意工坊的描述，请到创意工坊页面修改。

例子： `<description />` （留空，然后在创意工坊页面填写描述）

### builtin

保持 `false`。游戏不读取这个标签，不写也可以。

例子： `<builtin>false</builtin>`

### 可选: visibility

模组在创意工坊的可见性。可选值：
+ `Public`（公开）
+ `Unlisted`（不公开列出）
+ `Private`（私密）
+ `FriendsOnly`（仅好友可见）

不写这个标签，或者填了其他内容（包括大小写不一致）时，模组为 `Public`。每次上传都会重新设置可见性：如果你在创意工坊页面把模组设为私密，却没有写这个标签，下次更新时它会变回公开。

例子： `<visibility>Unlisted</visibility>`

### 可选: dependency

声明必须先于本模组加载的另一个模组。目标模组的 ID 写在 `id` **属性**里，写在标签之间的文本会被忽略。

```xml
<dependency id="some.required.mod" />
```

+ ID 不区分大小写。
+ 一个属性里用英文逗号（`,`）分隔多个 ID，表示**满足其中任意一个即可**：`<dependency id="mod.a,mod.b" />`
+ 需要**同时满足**多个依赖时，请重复书写该标签：
  ```xml
  <dependency id="mod.a" />
  <dependency id="mod.b" />
  ```
+ 被依赖的模组会自动排到你的模组前面，不需要再写 `loadAfter`。
+ 依赖未满足时，你的模组**不会被加载**，Mod 查看器会显示缺少的模组。

::: warning 不要依赖内置包
把内置包（`_Elona`、`_Lang_Chinese`、`_ModdingKit`、`Mod_Slot`）声明为依赖后，你的模组永远不会被加载。内置包总是先于其他模组加载，不需要声明。
:::

### 可选: incompatible

声明不能与本模组同时加载的模组，语法与 `dependency` 相同。

```xml
<incompatible id="some.other.mod" />
```

+ 两个模组中只要有一方声明即可。
+ 加载顺序在前的模组会被加载，另一方会被拦下，Mod 查看器会显示是被谁拦下的。
+ 互不兼容的两个模组之间的 `loadAfter` / `loadBefore` 不会生效。
+ 不能把内置包声明为不兼容。

### 可选: loadAfter / loadBefore

把你的模组排到另一个模组之后或之前。与 `dependency` 不同，它们不会阻止模组加载。

```xml
<loadAfter id="mod.that.loads.first" />
<loadBefore id="mod.that.loads.later" />
```

+ `id` 属性的写法与 `dependency` 相同：多个 ID 用英文逗号分隔，或重复书写标签。
+ 未安装的模组会被忽略。
+ 内置包不能作为目标。

## 上传与更新

现在你有了一个没有任何功能的空模组。启动 Elin，在标题画面打开 `Mod查看`，或者读取存档后打开 `Esc` > `工具` > `Mod查看`。你的模组位于 `Package` 文件夹，所以列表里它的名字前面带有 `[Local]`。

上传前，请保存并关闭所有正在使用模组文件的程序。例如，表格还在 Excel 里开着时，上传会失败。

点击你的模组，再点击 `发布`。这个按钮只在 `[Local]` 模组上出现，并且需要 Steam 在线。第一次上传时，游戏会要求你同意使用条款。随后请核对弹窗里的标题和 ID，并确认模组是你本人制作的。

如果模组还没有发布到创意工坊，它会被**发布**；如果已经发布，则会**更新**原有的物品。
![publish](./assets/publish.png)
