---
title: Religion 信仰
author: DK
description: カスタム信仰の作成方法。
date: 2026/5/31 18:00
tags: SourceSheet/Religion
---

# 信仰シート (Religion)

<LinkCard t="SourceGame/Religion" u="https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_" />

**ソースシートを作成するときは、必ず公式シートの最初の 3 行をそのままコピーし、4 行目からデータを入力してください。**

::: details 列、空行、空セルについて
**公式のヘッダー行は、行全体をそのままコピーしてください。** 足りない列は空の値で埋められ、Player.log に `#source ill-format` の警告が出力されます。列の順序が入れ替わっている場合は、ヘッダー名で対応付けられます。

**`id` が空の行があると、シートの読み込みはそこで終わります。** それ以降の行は警告なしですべて無視されるので、データの区切りに空行を使わないでください。

**空のセルには 3 行目のデフォルト値が使われます。** `type` は `Faction`、`tax` は `100`、`relation` は `50` です。

自分のシートの 3 行目を書き換えると、そのシートのすべての行のデフォルト値を設定できます。
:::

::: tip 古い Mod
Custom Whatever Loader（CWL）の旧形式で作られた信仰は、CWL がなくても読み込まれます。`cwl_xxx#minor#cannot` のような ID、`tag` 列に `godArtifact` や `godAbility` と並べて書いた信仰 ID、`religion_elements.json` ファイル、`religion_offerings.json` ファイルが使えます。新しい信仰には、このページの形式を使ってください。
:::

## シートの列

|列|タイプ|説明|
|-|-|-|
|id|テキスト|信仰の一意の ID です。`custom_spaghettigod` のように、必ず `custom` で始めてください。そうしないと、信仰はゲームに追加されません。|
|name_JP|テキスト|日本語の表示名です。|
|name|テキスト|英語の表示名です。他の言語には [SourceLocalization.json](./localization) を使います。|
|name2_JP|テキスト[]|日本語の領域名と略称です。|
|name2|テキスト[]|英語の領域名と略称です（例：`Wind,Lulwy`）。両方とも記入してください。片方しかないと、足りないほうが必要になったときにエラーになります。|
|type|テキスト|`Religion` と書きます。目に見える効果はありません。|
|idMaterial|テキスト|祭壇の素材の alias です。|
|faith|テキスト|使われません。|
|domain|テキスト|使われません。|
|tax|整数|ポリシー「信仰税」を有効にしているとき、この神を信仰する住人が納める税の割合（%）です。|
|relation|整数|ジャーナルに「人類との関係」として表示される値です。|
|elements|エレメント|信者が得るボーナスです。`エレメントの alias/値` の形式で書きます。信仰心が上がると、ボーナスも大きくなります。|
|cat_offer|テキスト[]|この神が受け取る供物のカテゴリです。Category シートの ID を書きます。サブカテゴリも対象になります。|
|rewards|テキスト[]|神からの贈り物です。プレイヤーが祈ったときに授かります。1 つ目の値は仲間になるキャラクターの Chara ID で、15 以上の信仰心が必要です。2 つ目の値は Thing ID で、30 以上の信仰心が必要です。複数のアイテムは `\|` で区切ります（例：`black_angel,shirt_wind\|windbow`）。贈り物のない神では空欄にします。|
|textType_JP|テキスト|日本語の神の種類です。|
|textType|テキスト|英語の神の種類です（例：`God`、`Goddess`）。一部のメッセージでも使われます。|
|textAvatar|テキスト|「化身」の項目に表示されるテキストです（例：`176cm 52kg`）。|
|detail_JP|テキスト|日本語の説明です。|
|detail|テキスト|英語の説明です。|
|textBenefit_JP|テキスト|日本語の恩恵の説明です。|
|textBenefit|テキスト|英語の恩恵の説明です。プレイヤーが祭壇で入信するときに表示されます。|
|textPet_JP|テキスト|使われません。|
|textPet|テキスト|使われません。|

カスタム信仰には、すべて C# クラスの `ReligionCustom` が使われます。独自のサブクラスを使うには、スクリプト Mod で、ソースシートがインポートされた後に登録します。

```cs
using BepInEx;

[BepInPlugin("author.spaghetti", "Spaghetti God", "1.0.0")]
public class SpaghettiPlugin : BaseUnityPlugin {
	void Awake() {
		BaseModManager.SubscribeEvent(EVENT.SourceImported, () => {
			if (ModUtil.TryGetContent<CustomReligionContent>("Religion/custom_spaghettigod", out var content)) {
				content.RegisterCustomReligion(new ReligionSpaghetti());
			}
		});
	}
}

public class ReligionSpaghetti : ReligionCustom {
	// ここで Religion のメンバーをオーバーライドします
}
```

`custom_spaghettigod` は自分の信仰 ID に置き換えてください。イベントの詳細は、[ModUtil とイベント](../5_Elin%20API/modutil)を参照してください。

## ポートレート

信仰にポートレートを付けるには（省略可）、信仰 ID と同じ名前の .png 画像を **Texture** フォルダの直下に置きます（例：`custom_spaghettigod.png`）。画像は 150×200 ピクセルに拡大縮小されます。

![](./assets/religion_portrait.png)

## 神のセリフ

神のセリフは `LangMod/**/Data/god_talk.xlsx` に書きます。ヘッダー行には `id` と自分の信仰 ID を、`id` 列にはセリフの話題を書きます。2 行目は読み飛ばされるので、話題は 3 行目から書いてください。`id` 列は、Elin 本体のシート `<ElinGamePath>/Package/_Elona/Lang/JP/Data/god_talk.xlsx` からコピーします。`<ElinGamePath>` は [Elin のインストール先フォルダ](../2_Getting%20Started/basic_mod)です。1 つのセルに複数の行を書くと、その中の 1 行がランダムに選ばれます。このシートがなくても信仰は機能しますが、神は何も話しません。

![](./assets/god_talk.png)

## 信仰データ

信仰のその他の設定は、`LangMod/**/Data/` フォルダに置く `religion_data.json` という JSON ファイルに書きます。
```json
{
    "custom_spaghettigod": {
        "CanJoin": true,
        "IsMinorGod": false,
        "NoPunish": false,
        "NoPunishTakeover": false,
        "Artifacts": [
            "my_awesome_weapon",
            "my_awesome_armor"
        ],
        "Elements": [
            "vopal",
            "eleLightning",
            "bane_all",
            "r_life"
        ],
        "GodAbilities": [
            "my_awesome_ability"
        ],
        "OfferingMtp": {
            "spaghetti": 20
        },
        "OfferingValue": {
            "mushroom": "base * 16 + 520 + lv * 3 + rarity * 2"
        }
    },
    "custom_example_religion2": {
        "CanJoin": false
    }
}
```

省略したフィールドには、デフォルト値が使われます。

* `CanJoin`  
  プレイヤーが祭壇でこの信仰に入信できるかどうかです。入信できない信仰は、ランダムな祭壇には選ばれません。  
  デフォルト値：`true`  
* `IsMinorGod`  
  マイナー神かどうかです。マイナー神は、ジャーナルの信仰一覧に表示されず、ランダムな祭壇にも選ばれません。  
  デフォルト値：`false`  
* `NoPunish`  
  `true` にすると、プレイヤーがこの信仰を離れても罰を受けません。  
  デフォルト値：`false`  
* `NoPunishTakeover`  
  `true` にすると、他の神の信者がこの信仰の祭壇の乗っ取りに失敗しても、罰を受けません。  
  デフォルト値：`false`  
* `Artifacts`  
  この信仰の神器の Thing ID です。`rewards` に書いた贈り物のアイテムもここに書き、[Thing](./thing) シートでそれぞれに `godArtifact` タグを付けてください。  
* `Elements`  
  これらの神器に付いたエンチャントのうち、プレイヤーの勢力のメンバー全員に効果があるものの alias です。プレイヤーがこの神を信仰している間だけ有効です。この効果は、神がアイテムを授けたときか、祭壇でアイテムを作り直したときに設定されます。自分で生成したアイテムにはありません。`DV`、`PV`、`HIT`、`DMG`、`penetration` は、ここに書いても効果がありません。  
* `GodAbilities`  
  この神に属するアビリティの alias です。[Element](./element) シートの alias を書きます。アビリティを使うと、神が `ability` の話題のセリフを話します。Element シートの行には `godAbility` タグも必要です。  
* `OfferingMtp`  
  特定の Thing ID のアイテムに適用される、供物の価値の倍率です。ここに書いたアイテムは、カテゴリが `cat_offer` になくても受け取ってもらえます。`_meat`、`meat_marble`、`deadbody`、`dattamono` には倍率が適用されないので、`OfferingValue` を使ってください。  
* `OfferingValue`  
  特定の Thing ID のアイテムの、供物としての価値です。算術式で書きます。計算結果は、スタック全体の価値になります。ここに書いたアイテムも、カテゴリが `cat_offer` になくても受け取ってもらえます。  
  引数：`base`（スタック全体の本来の供物の価値。この神が本来受け取らないアイテムでは `0`）、`lv`（アイテムのレベル）、`rarity`（レアリティ 1 段階につき 100。「普通」は `0`、「高品質」は `100`、「特別製」は `400`）  

## 神の加護

信仰には、信者全員が得る加護のフィートを追加できます（省略可）。[Element](./element) シートで、`featGod_element1` など Elin 本体の加護をコピーして書き換えます。新しい `id` を付け、`alias` は `featGod_` + 信仰 ID + `1` にします（例：`featGod_custom_spaghettigod1`）。
