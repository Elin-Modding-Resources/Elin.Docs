---
title: Linux で Mod をビルドする
author: hi117
description: Linux で Mod をビルドする手順
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# Linux で Mod をビルドする

::: warning BepInEx
Linux では、ゲームは Proton を介して動作します。デフォルトでは BepInEx の Mod は読み込まれません。有効にするには、Steam で Elin の起動オプションに次の内容を追加します。

```
WINEDLLOVERRIDES="winhttp=n,b" %command%
```

[ゲームの Proton プレフィックスに `winhttp` の DLL オーバーライドを追加する方法](https://docs.bepinex.dev/articles/advanced/proton_wine.html)（英語）もあります。
:::

まず、Microsoft が公開している Linux 用の .NET SDK をインストールします。オープンソースの Mono パッケージでビルドすると、予期しない動作が起きたり、まったく動かなくなったりします。Arch Linux で必要なパッケージは `extra/dotnet-sdk` です。

その後は、Windows と同じように Mod のコードを書きます。ただし、Linux のパス区切り文字は `\` ではなく `/` で、ゲームのインストール先も異なるため、ほとんどの `.csproj` ファイルは修正が必要です。[プラグインテンプレート](./script_mod#c-プロジェクト)を使う場合は、環境変数 `ElinGamePath` に Elin フォルダのパスを設定してください。デフォルト値は Windows でしか使えません。

Mod をビルドするには、`dotnet build` を実行します。プラグインテンプレートを使っている場合、ファイルは Elin フォルダの `Package/Mod_<プロジェクト名>` に出力されます。それ以外のプロジェクトでは、デフォルトでプロジェクトフォルダの `bin/Debug/<ターゲットフレームワーク>` に出力されます。その場合は、[ローカル Mod](../basic_mod.md) の作成手順に従って、Elin が読み込める場所に Mod を配置してください。
