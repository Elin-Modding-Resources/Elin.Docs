---
title: カスタム設定
author: Discoded
description: 独自の設定項目を作成する方法
date: 2024/12/1 01:00
tags: Guide/Script/Config
---

# 概要

設定項目を用意すると、プレイヤーが Mod の動作を変更できるようになります。設定項目は BepInEx によってファイルに保存され、ゲーム内の [Mod 設定ページ](../../5_Elin%20API/modconfig.md)からも変更できます。

<LinkCard t="BepInEx：設定ファイルの使い方（英語）" u="https://docs.bepinex.dev/v6.0.0-pre.1/articles/dev_guide/plugin_tutorial/4_configuration.html"/>

## BaseUnityPlugin

`using BepInEx.Configuration;` を追加し、プラグインクラスに public 変数を宣言します。

`public static ConfigEntry<bool> configTestName = null!;`

`Awake()` 関数の中でバインドします。

```c#
configTestName = Config.Bind(
    "General.Toggles", // 設定項目が属するセクション
    "configName", // .cfg に表示される名前
    true,  // デフォルト値
    "Config Description"); // 説明
```

最初の設定項目を `Start()` でバインドすると、そのプラグインの設定ページはゲーム内に生成されません。

この例では `bool` を使っていますが、`int` や `string` も使えます。設定用の変数は、必要な数だけ宣言できます。

コード全体：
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

## 設定用の変数を使う

パッチクラスでは、`ExamplePlugin.configTestName.Value` で設定値を読み取ります。次の例では、設定値が `true` のとき、アクション「蹴る」が使えなくなります。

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

## 設定ファイルの場所

設定ファイルは `Steam\steamapps\common\Elin\BepInEx\config` にあります。ファイル名にはプラグインの GUID が使われ、この例では `username.test_mod.cfg` です。Mod を入れて初めてゲームを起動したときに生成されます。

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
