---
title: 调试插件
author: DK
description: 在运行时调试插件的几种方法。
date: 2024/11/26 12:02
tags: Guide/Debugging/C#
---

# 调试插件

本页介绍三种在游戏运行时了解插件状况的方法：用调试器单步执行代码、在游戏中查看对象、输出日志。

## 附加调试器

需要用调试版的 MonoBleedingEdge 运行时替换 Elin 自带的发行版。

<a :href="withBase('/mono-2.0-bdwgc.dll')" download>mono-2.0-bdwgc.dll</a>

> 基于 Unity 2021.3.45f1-mbe 构建，用于当前版本的 Elin。

关闭游戏，然后用下载的文件替换 `Elin\MonoBleedingEdge\EmbedRuntime\mono-2.0-bdwgc.dll`。

::: warning 先备份
替换之前，请先备份原文件。
:::

启动 Elin，然后将调试器附加到 `127.0.0.1:55555`。使用 Rider 时，打开 `Run` > `Attach to Unity Process`，点击 `Add player address manually`，填入这个地址：
![port](./assets/port.png)

现在可以在插件代码中设置断点，并逐行步入或步过。如果要命中较早执行的代码中的断点，请先启动调试器，再启动 Elin。
![bp](./assets/breakpoint.png)

::: info 构建配置
使用 Debug 配置构建插件，并把生成的 `.pdb` 文件和插件的 `.dll` 放在一起。PDB 必须是 portable 格式，插件模板默认使用这种格式。
:::

## Unity Explorer

使用 Unity Explorer 可以在运行时查看和修改所有 C# 实例（包括 Unity 对象）。

<LinkCard t="Steam 创意工坊：Unity Explorer" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496"/>

## 手动输出日志

每个插件都自带一个 `Logger`，它会同时写入 `Player.log` 和 BepInEx 控制台。要在项目的其他代码中使用它，可以用静态方法封装：

<<< ../assets/mod_entry.cs#logger_snippet

之后就可以在项目的任何位置输出日志：
```cs
MyElinMod.Log($"This is {114}th attempts!");
```

也可以使用 Unity 的 `Debug.Log`，它写入 `Player.log` 时不带任何前缀。

<script setup>
import { withBase } from 'vitepress'
</script>

