---
title: 投稿指南
author: DK
description: 如何为本 Wiki 撰写并提交文章。
date: 2024/11/26 11:00
tags: Wiki
---

# 投稿指南

教程、心得、笔记、模组点子、学习经历，或者其他你觉得值得分享给社区的内容，都可以投稿到这里。

本 Wiki 使用 [VitePress](https://github.com/vuejs/vitepress) 构建，通过 GitHub Pages 托管在 Elin Modding Resources 组织下。投稿需要一个 GitHub 账号。

<LinkCard t="Elin Modding Resources" u="https://github.com/Elin-Modding-Resources"/>

文章用 Markdown 或 HTML 编写，两者也可以混用。

## 搭建 Wiki 开发环境

有了开发环境，就能在提交前在本地预览页面。如果你不需要预览，只要安装 Git 或 GitHub Desktop 和代码编辑器，[克隆 Wiki](#克隆-wiki) 后直接看 [Wiki 目录结构](#wiki-目录结构)。

### 安装工具

在电脑上安装以下工具：
+ [Git](https://git-scm.com/downloads) 或 [GitHub Desktop](https://desktop.github.com/download/)
+ [Node.js](https://nodejs.org/en)，版本为 20.x（20.19 及以上），或 22.12 及以上
+ [pnpm](https://pnpm.io/installation)
+ 代码编辑器，例如 [Visual Studio Code](https://code.visualstudio.com/)

### GitHub Codespace

如果不想安装上面的工具，可以使用 GitHub Codespace。它是一个在线开发环境，已经带有这些工具。每个免费 GitHub 账号每月有 120 核心小时的额度，使用默认的 2 核机器大约能用 60 小时。

::: details 一键启动
打开 [Wiki 的仓库页面](https://github.com/Elin-Modding-Resources/Elin.Docs)，启动你的 codespace。
![codespace](./assets/codespace_click.png)
:::

### 克隆 Wiki

使用 GitHub Codespace 时跳过这一步。如果你没有写入权限，提交时 GitHub 会把 codespace 关联到你自己的 fork；终端里要求确认时输入 `y`。

如果你没有 Wiki 仓库的写入权限，先打开它的 [GitHub 页面](https://github.com/Elin-Modding-Resources/Elin.Docs)，点击 `Fork` 创建一份自己的副本。

然后用 GitHub Desktop，或在终端里用 Git，把仓库克隆到本地。如果克隆的是 fork，把网址中的 `Elin-Modding-Resources` 换成你的 GitHub 用户名：
```ps
git clone https://github.com/Elin-Modding-Resources/Elin.Docs.git
```

### 安装依赖

在仓库根目录用 `pnpm` 安装依赖：
```ps
pnpm i
```

### 启动本地站点

以开发模式启动本地站点：
```ps
pnpm docs:dev
```

打开终端里显示的网址即可查看站点。每次保存文件（`Ctrl+S`）后页面会自动刷新，但侧边栏不会：新增文章，修改文章的标题、日期，或编辑 `meta.json` 后，需要重启本地站点才能在侧边栏看到变化。

要停止本地站点，在终端中按 `Ctrl+C`。

## Wiki 目录结构

+ `.github`
+ `.vitepress`
+ `articles`（英文内容）
+ `diff`
+ `public`
+ `zh/articles`（中文内容）
+ `ja/articles`（日文内容）
+ `<其他文件>`

写文章只需要用到 `articles`、`zh/articles` 和 `ja/articles` 三个文件夹。其他文件夹用于站点本身，例如样式、Vue 组件和站点配置。

### 多语言支持

每种语言有各自的文件夹：
* `articles` 存放**英文**内容，英文是默认语言。
* `zh/articles` 存放**简体中文**内容。
* `ja/articles` 存放**日文**（日本語）内容。

每篇 `.md` 文章和 `assets` 里的每个文件，都必须在三个文件夹中同时存在，并且文件名和目录结构相同。否则读者无法把该页面切换到缺少文件的语言。

新建文章时，即使翻译还没完成，也要把所有新文件复制到另外两个文件夹的对应路径。

### 分类

`articles` 下的第一层文件夹就是左侧边栏显示的分类。它们以 `数字_名称` 的形式命名，例如 `1_About Wiki`，数字决定排列顺序。名称里没有下划线（`_`）的文件夹不会出现在侧边栏。

把文章放进合适的分类文件夹。如果没有合适的分类，可以新建一个文件夹。侧边栏默认显示去掉数字前缀的文件夹名，例如 `1_About Wiki` 显示为 `About Wiki`。要显示翻译后的名称，在该语言 `articles` 文件夹的 `meta.json` 里添加一项，键填完整的文件夹名，名称填在 `text` 字段里，例如 `"1_About Wiki": { "text": "关于 Wiki" }`。

要创建子分类，在分类文件夹里新建文件夹，再把文章放进去。子分类不需要数字前缀，翻译后的名称填在 `meta.json` 中所属分类的 `items` 字段里。

例如：

```txt
articles/
├─ 1_About Wiki/  (分类)
│  ├─ assets/
│  ├─ contributing.md
│  └─ external_guides.md
├─ 2_Getting Started/  (分类)
│  ├─ Script Mods/  (子分类)
│  │  ├─ assets/
│  │  ├─ script_mod.md
│  │  └─ ...
│  ├─ assets/
│  ├─ basic_mod.md
│  └─ ...
├─ 5_Elin API/  (分类)
├─ 10_Source Sheets/  (分类)
├─ ...
└─ meta.json
```

### 文章

每篇文章是一个 Markdown 文件（`.md`）。写新文章时，在分类文件夹里新建一个扩展名为 `.md` 的文件，图片放在同级的 `assets` 文件夹里。

### Frontmatter

Frontmatter 是文章的元数据，必须写在文件最开头，由若干 `key: value` 键值对组成，前后用三个连字符（`---`）包围。本页的 frontmatter 如下：
```md
---
title: 投稿指南
author: DK
description: 如何为本 Wiki 撰写并提交文章。
date: 2024/11/26 11:00
tags: Wiki
---

# 投稿指南
... 后面是正文
```

`title` 是侧边栏里显示的名称，`description` 是首页文章列表里显示的摘要。`date` 决定文章在分类内的顺序，从旧到新排列。

一篇文章可以有多个 `tags`（标签），用斜杠（`/`）分隔：
```md
tags: Hello/Just a Thought/Okay
```

显示效果如下：  
<span class="elin-tag mr-1.5" v-for="(tag, index) in ['Hello', 'Just a Thought', 'Okay']" :key="index">{{ tag }}</span>

### 格式与代码片段

常用的 Markdown 和 HTML 语法有：
```md
*斜体*
**粗体**
<u>下划线</u>
~~删除线~~
[链接文字](https://google.com)
![图片说明](./assets/image_name.png)
![图片说明](https://image_url)
```

代码片段用三个反引号（\`\`\`）包围，在开头的反引号后写上语言名称即可启用语法高亮：

<<< ./assets/code_block.md#snippet

VitePress 还支持提示块、表格等更多格式：

<LinkCard t="VitePress Markdown 扩展" u="https://vitepress.dev/zh/guide/markdown#markdown-extensions"/>

## 上传文章

1. 如果搭建了开发环境，运行 `pnpm docs:build`，确认站点能正常构建。链接指向不存在的页面时也会报错。
2. 用 Git 或 GitHub Desktop 提交改动并推送。
3. 如果你用的是 fork 或自己的分支，向 Wiki 仓库的 `master` 分支发起 pull request（合并请求）。

改动进入 `master` 后，Wiki 会自动构建并发布最新内容。

如果 Wiki 有任何问题，可以在 Elona Discord 上联系我 @freshcloth，或通过 GitHub 联系我。
