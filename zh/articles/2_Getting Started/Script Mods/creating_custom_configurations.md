---
title: 自定义配置
author: Discoded
description: 创建自定义配置项
date: 2024/12/1 01:00
tags: Guide/Script/Config
---

# 概述

玩家可以通过配置项调整模组的行为。BepInEx 会把配置项保存到文件，玩家也可以在游戏内的[模组配置页](../../5_Elin%20API/modconfig.md)上修改。

<LinkCard t="BepInEx：使用配置文件（英文）" u="https://docs.bepinex.dev/v6.0.0-pre.1/articles/dev_guide/plugin_tutorial/4_configuration.html"/>

## BaseUnityPlugin

添加 `using BepInEx.Configuration;`，然后在插件类中声明一个公开变量：

`public static ConfigEntry<bool> configTestName = null!;`

在 `Awake()` 函数中绑定它：

```c#
configTestName = Config.Bind(
    "General.Toggles", // 配置项所在的分节
    "configName", // 在 .cfg 中显示的名称
    true,  // 默认值
    "Config Description"); // 说明
```

如果插件到 `Start()` 才绑定第一个配置项，游戏就不会为它生成配置页。

本例使用 `bool`，配置项也可以是 `int` 或 `string`。配置变量的数量没有限制，可以按需声明多个。

完整代码：
```c#
using BepInEx;
using BepInEx.Configuration;
using HarmonyLib;

[BepInPlugin("username.test_mod", "testMod", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin
{
    public static ConfigEntry<bool> configTestName = null!;

    private void Awake()
    {
        configTestName = Config.Bind("General.Toggles",
                                    "configName",
                                    true,
                                    "Config Description");
        var harmony = new Harmony("username.test_mod");
        harmony.PatchAll();
    }
}
```

## 使用配置变量

在补丁类中，用 `ExamplePlugin.configTestName.Value` 读取配置项的值。下例中，配置项为 `true` 时无法使用“踢”这个动作：

```c#
using System;
using HarmonyLib;

[HarmonyPatch]
internal class KickPatch
{
    [HarmonyPrefix, HarmonyPatch(typeof(ActKick), nameof(ActKick.CanPerform), new Type[] { })]
    public static bool CanPerform(ActKick __instance)
    {
        bool theVariable = ExamplePlugin.configTestName.Value;
        if (theVariable) {
            return false;
        }
        return true;
    }
}
```

## 配置文件位置

配置文件位于 `Steam\steamapps\common\Elin\BepInEx\config`，以插件的 GUID 命名，本例为 `username.test_mod.cfg`。安装模组后首次运行游戏时会自动生成。

`username.test_mod.cfg`：
```TOML
## Settings file was created by plugin testMod v1.0.0
## Plugin GUID: username.test_mod

[General.Toggles]

## Config Description
# Setting type: Boolean
# Default value: true
configName = true
```
