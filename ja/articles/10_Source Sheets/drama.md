---
title: Drama ドラマ
author: DK
description: 選択肢やアクションを含む会話の作り方。
date: 2026/6/9 01:00
tags: Chara/Drama
---

# ドラマ

ドラマは、選択肢や追加のアクションを含む会話です。

![](./assets/drama_eg.png)

## ドラマの追加

キャラクターにデフォルトのドラマを設定するには、`LangMod/**/Dialog/Drama/` フォルダに `id.xlsx` を置きます。ファイル名はキャラクター ID にします（例：`tinymita` なら `tinymita.xlsx`）。キャラクター ID と同じ名前のドラマファイルは、自動的に読み込まれます。

`DramaFileId.xlsx` のように別の名前のドラマファイルを使う場合は、キャラクターのソースシートの `tag` 列に `addDrama(DramaFileId)` タグも追加してください。

C# では、`chara.SetDramaOverride("DramaFileId")` でキャラクターのデフォルトのドラマを変更できます。`chara.ShowDialog("DramaFileId", "step")` を使うと、ドラマをその場で開けます。

新しいドラマシートを作るときは、`<ElinGamePath>/Package/_Elona/Lang/_Dialog/Drama` にあるゲームのシートを参考にするか、サンプルの Tiny Mita をダウンロードしてテンプレートにしてください。`<ElinGamePath>` は [Elin のインストール先フォルダ](../2_Getting%20Started/basic_mod)です。

<LinkCard t="CWL サンプル：Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />

::: tip ホットリロード
ドラマシートはゲームの実行中に編集できます。ファイルを保存すると、次にダイアログを開いたときに変更が反映されます。
:::

## 定義

### 行

ドラマシートは上から下へ 1 行ずつ読み込まれます。使われるのは、ファイルの最初のシートだけです。1 行目は列名で、2～4 行目は読み飛ばされます。ドラマは 5 行目から書いてください。空行を 10 行より多く続けると、その後の行が読み込まれないことがあります。

各行には次の列があります。

* **step**：ステップの開始を示します。次の `step` が現れるまで、以降の行はすべてこのステップに属します。`//` と書くと、その行全体が読み飛ばされます。行を一時的に無効にするときに使えます。
* **jump**：この行の実行後に移動するステップ。
* **if / if2**：この行の[条件](#静的条件)。両方に記入した場合は、両方を満たす必要があります。`if` に `*` と書くと、上の行と同じ条件になります。
* **action**：実行するアクション。
* **param**：アクションのパラメータ。
* **actor**：アクションまたはセリフの話者。
  * `tg`：ドラマの対象キャラクター。`actor` が空欄の場合のデフォルトです。
  * `pc`：プレイヤー。
  * 任意の[キャラクター ID][character-id-link]：そのキャラクター。
  * `narrator`：デフォルトのナレーター。
  * `*`：ナレーション。話者名のない中央揃えのテキストで表示されます。
  * `?`：話者の名前を `???` と表示します。`fiama?` のように、ほかの actor の後ろに付けます。単独で書くと `tg` を指します。
* **id**：重複しない ID。`choice` を含め、テキストのあるすべての行で<span style="color: red;">必須</span>です。その他の行には不要です。
* **text_XX / text / text_EN**：会話の内容。`XX` は言語コードです（例：`text_JP`、`text_CN`、`text_ZHTW`）。プレイヤーの言語の列が使われ、その列が空の場合は `text`、それも空の場合は `text_EN` が使われます。そのため、`text_EN` は必ず記入してください。

次の例は、ひと続きの短いドラマを表計算ソフトで開いたときの内容です。

||A|B|C|D|E|F|G|H|
|-|-|-|-|-|-|-|-|-|
|**1**|`step`|`jump`|`if`|`action`|`param`|`id`|`text_EN`|`text_JP`|
|**2**|||||||||
|**3**|||||||||
|**4**|||||||||
|**5**||`*`|||||||
|**6**|`main`||||||||
|**7**||||||1|The apples are ripe. Want one?|りんごが熟したよ。ひとつどう？|
|**8**||`take_apple`|`!hasFlag,my_apple_taken`|`choice`||2|I'll take one.|ひとつもらうよ。|
|**9**||`end`||`choice`||3|Maybe later.|また今度にするよ。|
|**10**||`end`||`cancel`|||||
|**11**|||||||||
|**12**|`take_apple`||||||||
|**13**||||`drop`|`apple`||||
|**14**||||`setFlag`|`my_apple_taken`||||
|**15**||`end`||||4|Here you go. Enjoy!|はい、どうぞ。召し上がれ！|

`actor` など、この例で使わない列は省略しています。2 つの選択肢と `cancel` は、7 行目のテキスト行に属します。プレイヤーがりんごを受け取ると、次にダイアログを開いたときから、最初の選択肢は表示されなくなります。

### ステップ

ドラマの流れはステップで構成されます。各ステップは 1 行以上からなり、会話、アクション、条件を含められます。

最初の行の `jump` 列には `*` を書きます。これで開始ステップに移動します。開始ステップは、`ShowDialog` で別のステップを指定した場合を除き、`main` です。この行がないと、ドラマはシートの先頭から実行されます。

`end` にジャンプすると、ドラマが終了します。

ステップ名を `_` や `flag` で始めないでください。内部のステップと衝突することがあります。

#### 組み込みステップ

::: details 組み込みステップ
次のステップは、対象キャラクターがいるドラマならいつでも使えます。使うには、`jump` に指定します。パラメータを `Unique` にした `inject` アクションが、これらのステップに進むデフォルトの選択肢（「話がしたい」など）を追加するので、通常は自分で追加する必要はありません。

|ステップ名|用途|
|-|-|
|`_banish`|ドラマを終了する|
|`_bye`|ドラマを終了する|
|`_toggleSharedEquip`|`tg` が共有装備を使えるかどうかを切り替える|
|`_daMakeMaid`|`tg` をメイドにする|
|`_joinParty`|すでに住人になっている `tg` を、特性が許す場合にパーティに加える。**`tg` の勧誘は行わない**|
|`_leaveParty`|`tg` をパーティから外し、ホームのゾーンに帰す|
|`_makeLivestock`|`tg` を勢力の家畜にする|
|`_makeResident`|`tg` を勢力の住人にする|
|`_depart`|`tg` を勢力から外す|
|`_rumor`|`tg` が噂話をする|
|`_sleepBeside`|`tg` がプレイヤーに添い寝するかどうかを切り替える|
|`_disableLoyal`|`tg` が仲間をかばうかどうかを切り替える（フィート「忠誠心」）|
|`_suck`|`tg` にフィート「夜の支配者」がある場合はプレイヤーの血を吸い、ない場合はプレイヤーの匂いを嗅ぐ|
|`_insult`|`tg` がプレイヤーを罵倒するかどうかを切り替える|
|`_makeHome`|現在のゾーンの拠点を `tg` のホームにする|
|`_invite`|`tg` を仲間に誘う。プレイヤーの魅力と、`tg` が勧誘できる相手かどうかが判定される。判定なしで仲間にするには、拡張アクションの [`join_party()`](#拡張アクション) を使う|
|`_Guide`|現在のゾーンにある場所や人物を選び、そこまで歩いて行く|
|`_tail`|性的な関係を持つ。`tg` がプレイヤーにお金を払う|
|`_whore`|性的な関係を持つ。プレイヤーが `tg` にお金を払う|
|`_bloom`|条件を満たすパーティメンバーを 1 人選び、フィート「絆の覚醒」を与える。現在のゾーンの影響力を 10 消費する|
|`_buy`|`tg` からアイテムを買う|
|`_buyPlan`|`tg` から計画書を買う|
|`_give`|`tg` にアイテムを贈る|
|`_blessing`|パーティに加護を与える|
|`_train`|`tg` のもとでプレイヤーのスキルを訓練する|
|`_changeDomain`|プレイヤーの専門領域を変更する|
|`_revive`|死亡した仲間を復活させる|
|`_buySlave`|`tg` から奴隷を買う|
|`_trade`|`tg` の所持品を開く|
|`_identify`|`tg` にアイテムを鑑定してもらう|
|`_identifyAll`|`tg` にすべてのアイテムを鑑定してもらう|
|`_identifySP`|`tg` に上級の鑑定をしてもらう|
|`_bout`|手合わせを申し込む|
|`_news`|ワールドマップにランダムな地点を 1 つ生成する|
|`_heal`|有料でパーティを治療する|
|`_food`|`tg` からパーティ全員分の食事を買う|
|`_deposit`|`tg` にお金を預ける|
|`_withdraw`|`tg` からお金を引き出す|
|`_copyItem`|`tg` に複製してもらうアイテムを登録する|
|`_extraTax`|毎月の追加納税額を設定する|
|`_upgradeHearth`|盟約の石を強化する|
|`_sellFame`|名声を売る|
|`_investZone`|現在のゾーンに投資する|
|`_investShop`|`tg` の店に投資する|
|`_changeTitle`|プレイヤーの敬称をランダムなものに変更する|
|`_buyLand`|現在のゾーンのマップを拡張する|
|`_disableMove`|`tg` を移動しないようにする|
|`_enableMove`|`tg` を移動できるようにする|
:::

## テキスト

`id` とテキストがあり、`action` がない行がテキスト行です。ドラマはこのテキストを表示し、プレイヤーがクリックするかキーを押すまで待ちます。

### ランダムな話題

テキストを `$` と話題 ID で始めると、`chara_talk.xlsx` にあるその話題のセリフから 1 行がランダムに使われます。ファイルは、Elin のデフォルトの `Package/_Elona/Lang/JP/Data/chara_talk.xlsx` でも、自分の `LangMod/**/Data/chara_talk.xlsx` でもかまいません。たとえば `$sup` は、次のうち 1 行を表示します。
```
何だ？
何か？
おお？
あれ？
ねえ！
おお。
あれ。
ねえ？
```

### 置換

次の表の「話者」は、その行の `actor` のことです。

| テキスト | 値 |
|--------|--------|
| `#tg_his` | `tg` の所有格の代名詞 |
| `#tg_him` | `tg` の目的格の代名詞 |
| `#tg` | `tg` のキャラクター名 |
| `#last_choice` | プレイヤーが最後に選んだ選択肢のテキスト |
| `#newline` | 改行文字 |
| `#costHire` | 話者を雇う費用。「(コスト 権力 #1)」の数字の部分に、実際の値が入ったもの |
| `#self` / `#me` | 話者のフルネーム（異名を含む） |
| `#his` | 話者の所有格の代名詞 |
| `#him` | 話者の目的格の代名詞 |
| `#1` ～ `#5` | C# で設定した `GameLang.refDrama1` ～ `GameLang.refDrama5` の値（数値は自動的に整形） |
| `#god` | 話者が信仰する神の名前（話者がキャラクターでない場合はランダムな神） |
| `#player` / `#title` | プレイヤーの敬称 |
| `#zone` | 現在のゾーンの名前 |
| `#guild_title` | 現在のギルドでのプレイヤーの階級 |
| `#guild` | 現在のギルドの名前（[静的条件](#静的条件)を参照） |
| `#pc` | プレイヤーの名前（異名なし） |
| `#pc_full` | プレイヤーのフルネーム（異名を含む） |
| `#pc_his` | プレイヤーの所有格の代名詞 |
| `#pc_him` | プレイヤーの目的格の代名詞 |
| `#pc_race` / `#race` | プレイヤーの種族 |
| `#aka` | プレイヤーの異名 |
| `#bigdaddy` | 「Mr.Adams」 |
| `#festival` | 祭りの名前（ゾーンに祭りがあればその名前、なければ汎用の名前） |
| `#brother2` | 「お兄ちゃん」または「お姉ちゃん」（プレイヤーの性別による） |
| `#brother` | 「兄ちゃん」「お嬢ちゃん」などのランダムな呼び方（プレイヤーの性別による） |
| `#onii2` | 「お兄」または「お姉」（プレイヤーの性別による） |
| `#onii` | 「お兄ちゃん」または「お姉ちゃん」。語尾はランダム（プレイヤーの性別による） |
| `#gender` | 「男」または「女」（プレイヤーの性別による） |
| `#he` | 「彼」または「彼女」（プレイヤーの性別による） |
| `#He` | `#he` と同じで、先頭が大文字 |

これらの置換は `dialog.xlsx` でも使えます。

### 動的なテキスト

テキスト行のテキストを `#eval` で始め、その後に `string` を返す [C# スクリプト](#スクリプト)を書くと、行を表示するときにテキストが生成されます。生成されたテキストは、ダイアログを開き直すか `reload` を実行するまで変わりません。選択肢では使えません。

## テキストスタイル

次のタグを使うと、テキストに太字、斜体、色などのスタイルを付けられます。

| タグ | 説明 | 使用例 |
|------|------|----------|
| `<b>` `</b>` | 太字 | `<b>太字テキスト</b>` |
| `<i>` `</i>` | 斜体 | `<i>斜体テキスト</i>` |
| `<size=...>` `</size>` | フォントサイズ（ピクセル） |  `<size=22>大</size>` |
| `<color=...>` `</color>` | テキストの色（英語の色名または #hex） | `<color=red>赤</color>` `<color=#add8e6ff>ライトブルー</color>` |

改行するには、セルの中で `Alt` + `Enter` を押すか、`#newline` と書きます。`dialog.xlsx` では、セル内の各行がそれぞれ別のランダムなセリフとして扱われるので、使えるのは `#newline` だけです。

詳しくは [Unity のリッチテキストのドキュメント](https://docs.unity3d.com/Packages/com.unity.ugui@1.0/manual/StyledText.html)を参照してください。

## アクション

`action` に記入した行がアクション行です。アクション行はプレイヤーの操作を待たずに実行されます。アクションの説明に別の記載がない限り、`text` は無視されます。

行は順番に実行されます。テキスト行の後に置いたアクション行は、プレイヤーがテキストを読み進めてから実行されます。

### 組み込みアクション

::: details 組み込みアクション
|アクション|パラメータ|説明|
|-|-|-|
|`inject`|`Unique`|直前のテキスト行に「話がしたい」などのデフォルトの選択肢を追加します。`main` より後に置いてください|
|`choice`|条件(省略可)|直前のテキスト行に選択肢を追加します。`id`、`text`、`jump` が必要です。`param` には[動的条件](#動的条件)を書けます|
|`choice/bye`||デフォルトの「さようなら」の選択肢を追加します|
|`cancel`||プレイヤーが右クリックまたは ESC キーで直前のテキスト行から抜けられるようにします。選択肢の後に置いてください。`jump` には移動先のステップを指定します。通常は `end` です。省略するとドラマが終了します。テキスト行に選択肢がない場合は、テキストを読み進めたときも `jump` に移動します|
|`setFlag`|フラグ名,値(省略可)|フラグに値を設定します。値を省略すると 1 になります|
|`reload`||`if` 列を判定し直し、現在のドラマの中で変更したフラグを反映します。`jump` は通常 `main` にします。省略すると、その場から続行します。ファイルの編集を反映するために使う必要はありません|
|`enableTone`||ドラマ全体で、`tg` のセリフをそのキャラクターの口調に変換します|
|`enableFullPortrait`||任意機能の[全身立ち絵](#全身立ち絵)ダイアログに切り替えます|
|`disableFullPortrait`||通常のダイアログに戻します|
|`addActor`||キャラクターではない話者を追加します。`actor` には自分で決めた新しい ID を、`text` には表示する名前を書きます（`id` も必要です）。`actor` が `tg` または `pc` の場合は、表示される名前を変更します。それ以外のキャラクターには不要です。セリフの行の `actor` セルに[キャラクター ID][character-id-link]を書くだけで使えます。Mod で追加したキャラクターに `addActor` を使うと、ポートレートが表示されなくなります。`text` が空の場合は名前も表示されなくなります|
|`invoke`|メソッド名|Elin 本体のドラマ専用のメソッドを呼び出します。自分のドラマでは [`invoke*`](#invoke-式) を使ってください|
|`setBG`|画像名(省略可)|画像を背景に設定します。空欄にすると背景を消します。**Texture** フォルダの画像も使えます|
|`BGM`|BGM ID|指定した ID の BGM に切り替えます。カスタム BGM については[音声/BGM のページ](../20_Sound%20Mods/0_sound)を参照してください|
|`stopBGM`|フェード時間(省略可)|BGM を止め、次の BGM を再生しません|
|`lastBGM`|フェード時間(省略可)|BGM を止め、その前に再生していた BGM を再開します|
|`sound`|音声 ID,BGM のミュート時間(省略可)|指定した ID の音声を再生します。指定した秒数だけ BGM をミュートすることもできます。カスタム音声については[音声/BGM のページ](../20_Sound%20Mods/0_sound)を参照してください|
|`wait`|時間|ダイアログを隠し、指定した秒数だけ一時停止します。アニメーションの終了を待つときに使えます|
|`alphaIn` `alphaOut`|時間|指定した秒数をかけて、ドラマの画面全体を表示 / 非表示にします|
|`alphaInOut`|時間,待機時間|`alphaOut` を実行し、指定した秒数だけ待ってから `alphaIn` を実行します|
|`fadeIn` `fadeOut`|時間,`white`/`black`(省略可)|指定した秒数で、単色の画面からフェードイン / 単色の画面へフェードアウトします。デフォルトは `black` です|
|`fadeInOut`|時間,待機時間,`white`/`black`(省略可)|`fadeOut` を実行し、指定した秒数だけ待ってから `fadeIn` を実行します|
|`hideUI`|時間|指定した秒数をかけて HUD を隠します。ドラマが終了すると元に戻ります|
|`hideDialog`||カットシーン用にドラマのダイアログを隠します。テキスト行があるとダイアログが再び表示されるので、`wait` と組み合わせてください|
|`end`||ドラマを終了します。`jump` で `end` ステップに移動するのと同じです|
|`addKeyItem`|[「大切なもの」のエイリアス](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107),数量(省略可)|プレイヤーに「大切なもの」を与えます。数量のデフォルトは `1` です。負の数量を指定すると取り上げます|
|`drop`|[アイテム ID][item-id-link]|プレイヤーの位置に報酬のアイテムを落とします|
|`addResource`|[リソース名](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-homeresource-md),数量|拠点のリソースを指定した数だけ増やします|
|`shake`||画面を揺らします|
|`slap`||`tg` が**プレイヤー**を平手打ちします（ダイアログが閉じた後に実行され、プレイヤーは少しダメージを受けます）|
|`destroyItem`|[アイテム ID][item-id-link]|プレイヤーの所持品から指定した ID のアイテムをスタックごと破棄します。プレイヤーが持っていない場合はドラマがエラーで閉じるので、先に `hasItem` で確認してください|
|`focus`||カメラをすぐに `tg` へ移動し、フォーカスします|
|`focusChara`|[キャラクター ID][character-id-link],速度(省略可)|**同じマップにいる**指定した ID のキャラクターへカメラを移動し、フォーカスします。そのキャラクターがいない場合は、ドラマがエラーで閉じます|
|`focusPC`|速度(省略可)|プレイヤーへカメラを移動し、フォーカスします|
|`unfocus`||カメラのフォーカスを解除し、元に戻します|
|`destroy`|[キャラクター ID][character-id-link]|**同じマップにいる**指定した ID のキャラクターを消します|
|`save`||ゲームをセーブします|
|`setHour`|時|ゲーム内の時刻の「時」を設定します|

パラメータが複数ある場合は、半角カンマ（`,`）で区切ります。**間にスペースを入れない**でください。
:::

## 全身立ち絵

全身立ち絵は、ノベルゲーム風の画面で会話を表示する任意のモードです。画面の左側に大きな立ち絵、下部に名前欄付きのテキストボックスが表示され、選択肢はテキストボックスの上に並びます。このモードを有効にしないドラマは、Mod に `-full` 画像が入っていても通常のダイアログのままです。

![](./assets/drama_full_portrait.png)

### 有効にする

1. 立ち絵の画像を Mod の `Portrait` フォルダに置きます。ファイル名は、ポートレート ID の末尾に `-full` を付けたものにします。ポートレートが `UN_myChara.png` のキャラクターなら `UN_myChara-full.png` です。通常のポートレートも必要です。
2. 最初のテキスト行より前に、`enableFullPortrait` のアクション行を追加します。`*` のジャンプ行より上に置くと、ドラマを開くたびに実行されます。

|step|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|-|
|||`enableFullPortrait`|||||
||`*`||||||
|`main`|||||||
||||||1|Welcome back.|

`disableFullPortrait` で通常のダイアログに戻ります。どちらのアクションもシート上の位置で実行されるので、1 つのドラマの中で何度でも切り替えられます。

### 画像

画像のサイズは自由で、縦横比は保たれます。立ち絵は画面の左側に表示されます。下端がテキストボックスの上端にそろうので、テキストボックスには隠れません。テキストボックスの左半分の上から画面上端までの範囲に収まるように拡大・縮小され、小さい画像は拡大されます。名前欄が立ち絵の下端に少しだけ重なります。

全身を描いた画像では、人物が小さめに表示されます。足元に透明な余白を少し残してください。余白がないと、足が名前欄に隠れます。膝や腰のあたりで切り取ると、人物が大きく表示されます。縦長で背景が透明な画像を使ってください。横長の画像は幅に合わせて縮小されます。

### 話者

- 話者に `-full` 画像がある場合は、その立ち絵が表示されます。
- 話者に `-full` 画像がない場合は、立ち絵が消え、テキストボックスの左側に話者の通常のポートレートが表示されます。
- actor が `pc` のセリフでは、立ち絵はそのままで、テキストボックスの左側にプレイヤーのポートレートが表示されます。
- actor が `*` のナレーションは、このモードでも中央揃えのテキストで表示されます。次のセリフで立ち絵が戻ります。

`wait` と `hideDialog` は、立ち絵とテキストボックスをまとめて隠します。

![](./assets/drama_full_portrait_pc.png)

### 立ち絵の切り替え

`set_portrait` は全身立ち絵も切り替えます。`set_portrait(happy)` を実行すると、その actor には `UN_myChara_happy.png` と `UN_myChara_happy-full.png` が使われるので、両方を用意してください。通常のポートレートしかない場合、`set_portrait()` で元に戻すまで、その actor の全身立ち絵は表示されません。

|アクション|パラメータ|actor|
|-|-|-|
|`invoke*`|`set_portrait(happy)`|`tg`|

![](./assets/drama_full_portrait_expression.png)

### 選択肢

選択肢はテキストボックスの上に右寄せで並びます。一度に表示されるのは 10 個までで、それより多い場合はマウスホイールでスクロールします。数字キーの 1～9 でも選べます。

![](./assets/drama_full_portrait_scroll.png)

### 制限

- 通常のダイアログにある興味と友好度のパネルは表示されません。
- 日本語と中国語のテキストは禁則処理なしで折り返されるため、行頭に `、` や `。` が来ることがあります。
- テキストが 5 行を超えるとテキストボックスが高くなり、立ち絵の下部が隠れます。
- `enableFullPortrait` または `disableFullPortrait` でモードが切り替わると、それより前に `setDialog` で設定したダイアログは置き換えられます。

## 条件

条件は、その行を実行するかどうかを決めます。

### 静的条件

静的条件は、ダイアログを開いたときに **1 回だけ**判定されます。ドラマの途中でフラグを変更しても、`reload` アクションを実行するかダイアログを開き直すまで、判定結果は変わりません。

静的条件は、どの行でも `if` 列に書けます。`hasFlag,example_flag` のように、条件とパラメータを半角カンマで区切ります。

|条件|パラメータ|説明|
|-|-|-|
|`hasFlag`|フラグ名|プレイヤーにフラグがあり、値が 0 ではない|
|`!hasFlag`|フラグ名|プレイヤーにフラグがない、または値が 0|
|`hasMelilithCurse`||プレイヤーにフィート「館の呪い」がある|
|`merchant`||現在のギルドが商人ギルド（プレイヤーがゾーン `guild_merchant` にいる）|
|`thief`||現在のギルドが盗賊ギルド（プレイヤーがダルフィにいる）|
|`mage`||現在のギルドが魔術師ギルド（プレイヤーがルミエストにいる）|
|`fighter`||現在のギルドが戦士ギルド（プレイヤーが**それ以外のゾーン**にいる）|
|`hasItem`|アイテム ID|プレイヤーの所持品にそのアイテムがある|
|`isCompleted`|クエスト ID|プレイヤーがそのクエストを完了している|

フラグの値を比較するには、`演算子,フラグ名,数値` と書きます。使える演算子は `=`、`!`（等しくない）、`>`、`>=`、`<`、`<=` です。
```
=,example_flag,1
>,example_counter,20
!,example_flag,69
```

一度も設定されていないフラグでは、`>`、`>=`、`=,example_flag,0` は成立せず、`!`、`<`、`<=` は常に成立します。フラグが未設定または `0` かどうかを調べるには、`!hasFlag,example_flag` を使ってください。

1 つの行に条件が 2 つ必要な場合は、`if2` 列を追加します。

### 動的条件

動的条件は、その行が表示される直前に毎回判定されます。

選択肢では、`param` に[拡張条件](#拡張条件)を書きます。条件が `true` を返したときだけ、選択肢が表示されます。

|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|
|`my_step`|`choice`|`if_flag(my_flag, >=1)`|`pc`|2|Remember me?|

テキスト行では、`action` を `eval` にし、`param` に `bool` を返す [C# スクリプト](#スクリプト)を書いて、`jump` は空欄にします。スクリプトが `true` を返したときだけ、テキストが表示されます。

|action|param|id|text_EN|
|-|-|-|-|
|`eval`|`return pc.LV >= 15;`|3|You have grown strong.|

スクリプトは、ドラマがこの行に進むたびに 1 回だけ実行されます。テキストの表示中に再び実行されることはありません。後でこの行にジャンプして戻ると、もう一度実行されます。そのため、`return EClass.rnd(15) == 0;` のようなランダムな条件も使えます。

## 分岐

`jump` にドラマのステップを指定すると、そのステップに分岐します。

スクリプトで分岐先を決めるには、`jump` を `eval_result` にし、ステップ名を `string` で返す `eval` アクションを使います。

![](./assets/drama_branch_line.png)

## invoke* 式

特殊なアクション `invoke*`（省略形は `i*`）は、拡張メソッドを呼び出します。
![](./assets/dramae_invoke.png)

### 構文

`action` に `invoke*` または `i*` を、`param` に有効なメソッドを 1 つ書きます。

|アクション|パラメータ|actor|
|-|-|-|
|`invoke*`/`i*`|`honk_honk(arg1, arg2)`|`pc`|

この例では、`honk_honk` というメソッドを 2 つの引数 `arg1` と `arg2` で呼び出します。

条件を組み合わせるときは、省略記法のプレフィックスが使えます：`!expr` = `not(expr)`、`&expr` = `and(expr)`、`?expr` = `or(expr)`。

### パラメータ

パラメータは、コードと同じようにメソッドの括弧内に書き、半角カンマ `,` で区切ります。パラメータがない場合は、空の括弧 `()` を書きます。パラメータ自体に半角カンマが含まれる場合は、`pop_text("Hello, world")` のように半角の二重引用符で囲みます。

ほとんどのメソッドは、`actor` セルのキャラクターを対象にします。`pc`、`tg`（ドラマの対象キャラクター）、または任意の有効な[キャラクター ID][character-id-link] を指定できます。デフォルトは `tg` です。

その行の `jump` に値がある場合は、メソッドの戻り値でジャンプするかどうかが決まります。`true` ならジャンプし、`false` なら次の行に進みます。以下の各表の「ジャンプ条件」列は、メソッドが `true` を返す条件です。

### 数値式の構文

以下の各表で「数値式」と書かれたパラメータは、値を変更したり、値を数値と比較したりするために使います。

|式|意味|
|-|-|
|`69`|値を `69` にする。条件では、`69` と等しいかどうかを判定|
|`=69`|`69` と同じ|
|`+5`|元の値に `5` を加算|
|`-3`|元の値から `3` を減算|
|`*10`|元の値に `10` を乗算|
|`/2`|元の値を `2` で除算|
|`++`|元の値に `1` を加算|
|`--`|元の値から `1` を減算|
|`x10`|元の値に `10` を乗算（`*` の別の書き方）|
|`==69`|`69` と等しいかどうかを判定|
|`!=114`|`114` と等しくないかどうかを判定|
|`>10`|`10` より大きいかどうかを判定|
|`>=20`|`20` 以上かどうかを判定|
|`<5`|`5` より小さいかどうかを判定|
|`<=3`|`3` 以下かどうかを判定|

### 拡張アクション

|メソッド|パラメータ|説明|ジャンプ条件|
|-|-|-|-|
|`add_item`|[アイテム ID][item-id-link], [素材のエイリアス][material-alias-link](省略可), レベル(省略可), 数量(省略可)|指定した ID のアイテムを `actor` に追加します。デフォルトは、アイテム本来の素材、自動レベル、数量 `1` です|常時|
|`equip_item`|[アイテム ID][item-id-link]|指定した ID のアイテムを作成し、`actor` に装備させます|常時|
|`destroy_item`|[アイテム ID][item-id-link], 数量(省略可)|`actor` が持つ指定した ID のアイテムを破棄します。デフォルトは `-1` で、該当するアイテムを**すべて**破棄します|常時|
|`join_faith`|[信仰 ID][religion-id-link](省略可)|`actor` を指定した ID の信仰に入信させます。ID が空の場合は、現在の信仰から抜けさせます|常時|
|`join_party`||`actor` を無条件で仲間にし、パーティに加えます|常時|
|`apply_condition`|[状態のエイリアス][condition-alias-link], 強度(省略可)|`actor` に状態を付与します。強度のデフォルトは `100` です|常時|
|`remove_condition`|[状態のエイリアス][condition-alias-link]|`actor` の状態を解除します|常時|

### 拡張演出

|メソッド|パラメータ|説明|ジャンプ条件|
|-|-|-|-|
|`move_next_to`|[キャラクター ID][character-id-link]|`actor` を、**同じマップにいる**指定した ID のキャラクターの隣へ移動させます|対象が見つかったとき|
|`move_tile`|X オフセット, Y オフセット|`actor` を、`1, 1` や `2, -1` のような**相対的な**タイルオフセットで移動させます|常時|
|`move_to`|X, Y|`actor` を、`64, 44` や `12, 0` のようなマップ上の**絶対座標**へ移動させます|常時|
|`move_zone`|[ゾーン ID][zone-id-link], 階層(省略可)|`actor` を、指定した ID のゾーンの指定した階層へ移動させます。階層のデフォルトは `0` です|成功したとき|
|`move_zone_2`|ゾーンのフルネーム|`actor` を、`derphy@-1` のようなゾーンのフルネームで指定したゾーンへ移動させます|成功したとき|
|`play_anime`|[アニメーション ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-animeid-md)|`actor` のアニメーションを再生します|常時|
|`play_effect`|[エフェクト ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md)|`actor` の位置でエフェクトを再生します|常時|
|`play_effect_at`|[エフェクト ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md), X, Y|マップ上の指定したタイルでエフェクトを再生します|常時|
|`play_emote`|[エモート ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-emo-md), 時間(省略可)|`actor` のエモートを再生します。時間のデフォルトは `1` 秒です|常時|
|`play_screen_effect`|[画面エフェクト ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-screeneffect-md)|画面エフェクトを再生します|常時|
|`pop_text`|テキスト|`actor` の頭上に吹き出しを表示します|常時|
|`set_portrait`|ポートレート ID(省略可)|現在のダイアログで使う `actor` のポートレートを設定します。ID が空の場合は元に戻します。**Portrait** フォルダの画像を使います。キャラクター `myChara` の場合、`UN_myChara_happy.png` は `happy` とも `UN_myChara_happy` とも書けます。`<ポートレート ID>-full.png` があれば、[全身立ち絵](#全身立ち絵)も切り替わります|actor が見つかったとき|
|`set_portrait_override`|ポートレート ID(省略可)|`actor` のデフォルトのポートレートを恒久的に変更します。ID が空の場合は元に戻します。**Portrait** フォルダの画像を使い、ID は省略せずに書く必要があります。ダイアログには次に開いたときから反映されるので、現在のダイアログのポートレートを変えるには `set_portrait` を使ってください|常時|
|`set_sprite`|テクスチャ ID(省略可)|`actor` にカスタムスプライトを設定します。ID が空の場合は元に戻します。**Texture** フォルダの画像を使い、アニメーションスプライトにも対応しています。独立したテクスチャを使うキャラクターにだけ効果があります|常時|
|`show_book`|カテゴリ/本の ID|本を開きます。`LangMod/**/Text` フォルダに対応しています。たとえば `Text/Book/ok.txt` は `Book/ok` と書きます|成功したとき|

### 拡張変更

|メソッド|パラメータ|説明|ジャンプ条件|
|-|-|-|-|
|`mod_affinity`|数値式|`actor` の友好度を数値式で変更します。友好度が上がるときは通常の補正がかかるので、書いた数値どおりにならないことがあります|常時|
|`mod_currency`|通貨の種類, 数値式|`actor` の通貨を数値式で変更します。種類は `money` `money2` `plat` `medal` `influence` `casino_coin` `ecopo` です。`influence` は現在のゾーンの影響力です|常時|
|`mod_element`|[エレメントのエイリアス][element-alias-link], 値(省略可), 潜在能力(省略可)|`actor` のエレメント（フィート、耐性、スキルなど）の基本値と潜在能力を設定します。元の値は上書きされ、経験値は 0 に戻ります。デフォルトは、値が `1`、潜在能力が `100` です。フィートの場合、値はフィートのランクになり、潜在能力は使われません|常時|
|`mod_element_exp`|[エレメントのエイリアス][element-alias-link], 数値式|`actor` のエレメントの経験値を変更します。経験値が増えるときは、潜在能力などの通常の補正がかかります|常時|
|`mod_fame`|数値式|プレイヤーの名声を数値式で変更します|常時|
|`mod_flag`|フラグ, 数値式(省略可)|`actor` のフラグの値を、`+1`、`=1`、`0` のような数値式で変更します。デフォルトは `=1` です。フラグはキャラクターごとに別々です。`pc` のフラグは、`setFlag` と `hasFlag` が使うフラグと同じものです|常時|
|`mod_keyitem`|[「大切なもの」のエイリアス](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), 数値式(省略可)|プレイヤーが持つ「大切なもの」の数を変更します。デフォルトは `=1` です|エイリアスが存在するとき|

### 拡張条件

これらも `invoke*` アクションで呼び出す拡張メソッドで、戻り値を条件の判定に使います。

|メソッド|パラメータ|説明|ジャンプ条件|
|-|-|-|-|
|`if_affinity`|数値式|`actor` の友好度を、`<5`、`>=90`、`!=0` のような式で判定します|条件を満たすとき|
|`if_condition`|[状態のエイリアス][condition-alias-link], 数値式(省略可)|`actor` がその状態になっているかどうかを判定します。残り時間を式で判定することもできます。デフォルトは `>=1` です|その状態のとき|
|`if_currency`|通貨の種類, 数値式|`actor` の通貨を数値式で判定します。通貨の種類は `mod_currency` と同じです|条件を満たすとき|
|`if_element`|[エレメントのエイリアス][element-alias-link], 数値式|`actor` のエレメントを式で判定します。値が `0` 以下の場合や、`actor` にそのエレメントがない場合は、`<5` も含めてどの式も成立しません|条件を満たすとき|
|`if_faith`|[信仰 ID][religion-id-link], 数値式(省略可)|`actor` がその信仰に入信しているかどうかを判定します。神から授かった報酬の段階を式で判定することもできます。デフォルトは `>=0` です|条件を満たすとき|
|`if_fame`|数値式|プレイヤーの名声を数値式で判定します|条件を満たすとき|
|`if_flag`|フラグ名, 数値式(省略可)|`actor` のフラグの値を、`=5`、`1`、`!=0` のような式で判定します。デフォルトは `>=1` です。`mod_flag` と同じフラグを読み取ります|条件を満たすとき|
|`if_lv`|数値式|`actor` のレベルを数値式で判定します|条件を満たすとき|
|`if_has_item`|[アイテム ID][item-id-link], 数値式(省略可)|`actor` が持つそのアイテムの数を式で判定します。デフォルトは `>=1` です|条件を満たすとき|
|`if_hostility`|敵対関係の式|`actor` の敵対関係を、`=Ally` や `>Enemy` のような式で判定します。ここでは `=` を使います。`==` は使えません。値は小さい順に `Enemy`、`Neutral`、`Friend`、`Ally` です|条件を満たすとき|
|`if_in_party`|`true` または `false`(省略可)|`actor` がプレイヤーのパーティにいるかどうかを判定します。デフォルトは `true` です|条件を満たすとき|
|`if_keyitem`|[「大切なもの」のエイリアス](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), 数値式(省略可)|プレイヤーが持つその「大切なもの」の数を式で判定します。デフォルトは `>0` です。プレイヤーが一度も入手していない場合は、`=0` も含めてどの式も成立しません。一度も入手していないことを判定するには、`!if_keyitem(alias)` を使ってください|条件を満たすとき|
|`if_race`|[種族 ID](https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=140821251#gid=140821251)|`actor` が指定した種族かどうかを判定します|条件を満たすとき|
|`if_tag`|タグ|`actor` の Chara 行にそのタグがあるかどうかを判定します|タグがあるとき|
|`if_zone`|[ゾーン ID][zone-id-link], 階層(省略可)|`actor` が指定したゾーンにいるかどうかを判定します。階層も判定できます|そこにいるとき|
|`if_zone_2`|ゾーンのフルネーム|`actor` が、`derphy@-1` のようなゾーンのフルネームで指定したゾーンにいるかどうかを判定します|そこにいるとき|

### 特殊メソッド

|メソッド|パラメータ|説明|ジャンプ条件|
|-|-|-|-|
|`console_cmd`|コマンド 引数1 引数2...|コンソールコマンドを実行します|常時|
|`eval`|C# スクリプト、または `<<<path.cs` 構文で指定したファイル|C# スクリプトを実行します。ここではスクリプトに引用符やカンマが含まれると正しく動かないことがあるので、できるだけ [`eval` アクション](#スクリプト)を使ってください|`true` を返したとき|
|`and`|`and(if_flag(flag1, >0), if_flag(flag2, <0)...)`|invoke* 式をパラメータとして受け取り、すべて評価します|すべて満たすとき|
|`or`|`or(if_race(lich), if_race(snail)...)`|invoke* 式をパラメータとして受け取り、すべて評価します|いずれかを満たすとき|
|`not`|`not(if_zone(dungeon), if_zone(field), if_zone(underground)...)`|invoke* 式をパラメータとして受け取り、すべて評価します|どれも満たさないとき|

### API

スクリプト Mod から、独自のアクションや `invoke*` メソッドを追加できます。

#### アクションパーサー

パーサーは、新しい `action` を追加します。ドラマが読み込まれるときに、そのアクションを使う行ごとに呼び出され、その行のイベントを作成します。行の処理が終わったら `true` を返してください。処理済みの行では `jump` 列が無視されるので、ジャンプが必要な場合はパーサーの中で `line["jump"]` を読み取ります。組み込みアクションは置き換えられません。

```cs
[ElinDramaActionParser("my_action")]
public static bool ExampleParser(DramaManager dm, Dictionary<string, string> line) 
{
    dm.AddEvent(new DramaEventTalk(line["actor"], () => {
        // 処理
        return "テキスト行！";
    }));
    // この行は処理済み
    return true;
}
// または手動で登録
CustomDramaExpansion.AddDramaActionParser("my_action", ExampleParser);
```

#### アクションの呼び出し

`[ElinDramaActionInvoke]` アトリビュート（属性）は、`invoke*` で呼び出せるメソッドを追加します。シートに書く名前はメソッド名で、大文字と小文字は区別されません。組み込みのメソッドと同じ名前にすると、組み込みのほうが置き換えられるので、重複しない名前を付けてください。

::: code-group
```cs [パラメータの自動変換]
[ElinDramaActionInvoke]
public static bool give_item(DramaManager dm, Dictionary<string, string> line,
                             string itemId,
                             int count = 1)
{
    var chara = dm.GetChara(line["actor"]);
    chara.Pick(ThingGen.Create(itemId).SetNum(count));

    return true;
}

[ElinDramaActionInvoke]
public static bool check_element(DramaManager dm, Dictionary<string, string> line,
                                 string elementAlias,
                                 DramaValueExpression expr)
{
    var chara = dm.GetChara(line["actor"]);
    return chara.HasElement(elementAlias) && expr.Compare(chara.Evalue(elementAlias));
}
```

```cs [パラメータを展開しない]
[ElinDramaActionInvoke]
public static bool run_command(DramaManager dm, Dictionary<string, string> line,
                               params string[] parameters)
{
    string.Join(' ', parameters).EvaluateAsCommand();
    return true;
}
```

:::

メソッドは `static` で、`bool` を返す必要があります。パラメータは `DramaManager dm, Dictionary<string, string> line` で始めてください。

それより後のパラメータには、式に書いた値が、宣言した型に変換されて渡されます。使える型は、`string`、数値、`bool`、列挙型、`DramaValueExpression`、および `public static bool TryParse(string, out T)` メソッドを持つ型です。デフォルト値を付けたパラメータは省略できます。すべてのパラメータをテキストのまま受け取るには、`string[]` を 1 つだけ宣言します。

ほかの例は、デコンパイラでゲームの `CustomDramaExpansion` クラスを参照してください。

## スクリプト

ドラマシートの中で C# コードを直接実行できます。`action` を `eval` にし、`param` にコードを書きます。対応する C# のバージョンとデフォルトの名前空間は、[Scripting](../5_Elin%20API/scripting) を参照してください。

スクリプトの中では、次の名前を使えます。

- `dm`：現在の `DramaManager`
- `line`：現在の行（`Dictionary<string, string>`）
- `tg`：対象の `Chara`
- `pc`：プレイヤーの `Chara`

|jump|action|param|
|-|-|-|
|`my_step`|`eval`|`return tg.GetInt("my_flag") == 0 && pc.LV >= 15;`|

実行後の動作は、戻り値と `jump` 列によって決まります。

- `bool` を返し、`jump` にステップがある：`true` ならジャンプし、`false` なら次の行に進みます。
- `string` を返し、`jump` が `eval_result`：返した文字列のステップにジャンプします。空の文字列なら次の行に進みます。ステップが存在しない場合は、ドラマがエラーで閉じます。
- `bool` を返し、行に `id` があって `jump` がない：`true` ならその行のテキストを表示します。判定のタイミングは[動的条件](#動的条件)を参照してください。
- 戻り値がない：スクリプトを実行し、`jump` があればそのステップに移動します。

スクリプトをコンパイルできない場合や、例外が発生した場合は、ドラマがエラーで閉じます。

ドラマシートと同じフォルダにあるスクリプトファイルを実行するには、`param` に `<<<script_snippet.cs` と書きます。

### 変数の受け渡し

後のスクリプトに値を渡すには、`Script` に保存します。読み取るときは、元の型に変換してください。

```cs
// 最初の eval
Script["my_random_value"] = EClass.rnd(100) * 5;

// 後の eval
var value = (int)Script["my_random_value"];
```

保存した値は、同じ会話の中のすべてのスクリプトで共有されます。`eval` アクション、[`invoke*` 式](#特殊メソッド)の `eval(...)`、[`#eval` のテキスト](#動的なテキスト)のどれからでも読み書きできます。`var` で宣言した変数は、そのスクリプトの中でしか使えません。

値は `reload` を実行しても残り、ダイアログを閉じると消えます。一度も書き込んでいないキーを読み取ると `null` が返り、`null` を数値に変換するとエラーになります。値を書き込むスクリプトが実行されていない可能性がある場合は、`(int)(Script["my_random_value"] ?? 0)` と書いて読み取ってください。値がなければ `0` になります。

次回以降の会話でも数値を使うには、`pc` のフラグとして保存します。

```cs
pc.SetInt("my_saved_value", 5);
var saved = pc.GetInt("my_saved_value");
```

`setFlag` と `hasFlag` も同じフラグを使います。フラグはセーブデータに保存されるので、重複しない名前を付けてください。

### よく使う例

|機能|コード|
|-|-|
|指定したステップにジャンプする|`dm.Goto("my_new_step");`|
|指定したステップにジャンプする（`jump` は `eval_result`）|`return "my_new_step";`|
|テキストを 1 行表示してから、指定したステップにジャンプする|`dm.AddTempTalk("text", "actor", "jump");`|
|actor の `Chara` を取得する|`var chara = dm.GetChara("tg");`|
|パーティに勧誘する|`chara.MakeAlly();`|
|レベルを 5 上げる|`chara.SetLv(chara.LV + 5);`|

`dm.Goto` を呼び出す行では、`jump` 列を空欄にしてください。ドラマは指定したステップの最初の行から続き、スクリプトの `dm.Goto` より後のコードも実行されます。ステップが存在しない場合、`dm.Goto` は何もしません。

わからないことがあれば、Elona Discord で **@freshcloth** に聞くか、[メール](mailto:dk@elin-modding.net)で連絡してください。

[item-id-link]: https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=1479265439#gid=1479265439
[material-alias-link]: https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit?gid=580505110#gid=580505110
[condition-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=921112246#gid=921112246
[character-id-link]: https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1622484657#gid=1622484657
[religion-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=729486062#gid=729486062
[zone-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752
[element-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1766305727#gid=1766305727