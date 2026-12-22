---
title: 创建脚本模组项目
author: DK
description: 如何为 Elin 创建一个基础的 C# 脚本项目。
date: 2024/11/26 12:01
tags: Guide/Script
---

# 脚本模组

脚本模组是用 C# 编写的类库，由 BepInEx 加载到游戏中。制作脚本模组需要以下工具：

## 代码编辑器/IDE

任选一个：

+ [Visual Studio Code](https://code.visualstudio.com/)
+ [Visual Studio](https://visualstudio.microsoft.com/)
+ [JetBrains Rider](https://www.jetbrains.com/rider/)（非商业用途免费）

构建模组还需要安装 [.NET SDK](https://dotnet.microsoft.com/download)。下文的项目模板要求 10.0 或更高版本。

## 反编译器

修改游戏代码之前，要先找到该改的代码，这需要用 .NET 反编译器浏览游戏源码。只靠 IDE 自带的反编译功能不够，请从下面选一个安装：

+ [ILSpy](https://github.com/icsharpcode/ILSpy/releases)
+ [dnSpyEx](https://github.com/dnSpyEx/dnSpy)
+ [dotPeek](https://www.jetbrains.com/decompiler/)

使用 dnSpyEx 时，请关闭元数据标记（metadata token）和 RVA 的显示，这些信息用不到。

在反编译器中打开 `Elin/Elin_Data/Managed/Elin.dll`，并从同一文件夹加载它的依赖，之后就可以浏览游戏源码、搜索常量、分析引用。

## C# 项目

如果你已经熟悉 C# 和 BepInEx 或 Unity 模组开发，可以直接跳到[调试](./debugging)。

按照 README 安装模板、创建项目并构建：

<LinkCard t="Elin 插件模板" u="https://github.com/gottyduke/Elin.Plugins/blob/master/PluginTemplate/README.zh.md"/>

## 基础插件

脚本模组就是一个 BepInEx 插件，入口代码如下：

<<< ../assets/mod_entry.cs#plugin_snippet

`Guid` 不能与其他任何模组重复。这里用的是与 `package.xml` 中模组 ID 相同的值。

构建项目并启动游戏后，这条消息会出现在 BepInEx 控制台和 `%localappdata%low\Lafrontier\Elin\Player.log` 中。控制台默认关闭。

::: details 启用 BepInEx 控制台
打开 BepInEx 的配置文件 `Elin\BepInEx\config\BepInEx.cfg`，修改以下内容：
```ini
[Logging.Console]

## Enables showing a console for log output.
# Setting type: Boolean
# Default value: false
Enabled = true
```
:::

## 脚本事件

在插件类中添加以下方法，即可在游戏启动过程中执行代码。这里按调用顺序排列：

+ `void Awake()`：Unity 事件，插件加载后立即调用。大部分初始化操作都可以放在这里。
+ `void OnStartCore()`：Elin 事件，在**所有**插件加载之后、源表导入之前调用。依赖其他插件的代码放在这里。
+ `void Start()` 或 `IEnumerator Start()`：Unity 事件，在游戏和所有模组的源表导入之后调用。**不要**在这里或之后加载源表。
