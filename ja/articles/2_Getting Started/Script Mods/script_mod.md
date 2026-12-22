---
title: スクリプト Mod プロジェクトの作成
author: DK
description: Elin 用の基本的な C# スクリプトプロジェクトを作成する方法。
date: 2024/11/26 12:01
tags: Guide/Script
---

# スクリプト Mod

スクリプト Mod は C# で書かれたクラスライブラリで、BepInEx によってゲームに読み込まれます。作成には次のツールが必要です。

## コードエディタ/IDE

次の中から 1 つ選びます。

+ [Visual Studio Code](https://code.visualstudio.com/)
+ [Visual Studio](https://visualstudio.microsoft.com/)
+ [JetBrains Rider](https://www.jetbrains.com/rider/)（非商用利用は無料）

Mod をビルドするには [.NET SDK](https://dotnet.microsoft.com/download) も必要です。後述のプロジェクトテンプレートには、バージョン 10.0 以降が必要です。

## デコンパイラ

ゲームのコードを変更するには、まず変更する箇所を見つける必要があります。.NET デコンパイラを使ってゲームのコードを調べてください。IDE に内蔵されたデコンパイル機能だけでは不十分なので、次のいずれかをインストールします。

+ [ILSpy](https://github.com/icsharpcode/ILSpy/releases)
+ [dnSpyEx](https://github.com/dnSpyEx/dnSpy)
+ [dotPeek](https://www.jetbrains.com/decompiler/)

dnSpyEx を使う場合は、メタデータトークン（metadata token）と RVA の表示をオフにしてください。これらの情報は使いません。

デコンパイラで `Elin/Elin_Data/Managed/Elin.dll` を開き、`Elin.dll` が依存する DLL も同じフォルダから読み込みます。これで、ゲームのソースコードの閲覧、定数の検索、使用箇所の解析ができるようになります。

## C# プロジェクト

C# と、BepInEx または Unity の Mod 開発に慣れている場合は、[プラグインのデバッグ](./debugging)まで読み飛ばしてかまいません。

README に従ってテンプレートをインストールし、プロジェクトを作成してビルドします。

<LinkCard t="Elin プラグインテンプレート" u="https://github.com/gottyduke/Elin.Plugins/blob/master/PluginTemplate/README.ja.md"/>

## 基本のプラグイン

スクリプト Mod は BepInEx プラグインです。エントリポイントは次のようになります。

<<< ../assets/mod_entry.cs#plugin_snippet

`Guid` は、ほかのどの Mod とも重複しない値にしてください。ここでは `package.xml` の Mod ID と同じ値を使っています。

プロジェクトをビルドしてゲームを起動すると、コード内のメッセージが BepInEx コンソールと `%localappdata%low\Lafrontier\Elin\Player.log` に出力されます。コンソールはデフォルトでは無効です。

::: details BepInEx コンソールを有効にする
BepInEx の設定ファイル `Elin\BepInEx\config\BepInEx.cfg` を開き、次の箇所を変更します。
```ini
[Logging.Console]

## Enables showing a console for log output.
# Setting type: Boolean
# Default value: false
Enabled = true
```
:::

## スクリプトイベント

次のメソッドをプラグインクラスに追加すると、ゲームの起動中にコードを実行できます。呼び出される順に並べています。

+ `void Awake()`：Unity のイベント。プラグインが読み込まれるとすぐに呼び出されます。初期化処理のほとんどはここで行えます。
+ `void OnStartCore()`：Elin のイベント。**すべての**プラグインが読み込まれた後、ソースシートがインポートされる前に呼び出されます。ほかのプラグインに依存するコードはここに書きます。
+ `void Start()` または `IEnumerator Start()`：Unity のイベント。ゲーム本体とすべての Mod のソースシートがインポートされた後に呼び出されます。このイベント以降では、ソースシートを**読み込まないでください**。
