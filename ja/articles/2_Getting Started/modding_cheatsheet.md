---
title: Modding チートシート
author: Drakeny
description: Mod 制作者向けの、ファイルの場所、ソースシートのリンク、よく使う操作のまとめ。
date: 2024/12/8 2:53
tags: Cheatsheet
---

# チートシート

このページの `<ElinGamePath>` は、Steam で Elin を右クリックし、`プロパティ` > `インストール済みファイル` > `参照...` をクリックすると開くフォルダを指します。

## ファイルの場所

### ゲームログ（Player.log）

> [!Important] %localappdata%low/Lafrontier/Elin/Player.log
> このフォルダは、ゲーム内の `Esc` > `設定` > `その他` > `エラーログを開く` からも開けます。
>
> Player.log を求められたら、テキストをコピーするのではなく、ファイル全体を送ってください。

### グラフィックアセット

#### PCC 関連

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Actor/PCC
> 主人公のドット絵（PCC）を構成するパーツです。

#### オブジェクト/キャラクター/ブロックなどのスプライト {#sprites}

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Texture
> ゲーム内のすべてのスプライトシートは、`Esc` > `ツール` > `テクスチャビューアー` で見られます。スプライトにカーソルを合わせると、`objC_2115` のようにスプライトシート名とタイル番号が表示されます。
>
> Elin 本体のキャラクターの場合、タイル番号は `Chara` シートの `tiles` 列の値です。

#### ポートレート {#portrait}

<!-- prettier-ignore -->
> [!Important] &lt;ElinGamePath&gt;/Package/_Elona/Portrait

### ゲームデータ

Elin のゲームデータの大部分は、**ソースシート**に記録されています。

ソースシートの詳しい説明は、メニューの `ソースシート` セクションを参照してください。

#### Source Game

> [!Important] 次のシートを含みます：
> `Element`、`Calc`、`Stat`、`Check`、`Faction`、`Religion`、`Zone`、`ZoneAffix`、`Quest`、`Area`、`HomeResource`、`Research`、`Person`。
> <LinkCard t="SourceGame.xlsx" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_"/>

#### Source Chara

> [!Important] 次のシートを含みます：
> `Chara`、`CharaText`、`Tactics`、`Race`、`Job`、`Hobby`。
> <LinkCard t="SourceChara.xlsx" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn"/>

#### Source Card

> [!Important] 次のシートを含みます：
> `Thing`、`ThingV`、`Food`、`Recipe`、`SpawnList`、`Category`、`Collectible`、`KeyItem`。
> <LinkCard t="SourceCard.xlsx" u="https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z"/>

#### Source Block

> [!Important] 次のシートを含みます：
> `GlobalTile`、`Block`、`Floor`、`Obj`、`Deco`、`CellEffect`、`Material`。
> <LinkCard t="SourceBlock.xlsx" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v"/>

#### ソースシートを手動でエクスポートする方法

現在のバージョンのソースシートのデータは、ゲームから CSV ファイルとしてエクスポートできます。

1. Steam で Elin を右クリックし、`プロパティ` をクリックします。
2. `起動オプション` に `-exportsource` と入力します。
3. ゲームを起動します。CSV ファイルが `<ElinGamePath>/SourceExport/<ゲームのバージョン>` に出力されます。

出力されるデータには、有効になっている Mod が追加した行も含まれます。本体のデータだけが必要な場合は、先にすべての Mod を無効にして、ゲームを再起動してください。[Modビューアー](#modビューアー)の `すべてチェック解除` を使うと、一度に無効にできます。

::: details トラブルシューティング
エクスポートに失敗した場合は、すべての Mod を無効にしてゲームを再起動してください。

Excel で文字化けする場合は、[Excel で CSV UTF-8 ファイルを正しく開く](https://support.microsoft.com/ja-JP/excel/opening-csv-utf-8-files-correctly-in-excel)を参照してください。
:::

### Mod ファイル

#### Modビューアー

> [!Important] Esc > ツール > Modビューアー
> タイトル画面からも開けます。
>
> Mod をクリックし、`エクスプローラで開く` をクリックすると、その Mod のファイルを確認できます。
>
> 名前の前に `[Local]` が付いている Mod は、`<ElinGamePath>/Package` にあるローカル Mod です。
>
> Workshop でサブスクライブした Mod は、同じ Steam ライブラリの `steamapps/workshop/content/2135150` にあります。

## よく使う操作

### ポートレートの追加・置換

> [!Important] 新しいポートレートを追加する場合：
> Mod フォルダに `Portrait` というサブフォルダを作成し、ポートレート画像を入れます。ファイル名は命名規則に従う必要があります。
>
> <LinkCard t="ポートレート" u="/ja/articles/15_Texture%20Mods/portraits" />

> [!Important] 既存のポートレートを置換する場合：
> Mod フォルダに `Portrait` というサブフォルダを作成し、置換したいポートレートと同じファイル名の画像を入れます。
>
> たとえば、`Portrait/UN_adv_gaki.png` は冒険者「牙姫」のポートレートを置換します。

### スプライトの置換

スプライトは、キャラクター、アイテム、マップのタイルを描画するための小さな画像です。

> [!Important] 自分のゲームでスプライトを置換する場合：
> 1. `Esc` > `ツール` > `テクスチャビューアー` を開きます。中クリックでズームし、左ボタンを押したままドラッグすると表示位置を動かせます。
> 2. 目的のスプライトを探し、名前をメモします。たとえば、冒険者「牙姫」は `objC_2115` です。
> 3. 新しい画像のファイル名を `objC_2115.png` にし、フォルダからゲームウィンドウにドラッグ＆ドロップします。
>
> 元の画像を加工したい場合は、スプライトをクリックして `差し替え作成` を選びます。画像が `%localappdata%low/Lafrontier/Elin/User/Texture Replace` に保存され、そこで編集できます。

> [!Important] 自分の Mod でスプライトを置換する場合：
> Mod フォルダに `Texture Replace` というサブフォルダを作成し、画像を入れます。ファイル名には、置換したいスプライトのスプライトシート名とタイル番号を使います。どちらも[テクスチャビューアー](#sprites)で確認できます。
>
> たとえば、`Texture Replace/objC_2115.png` は冒険者「牙姫」のスプライトを置換します。

詳しい内容は、メニューの `テクスチャ Mod` セクションを参照してください。 <!--Menu=总目录=メニュー。Texture Mods=贴图模组=テクスチャ Mod-->

### ゲームと Mod の強制アップデート

自動アップデートを有効にしていても、Steam が Mod を更新しなかったり、更新時にファイルが不足したりして、バグの原因になることがあります。**ゲームファイルの整合性を確認**すると、Elin と Mod を強制的にアップデートできます。

1. ゲームを終了します。
2. Steam で Elin を右クリックし、`プロパティ` > `インストール済みファイル` > `ゲームファイルの整合性を確認` をクリックします。
3. プログレスバーが最後まで進むのを待ちます。

奇妙なバグが発生したら、まずこの方法を試してください。

### Mod の作成

Mod フォルダの作成、`package.xml` の記入、Mod のアップロードの手順は、[Elin Mod パッケージ](./basic_mod)を参照してください。同じページで、ブラウザで動く Elin の Mod エディタ [ModMaker](https://modmaker.elin-modding.net/) も紹介しています。

ソースシートを手動で記入する方法は、[Elin シート Mod 制作の基本](./sourcesheet_setup)と、メニューの `ソースシート Mod の作成` セクションを参照してください。
