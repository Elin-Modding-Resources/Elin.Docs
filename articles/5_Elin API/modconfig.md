---
title: Mod Config
author: DK
description: A config page built from BepInEx config entries or from your own widgets
date: 2026/9/25 22:30
tags: API/Config/C#
---

# Mod Config

A mod with a BepInEx plugin can have its own config page, opened from the mod's row in the Mod Viewer. The game generates the page from the entries your plugin binds with `Config.Bind` in `Awake()`. To lay the page out yourself, implement `IModConfig`.

![](./assets/modconfig_from_viewer.png)

The generated page:

![](./assets/modconfig_auto.png)

The type of an entry decides its widget:

| Entry | Widget |
|-|-|
| `bool` | toggle |
| enum, or any type with an `AcceptableValueList` | dropdown |
| number with an `AcceptableValueRange` | slider with an editable value |
| `KeyCode` | key binding button |
| any other type, including numbers without a range | text input |

A range with a limit beyond ±16,777,216 gets a text input instead of a slider.

## Your own layout: `IModConfig`

A plugin that implements `IModConfig` gets no generated page. Build the whole page in `OnBuildConfig` with these methods:

| Extension (`using EModding;`) | What you get |
|-|-|
| `note.AddAll(Config)` | the whole generated page, sections included |
| `note.Add(entry)` | one row: label, a widget chosen by the entry type, the description and a reset button |
| `note.AddSlider(entry, min, max, label = null)` | a row with a slider from `min` to `max`, for a numeric entry; ignores the range the entry declares; returns its `Slider` |
| `note.AddDropdown(entry, values, label = null)` | a row with a dropdown over `values`, for any entry type; returns its `UIDropdown`, which is already bound to the entry, so do not call `SetList` on it (use `note.AddDropdown(label)` for a list of your own) |

All of them read and write the entry directly. They are in `ElinModdingKit.dll`, which the [plugin template](../2_Getting%20Started/Script%20Mods/script_mod.md#c-project) does not reference. Add it next to the other references in `Directory.Build.props`:

```xml
<Reference Include="$(ElinGamePath)\Package\_ModdingKit\ElinModdingKit.dll">
    <Private>False</Private>
</Reference>
```

To translate section names, labels (the entry `Key`), descriptions and dropdown choices, add rows to the `General` sheet in your mod's `LangMod` folder, with the original string as the `id` (see [Basic Elin Sheet Modding and You](../2_Getting%20Started/sourcesheet_setup.md)):

| id | filter | text_JP | text |
|-|-|-|-|
| ProtectionWeight | | 防御の重み | Protection weight |
| Score per point of PV. | | PV 1 点あたりのスコア | Score per point of PV. |

For languages other than English and Japanese, see [Translation](../10_Source%20Sheets/localization.md).

Without a matching row, keys, section names and choices are split into words (`ProtectionWeight` is shown as `Protection Weight`) and descriptions are shown as written.

Changes are written to the entry as soon as the player makes them. If your plugin reads an entry only in `Awake()`, the change takes effect after a restart, so say so in the description. To apply it at once, subscribe to the entry's `SettingChanged`.

The page is rebuilt each time it opens, so do not keep references to its widgets. Keep state that is not a `ConfigEntry` in your own fields, and read or write it in the callbacks.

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
		note.Add(configEnabled);                         // toggle
		note.AddSlider(configCount, 0, 100, "How many"); // slider, no AcceptableValueRange needed
		note.AddDropdown(configPreset, ["a", "b", "c"]); // fixed choices

		note.AddHeader("Advanced");

		// values that are not a ConfigEntry use the plain UINote methods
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

To keep the generated page and add to it, call `note.AddAll(Config);` first.

![](./assets/modconfig_custom.png)

The reset button at the bottom of the page resets every entry in `Config`. To reset your own state with it as well, add a delegate to the package's `onResetConfig`:

```cs
// using System.IO;
void Start() {
	var pkg = ModUtil.FindFileProviderPackage(new FileInfo(Info.Location));
	if (pkg != null) {
		pkg.onResetConfig += () => mode = "B";
	}
}
```

## `UINote` cheat sheet

| Method | What you get |
|-|-|
| `AddHeader(string)` / `AddHeaderTopic(string)` | section header (the one the generated page uses) / small heading |
| `AddToggle(string label, bool isOn, Action<bool>)` | toggle; returns `UIButton` |
| `AddSlider(float value, Func<float,string> action, float min = 0, float max = 1, bool isInt = false)` | slider; `action` receives the value and returns the label text; returns `Slider` |
| `AddDropdown(string label)` | label and dropdown; returns `UIDropdown`, filled with `SetList(index, list, getName, onChange, notify: false)` |
| `AddButton(string text, Action)` | full-width button; returns `UIButton` |
| `AddText(string)` / `AddText(string, FontColor.Passive)` | body text that wraps |
| `AddTopic(string label, string value)` | label on the left, value on the right |
| `AddButtonLink(string text, string url)` | link |
| `Space(int height)` | empty row |
| `AddImage(Sprite)` / `AddPrefab(string path)` | image / a prefab from the game's `Resources`, by path |
