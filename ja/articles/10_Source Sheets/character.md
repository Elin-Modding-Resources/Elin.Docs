---
title: Chara キャラ
author: DK
description: キャラクターデータの記入方法。
date: 2026/5/2 03:00
tags: SourceSheet/Chara
---

# キャラシート (Chara)

<LinkCard t="SourceChara" u="https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=381811303#gid=381811303" />

**ソースシートを作成するときは、必ず公式シートの最初の 3 行をそのままコピーし、4 行目からデータを入力してください。**

::: details 列、空行、空セルについて
**公式のヘッダー行は、行全体をそのままコピーしてください。** 足りない列は空の値で埋められ、Player.log に `#source ill-format` の警告が出力されます。列の順序が入れ替わっている場合は、ヘッダー名で対応付けられます。

**`id` が空の行があると、シートの読み込みはそこで終わります。** それ以降の行は警告なしですべて無視されるので、データの区切りに空行を使わないでください。

**空のセルには 3 行目のデフォルト値が使われます。** `race` は `norland`、`job` は `none`、`category` と `_idRenderData` は `chara`、`LV` は `1`、`chance` は `100`、`tiles` と `colorMod` は `0` です。

自分のシートの 3 行目を書き換えると、そのシートのすべての行のデフォルト値を設定できます。
:::

## 列の説明

|列|タイプ|説明|
|-|-|-|
|id|テキスト|キャラクターの一意の ID です。Elin 本体や他の Mod の項目と ID が同じ場合は、最後に読み込まれたシートが他のシートを上書きします。スペースは使わず、`mymod_chara_yajyuu_senpai` のような snake_case で書いてください。|
|_id|整数|図鑑での並び順です。任意の整数を指定できます。重複してもかまいません。|
|name_JP|テキスト|ゲーム内で表示される日本語名です。|
|name|テキスト|ゲーム内で表示される英語名です。他の言語には [SourceLocalization.json](./localization) を使います。|
|aka_JP|テキスト|ゲーム内で表示される日本語の異名です。|
|aka|テキスト|ゲーム内で表示される英語の異名です。他の言語には [SourceLocalization.json](./localization) を使います。|
|idActor|テキスト[]|[PCC パーツ](../15_Texture%20Mods/pcc)で描画するキャラクターにだけ記入します。`pcc` はパーツをランダムに選びます。`pcc,unique,jure` は `Actor/PCC/unique` にある身体パーツ `pcc_body_jure` を使います。|
|sort|整数|SourceChara では使われません。|
|size|整数[]|キャラクターが占めるタイル数です。通常は空欄にします（1 タイル）。`2,2` は 2×2 タイルを占めます。`size` を記入したキャラクターは押しのけられません。また、`recruitItems` を記入しないと勧誘できません。|
|_idRenderData|テキスト|スプライトの参照先です。`@chara` は、**Texture** フォルダにある同じ ID のテクスチャを使います。独自のテクスチャを持つ Mod キャラクターでは、**必ず** `@chara` を指定してください。`chara` や `chara_L` などは、ゲームのスプライトシートのうち `tiles` で指定したタイルを使います。これらのタイルは **Texture Replace** で差し替えられます（スロットには限りがあり、他の Mod が同じタイルを差し替えることもあります）。空欄は `chara` と同じなので、Mod キャラクターに `@chara` を書かないと、違うスプライトが表示されます。|
|tiles|整数[]|スプライトシートのタイル ID、または Mod キャラクターの [スキンセット](../15_Texture%20Mods/variation#キャラクタースキンセット) です。|
|tiles_snow|整数[]|雪のあるマップで使うタイル ID です。Mod キャラクターでは、代わりに[スプライトバリエーション](../15_Texture%20Mods/variation)を使います。|
|colorMod|整数|色の彩度補正です。主に `100` を指定し、グレースケールのスプライトに `mainElement` の色を付けるために使います。`0` では着色されません。|
|components|テキスト[]|SourceChara では使われません。|
|defMat|テキスト|キャラクターの素材です。死体が肉でない場合は、死体にもこの素材が使われます。SourceBlock の Material シートの alias 列から選びます。空欄の場合は種族の素材が使われます。|
|LV|整数|キャラクターの「危険度」です。どの危険度で出現するか、雇用や購入の価格、種族と職業から計算される基礎ステータスに影響します。|
|chance|整数|ランダム生成の重みです。奴隷商人と調教師の取り扱いリストにも使われます。デフォルトは `100` です。`0` にすると、そのどれにも出なくなります。|
|quality|整数|レアリティの段階です。空欄は `0` として扱われます。**`0`、`3`、`4` のいずれかだけを指定してください。** `0`：通常。`3`：ネームドモンスター。名前が `《》` で囲まれ、有精卵からは同じ種類が孵化します。`4`：ユニークキャラクター。名前が `『』` で囲まれ、有精卵からはチキンが孵化します。マップが再生成されても、重複して生成されません。`3` と `4` は、モンスターボールでの捕獲も調教もできませんが、友好度を上げれば勧誘できます。`0` 以外のキャラクターは、移住希望者の一覧、討伐依頼の対象、奴隷商人と調教師の取り扱いリストには出ません。低い確率でより強い Legendary の個体として生成されることもなくなります。`1` と `2` は、ゲームがプレイ中に自動で割り当てる段階です。カスタム冒険者では空欄でかまいません。|
|hostility|テキスト|プレイヤー、味方、第三者に対する態度です。`Enemy`、`Neutral`、`Friend`、`Ally` のいずれかを指定します。空欄は `Enemy` として扱われます。`Hostile` など、それ以外の値を書くと、キャラクターの生成時に例外が発生します。`Neutral`：攻撃されない限り、攻撃しません。`Friend`：友好的なユニットに敵対する相手を攻撃します。怒らせると、プレイヤーとその仲間も攻撃します。|
|biome|テキスト|Elin 本体のバイオームでは効果がありません。ゲームがこの列を確認するのは、生成リストのないバイオームだけです。本体のバイオームには、すべて生成リストがあります。代わりに[生成フィルタのタグ](#もう一種類のタグ-生成フィルタ)を使ってください。|
|tag|テキスト[]|[行動タグ](#行動タグ)（括弧なし）と[生成設定](#生成設定)（括弧付き）を書きます。タグは**大文字と小文字が区別されます**。|
|trait|テキスト[]|キャラクターの特性です。C# の `Trait*` クラスに対応し、先頭の `Trait` を省いて書きます。**有効なのは最初の 1 つだけ**で、残りは警告なしで無視されます。名前を間違えると通常のキャラクターの特性になり、このときも警告は出ません。冒険者については[冒険者として登録する](#冒険者として登録する)を参照してください。|
|race|テキスト|SourceRace の ID 列から選びます。空欄の場合や ID が存在しない場合は `norland`（ノーランド）になります。|
|job|テキスト|SourceJob の ID 列から選びます。空欄の場合や ID が存在しない場合は `none` になります。|
|tactics|テキスト|戦闘時の戦術です。Tactics シートの ID 列から選びます。空欄の場合は、キャラクター ID と同じ ID の戦術、職業と同じ ID の戦術、`predator` の順に、最初に見つかったものが使われます。存在しない ID を書くと例外が発生します。|
|aiIdle|テキスト|待機中の動き方です。空欄：毎ターン、低い確率でランダムに歩きます。`stand`：ランダムに歩きません。`root`：ランダムに歩かず、主人やパーティのリーダーにも付いていきません。**必ず小文字で書いてください。** それ以外の書き方は空欄と同じ扱いになり、警告も出ません。|
|aiParam|整数[]|3 つの数値を、敵との間に保つ距離、毎ターンその距離へ移動する確率、もう一度移動する確率（デフォルトは `100`。ほとんど使われません）の順に書きます。最初の 2 つを省略すると、戦術の設定が使われます。|
|actCombat|テキスト[]|戦闘中に使うアビリティと魔法です。SourceElement の alias 列から選び、半角カンマで区切ります。`/N` を付けると使用確率を設定できます（デフォルトは `100`）。バフをパーティ全体にかけるには、確率の後ろに `/pt` を付けます（キャラクターが味方の場合だけ有効です）。例：`ActThrowPotion/30,SpWeakness,SpSpeedDown,SpWisdom/50/pt`。存在しない項目は取り除かれ、Mod エラーが表示されます。|
|mainElement|テキスト[]|主エレメントです。`Fire`、`Cold`、`Lightning`、`Darkness`、`Mind`、`Nether`、`Nerve`、`Sound`、`Chaos`、`Poison`、`Holy`、`Cut`、`Acid`、`Impact`、`Magic`、`Ether`、`Void` から選びます。`/N` を付けると、`Poison/80` のようにエレメントのレベルを設定できます（デフォルトは `10`）。半角カンマで区切って複数書くと、ランダムに 1 つ選ばれます。強いエレメントが選ばれると、キャラクターのレベルが上がります。**エレメント名を間違えると、キャラクターの生成時に例外が発生します。**|
|elements|テキスト|フィートやエンチャントなどのパッシブ効果です。SourceElement の alias 列から選び、半角カンマで区切ります。`/N` を付けるとレベルや数値を設定できます（デフォルトは `1`）。値は種族と職業の値に**加算**されるので、継承した効果を打ち消すには負の値を書きます。`0` を書いても何も変わりません。例：`invisibility/1` はキャラクターを透明化します。`antidote/-30` は肉に毒を持たせます。`antidote/30` は肉に毒を治す効果を持たせるか、種族の `-30` を打ち消します。書き間違えた項目は効果がなく、Player.log に `#element not found` が出力されます。|
|equip|テキスト|職業の装備テンプレート（Job シートの `equip` 列）を置き換えます。空欄の場合は職業のテンプレートが使われます。`none` では装備が生成されません。`archer` は弓またはクロスボウ、`inquisitor` と `gunner` は銃を追加します。`warrior` など、それ以外の値では遠距離武器は追加されません。値は**大文字と小文字が区別されます**。この列を記入したキャラクターには、種族の `EQ` 列が空でも装備が生成されます。|
|loot|テキスト[]|追加のドロップアイテム（Thing または ThingV の ID）です。半角カンマで区切ります。**すべての項目に `/N` が必要です。** 書き忘れると、キャラクターが死亡したときにエラーになります。`N` は千分率です。1000 未満の場合は 1 個ドロップする確率で、`medal/500` は 50% です。1000 以上の場合は `N / 1000` 個が必ずドロップし、余りがもう 1 個ドロップする確率になります。`medal/3000` は必ず 3 個です。`medal/2500` は必ず 2 個で、さらに 50% の確率で 3 個目がドロップします。プレイヤーの勢力のキャラクターはドロップしません。ユーザーマップでもドロップしません。|
|category|テキスト|空欄にして、デフォルトの `chara` を使います。|
|filter|テキスト[]|SourceChara では使われません。|
|gachaFilter|テキスト[]|ガチャでこのキャラクターを引けるようにします。書ける値は `resident` と `livestock` だけで、両方書いてもかまいません。住人のガチャには `resident`、家畜のガチャには `livestock` が必要です。ユニークのガチャには、`resident` に加えて `quality` が `4` であることが必要です。|
|tone|テキスト|効果はありません。口調は `bio` の 5 番目の項目に書きます。|
|actIdle|テキスト[]|戦闘中以外の行動です。半角カンマで区切って複数書くと、毎回ランダムに 1 つ選ばれます。指定できる値：`readBook`、`buffMage`、`buffThief`、`buffGuildWatch`、`buffHealer`、`torture_snail`、`janitor`、`cast`、`bartender`、`baker`、`butcher`、`banker`、`fisher`。|
|lightData|テキスト|キャラクターが発する光の色です。本体のキャラクターでは `wisp`、`wisp_bright`、`fireplace` が使われています。|
|idExtra|テキスト|追加の描画データです。本体のキャラクターでは `deep_jellyfish` が使われています。|
|bio|テキスト|スラッシュで区切った値です。スペースは入れません。`gender`（`m`/`f`/`n`）、`age`、`height`、`weight`、`chara_tone.xlsx` の `tone`、`chara_talk.xlsx` の `talk` の順に書きます。例：`f/51044/152/46/friendly\|私\|あなた`。詳しくは [bio 列](#bio-列)を参照してください。|
|faith|テキスト|信仰の ID です。信仰を固定したキャラクターは、ゲーム内で改宗させられません。空欄の場合はランダムになります。存在しない ID を書くと、キャラクターの生成時に例外が発生します。|
|works|テキスト[]|SourceHobby の alias 列から選びます。空欄の場合はランダムに 1 つ決まります。エイリアスが存在しない項目はスキップされ、Mod エラーが表示されます。|
|hobbies|テキスト[]|`works` と同じです。|
|idText|テキスト|`CharaText` シートの行の ID です。空欄の場合は、キャラクター ID と同じ ID の行が使われます。詳しくは[状況別吹き出し](#状況別吹き出し)を参照してください。|
|moveAnime|テキスト|移動アニメーションです。`hop` か空欄にします。|
|factory|テキスト[]|SourceChara では使われません。|
|components|テキスト[]|重複した列で、SourceChara では使われません。シートに同じ名前の列がある場合は、**後ろの列**が使われます。|
|recruitItems|テキスト[]|`UniqueCharaNoJoin` など、勧誘できない特性を持つキャラクターを勧誘するときに、プレイヤーが渡すアイテムです。`アイテムID/個数` の形式で書きます。有効なのは最初の 1 つだけです。|
|detail_JP|テキスト|SourceChara では使われません。メモに使えます。|
|detail|テキスト|SourceChara では使われません。メモに使えます。|

## bio 列

```
gender/age/height/weight/tone/talk
```

6 つの項目は、順に性別、年齢、身長、体重、口調、話題です。**省略できるのは末尾の項目からだけです。** `f////friendly` のように途中の年齢、身長、体重を空にすると、キャラクターの生成時に例外が発生します。

性別を空にしたときの結果は、この列の残りの部分によって変わります。

- **列全体が空**：性別を含めて、すべてランダムになります。
- **最初の項目だけが空**（例：`/17/152/46`）：キャラクターは**男性**になります。`f` と `n` 以外の値はすべて男性になります。大文字の `F` と書き間違えた場合も同じです。

年齢には歳の数を書きます。生まれた年は、そこからゲームが計算します。身長と体重は、cm と kg で表示されます。

人間のキャラクターには、デフォルトでランダムなポートレートが使われます。**年齢を書くと、ランダムではなくなります。** ただし、`randomPortrait` タグがある場合はランダムのままです。

口調の項目は、`|` でさらに 3 つに分けられます。

```
toneId|一人称|二人称
```

`toneId` は `chara_tone.xlsx` の ID です。空欄の場合は `default` が使われます。後ろの 2 つは、セリフの中の一人称と二人称を置き換えます。**ゲームの言語が日本語のときだけ有効です。**

キャラクター情報に表示される伝記を変更するには、`addBio(ID)` を使います。詳しくは[カスタム伝記](#カスタム伝記)を参照してください。

## 行動タグ

`tag` 列に書くタグのうち、括弧のないものが行動タグです。ゲームが認識するのは次のタグです。書き間違えたタグは効果がなく、エラーも出ません。

::: warning この一覧はアイテムと共用です
`seed`、`gift`、`currency`、`dish_bonus` など、アイテムにだけ効果のあるタグが含まれています。キャラクターに書いても何も起こりません。
:::

```
important, repeatSwing, nonHold, nonPick, canMelee, boss, currency, randomName,
noDrop, hidden, wilds, neg, replica, seed, rareSeed, gift, ignoreUse,
throwWeapon, throwWeaponEnemy, notHumanMeat, noRandomProduct, suicide, kamikaze,
randomSkin, noPortrait, randomPortrait, rareResource, tourism, staticSkin,
godArtifact, noWish, dish_bonus, dish_fail, random_color, noRandomEnc, noMix,
bigFish, noSkinRecipe, animal, human, undead, machine, horror, fish, fairy, god,
dragon, plant, antiSpider, shield, humanSpeak, throwBall, alwaysDropCorpse,
allowDevour, noRide, ride, allowIngredient, nurse, notMeAgain, fixedMat
```

次のタグは、キャラクターに対して以下の効果があります。`mini`、`maxi`、`water` は上の一覧にはありませんが、使い方は同じです。

|タグ|効果|
|-|-|
|`mini`|ランダムに決まる身長が 10 分の 1 になります。|
|`maxi`|ランダムに決まる身長が 10 倍になります。|
|`humanSpeak`|会話に括弧を使いません。詳しくは[人間らしい会話にするには](#人間らしい会話にするには)を参照してください。|
|`randomPortrait`|`bio` に年齢を書いても、ランダムなポートレートを使います。|
|`noPortrait`|ランダムなポートレートを使いません。|
|`water`|待機中は深い水場へ向かいます。ランダムに歩くときも、深い水場から陸へは上がりません。後述の生成フィルタのタグでもあります。|

### もう一種類のタグ：生成フィルタ

ランダム生成では、生成リスト（SpawnList シート）からキャラクターが選ばれます。生成リストは、タグでキャラクターを絞り込みます。例：

```
Snow（雪原バイオーム）  →  生成リスト c_snow  →  タグ snow が必要、タグ neutral を除外
```

タグは、**キャラクターとその種族**のどちらに書いても有効です。よく使われるものは次のとおりです。

|タグ|効果|
|-|-|
|`snow`|雪原バイオームの生成プールに入ります。荒野とダンジョンの生成プールには入りません。|
|`sand`|砂地と水域のバイオームの生成プールに入ります。|
|`water`|水域バイオームと水中のゾーンの生成プールに入ります。荒野とダンジョンの生成プールには入りません。|
|`randomFish`|水中のゾーンに出現する魚の生成プールに入ります。|
|`neutral`|中立キャラクターの生成プール（来訪者、街の住人、移住希望者）に入ります。荒野、ダンジョン、雪原の生成プールには入りません。|
|`pawn`|魔法「駒召喚」で召喚されるキャラクターのプールに入ります。|

これらのタグがないキャラクターも、荒野とダンジョンには生成されることがあります。荒野とダンジョンのリストは、特定のタグを除外するだけだからです。ランダム生成の対象から完全に外すには、`chance` を `0` にします。

Mod は独自の生成リストを追加でき、そこで独自のタグ名を使えます。

## 人間らしい会話にするには

キャラクターが括弧なしで話すようにするには、Chara シートに `humanSpeak` タグを追加するか、Race シートに `human` または `humanSpeak` タグを追加します。

## 生成設定

`tag` 列には、括弧付きの生成設定も書けます。括弧は半角の `()` を使い、タグは半角カンマ `,` で区切ります。全角の括弧を使ったタグは、警告なしで無視されます。

::: warning CWL 向け Mod の旧形式
Custom Whatever Loader（CWL）向けに作られた Mod では、`addZone_derphy` のように、これらのタグをアンダースコアで書きます。この形式も引き続き読み込まれますが、新しい Mod では以下の形式を使ってください。
:::

+ `addZone(zoneId@level)`：キャラクターをゾーンに生成します。
+ `addEq(ItemId#Rarity)` / `addEquipment(ItemId#Rarity)`：初期装備を追加します。
+ `addThing(ItemId#Count)`：初期アイテムを追加します。
+ `addFlag(FlagName)` / `addInt(FlagName=1)`：キャラクターに数値を設定します。デフォルトは `1` です。スクリプトでは `chara.GetInt("FlagName")` で読み取ります。
+ `addFlagValue(FlagName=some_value)` / `addStr(FlagName=some_value)`：キャラクターにテキストを設定します。スクリプトでは `chara.GetStr("FlagName")` で読み取ります。
+ `addBio(BioFileId)` / `addBiography(BioFileId)`：[伝記](#カスタム伝記)を設定します。
+ `addStock(StockFileId)`：[商人の在庫](#独自の商人在庫を設定する)を設定します。
+ `addDrama(DramaFileId)`：[ドラマ](./drama)ファイルを設定します。このタグがない場合は、キャラクター ID と同じ名前のドラマファイルが使われます。

`addZone` と `addBio` を除き、これらのタグはキャラクターの生成時に適用されます。セーブデータにすでにいるキャラクターには、タグの変更は反映されません。

### ゾーンへの自動生成

キャラクターをゾーンに生成するには、`addZone(zoneId)` タグを追加します。ゾーン ID は、[SourceGame/Zone](https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752) の **id** 列にあります。階層は `@n` で指定します。`addZone(*)` と書くと、ランダムな街に生成されます。

例えば、`addZone(startSite)` は野原に、`addZone(derphy@-1)` はダルフィの地下 1 階にキャラクターを生成します。

![spawn_ex](./assets/spawn_chara.png)

`addZone` タグ 1 つにつき、キャラクターが 1 体生成されます。例えば、`addZone(lumiest),addZone(little_garden),addZone(specwing),addZone(*)` と書くと、指定した 3 つのゾーンとランダムな街に 1 体ずつ生成されます。冒険者は例外で、最初の有効なゾーンに 1 体だけ生成されます。

セーブデータを読み込むたびに、足りないキャラクターが補われます。そのため、既存のセーブデータでも有効です。ゾーン ID を間違えると、Mod エラーが表示されます。

### 初期装備・アイテムの設定

キャラクターが最初から持っている装備とアイテムを指定できます。`addEq` か `addThing` を 1 つでも書くと、初期の装備とアイテムは指定したものだけになり、通常ランダムに生成されるものは取り除かれます。

装備には `addEq(ItemID#Rarity)` または `addEquipment(ItemID#Rarity)` タグを使います。`Rarity` には次のいずれかを指定します。

|Rarity|ゲーム内の名称|
|-|-|
|`Random`|ゲームの通常の装備生成と同じ方法で、ランダムに決まります。`#Rarity` を省略した場合もこれになります。|
|`Crude`|粗悪|
|`Normal`|普通|
|`Superior`|高品質|
|`Legendary`|奇跡|
|`Mythical`|神器|
|`Artifact`|特別製|

Thing シートの `quality` が `0` 以外のアイテムは、シートのレアリティのままになります。

装備は、対応する部位の空きスロットに装備されます。キャラクターに空きスロットがない場合、装備は追加されず、エラーも出ません。弓や銃などの遠距離武器には対応するスロットがないので、`addThing` で追加してください。

例えば、奇跡の `BS_Flydragonsword` と、レアリティがランダムな `axe_machine` をメイン武器として持たせるには、次のように書きます。
```
addEq(BS_Flydragonsword#Legendary),addEq(axe_machine)
```

アイテムには `addThing(ItemID#Count)` タグを使います。`#Count` を省略すると `1` 個になります。

例えば、`padoru_gift` 10 個と `援軍の巻物` 5 個を持たせるには、次のように書きます。
```
addThing(padoru_gift#10),addThing(1174#5)
```

### 冒険者として登録する

キャラクターを冒険者にして、冒険者ランキングに載せる手順：

1. `trait` 列に `AdventurerCustom` と書きます。
2. 冒険者の居住地として、`addZone` タグを追加します。このタグがないと、冒険者は現れません。

冒険者は街から街へ移動します。居住地にとどまらせるには、`addFlag(StayHomeZone)` タグを追加します。

::: warning CWL 向け Mod の旧形式
CWL 向けの Mod では、特性 `AdventurerBacker` が使われています。これは今も有効ですが、新しい Mod では `AdventurerCustom` を使ってください。
:::

## 独自の商人在庫を設定する

`addStock` タグを付けると、キャラクターが店を開き、指定した商品を売るようになります。商人の特性は必要ありません。`Merchant` のような通常の商人の特性がある場合は、ランダムな商品の代わりに、指定した在庫が並びます。

在庫は `stock_ID.json` という名前の JSON ファイルに書き、`LangMod/**/Data/` フォルダに置きます。例：`stock_my_cnpc_id.json`、`stock_unique_armor.json`

`addStock` に ID を付けない場合は、キャラクター ID が使われます。ファイルが見つからない場合、タグは効果がなく、エラーも出ません。複数の在庫ファイルを組み合わせるには、タグを複数書きます：
`addStock,addStock(unique_items),addStock(unique_armor)`

### 在庫ファイルの構造

在庫の JSON ファイルは、次のような構造です。

```json
{
  "Items": [
    {
      "Id": "example_item",
      "Material": "",
      "Num": 1,
      "Restock": true,
      "Type": "Item",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_limited",
      "Material": "granite",
      "Num": 1,
      "Restock": false,
      "Type": "Item",
      "Rarity": "Artifact",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "example_item_craftable",
      "Material": "",
      "Num": 1,
      "Restock": false,
      "Type": "Recipe",
      "Rarity": "Normal",
      "IdentifyLevel": "Identified"
    },
    {
      "Id": "SpShutterHex",
      "Num": 5,
      "Type": "Spell"
    }
  ]
}
```

フィールド名の大文字と小文字は区別されません。省略したフィールドにはデフォルト値が使われます。

* `Items` は、在庫のアイテムのリストです。
* `Id`  
  アイテム（Thing）の ID です。**必須**です。  
  種類によっては、エレメントのエイリアス、数値の ID、名前などを書きます。下記の種類の表を参照してください。
* `Material`  
  素材のエイリアスです。空欄の場合は、アイテムのデフォルトの素材が使われます。`Item` と `Block` でだけ有効です。  
  デフォルト値：`""`
* `Num`  
  アイテムの個数です。種類によっては別の意味になります。下記の種類の表を参照してください。`Cassette`、`Letter`、`Map`、`Plan`、`Recipe`、`RedBook`、`Usuihon` では無視され、必ず 1 個になります。  
  デフォルト値：`1`
* `Lv`  
  アイテムのレベルです。`-1` では店のレベルに従います。  
  デフォルト値：`-1`
* `Restock`  
  アイテムを補充するかどうかです。`false` にすると限定品になり、1 回しか購入できません。  
  デフォルト値：`true`
* `Type`  
  下記の種類の表を参照してください。  
  デフォルト値：`Item`
* `Rarity`  
  Thing シートのレアリティを置き換えます。そのため、ユニークアイテムには `Artifact` と書いてください。  
  指定できる値：`Crude`、`Normal`、`Superior`、`Legendary`、`Mythical`、`Artifact`。`Random` も指定できますが、アイテムのレアリティは `Crude` より低くなります。  
  デフォルト値：`Normal`
* `IdentifyLevel`  
  アイテムの最初の鑑定状態です。  
  指定できる値：`Identified`、`RequireSuperiorIdentify`、`KnowQuality`、`Unknown`  
  デフォルト値：`Identified`
* `BlessedState`  
  アイテムの祝福状態です。  
  指定できる値：`Doomed`、`Cursed`、`Normal`、`Blessed`  
  デフォルト値：`Normal`
* `PriceCalc`  
  アイテムの価格を置き換える計算式です。  
  引数：`base`（ゲームが本来計算する価格）、`lv`（アイテムのレベル）、`rarity`（アイテムのレアリティ：Crude `-100`、Normal `0`、Superior `100`、Legendary `200`、Mythical `300`、Artifact `400`）  
  例：`"base * 0.2 + lv * 5"`

コードエディタを使っていない場合は、[JSONLint](https://jsonlint.com/) で JSON の書式を確認できます。

> [!Note]
> `NoCopy`、`NoRandomSocket`、`Sockets`、`MapStr`、`MapInt` は、在庫ファイルに書いても効果がありません。Thing シートの `tag` 列で設定してください。

### 在庫アイテムの種類

|Type|説明|
|-|-|
|Item|アイテムです。`Id` は Thing の ID です。|
|Block|ブロックです。`Id` はブロックのエイリアスです。|
|Cassette|カセットテープです。`Id` は BGM の数値の ID です。存在しない ID を書くと、エラーは出ずに、ランダムな BGM になります。|
|Currency|通貨です。`Id` には `money`、`money2`、`plat`、`medal`、`casino_coin`、`ecopo` を指定できます。`Num` は金額です。|
|Category|カテゴリの中からランダムに選ばれるアイテムです。`Id` はカテゴリの ID です。|
|Filter|生成リストの中からランダムに選ばれるアイテムです。`Id` は SpawnList シートの ID です。|
|Tag|特定のタグを持つアイテムの中からランダムに選ばれるアイテムです。`Id` はタグ名です。|
|Letter|手紙です。`Id` は `LangMod/XX/Text/Scroll` にある txt ファイルの名前です。|
|Map|地図です。`Id` は使いません。|
|Perfume|香水です。`Id` はエレメントのエイリアスまたは ID です。|
|Plan|計画書です。`Id` はエレメントのエイリアスまたは ID です。|
|Potion|ポーションです。`Id` はエレメントのエイリアスまたは ID です。|
|Recipe|製作レシピです。`Id` はレシピの ID です。|
|RedBook|本です。`Id` は `LangMod/XX/Text/Book` にある txt ファイルの名前です。|
|Rod|魔法杖です。`Id` はエレメントのエイリアスまたは ID です。`Num` はチャージ回数です。|
|Rune|ルーンです。`Id` はエレメントのエイリアスまたは ID です。`Num` はエンチャントの値です。|
|RuneFree|無法のルーンです。`Id` と `Num` の使い方は `Rune` と同じです。|
|Scroll|巻物です。`Id` はエレメントのエイリアスまたは ID です。|
|Skill|技術書です。`Id` はエレメントのエイリアスまたは ID です。|
|Spell|魔法書です。`Id` はエレメントのエイリアスまたは ID です。`Num` はチャージ回数です。|
|Usuihon|同人誌です。`Id` は信仰の ID です。|

## セリフ＆吹き出し

### 状況別吹き出し

状況別吹き出しは、キャラクターが特定の状況で話す短いセリフです。頭上に吹き出しで表示されます。

![](./assets/bark.png)

セリフは CharaText シートに書き、その行の ID を Chara シートの `idText` 列に記入します。

![](./assets/charatext.png)

1 つのセルには、改行で区切って複数のセリフを書けます。表示されるのは、その中からランダムに選ばれた 1 行です。各行は `"`、`“`、`「`、`*`、`(` のいずれかで始めてください（例：`「ニャー！」`、`*ゴロゴロ*`）。これらの記号で始まらないセリフはメッセージログにだけ表示され、吹き出しは出ません（`dead` 列を除く）。

|列|状況|
|-|-|
|calm|普段|
|fov|視界に入ったとき|
|aggro|戦闘に入ったとき|
|dead|死亡したとき|
|kill|ユニットを倒したとき|

これらの列には英語のセリフを書きます。日本語のセリフは、`calm_JP` のように `_JP` が付いた列に書きます。空欄の場合は英語のセリフが使われます。他の言語には [SourceLocalization.json](./localization) を使います。

### 話がしたい

選択肢 **話がしたい** のセリフは、`dialog.xlsx` ファイルに書きます。このファイルは `LangMod/**/Dialog/` フォルダに置きます。

1. `unique` という名前のシートを作成し、ゲームの会話ファイル `<ElinGamePath>/Package/_Elona/Lang/_Dialog/dialog.xlsx` の `unique` シートから最初の 4 行をコピーします。`<ElinGamePath>` は [Elin のインストール先フォルダ](../2_Getting%20Started/basic_mod)です。
2. 5 行目から、`id` 列にキャラクター ID を、テキスト列にセリフを書きます。複数のセリフは改行で区切ります。`text_JP` は日本語、`text_EN` は英語、`text` はその他の言語に使われます。

::: warning
データは 5 行目から始まります。ソースシートの 4 行目とは異なります。
:::

`quality` が `4` のキャラクターには、このシートに対応する行がある場合だけ **話がしたい** が表示されます。また、括弧なしで話すキャラクターでなければ表示されません。詳しくは[人間らしい会話にするには](#人間らしい会話にするには)を参照してください。

![](./assets/unique.png)

## ドラマ

ドラマは、選択肢や追加アクションを含む会話です。説明は別のページにあります。

<LinkCard t="ドラマ" u="/10_Source Sheets/drama.md" />

## カスタム伝記

キャラクターに独自の伝記を付けるには、`addBio(ID)` タグを使い、`LangMod/**/Data/` フォルダに `bio_ID.json` という名前の JSON ファイルを置きます。例えば、`addBio(my_chara)` は `bio_my_chara.json` を読み込みます。同じファイルを複数のキャラクターで使うこともできます。ファイルが見つからない場合、タグは効果がなく、エラーも出ません。

```json
{
    "BirthDay": 11,
    "BirthMonth": 4,
    "BirthYear": 514,
    "BirthPlace": "地球",
    "BirthLocation": "めえめえ村",
    "Mom": "最高の母",
    "Dad": "最高の父ちゃん",
    "Background": "背景ストーリー",
    "FavFood": "mushroom_rare",
    "FavCategory": "food",
    "LikeThing": "stethoscope",
    "LikeHobby": "martial"
}
```

+ `BirthPlace` と `BirthLocation`：「`BirthPlace` の `BirthLocation`」のように、つなげて表示されます。
+ `FavFood`：Thing、ThingV、Food シートの ID です。
+ `FavCategory`：Category シートの ID です。有効なのは、`gift` 列が `0` より大きいカテゴリだけです。例：`food`、`drink`、`booze`、`book`、`furniture`、`instrument`
+ `LikeThing`：Thing、ThingV、Food シートの ID です。
+ `LikeHobby`：Element シートのエイリアスです。

省略したフィールドや空のフィールドは、ランダムに生成された値のままになります。好みの項目に無効な ID を書いた場合も同じです。

## ポートレートとスプライト

### ポートレート

ポートレートは立ち絵とも呼ばれ、キャラクターと会話するときにダイアログの左側に表示される画像です。

ポートレートは、[Mod パッケージ](../2_Getting%20Started/basic_mod)の `Portrait` フォルダに置きます。サイズとファイル名については、[新規キャラクターModのポートレート](../15_Texture%20Mods/portraits#新規キャラクターmodのポートレート)を参照してください。

### スプライト

スプライト（Sprite）は、マップ上に表示されるキャラクターの画像です。

1. Chara シートの `_idRenderData` 列に `@chara` と書きます。
2. 背景が透明な `.png` 画像を用意し、`ID.png` という名前にします。ID はキャラクター ID と完全に一致させてください。
3. 画像を Mod パッケージの `Texture` フォルダ（`<ElinGamePath>/Package/<ModName>/Texture`）に置きます。

[アニメーションするスプライト](../15_Texture%20Mods/animation)、[大きいサイズのキャンバス](../15_Texture%20Mods/oversized)、条件に応じて変わる[スプライトバリエーション](../15_Texture%20Mods/variation)も使えます。

### サンプル

ポートレートとスプライトについては、Tiny Mita のサンプルを参考にしてください。

<LinkCard t="CWL サンプル：Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />
