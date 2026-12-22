---
title: Elin Mod パッケージの基本
author: DK
description: Elin の Mod フォルダの中身、package.xml の各項目の書き方、Mod のアップロード手順。
date: 2024/11/6 12:00
tags: Guide/Mod
---

# Elin Mod パッケージ

このページでは、基本的なサンプル Mod を作成し、Steam Workshop にアップロードするまでの手順を紹介します。

<ModMakerTip kind="package"/>

ModMaker はブラウザで動作し、デスクトップ版の Chrome か Edge が必要です。既存の Mod を開くこともできます。編集できるものは次のとおりです。
+ キャラクター、種族、職業、セリフ、ドラマ
+ アイテム、食べ物、レシピ、信仰、エレメント
+ 素材、タイル（Block、Floor、Obj）、ゾーン
+ スプライト、ポートレート、`.pref` ファイル、各言語のテキスト

ModMaker に問題がある場合や、必要な機能がない場合は、ソースシートを手動で記入してください。詳しくは [Elin シート Mod 制作の基本](./sourcesheet_setup)を参照してください。

## Mod フォルダ

開発中の Mod は `<ElinGamePath>/Package/<ModName>` に置きます。

`<ElinGamePath>` の場所を調べるには、Steam ライブラリで Elin を右クリックし、`プロパティ` > `インストール済みファイル` を開きます。
![browse local](./assets/browse.png)

`参照...` をクリックし、`Package` フォルダを開きます。ローカル Mod は、Elin 本体のコアファイルと同じこのフォルダに置きます。Mod 用の新しいフォルダを作成し、Mod のファイルはすべてその中に入れてください。
![new folder](./assets/new_mod.png)

## ファイル拡張子を表示する

Windows のデフォルト設定では、ファイルの拡張子が表示されません。このままでは以降の手順でファイル名を正しく変更できないため、拡張子を表示する設定に変えてください。

::: details Windows 10
+ `Win` + `E` を押してエクスプローラーを開きます。
+ `表示` タブをクリックします。
+ `ファイル名拡張子` にチェックを入れます。
:::

::: details Windows 11
+ `Win` + `E` を押してエクスプローラーを開きます。
+ `表示` ドロップダウンをクリックします。
+ `表示` をクリックし、`ファイル名拡張子` にチェックを入れます。
:::

この設定は、`フォルダー オプション` ウィンドウでも変更できます。エクスプローラーで、Windows 10 では `表示` タブの `オプション`、Windows 11 では `...` > `オプション` をクリックすると、このウィンドウが開きます。`表示` タブに切り替え、`登録されている拡張子は表示しない` のチェックを外して、`OK` をクリックします。次の画像は英語版の Windows のもので、この項目は `Hide extensions for known file types` と表示されています。
![unhide ext](./assets/unhide_ext.png)

## プレビュー画像 / サムネイル（preview.jpg）

プレビュー画像は、Workshop ページのサムネイルになります。`preview.jpg` という名前で Mod フォルダに置いてください。サイズは 1MB 未満に抑えてください。超えるとアップロードに失敗することがあります。
![preview](./assets/preview.png)

## package.xml を作成する

`package.xml` は Mod の情報を記述するファイルです。Mod フォルダに新しいテキストファイルを作成し、**ファイル名と拡張子の両方**を変更して `package.xml` にします。
![package file](./assets/package_file.png)

ブラウザではなくテキストエディタで開き、次の内容を入力します。
```xml
<?xml version="1.0" encoding="utf-8"?>
<Meta>
  <title>My Elin Mod</title>
  <id>my.veryunique.modid</id>
  <author>Me</author>
  <loadPriority>100</loadPriority>
  <version>0.23.50</version>
  <tags></tags>
  <description>
  </description>
  <builtin>false</builtin>
</Meta>
```

`<id>` と `</id>` は 2 つで 1 組のタグです。値はその間に書き、タグは両方とも残してください。テキスト中の `&` は `&amp;`、`<` は `&lt;` と書きます。ファイルを解析できない場合、ゲームはエラーを表示し、修正するまで起動しません。

### title

Mod のタイトルです。初めてアップロードするときに、Workshop のタイトルとしても使われます。

あとから変更しても、変わるのはゲーム内の Modビューアーに表示される名前だけです。Workshop のタイトルは、Workshop ページで変更してください。

例：`<title>My Elin Mod</title>`

### id

Mod を識別するための一意の ID です。ほかの Mod と重複しにくいものにしてください。同じ ID の Mod が 2 つインストールされている場合、ゲームは片方しか読み込みません。ID のない Mod は読み込まれず、Modビューアーにも表示されません。

例：`<id>my.veryunique.modid</id>`

::: danger Mod 更新時の注意
公開後は Mod の **`id`** を変更しないでください。大文字と小文字を変えるだけでもいけません。ゲームはこの ID を使って Workshop のアイテムを探すため、ID を変えると新しい Mod としてアップロードされます。自分が公開した別の Mod の ID を使うと、その Mod が上書きされます。
:::

### author

作者名です。自由に書けます。

例：`<author>Me, Myself, and I</author>`

### loadPriority

デフォルトの読み込み順です。値の小さい Mod から先に読み込まれます。`-999` から `999` までの整数を入力してください。整数以外を書くと、デフォルト値の `100` として扱われます。

`loadPriority` が有効なのは、Mod が `loadorder.txt` に記録されるまでです。このファイルは、Modビューアーを閉じたときや、Modビューアーで何かを変更したときに書き込まれます。記録されたあとは保存された順番が優先され、`loadPriority` を変更しても効果はありません。順番を変えるには、Modビューアーで並べ替えてください。まだ記録されていない Mod は、記録済みのすべての Mod より後に読み込まれます。

例：`<loadPriority>100</loadPriority>`

### version

Mod の動作を最後に確認した Elin のバージョンです。EA 23.212 なら `0.23.212` と書きます。頻繁に更新する必要はありません。

ゲームのアップデートで Mod の仕組みが大きく変わると、そのアップデートより古い `version` の Mod は読み込まれなくなり、必要なバージョンが Modビューアーに表示されます。

::: warning
これは自分の Mod のバージョンでは**ありません**。ゲーム本体のバージョンを書いてください。
:::

例：`<version>0.23.212</version>`

### tags

Workshop のタグです。複数のタグは半角カンマ（`,`）で区切ります。タグは自由に付けられます。公式タグを使うと、Mod が Workshop の対応するカテゴリにも表示され、プレイヤーがカテゴリから探せるようになります。

<LinkCard t="公式タグ一覧" u="https://docs.google.com/document/d/e/2PACX-1vR7MjQ_5hAmavFB8iMW6xm7vSYJg_g8I1s8KtvjBO-N_zNATnsmdmyQsmxQ8z9yEpZxNoc-TTdZm8so/pub"/>

例：`<tags>General,QoL,Utility,My Fun Mods,Use With Caution</tags>`

### description

Mod の説明文です。ゲーム内の Modビューアーに表示されます。初めてアップロードするときに、Workshop の説明文としても使われます。

2 回目以降のアップロードでは、Workshop の説明文は変わりません。Workshop ページで編集してください。

例：`<description />`（空にしておき、説明文は Workshop ページで書きます）

### builtin

`false` のままにしてください。ゲームはこのタグを読み取らないので、省略してもかまいません。

例：`<builtin>false</builtin>`

### オプション: visibility

Workshop での Mod の公開範囲です。次の値を指定できます。
+ `Public`（公開）
+ `Unlisted`（一覧に表示しない）
+ `Private`（非公開）
+ `FriendsOnly`（フレンドのみ）

このタグを省略した場合や、ほかの値を書いた場合は `Public` になります。大文字と小文字が違うだけでも、ほかの値として扱われます。公開範囲はアップロードのたびに設定し直されます。Workshop ページで Mod を非公開にしても、このタグがなければ、次の更新で公開に戻ります。

例：`<visibility>Unlisted</visibility>`

### オプション: dependency

自分の Mod より先に読み込む必要がある Mod を宣言します。対象の Mod の ID は `id` **属性**に書きます。タグの間に書いたテキストは無視されます。

```xml
<dependency id="some.required.mod" />
```

+ 大文字と小文字は区別されません。
+ 1 つの属性に複数の ID を半角カンマ（`,`）で区切って書くと、**いずれか 1 つ**があれば条件を満たします。例：`<dependency id="mod.a,mod.b" />`
+ **すべて**必要な場合は、タグを繰り返し書きます。
  ```xml
  <dependency id="mod.a" />
  <dependency id="mod.b" />
  ```
+ 対象の Mod は自動的に自分の Mod より前に並ぶため、`loadAfter` を書く必要はありません。
+ 条件を満たしていない場合、自分の Mod は**読み込まれません**。不足している Mod は Modビューアーに表示されます。

::: warning 組み込みパッケージを依存先にしない
組み込みパッケージ（`_Elona`、`_Lang_Chinese`、`_ModdingKit`、`Mod_Slot`）を依存先として宣言すると、自分の Mod が一切読み込まれなくなります。組み込みパッケージは常にほかの Mod より先に読み込まれるため、宣言する必要はありません。
:::

### オプション: incompatible

自分の Mod と同時に読み込んではいけない Mod を宣言します。書き方は `dependency` と同じです。

```xml
<incompatible id="some.other.mod" />
```

+ 2 つの Mod のうち、どちらか一方が宣言していれば十分です。
+ 読み込み順が先の Mod が読み込まれます。もう一方はブロックされ、どの Mod にブロックされたかが Modビューアーに表示されます。
+ 互換性のない 2 つの Mod の間では、`loadAfter` / `loadBefore` は効果がありません。
+ 組み込みパッケージは指定できません。

### オプション: loadAfter / loadBefore

自分の Mod を、別の Mod の後または前に並べます。`dependency` と違い、Mod の読み込みを止めることはありません。

```xml
<loadAfter id="mod.that.loads.first" />
<loadBefore id="mod.that.loads.later" />
```

+ `id` 属性の書き方は `dependency` と同じです。複数の ID は半角カンマで区切るか、タグを繰り返し書きます。
+ インストールされていない Mod は無視されます。
+ 組み込みパッケージは指定できません。

## アップロードと更新

これで、まだ何の機能もない空の Mod ができました。Elin を起動し、タイトル画面から Modビューアーを開きます。セーブデータを読み込んだ後なら、`Esc` > `ツール` > `Modビューアー` で開けます。作成した Mod は `Package` フォルダにあるため、一覧では名前の前に `[Local]` が付きます。

アップロードする前に、編集中の Mod のファイルを保存し、それらを開いているプログラムをすべて閉じてください。たとえば、シートを Excel で開いたままだと、アップロードに失敗します。

Mod をクリックし、`公開する` をクリックします。このボタンは `[Local]` の Mod にだけ、Steam がオンラインのときに表示されます。初めてアップロードするときは、利用規約への同意を求められます。続いて表示されるダイアログでタイトルと ID を確かめ、自分が制作した Mod であることを確認してください。

Mod がまだ Workshop になければ**公開**され、すでにあれば既存のアイテムが**更新**されます。
![publish](./assets/publish.png)