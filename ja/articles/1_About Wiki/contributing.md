---
title: 投稿ガイド
author: DK
description: この Wiki の記事の書き方と投稿方法。
date: 2024/11/26 11:00
tags: Wiki
---

# 投稿ガイド

チュートリアル、解説、メモ、Mod のアイデア、学習の記録など、コミュニティと共有したい内容なら何でも投稿できます。

この Wiki は [VitePress](https://github.com/vuejs/vitepress) で作られており、Elin Modding Resources の GitHub Pages で公開されています。投稿には GitHub アカウントが必要です。

<LinkCard t="Elin Modding Resources" u="https://github.com/Elin-Modding-Resources"/>

記事は Markdown か HTML で書きます。両方を組み合わせることもできます。

## Wiki の開発環境を準備する

開発環境があると、投稿する前にページをローカルでプレビューできます。プレビューが不要なら、必要なのは Git または GitHub Desktop とコードエディタだけです。[Wiki をクローン](#wiki-をクローンする)したら、[Wiki のフォルダ構成](#wiki-のフォルダ構成)に進んでください。

### ツールをインストールする

次のツールを PC にインストールします。
+ [Git](https://git-scm.com/downloads) または [GitHub Desktop](https://desktop.github.com/download/)
+ [Node.js](https://nodejs.org/en) 20.x（20.19 以降）、または 22.12 以降
+ [pnpm](https://pnpm.io/installation)
+ [Visual Studio Code](https://code.visualstudio.com/) などのコードエディタ

### GitHub Codespace

上記のツールをインストールする代わりに、GitHub Codespace も使えます。必要なツールがすべて入ったオンラインの開発環境です。無料の GitHub アカウントには毎月 120 コア時間の利用枠があり、デフォルトの 2 コアマシンなら約 60 時間使えます。

::: details ワンクリックセットアップ
[Wiki のリポジトリページ](https://github.com/Elin-Modding-Resources/Elin.Docs)を開き、codespace を起動します。
![codespace](./assets/codespace_click.png)
:::

### Wiki をクローンする

GitHub Codespace を使う場合、この手順は不要です。書き込み権限がなければ、コミット時に GitHub が codespace をあなたのフォークに関連付けます。ターミナルで確認を求められたら `y` を入力してください。

Wiki のリポジトリへの書き込み権限がない場合は、まず [GitHub のページ](https://github.com/Elin-Modding-Resources/Elin.Docs)を開き、`Fork` をクリックして自分用のコピー（フォーク）を作成します。

次に、GitHub Desktop、またはターミナルの Git でリポジトリをクローンします。フォークした場合は、URL の `Elin-Modding-Resources` を自分の GitHub ユーザー名に置き換えてください。
```ps
git clone https://github.com/Elin-Modding-Resources/Elin.Docs.git
```

### 依存パッケージをインストールする

リポジトリのルートフォルダで、`pnpm` を使って依存パッケージをインストールします。
```ps
pnpm i
```

### ローカルサイトを起動する

開発モードでローカルサイトを起動します。
```ps
pnpm docs:dev
```

ターミナルに表示されたアドレスを開くと、サイトを確認できます。ファイルを保存（`Ctrl+S`）するたびにページは自動で更新されますが、サイドバーは更新されません。記事を追加したとき、記事のタイトルや日付を変えたとき、`meta.json` を編集したときは、ローカルサイトを再起動するとサイドバーに反映されます。

ローカルサイトを停止するには、ターミナルを選択して `Ctrl+C` を押します。

## Wiki のフォルダ構成

+ `.github`
+ `.vitepress`
+ `articles`（英語の記事）
+ `diff`
+ `public`
+ `zh/articles`（中国語の記事）
+ `ja/articles`（日本語の記事）
+ `<その他のファイル>`

記事を書くときに使うのは、`articles`、`zh/articles`、`ja/articles` の 3 つのフォルダだけです。ほかのフォルダには、スタイル、Vue コンポーネント、サイト設定など、サイト自体のファイルが入っています。

### 多言語対応

言語ごとに専用のフォルダがあります。
* `articles` は**英語**用で、英語がデフォルトの言語です。
* `zh/articles` は**簡体字中国語**（简体中文）用です。
* `ja/articles` は**日本語**用です。

`.md` の記事と `assets` 内のファイルは、どれも同じファイル名と同じフォルダ構成で 3 つのフォルダすべてに置く必要があります。そうしないと、読者はファイルのない言語にページを切り替えられません。

新しい記事を作成したら、翻訳が終わっていなくても、新しいファイルをすべて残り 2 つのフォルダの対応する場所にコピーしてください。

### カテゴリ

`articles` 直下のフォルダが、左側のサイドバーに表示されるカテゴリです。フォルダ名は `1_About Wiki` のように `数字_名前` の形式で付け、数字が並び順になります。名前にアンダースコア（`_`）がないフォルダはサイドバーに表示されません。

記事は内容に合ったカテゴリに置いてください。合うカテゴリがなければ、新しいフォルダを作成します。サイドバーには、デフォルトでフォルダ名から先頭の数字を除いた名前が表示されます（`1_About Wiki` なら `About Wiki`）。翻訳した名前を表示するには、その言語の `articles` フォルダにある `meta.json` に項目を追加します。`"1_About Wiki": { "text": "Wiki について" }` のように、キーにはフォルダ名全体を、`text` フィールドには表示する名前を書きます。

サブカテゴリを作るには、カテゴリのフォルダの中にフォルダを作成し、そこに記事を置きます。サブカテゴリに数字のプレフィックスは不要です。翻訳した名前は、`meta.json` にある親カテゴリの `items` フィールドに書きます。

フォルダ構成の例：

```txt
articles/
├─ 1_About Wiki/  (カテゴリ)
│  ├─ assets/
│  ├─ contributing.md
│  └─ external_guides.md
├─ 2_Getting Started/  (カテゴリ)
│  ├─ Script Mods/  (サブカテゴリ)
│  │  ├─ assets/
│  │  ├─ script_mod.md
│  │  └─ ...
│  ├─ assets/
│  ├─ basic_mod.md
│  └─ ...
├─ 5_Elin API/  (カテゴリ)
├─ 10_Source Sheets/  (カテゴリ)
├─ ...
└─ meta.json
```

### 記事

1 つの記事は 1 つの Markdown ファイル（`.md`）です。新しい記事を書くときは、カテゴリのフォルダに拡張子 `.md` のファイルを作成します。画像は同じ階層の `assets` フォルダに入れてください。

### Frontmatter

Frontmatter は記事のメタデータです。ファイルの先頭に `key: value` の形式で書き、前後を 3 つのハイフン（`---`）で囲みます。このページの frontmatter は次のとおりです。
```md
---
title: 投稿ガイド
author: DK
description: この Wiki の記事の書き方と投稿方法。
date: 2024/11/26 11:00
tags: Wiki
---

# 投稿ガイド
... ここから本文
```

`title` はサイドバーに表示される名前、`description` はトップページの記事一覧に表示される概要です。`date` はカテゴリ内の並び順に使われ、記事は日付の古い順に並びます。

1 つの記事に複数の `tags`（タグ）を付けるには、スラッシュ（`/`）で区切ります。
```md
tags: Hello/Just a Thought/Okay
```

表示は次のようになります。  
<span class="elin-tag mr-1.5" v-for="(tag, index) in ['Hello', 'Just a Thought', 'Okay']" :key="index">{{ tag }}</span>

### 書式とコードスニペット

よく使う Markdown と HTML の構文は次のとおりです。
```md
*斜体*
**太字**
<u>下線</u>
~~取り消し線~~
[リンクの文字列](https://google.com)
![画像の説明](./assets/image_name.png)
![画像の説明](https://image_url)
```

コードスニペットは、3 つのバッククォート（\`\`\`）で囲みます。開始側のバッククォートの直後に言語名を書くと、シンタックスハイライトが有効になります。

<<< ./assets/code_block.md#snippet

VitePress では、ヒントブロックや表などの書式も使えます。

<LinkCard t="VitePress の Markdown 拡張" u="https://vitepress.dev/ja/guide/markdown#markdown-extensions"/>

## 記事をアップロードする

1. 開発環境を準備した場合は、`pnpm docs:build` を実行し、サイトがエラーなくビルドできることを確認します。存在しないページへのリンクがある場合もエラーになります。
2. Git または GitHub Desktop で変更をコミットし、プッシュします。
3. フォークや自分のブランチで作業している場合は、Wiki リポジトリの `master` ブランチに対してプルリクエスト（変更の取り込み依頼）を作成します。

変更が `master` に取り込まれると、Wiki は自動でビルドされ、最新の内容が公開されます。

Wiki に問題があれば、Elona Discord で @freshcloth まで、または GitHub からご連絡ください。
