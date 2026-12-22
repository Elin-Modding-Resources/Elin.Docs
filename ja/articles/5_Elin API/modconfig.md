---
title: Mod 設定ページ
author: DK
description: BepInEx の設定項目や自作のウィジェットから設定ページを作る方法
date: 2026/9/25 22:30
tags: API/Config/C#
---

# Mod 設定ページ

BepInEx プラグインを含む Mod は、独自の設定ページを持てます。設定ページは、Modビューアーにあるその Mod の行から開きます。ページの内容は、プラグインが `Awake()` の中で `Config.Bind` を使ってバインドした設定項目から自動生成されます。レイアウトを自分で決める場合は、`IModConfig` を実装します。

![](./assets/modconfig_from_viewer.png)

生成されたページ：

![](./assets/modconfig_auto.png)

使われるウィジェットは、設定項目の型によって決まります。

| 設定項目 | ウィジェット |
|-|-|
| `bool` | トグル |
| 列挙型、または `AcceptableValueList` を指定した任意の型 | ドロップダウン |
| `AcceptableValueRange` を指定した数値 | スライダー（数値を直接入力することも可能） |
| `KeyCode` | キー設定ボタン |
| そのほかの型（範囲を指定していない数値を含む） | テキスト入力 |

指定した範囲の上限または下限が ±16,777,216 の外にある場合は、スライダーではなくテキスト入力になります。

## 自分でレイアウトする：`IModConfig`

`IModConfig` を実装したプラグインでは、ページは自動生成されません。`OnBuildConfig` の中で、次のメソッドを使ってページ全体を組み立てます。

| 拡張メソッド（`using EModding;`） | 得られるもの |
|-|-|
| `note.AddAll(Config)` | 自動生成されるページ全体（セクションを含む） |
| `note.Add(entry)` | 1 行分の表示：ラベル、設定項目の型に応じたウィジェット、説明、リセットボタン |
| `note.AddSlider(entry, min, max, label = null)` | `min` から `max` までのスライダーが付いた行。数値型の設定項目に使う。設定項目側で宣言した範囲は無視される。この行の `Slider` を返す |
| `note.AddDropdown(entry, values, label = null)` | `values` を選択肢とするドロップダウンが付いた行。どの型の設定項目にも使える。返される `UIDropdown` は設定項目にバインド済みなので、`SetList` を呼び出さないこと（独自のリストには `note.AddDropdown(label)` を使う） |

どのメソッドも、設定項目を直接読み書きします。これらのメソッドは `ElinModdingKit.dll` にありますが、[プラグインテンプレート](../2_Getting%20Started/Script%20Mods/script_mod.md#c-プロジェクト)はこの DLL を参照していません。`Directory.Build.props` にあるほかの参照と並べて、次の参照を追加してください。

```xml
<Reference Include="$(ElinGamePath)\Package\_ModdingKit\ElinModdingKit.dll">
    <Private>False</Private>
</Reference>
```

セクション名、ラベル（設定項目の `Key`）、説明、ドロップダウンの選択肢を翻訳するには、Mod の `LangMod` フォルダにある `General` シートに行を追加し、`id` に元の文字列を入れます（[Elin シート Mod 制作の基本](../2_Getting%20Started/sourcesheet_setup.md)を参照）。

| id | filter | text_JP | text |
|-|-|-|-|
| ProtectionWeight | | 防御の重み | Protection weight |
| Score per point of PV. | | PV 1 点あたりのスコア | Score per point of PV. |

英語と日本語以外の言語に翻訳する方法は、[翻訳](../10_Source%20Sheets/localization.md)を参照してください。

対応する行がない場合、`Key`、セクション名、選択肢は単語ごとに区切って表示され（`ProtectionWeight` は `Protection Weight` になります）、説明はそのまま表示されます。

プレイヤーが値を変更すると、設定項目にすぐ書き込まれます。プラグインが `Awake()` でしか設定項目を読み取らない場合、変更は再起動後に反映されるので、説明にその旨を書いてください。すぐに反映させるには、設定項目の `SettingChanged` イベントを購読します。

ページは開くたびに作り直されるので、ウィジェットへの参照を保持しないでください。`ConfigEntry` ではない状態は自分のフィールドに持ち、コールバックの中で読み書きします。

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
		note.Add(configEnabled);                         // トグル
		note.AddSlider(configCount, 0, 100, "How many"); // スライダー。AcceptableValueRange は不要
		note.AddDropdown(configPreset, ["a", "b", "c"]); // 固定の選択肢

		note.AddHeader("Advanced");

		// ConfigEntry ではない値には、通常の UINote のメソッドを使う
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

自動生成されるページを残したまま内容を追加するには、最初に `note.AddAll(Config);` を呼び出します。

![](./assets/modconfig_custom.png)

ページの一番下にあるリセットボタンは、`Config` のすべての設定項目をリセットします。同じボタンで独自の状態もリセットするには、Mod パッケージの `onResetConfig` にデリゲートを追加します。

```cs
// using System.IO;
void Start() {
	var pkg = ModUtil.FindFileProviderPackage(new FileInfo(Info.Location));
	if (pkg != null) {
		pkg.onResetConfig += () => mode = "B";
	}
}
```

## `UINote` 早見表

| メソッド | 得られるもの |
|-|-|
| `AddHeader(string)` / `AddHeaderTopic(string)` | セクションの見出し（自動生成されるページと同じもの）/ 小見出し |
| `AddToggle(string label, bool isOn, Action<bool>)` | トグル。`UIButton` を返す |
| `AddSlider(float value, Func<float,string> action, float min = 0, float max = 1, bool isInt = false)` | スライダー。`action` は値を受け取り、ラベルの文字列を返す。`Slider` を返す |
| `AddDropdown(string label)` | ラベルとドロップダウン。`UIDropdown` を返す。選択肢は `SetList(index, list, getName, onChange, notify: false)` で設定する |
| `AddButton(string text, Action)` | 横幅いっぱいのボタン。`UIButton` を返す |
| `AddText(string)` / `AddText(string, FontColor.Passive)` | 本文。自動で折り返される |
| `AddTopic(string label, string value)` | 左にラベル、右に値 |
| `AddButtonLink(string text, string url)` | リンク |
| `Space(int height)` | 空行 |
| `AddImage(Sprite)` / `AddPrefab(string path)` | 画像 / ゲームの `Resources` にあるプレハブ（パスで指定） |
