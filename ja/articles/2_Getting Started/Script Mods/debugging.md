---
title: プラグインのデバッグ
author: DK
description: 実行中のプラグインをデバッグする方法。
date: 2024/11/26 12:02
tags: Guide/Debugging/C#
---

# プラグインのデバッグ

このページでは、ゲームの実行中にプラグインの動作を調べる方法を 3 つ紹介します。デバッガでコードをステップ実行する方法、ゲーム内でオブジェクトを調べる方法、ログを出力する方法です。

## デバッガをアタッチする

Elin に付属しているリリース版の MonoBleedingEdge ランタイムを、デバッグ版に置き換える必要があります。

<a :href="withBase('/mono-2.0-bdwgc.dll')" download>mono-2.0-bdwgc.dll</a>

> Unity 2021.3.45f1-mbe 用のビルドです。現行バージョンの Elin で使えます。

ゲームを終了し、`Elin\MonoBleedingEdge\EmbedRuntime\mono-2.0-bdwgc.dll` をダウンロードしたファイルで置き換えます。

::: warning 先にバックアップを取る
置き換える前に、元のファイルをコピーしておいてください。
:::

Elin を起動し、デバッガを `127.0.0.1:55555` にアタッチします。Rider の場合は、`Run` > `Attach to Unity Process` を開き、`Add player address manually` をクリックして、このアドレスを入力します。
![port](./assets/port.png)

これで、プラグインのコードにブレークポイントを設定し、1 行ずつステップインやステップオーバーができるようになります。早い段階で実行されるコードのブレークポイントで停止させるには、Elin を起動する前にデバッガを開始してください。
![bp](./assets/breakpoint.png)

::: info ビルド構成
プラグインは Debug 構成でビルドし、生成された `.pdb` ファイルをプラグインの `.dll` と同じ場所に置いてください。PDB は portable 形式でなければなりません。プラグインテンプレートでは、この形式がデフォルトです。
:::

## Unity Explorer

Unity Explorer を使うと、Unity オブジェクトを含むすべての C# インスタンスを、ゲームの実行中に確認、変更できます。

<LinkCard t="Steam Workshop：Unity Explorer" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3364902496"/>

## 手動でログを出力する

どのプラグインにも `Logger` があり、ログを `Player.log` と BepInEx コンソールの両方に出力します。プロジェクト内のほかのコードからも使うには、static メソッドでラップします。

<<< ../assets/mod_entry.cs#logger_snippet

これで、プロジェクトのどこからでもログを出力できます。
```cs
MyElinMod.Log($"This is {114}th attempts!");
```

Unity の `Debug.Log` も使えます。この場合、`Player.log` にはプレフィックスなしで出力されます。

<script setup>
import { withBase } from 'vitepress'
</script>

