---
title: VSCode Specific Instructions
author: hi117
description: Specific steps that are helpful for VSCode development
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# VSCode Specific Stuff

Rider is the recommended IDE, but some might prefer VSCode. These instructions help you set up VSCode for Elin development.

## Extensions

The following extensions aid in developing mods for Elin on VSCode:

1. [C# for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=ms-dotnettools.csharp) - basic C# support
2. [Unity for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=VisualStudioToolsForUnity.vstuc) - enables debugging running code

## Debugging

Debugging in VSCode differs slightly from Rider. See also the [official VSCode documentation for Unity](https://code.visualstudio.com/docs/other/unity).

Follow the instructions in [debugging](./debugging) to replace the mono dll with the debug version. Then create the following `.vscode/launch.json` file in your project folder:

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

To attach to a running instance of Elin, open the Run and Debug view (Ctrl+Shift+D), select `Attach to Elin` and start debugging (F5).
