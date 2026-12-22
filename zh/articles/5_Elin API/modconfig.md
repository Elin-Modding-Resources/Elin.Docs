---
title: 模组配置页
author: DK
description: 用 BepInEx 配置项或自己的控件生成配置页
date: 2026/9/25 22:30
tags: API/Config/C#
---

# 模组配置页

带 BepInEx 插件的模组可以有自己的配置页，从 Mod 查看器里该模组那一行打开。游戏会根据插件在 `Awake()` 里用 `Config.Bind` 绑定的配置项自动生成页面。想自己排版，就实现 `IModConfig`。

![](./assets/modconfig_from_viewer.png)

生成的页面：

![](./assets/modconfig_auto.png)

配置项的类型决定它使用的控件：

| 配置项 | 控件 |
|-|-|
| `bool` | 开关 |
| 枚举，或带 `AcceptableValueList` 的任意类型 | 下拉框 |
| 带 `AcceptableValueRange` 的数值 | 滑条，数值也可以直接输入 |
| `KeyCode` | 按键设置按钮 |
| 其他类型，包括没有范围的数值 | 文本输入 |

范围的上限或下限超出 ±16,777,216 时，使用文本输入，不使用滑条。

## 自己排版：`IModConfig`

游戏不会为实现了 `IModConfig` 的插件自动生成页面。请在 `OnBuildConfig` 里用下面的方法搭建整个页面：

| 扩展（`using EModding;`） | 得到什么 |
|-|-|
| `note.AddAll(Config)` | 整个自动生成的页面，含分节 |
| `note.Add(entry)` | 一行：标签、按配置项类型选的控件、说明、重置按钮 |
| `note.AddSlider(entry, min, max, label = null)` | 一行从 `min` 到 `max` 的滑条，用于数值类型的配置项，忽略配置项自己声明的范围；返回这一行的 `Slider` |
| `note.AddDropdown(entry, values, label = null)` | 一行以 `values` 为选项的下拉框，适用于任何类型的配置项；返回的 `UIDropdown` 已绑定到配置项，不要再对它调用 `SetList`（自己的列表用 `note.AddDropdown(label)`） |

它们都直接读写配置项。这些方法在 `ElinModdingKit.dll` 里，[插件模板](../2_Getting%20Started/Script%20Mods/script_mod.md#c-项目)没有引用它。请在 `Directory.Build.props` 里和其他引用放在一起添加：

```xml
<Reference Include="$(ElinGamePath)\Package\_ModdingKit\ElinModdingKit.dll">
    <Private>False</Private>
</Reference>
```

要翻译分节名、标签（配置项的 `Key`）、说明和下拉选项，就在模组 `LangMod` 文件夹的 `General` 工作表中加行，`id` 填原字符串（见[新手指南：填表制作 Elin 模组](../2_Getting%20Started/sourcesheet_setup.md)）：

| id | filter | text_JP | text |
|-|-|-|-|
| ProtectionWeight | | 防御の重み | Protection weight |
| Score per point of PV. | | PV 1 点あたりのスコア | Score per point of PV. |

添加中文等其他语言译文的方法见[翻译](../10_Source%20Sheets/localization.md)。

没有对应的行时，`Key`、分节名和下拉选项会拆成单词显示（`ProtectionWeight` 显示为 `Protection Weight`），说明原样显示。

玩家修改后，值会立即写入配置项。如果插件只在 `Awake()` 里读取配置项，改动要重启后才生效，请在说明里写明。想立即生效，就订阅配置项的 `SettingChanged`。

页面每次打开都会重建，不要保存控件的引用。不是 `ConfigEntry` 的状态放在自己的字段里，在回调中读写。

```cs
using System.Collections.Generic;
using BepInEx;
using BepInEx.Configuration;
using EModding;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin, IModConfig {
	public ConfigEntry<bool> configEnabled = null!;
	public ConfigEntry<int> configCount = null!;
	public ConfigEntry<string> configPreset = null!;
	public string mode = "B", nickname = "hello";

	void Awake() {
		configEnabled = Config.Bind("General", "Enabled", true);
		configCount = Config.Bind("General", "Count", 5);
		configPreset = Config.Bind("General", "Preset", "b");
	}

	public void OnBuildConfig(UINote note) {
		note.AddHeader("General");
		note.Add(configEnabled);                         // 开关
		note.AddSlider(configCount, 0, 100, "How many"); // 滑条，不需要 AcceptableValueRange
		note.AddDropdown(configPreset, ["a", "b", "c"]); // 固定选项

		note.AddHeader("Advanced");

		// 不是 ConfigEntry 的值用普通的 UINote 方法
		List<string> modes = ["A", "B", "C"];
		var dd = note.AddDropdown("Mode");
		dd.SetList(modes.IndexOf(mode), modes, (m, i) => m, (i, m) => mode = m, false);
		note.AddText("Which mode to use.", FontColor.Passive);

		UIButton b = null!;
		b = note.AddButton("Name: " + nickname, () => Dialog.InputName("Name", nickname, (cancel, text) => {
			if (cancel) return;
			nickname = text;
			b.mainText.text = "Name: " + text;
		}, Dialog.InputType.Chat));

		note.AddTopic("Version", "1.0.0");
		note.AddButtonLink("Project page", "https://example.com/");
	}
}
```

要保留自动生成的页面并添加内容，先调用 `note.AddAll(Config);`。

![](./assets/modconfig_custom.png)

页面底部的重置按钮会重置 `Config` 里的所有配置项。想用它同时重置你自己的状态，就给模组包的 `onResetConfig` 追加委托：

```cs
// using System.IO;
void Start() {
	var pkg = ModUtil.FindFileProviderPackage(new FileInfo(Info.Location));
	if (pkg != null) {
		pkg.onResetConfig += () => mode = "B";
	}
}
```

## `UINote` 速查

| 方法 | 得到什么 |
|-|-|
| `AddHeader(string)` / `AddHeaderTopic(string)` | 分节标题（自动生成的页面用的就是它）/ 小标题 |
| `AddToggle(string label, bool isOn, Action<bool>)` | 开关，返回 `UIButton` |
| `AddSlider(float value, Func<float,string> action, float min = 0, float max = 1, bool isInt = false)` | 滑条，`action` 接收值并返回标签文字，返回 `Slider` |
| `AddDropdown(string label)` | 标签加下拉框，返回 `UIDropdown`，用 `SetList(index, list, getName, onChange, notify: false)` 填充选项 |
| `AddButton(string text, Action)` | 整行按钮，返回 `UIButton` |
| `AddText(string)` / `AddText(string, FontColor.Passive)` | 正文，自动换行 |
| `AddTopic(string label, string value)` | 标签在左，值在右 |
| `AddButtonLink(string text, string url)` | 链接 |
| `Space(int height)` | 空行 |
| `AddImage(Sprite)` / `AddPrefab(string path)` | 图片 / 游戏 `Resources` 里的 prefab，按路径加载 |
