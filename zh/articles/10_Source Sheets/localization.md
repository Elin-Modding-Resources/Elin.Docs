---
title: Translation 翻译
author: DK,OVERLORD
description: 如何翻译自己或他人的模组。
date: 2026/7/4 00:00
tags: SourceSheet/Localization
---

# 源表翻译

源表默认有英文列和日文列，比如 `name` 与 `name_JP`、`aka` 与 `aka_JP`。其他语言的翻译写在 `SourceLocalization.json` 文件里。

源表应放入 `EN` 或 `JP` 文件夹。游戏也接受只有一份源表、放在 `CN` 里、`name` 列直接写中文的模组，但其他人会去 `EN` / `JP` 里找源表。

`SourceLocalization.json` 的优先级永远高于源表里的列，`EN` 和 `JP` 也不例外。如果某条文本在 json 里已经有了，改源表的 `name` 看不到变化。这时要同时修改 json，或者从 json 里删掉这一条，再重启游戏导出新文本。

## 为你的模组添加翻译

要为你的模组源表添加英语和日语以外的翻译：

1. 确保模组位于本地 `Package` 文件夹中，并且已启用。创意工坊副本不会自动导出。
2. 将游戏切换至目标语言，可翻译条目会立即导出。直接用目标语言启动游戏也可以。

这时，模组的 `LangMod/XX` 文件夹里会出现 `SourceLocalization.json` 文件（`XX` 是当前语言的代码，比如简体中文是 `CN`）。

编辑这个 `json` 文件即可翻译源表。要在游戏里看到改动，请重启游戏，或切换到其他语言再切回来。

> [!WARNING] 注意
> 启动游戏前，先检查 `json` 有没有语法错误，例如用[工具](#工具)一节的网站。如果游戏启动时读不了本地模组的这个文件，会用一份新导出的、未翻译的文件覆盖它。

> [!NOTE] 提示
> 剧情表（drama）和 `dialog.xlsx` 的翻译方法见[下方章节](#drama-and-dialog)。

> [!NOTE] 简体中文与繁体中文
> `CN` 和 `ZHTW` 中只有一个有 `SourceLocalization.json` 时，两种语言都会使用这个文件，游戏可能不会导出缺少的那个。要创建缺少的文件，请在 Mod 查看器里点击该模组，选择**导出本地化文本**。新文件里最初是已有文件的文本。

## 为他人的模组添加翻译 {#translating-other-mods}

### 发布翻译补丁模组

如果你想为其他模组提供翻译：

1. 把原模组复制到本地的 `Package` 文件夹（`<游戏安装目录>/Package`）。如果你订阅了它，也可以在 Mod 查看器里点击它，选择**转换为本地Package文件**。
2. 在 Mod 查看器里停用创意工坊的那一份，启用带 `[Local]` 前缀的本地副本。两个模组的 ID 相同时，游戏只加载其中一个。
3. 用目标语言重启游戏。

这时，本地副本的 `LangMod/XX` 文件夹里会出现 `SourceLocalization.json` 文件，编辑它即可翻译源表。如果模组已有 `CN` 或 `ZHTW` 翻译，另一种语言的文件没有出现，请看上文的说明。

剧情表和 `dialog.xlsx` 的翻译见[下方章节](#drama-and-dialog)。

完成翻译后，你可以：

- 将翻译文件发送给模组作者。
- 发布一个独立的翻译补丁模组，仅包含 `LangMod/XX/SourceLocalization.json`，**不要包含源表**。

补丁必须在原模组之后加载。两者含有同一语言的同一条文本时，游戏使用后加载的那一份。请在 `package.xml` 里用 `loadAfter` 声明原模组。

关于发布翻译补丁模组，请参阅[模组包](../2_Getting%20Started/basic_mod)。

### 更新翻译补丁模组

当原模组更新后：

1. 用原模组的最新版替换 `Package` 文件夹里的本地副本。
2. 将你已有的 `SourceLocalization.json` 放回本地副本的 `LangMod/XX` 文件夹。
3. 用该语言启动游戏。

游戏会向 `SourceLocalization.json` 中追加新增但尚未翻译的源表条目，并移除源表中已不存在的条目。

翻译完新增内容后，把文件复制到你的补丁模组里，再更新补丁。更新方法见[上传与更新](../2_Getting%20Started/basic_mod#上传与更新)。

> [!NOTE] 提示
> 剧情表和 `dialog.xlsx` 不会自动追加新增内容，需要手动比对并翻译。

## 翻译 drama 表和 `dialog.xlsx` {#drama-and-dialog}

剧情表与 `dialog.xlsx` 不是源表，也不使用 `json` 翻译，需要直接翻译对应的表格。

为你自己的模组添加翻译时，为每种语言添加一个文本列，例如中文是 `text_CN`。可以参考下面的 Tiny Mita 示例模组：

<LinkCard t="CWL 示例：Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />

更多信息见 [Chara 角色](../10_Source%20Sheets/character) 和 [Drama 剧情](../10_Source%20Sheets/drama)。

为他人的模组提供翻译：

1. 将原模组的剧情表与 `dialog.xlsx` 复制到补丁模组中目标语言文件夹的对应路径。例如 `LangMod/EN/Dialog/Drama/example.xlsx` 对应 `LangMod/CN/Dialog/Drama/example.xlsx`。
2. 新增目标语言的列，例如中文新增 `text_CN`，并翻译每一行。剧情表里没有 `id` 的行只显示 `text_JP`，要先给它填一个不重复的 `id`。
3. 保留原有的所有列，包括 `text_EN` 与 `text_JP`。没有翻译的行会显示 `text_EN`。在剧情表里，`text` 列有内容时会先显示 `text`。

## 扩展知识

### 强制覆盖已有 json 文件

::: details 点击展开

只有条目增加或减少时，游戏才会写入 `SourceLocalization.json`。如果需要重新写入整个文件，可以：

1. 将模组放入 `<游戏安装目录>/Package`。
2. 确保模组名称带有 `[Local]` 前缀，并确保模组已启用（蓝色文字）。
3. 将游戏切换至目标语言。
4. 点击模组，选择**导出本地化文本**。

<!-- 此按钮的中英日语版本：
导出本地化文本
Export texts for localization
ローカライゼーション用のテキストをエキスポート -->

![](./assets/localization_export_json.png)

游戏会重新生成 `LangMod/XX/SourceLocalization.json`。

> [!WARNING] 注意
> 已加载的翻译会被保留，但游戏上次读取该文件之后编辑的内容会丢失，请提前备份。

这个操作不会把条目恢复成源表里的文本。要恢复，请退出游戏，删除 `SourceLocalization.json`，再启动游戏。
:::

### 另一种方法翻译源表

::: details 点击展开
除了按上文的方法直接在 json 文件里翻译，你还可以先在源表里翻译，再导出为 json 文件。

先了解列的分组规则，以 `name_JP` 和 `name` 这一组为例：

+ 组中带 `_JP` 后缀的是日文列。
+ 组中无后缀的是英文列，但也可以当作翻译列使用。
+ `aka_JP` 与 `aka` 也是这样的一组。
+ 不在组中且无后缀的列是游戏数据，不要翻译。

以目标语言为中文为例：

1. 退出游戏。如果已有 `LangMod/CN/SourceLocalization.json`，先备份再删除。否则游戏会保留其中的条目，不会导出你在源表里写的翻译。
2. 把 `LangMod/EN` 或 `LangMod/JP` 文件夹中的源表复制到 `LangMod/CN` 中。
3. 翻译各组中无后缀的列。
4. 用中文启动游戏，翻译会导出到 `LangMod/CN/SourceLocalization.json`。
5. 删除刚才复制到 `LangMod/CN` 的源表。

模组里只需要有一份源表，放在 `EN` 或 `JP` 文件夹之一即可。翻译补丁不需要附带源表，原模组里已经有了。

这种方式适合在表格里手工翻译，上文[先导出 json 的方式](#translating-other-mods)更适合 AI 翻译。用 AI 翻译时，让它总结一份译名表，翻译[剧情表和 `dialog.xlsx`](#drama-and-dialog) 时也使用这份译名表。
:::

## 工具

如果你不用代码编辑器，可以用 [JSONLint](https://jsonlint.com/) 检查 JSON 格式是否正确。
