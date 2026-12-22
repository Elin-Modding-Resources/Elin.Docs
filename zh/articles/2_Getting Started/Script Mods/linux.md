---
title: 在 Linux 上构建模组
author: hi117
description: 在 Linux 上构建模组的说明
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# 在 Linux 上构建模组

::: warning BepInEx
游戏在 Linux 上通过 Proton 运行，默认不会加载 BepInEx 模组。要启用，请在 Steam 中为 Elin 添加以下启动选项：

```
WINEDLLOVERRIDES="winhttp=n,b" %command%
```

也可以[在游戏的 Proton 前缀中添加 `winhttp` 的 DLL 覆盖](https://docs.bepinex.dev/articles/advanced/proton_wine.html)（英文）。
:::

首先安装 Microsoft 发布的 Linux 版 .NET SDK。使用开源的 Mono 软件包构建会导致异常行为，甚至完全无法使用。在 Arch Linux 上，需要的软件包是 `extra/dotnet-sdk`。

之后按照与 Windows 上相同的方式编写模组。大多数 `.csproj` 文件都需要修改，因为 Linux 的路径分隔符是 `/` 而不是 `\`，游戏的安装位置也不同。使用[插件模板](./script_mod#c-项目)时，请把环境变量 `ElinGamePath` 设为 Elin 文件夹的路径，它的默认值只在 Windows 上有效。

运行 `dotnet build` 构建模组。使用插件模板时，文件会输出到 Elin 文件夹下的 `Package/Mod_<项目名>`。其他项目默认输出到项目文件夹下的 `bin/Debug/<目标框架>`，这时还需要按照[本地模组](../basic_mod.md)中的说明，把模组放到 Elin 能加载的位置。
