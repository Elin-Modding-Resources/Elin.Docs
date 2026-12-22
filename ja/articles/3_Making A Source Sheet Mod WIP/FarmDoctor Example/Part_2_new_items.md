---
title: パート 2 - 新しいアイテムを作る
author: Drakeny
description: Mod 制作の汎用チュートリアル - パート 2
date: 2024/12/09 02:13
tags: Guide/General
---

## 新しいアイテムの作成とシートのインポート

最初の作業は、必要な 2 つのアイテムについて、すべての情報とレシピをまとめた .xlsx ファイルを読み込むことです。読み込みには、ゲームに備わっている `ModUtil` を使います。コードを書く前に、Noa 氏が Mod 制作者向けに公開している [`SourceCard.xlsx`](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=75329941#gid=75329941) をコピーし、編集できるようにします。

::: info データを削除済みのソースシート
特に重要な 2 つのソースシートからデータを削除したものも、フォルダにまとめてあります：[空のソースシート](https://drive.google.com/drive/folders/1MKagpBHUsW6EAF586jfd17JuyZwXuFPj?usp=drive_link)
:::

::: details 自分で削除する場合
コピーしたファイルのすべてのシートで、4 行目以降の既存データを削除します。最初の 3 行は残してください。自分のデータは 4 行目から書きます。
:::

次に `Thing` シートを記入します。まずは遺伝子銃からです。いま必要なのは次の列だけです（名前、重さ、価値など、見ればわかる列は省略します）。
| id | category | sort | \_idRenderData | tiles | factory | components | defMat | detail |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

ほかの列は、使わないか、あとで使うものなので、いまは空欄にしておきます。空欄のセルには 3 行目のデフォルト値が使われます。`chance` のデフォルト値は 1000 なので、このままではアイテムがランダムに生成されます。生成させたくない場合は、公式シートの作業台と同じように `0` と入力してください。すべての列の説明は [Thing シング](../../10_Source%20Sheets/thing)にあります。
::: details 接尾辞 \_JP が付いた列
接尾辞 \_JP が付いた列には、日本語のテキストを書きます。Mod を日本語に対応させる場合は記入してください。
:::

-   `[string] id`：アイテムの一意の識別子です。アイテムを生成するときに使います。
-   `[string] category`：アイテムのカテゴリです。自動整頓などで使われます。
-   `sort`：シートには `sort` 列が 2 つあります。1 つ目は単なるメモで、`item_tool` はこちらに書きます。2 つ目は、ゲームが並べ替えに使う数値です。空欄にしておきます。
-   `[string] _idRenderData`：スプライトがどのスプライトシートにあり、どう配置されるかを指定します。この値と `tiles` の調べ方は、のちほど説明します。
-   `[int[]] tiles`：スプライトシート上のタイル番号です。
-   `[string[]] factory`：アイテムを作る作業台の id です。便利屋の机なら `factory_tinker` と書きます。
-   `[string[]] components`：レシピです。材料の id を半角カンマで区切って並べます。同じ材料が 2 つ以上必要な場合は、後ろに `/n`（n は必要数）を付けます。例：`bone/2`
-   `[string] defMat`：アイテムのデフォルトの素材です。
-   `[string] detail`：ツールチップに表示されるアイテムの説明文です。

| id       | category | sort      | \_idRenderData | tiles | factory       | components         | defMat | detail                                                    |
| -------- | -------- | --------- | -------------- | ----- | ------------- | ------------------ | ------ | --------------------------------------------------------- |
| gene_gun | \_tool   | item_tool | obj_S EQ       | 1030  | genetic_table | ingot,glass,seed/5 | iron   | A Disposable gun used to fire extracted genes onto crops. |

`genetic_table` は、このパートの後半で作る作業台です。それまでは、コンソールを使って銃をテストできます。

## スプライトを選ぶ

`obj_S EQ` と `1030` は、銃のスプライト `objS_1030` を指します。自分でスプライトを探すには、セーブデータを読み込み、次のメニューを開きます。
<br> `Esc > ツール > テクスチャビューアー`

![](./Assets/textureviewer.png)

ウィンドウには、1 つのスプライトシートに含まれるすべてのスプライトが表示されます。上部のタブで、ほかのスプライトシートに切り替えられます。

![](./Assets/spritesheets.png)

銃は小さなオブジェクトなので、`objS` から探します。スプライトにカーソルを合わせると、`objS_(行)(列)` という形式の名前が表示されます。`objS_` の後ろの数字を `tiles` に書き、スプライトシートは `obj_S` として `_idRenderData` に書きます。

`obj_S` の後ろの `EQ` は、スプライトの描画位置を変える接尾辞です。`EQ` は装備（equipment）の略で、アイテムを手に持ったときに、スプライトがキャラクターの手に近い位置に描かれます。公式シートでは、`flat` や `tall` などの接尾辞も使われています。接尾辞による銃の見え方の違いは次のとおりです。

| なし                         | EQ                         | flat                         | tall                         |
| ---------------------------- | -------------------------- | ---------------------------- | ---------------------------- |
| ![](./Assets/offsetnone.png) | ![](./Assets/offsetEQ.png) | ![](./Assets/offsetflat.png) | ![](./Assets/offsettall.png) |

すべてのスプライトシートですべての接尾辞が使えるわけではありません。存在しない組み合わせを書いてもエラーは表示されず、デフォルトの設定が使われます。デフォルトの設定では常に `objS` から画像を読み込むため、ほかのスプライトシートのスプライトは違う画像になります。公式シートで使われている組み合わせを選んでください。たとえば、現在の公式シートには `obj tall` と `obj_LV tall` はありますが、`obj_S tall` はありません。

## シートのインポート

スプレッドシートを `.xlsx` 形式で保存し、Mod フォルダかそのサブフォルダに置きます。次に、Mod のエントリポイント（`BaseUnityPlugin` を継承したクラス）を開き、次のメソッドを追加します。ハイライトされた行が、自分のファイル名とシート名に一致していることを確認してください。

```cs{4,6}
    public void OnStartCore()
    {
        var dir = Path.GetDirectoryName(Info.Location);
        var excel = dir + "/SourceCard.xlsx";
        var sources = Core.Instance.sources;
        ModUtil.ImportExcel(excel, "Thing", sources.things);
    }
```

-   `Path` を使うには、ファイルの先頭に `using System.IO;` が必要です。
-   `dir` は Mod の dll があるフォルダです。Mod を公開する前は `<ElinGamePath>/Package/YourModName` になります。`<ElinGamePath>` は [Elin のインストール先フォルダ](../../2_Getting%20Started/basic_mod)です。
-   `excel` はスプレッドシートのパスです。**ファイル名**と一致していることを確認してください。サブフォルダに置いた場合は、サブフォルダ名も加えます。例：`/MySubfolder/SourceCard.xlsx`
-   `sources` には、ゲームのすべてのソースデータが入っています。この行は変更しません。
-   `ModUtil.ImportExcel` には、次の引数を渡します。

    -   **ファイル**のパス（`excel`）。
    -   ファイル内の**シート**の名前。空のソースシートのファイルには複数のシートがありますが、使うのは「Thing」だけです。ほかのシートもインポートする場合は、シート名を変えてもう一度 `ModUtil.ImportExcel` を呼び出します。
    -   インポート先の `SourceData`。作っているのはアイテムなので、`sources.things` です。

::: tip コードを書かずにインポートする
`ModUtil.ImportExcel` は現在も使えますが、ゲーム側で非推奨（obsolete）に指定されているため、コンパイル時に警告が出ます。また、Mod の `LangMod/EN` フォルダにある xlsx ファイルは、ゲームが自動でインポートします。スプレッドシートをそこに置く場合は、上のメソッドを書かないでください。詳しくは [Elin シート Mod 制作の基本](../../2_Getting%20Started/sourcesheet_setup)を参照してください。
:::

Mod をビルドしてゲームを起動します。銃が正しく動くかどうかは、次の手順で確認します。

-   セーブデータを読み込み、コンソールを開きます：`Esc > その他 > コンソール`
-   `Cheat` と入力してチートを有効にします。
-   `Spawn` に続けてアイテムの id を入力します：`Spawn gene_gun`

> [!Caution]警告
> はっきりした理由もなくインポートに失敗するという報告が、Discord で少なくとも 2 人から寄せられています。そのうちの 1 件では、ファイルを LibreOffice Calc で保存し直すと直りました。そのため、Google スプレッドシートの .xlsx エクスポートが原因の可能性があります。同じ現象が起きたら、ファイルをもう一度エクスポートするか、別のソフトで保存し直してください。

足元に銃が現れます。
![](./Assets/console.png)

## 新しい作業台を追加する

作業台用に 2 行目のデータを追加します。書き方は銃と同じですが、次の点が異なります。

| id            | category | \_tileType | \_idRenderData | tiles | recipeKey | factory    | components                        | LV  | trait             |
| ------------- | -------- | ---------- | -------------- | ----- | --------- | ---------- | --------------------------------- | --- | ----------------- |
| genetic_table | crafter  | ObjBig     | obj            | 1545  | \*        | workbench2 | #table,#chair,bone/2,fertilizer/5 | 5   | Workbench,farming |

-   `_tileType`：マップ上でのオブジェクトの表示方法です。`ObjBig` にすると、キャラクターはその上を歩けません。必要なければ空欄にします。
-   `recipeKey`：`*` は、レシピを最初から知っていることを表します。`gene_gun` にも設定してください。設定しないと、ほかの方法で銃のレシピを覚えるまで、新しい作業台の一覧に銃が表示されません。
-   `factory`：`workbench2` は設計台です。
-   `components`：`#` はカテゴリを表します。`#table` と `#chair` には、それぞれ机、椅子に分類されるアイテムならどれでも使えます。
-   `LV`：レシピが求めるスキルレベルです。スキルが足りなくてもクラフトできますが、5 レベル以上足りないと品質が下がります。空欄は 1 として扱われるので、`gene_gun` にも設定してください。どのスキルを使うかは作業台で決まります。設計台では製作スキル、ここで作る作業台では `trait` に指定したスキルを使います。
-   `trait`：`Workbench` を指定すると、アイテムが作業台になります。`farming`（農業）は、この作業台でのクラフトに使うスキルです。

Mod をビルドし、ゲームで設計台を開きます。レシピは最初から知っている設定なので、設計台を開くとすぐに覚えます。

![](./Assets/learntable.png) ![](./Assets/table.png)

作業台をクラフトするか、`Spawn genetic_table` で出現させて設置します。作業台を開くと、銃のレシピを覚えます。

![](./Assets/learngun.png)
![](./Assets/gun.png)

これで手順が 2 つ終わりました。[パート 3](./part_3_transplanting_enchantments) では、種のエンチャントを銃に移します。
