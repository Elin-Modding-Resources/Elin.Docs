---
title: VSCode 向けの手順
author: hi117
description: VSCode で Mod を開発するときに役立つ手順
date: 2025/09/04 22:02
tags: Guide/VSCode/C#
---

# VSCode 向けの手順

推奨する IDE は Rider ですが、VSCode のほうが好みの人もいるでしょう。このページでは、Elin の Mod 開発に使えるように VSCode を設定する方法を説明します。

## 拡張機能

VSCode で Elin の Mod を開発するときは、次の拡張機能が役立ちます。

1. [C# for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=ms-dotnettools.csharp)：C# の基本的なサポート
2. [Unity for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=VisualStudioToolsForUnity.vstuc)：実行中のコードのデバッグ

## デバッグ

VSCode でのデバッグ手順は、Rider とは少し異なります。[VSCode 公式の Unity ドキュメント](https://code.visualstudio.com/docs/other/unity)（英語）も参照してください。

[プラグインのデバッグ](./debugging)の手順に従って、mono の DLL をデバッグ版に置き換えます。次に、プロジェクトフォルダに `.vscode/launch.json` を作成し、次の内容を記述します。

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

実行中の Elin にアタッチするには、「実行とデバッグ」ビュー（Ctrl+Shift+D）を開き、`Attach to Elin` を選択してデバッグを開始します（F5）。
