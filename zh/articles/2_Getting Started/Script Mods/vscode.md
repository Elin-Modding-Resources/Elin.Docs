---
title: VSCode 专用说明
author: hi117
description: 使用 VSCode 开发模组时的专用步骤
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# VSCode 专用说明

推荐使用的 IDE 是 Rider，但也有人更喜欢 VSCode。本页说明如何配置 VSCode 来开发 Elin 模组。

## 扩展

以下扩展有助于在 VSCode 中开发 Elin 模组：

1. [C# for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=ms-dotnettools.csharp)：基本的 C# 支持
2. [Unity for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=VisualStudioToolsForUnity.vstuc)：用于调试运行中的代码

## 调试

VSCode 的调试步骤与 Rider 略有不同，也可以参考 [VSCode 官方的 Unity 文档](https://code.visualstudio.com/docs/other/unity)（英文）。

按照[调试插件](./debugging)中的说明，把 mono dll 替换为调试版。然后在项目文件夹中创建 `.vscode/launch.json` 文件，内容如下：

```json
{
  "configurations": [
    {
      "name": "Attach to Elin",
      "type": "vstuc",
      "request": "attach",
      "endPoint": "127.0.0.1:55555"
    }
  ]
}
```

要附加到运行中的 Elin，请打开“运行和调试”视图（Ctrl+Shift+D），选择 `Attach to Elin` 并开始调试（F5）。
