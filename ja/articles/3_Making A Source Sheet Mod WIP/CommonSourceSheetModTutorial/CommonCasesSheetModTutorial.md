---
title: ソースシート Mod チュートリアル
author: Han
description: よくあるソースシート Mod の作例を紹介するチュートリアル。
date: 2026/6/16 12:00
tags: SourceSheet/Tutorial
---

# ソースシート Mod のよくある作例

## はじめに
このチュートリアルでは、多くの人が作りたいと思う種類の Mod をいくつか紹介します。  
まず、専用の種族フィートと種族アビリティを持つカスタム種族を作ります。  
次に、その種族のカスタム冒険者を作ります。ゲーム内でこの冒険者に出会い、仲間にすることができます。  
冒険者には、レアリティが特別製（Artifact）の専用武器を持たせます。

## 前提知識と準備
先に次のチュートリアルを読んでください。
1) [Elin Mod パッケージの基本](../../2_Getting%20Started/basic_mod)：Mod フォルダの作り方。
2) [Elin シート Mod 制作の基本](../../2_Getting%20Started/sourcesheet_setup)：ソースシートとは何か、ゲームがソースシートをどう読み込むか。

このチュートリアルで説明するのは、作例で使う列だけです。この Wiki の `ソースシート` セクションには、シートの種類ごとに、すべての列を説明するページがあります。

![](./Assets/SourceSheetSidebar.png)  

種族、冒険者、武器は、シートだけで作れます。フィートとアビリティには、少量の C# コードも必要です。これらも作る場合は、[スクリプト Mod プロジェクトの作成](../../2_Getting%20Started/Script%20Mods/script_mod)に従ってプロジェクトを用意してください。

### 作業環境の準備
1) 上の 2 つのチュートリアルに従って、新しい Mod パッケージを作成します。
2) コードエディタを用意します。VS Code は無料です。JetBrains Rider も、非商用利用なら無料です。
3) `.xlsx` ファイルを編集できるソフトを用意します。Microsoft Excel や、無料の LibreOffice Calc などが使えます。
4) Mod の `LangMod/EN` フォルダに `Source.xlsx` を作成します。このチュートリアルで使うシートは、`Element`、`Stat`、`Race`、`Chara`、`Thing` です。6 枚目の `Game` シートは[後で](#adding-the-messages)追加します。  
![](./Assets/AllSheets.png)
5) シートごとに、ナビゲーションバーの**ソースシート**ドロップダウンから同じ名前の公式シートを開き、最初の 3 行を自分のシートにコピーします。`Element` と `Stat` は `SourceGame`、`Race` と `Chara` は `SourceChara`、`Thing` は `SourceCard` にあります。自分のデータは 4 行目から書きます。  
![](./Assets/SheetPrep.png)

## シート編集：新しい種族を作る
このチュートリアルでは、ナーガ（Naga）という種族を作ります。

ナーガは Elin 本体の人魚（`mermaid`）によく似ています。そこで、公式の `Race` シートから人魚の行をまるごと自分の `Race` シートの 4 行目にコピーし、新しい種族に合わせて次のように変更しました。
- `id` を `naga` に変更しました。コピー元の `id` のままにすると、Elin 本体の種族が自分の行で上書きされます。
- 主能力を調整しました。ナーガは魅力が低めで、魔力と耐久に優れています。蛇の特徴を持つので、感覚は特に高くしました。
- 種族が元から持つ DV と速度を上げました。
- フィート「水棲」（`featAquatic`）を 2 から 1 に下げました。ほかのエレメントはほぼそのままです。
- 毒を無効にするため、`resPoison/20` を追加しました。
- `playable` を 5 にしました。これで、キャラクター作成時に `追加の種族と職業` にチェックを入れると、この種族を選べるようになります。
- `elements` 列に `FeatNaga/1` を追加しました。次の節で作る種族フィートです。種族だけを作る場合は追加しないでください。

次の表は、確認または変更した列の一覧です。表にない列は、コピーした行の値のままにします。行をコピーした場合は、`_JP` 列のテキストも書き換えるか、空にしてください。そのままにすると、日本語でプレイする人には元の種族のテキストが表示されます。

<details>
<summary>ナーガの種族シートのデータ</summary>

| 列名 | 値 |
| ----------- | ----------- |
| `id` | naga |
| `name` | Naga |
| `playable` | 5 |
| `tag` | humanSpeak,ride,water,sand |
| `life` | 100 |
| `mana` | 120 |
| `vigor` | 100 |
| `DV` | 25 |
| `PV` | 0 |
| `PDR` | 0 |
| `EDR` | 0 |
| `EP` | 0 |
| `STR` | 8 |
| `END` | 10 |
| `DEX` | 10 |
| `PER` | 14 |
| `LER` | 8 |
| `WIL` | 8 |
| `MAG` | 12 |
| `CHA` | 8 |
| `SPD` | 100 |
| `elements` | featAquatic/1,featRoran/1,FeatNaga/1,regeneration/4,meditation/3,tactics/3,swimming/3,resPoison/20 |
| `figure` | 頭\|首\|体\|背\|手\|手\|指\|指\|腕\| |
| `geneCap` | 6 |
| `height` | 450 |
| `detail` | A mythical creature possessing a human head and torso, but the lower body of a giant snake. A cross between powerful and flexible giant serpents with the intelligence and inquisitiveness of humans, the resulting species is incredibly versatile. Although reptiles normally favor warm and humid climates, some Naga have evolved to be sea-dwellers, allowing them to explore and create fantastic civilizations in the oceans. |

</details>

すべての列の説明は [Race 種族](../../10_Source%20Sheets/race)を参照してください。

### カスタム職業を作る
カスタム職業も同じ方法で作れます。`Job` シートに 1 行記入し、職業フィートを `elements` 列に追加します。詳しくは [Job 職業](../../10_Source%20Sheets/job)を参照してください。

## シート編集：フィートとアビリティを作る
フィートとアビリティは、どちらも `Element` シートに書きます。

どの行にも数値の `id` が必要です。このチュートリアルの id は例なので、自分の id は次のように決めてください。
1) ほかの Mod が使っている id は避けます。2 つの Mod の id が同じ場合、後から読み込まれたほうがもう一方を上書きします。
2) Elin 本体と重複しないように、60000 より大きい id を使います。
3) 誕生日の数字を並べ替えたものなど、ほかの人と重複しにくい数字をプレフィックスにします。プレフィックスが 890621 なら、id は 89062101 から 89062199 になります。

一番簡単なのは、Elin 本体の行をコピーして編集する方法です。この方法なら、よく分からない列にも適切な値があらかじめ入っています。今回必要なのはフィート 1 つとアビリティ 2 つなので、公式の `Element` シートから `featVampire` の行を 1 回、`ActBladeStorm` の行を 2 回コピーしました。

次の表は、変更する列の一覧です。表にない列は、コピーした行の値のままにします。ただし `_JP` 列は、種族のときと同じように書き換えるか、空にしてください。`type` には、[後で](#coding-the-abilities-and-conditions)書く C# クラスの名前を入れます。Serpentine Agility には専用のクラスが不要なので、ゲームの `Ability` クラスを使います。

<details>
<summary>フィート Serpentine Ancestry のシートデータ</summary>

### 種族フィート：Serpentine Ancestry（大蛇の血統）
| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062101 |
| `alias` | FeatNaga |
| `name` | Serpentine Ancestry |
| `type` | FeatNaga |
| `max` | 1 |
| `detail` | A trait inherited from race. |
| `textPhase` | You are descended from Great Serpents. |
| `textExtra` | Grants use of the Serpentine Agility ability,Grants use of the Serpentine Constrict ability |

</details>

<details>
<summary>アビリティ Serpentine Agility のシートデータ</summary>

### 種族アビリティ：Serpentine Agility（蛇の俊敏さ）
| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062102 |
| `alias` | ActSerpentineAgility |
| `name` | Serpentine Agility |
| `aliasParent` | DEX |
| `cost` | 0 |
| `geneSlot` | -1 |
| `target` | Self |
| `proc` | Buff,ConSerpentineAgility |
| `type` | Ability |
| `abilityType` | buff |
| `tag` | noRandomAbility,noShop,noCopy,noCostInc,keepInvisi |
| `cooldown` | 5 |
| `detail` | Focus on your lower body mobility, greatly increasing speed and evasion until you perform a hostile action. |
| `textExtra` | （空欄） |

</details>

<details>
<summary>アビリティ Serpentine Constrict のシートデータ</summary>

### 種族アビリティ：Serpentine Constrict（締めつけ）
| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062103 |
| `alias` | ActSerpentineConstriction |
| `name` | Serpentine Constrict |
| `aliasParent` | STR |
| `cost` | 0 |
| `geneSlot` | -1 |
| `target` | Neighbor |
| `proc` | Debuff,ConSerpentConstriction |
| `type` | ActSerpentineConstriction |
| `categorySub` | attack |
| `abilityType` | debuff |
| `tag` | neg,specialAbility,noRandomAbility,noCostInc |
| `cooldown` | 0 |
| `detail` | Constricts a melee target with your powerful tail, choking them over time and limiting their mobility. Both you and the target will suffer from complete loss of DV. |
| `textExtra` | You must remain adjacent to the target to continue the constriction,You cannot constrict a target already being constricted by another character,Targets can use their Strength to break free. |

</details>

`textExtra` のテキストは、半角カンマ（`,`）の位置で区切られ、箇条書きで表示されます。

すべての列の説明は [Element エレメント](../../10_Source%20Sheets/element)を参照してください。

## シート編集：新しいアビリティが付与する状態を作る

今回の種族アビリティは、バフとデバフを付与します。ゲームデータではこれらを状態（condition）と呼び、`Stat` シートに書きます。ここでは 3 行追加します。

この 3 行は最初から自分で書くので、表にない列は空欄のままにします。空欄の列には、3 行目のデフォルト値が使われます。後で出てくる `Game`、`Chara`、`Thing` シートも同じです。

*注：チュートリアルなので、状態の内容は単純にしています。バランスを考えると、パワーに応じて効果が変わるようにしたほうがよさそうです。私なら倍率にすると思いますが、少し複雑になるため、このチュートリアルでは扱いません。*

次の列には、決まった書き方があります。
- `type` には、`Element` シートと同じように C# クラスの名前を書きます。
- `elements` には、エレメントの alias と増減する値を 2 つ 1 組で並べます。`SPD,50,DV,50` と書くと、速度が 50、DV が 50 上がります。
- `element` は、状態に使うアイコンを決める列です。自作のアイコンを使う場合は、その状態の alias を書きます。
- `textPhase` と `textEnd` の `#1` は、キャラクターの名前に置き換わります。英語の動詞を `lower(s)` や `are/is` のように書くと、ゲームが正しい形を選びます。

<details>
<summary>状態 Serpentine Agility のシートデータ</summary>

### バフ：Serpentine Agility（蛇の俊敏さ）
速度と回避力を上げるバフで、敵対行動をとると解除されます。ナーガはこれを使って、奇襲をかけたり、危険な場所からすばやく逃げたりできます。

| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062104 |
| `alias` | ConSerpentineAgility |
| `name` | Serpentine Agility |
| `type` | ConSerpentineAgility |
| `group` | Buff |
| `duration` | 1 |
| `elements` | SPD,50,DV,50 |
| `colors` | buff |
| `element` | ConSerpentineAgility |
| `strPhase` | Serpentine Agility |
| `textPhase` | #1 lower(s) their body to focus on mobility. |
| `textEnd` | #1 return(s) to an upright position. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are focusing on your lower serpentine body to maximize your movement. |

</details>

<details>
<summary>状態 Serpent Constricted のシートデータ</summary>

### デバフ：Serpent Constricted（締めつけられている）
締めつけられた対象に付く状態です。対象はほとんど動けないので、速度、回避力、命中が下がります。

| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062105 |
| `alias` | ConSerpentConstriction |
| `name` | Serpent Constricted |
| `type` | ConSerpentConstriction |
| `group` | Debuff |
| `duration` | 1 |
| `elements` | SPD,-25,DV,-100,HIT,-25 |
| `colors` | fear |
| `element` | ConSerpentConstriction |
| `strPhase` | Serpent Constricted |
| `textPhase` | #1 are/is constricted. |
| `textEnd` | #1 are/is no longer constricted. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are being constricted violently. |

</details>

<details>
<summary>状態 Serpent Constricting のシートデータ</summary>

### デバフ：Serpent Constricting（締めつけ中）
ナーガが Serpentine Constrict を使ったときに、ナーガ自身に付く状態です。回避力が下がり、攻撃を受けやすくなります。ただし、対象を押さえるのに使うのは下半身だけなので、上半身では普段と同じ速さで攻撃できます。

| 列名 | 値 |
| ----------- | ----------- |
| `id` | 89062106 |
| `alias` | ConSerpentConstricting |
| `name` | Serpent Constricting |
| `type` | ConSerpentConstricting |
| `group` | Debuff |
| `duration` | 1 |
| `elements` | DV,-100 |
| `colors` | stance |
| `element` | ConSerpentConstricting |
| `strPhase` | Serpent Constricting |
| `textPhase` | #1 constrict(s) their target. |
| `textEnd` | #1 are/is no longer constricting a target. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are focused on constricting a target. |

</details>

## シート編集：アビリティのメッセージを追加する {#adding-the-messages}

次の節のコードは、4 種類のメッセージをログに表示します。メッセージのテキストは `id` で検索されます。`Source.xlsx` に `Game` シートを追加し、公式の `Lang` ファイルにある `Game` シートから最初の 3 行をコピーして、次の行を書き加えてください。`id` が見つからない場合は、メッセージの代わりに `id` がそのままログに表示されます。

`#1` と `#2` は、キャラクターの名前に置き換わります。ここでは英語の動詞をそのまま書きます。`(s)` や `are/is` の形は使わないでください。

<details>
<summary>Game シートのデータ</summary>

| `id` | `text` |
| ----------- | ----------- |
| `serpentine_constriction_start` | #1 coils around #2 and starts to constrict. |
| `serpentine_constriction_damage` | #1 is being choked. |
| `serpentine_constriction_escape` | #1 breaks free from #2. |
| `serpentine_constriction_release` | #1 releases #2. |

</details>

## コード：アビリティと状態 {#coding-the-abilities-and-conditions}

この節のコードは少し複雑で、大部分は今回の作例に合わせたものです。アビリティや状態を作らず、フィートだけを作りたい場合は、[この節を飛ばしてかまいません](#coding-the-feat)。

クラス名は、シートの `type` の値と同じにします。名前空間は自由に決められます。

<details>
<summary>Serpentine Agility のコード</summary>

`ConSerpentineAgility.cs` は、とても短いクラスです。

```C#
namespace MyMod.Stats;

public class ConSerpentineAgility : BaseBuff
{
    public override ConditionType Type => ConditionType.Buff;
    
    // TimeBased の状態では、キャラクターのターンごとではなく、ゲーム内の時間経過に応じて Tick が呼ばれます。
    public override bool TimeBased => true;
    
    // このアビリティは「オン/オフの切り替え」に近いので、通常は残り時間として表示される数字を隠します。
    public override string TextDuration => "";
    
    public override void Tick()
    {
        // 基底クラスの Tick() は残り時間を減らします。ここでは空にしているので、ナーガが敵対行動をとるまで状態が続きます。
    }
}
```

キャラクターが敵対行動をとったときに状態を解除するため、小さなパッチクラス `CharaPatches.cs` も追加します。パッチは、プラグインが `Harmony.CreateAndPatchAll` を呼び出すまで有効になりません。プラグインテンプレートの `Plugin.cs` には、この呼び出しが最初から入っています。

```C#
using HarmonyLib;
using MyMod.Stats;
namespace MyMod.Patches;

[HarmonyPatch(typeof(Chara))]
internal class CharaPatches : EClass
{
    // Prefix は指定した元の関数より先に実行されます。そのため、キャラクターが敵対行動をとると、まずこの関数が呼ばれます。
    [HarmonyPatch(nameof(Chara.DoHostileAction))]
    [HarmonyPrefix]
    internal static bool DoHostileAction_Prefix(Chara __instance, Card _tg, bool immediate = false)
    {
        // ナーガ：敵対行動をとったら Serpentine Agility を解除します。
        ConSerpentineAgility serpentineAgility = __instance.GetCondition<ConSerpentineAgility>();
        serpentineAgility?.Kill();

        // Prefix で true を返すと、続けて元の関数が実行されます。
        return true;
    }
}
```

</details>
<details>
<summary>Serpent Constricting と Serpent Constricted のコード</summary>

どちらの状態でも同じ検索処理が必要なので、`HelperFunctions.cs` というクラスを作り、次の関数を入れました。

```C#
using System.Linq;

namespace MyMod.Common;

public static class HelperFunctions
{    
    /// <summary>
    /// 対になる状態を持つキャラクターを探すヘルパー関数です。
    /// 締めつける側と締めつけられる側の両方で使います。
    /// </summary>
    /// <param name="conditionCarrier">別のキャラクターの状態と対になる状態を持つキャラクター。</param>
    /// <param name="linkedUID">探すキャラクターの UID。</param>
    /// <returns>見つかった場合は、対になる状態を持つキャラクター。</returns>
    internal static Chara? FindLinkedConditionCarrier(Chara conditionCarrier, int linkedUID)
    {
        Chara? linkedCarrier = null;
        conditionCarrier.pos.ForeachNeighbor(delegate(Point p)
        {
            // ForeachNeighbor には元の位置も含まれるので、飛ばします。
            if (!p.Equals(conditionCarrier.pos))
            {
                // 隣接するキャラクターの中に、対になるキャラクターがいるか調べます。
                foreach (Chara potentialLink in p.Charas.Where(potentialLink => potentialLink.uid == linkedUID))
                {
                    linkedCarrier = potentialLink;
                    break;
                }
            }
        });
        
        return linkedCarrier;
    }
}
```

`ConSerpentConstriction.cs` は、締めつけられる側に付く状態です。

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstriction : BaseDebuff
{
    // 窒息と同じように、締めつけられている間は自然回復できません。
    public override bool PreventRegen => true;
    
    // ナーガが同時に締めつけられる対象は 1 体だけなので、相手のキャラクターの一意の識別子（uid）を状態に記録します。
    // JsonProperty を付けると、この値がセーブデータに書き込まれます。
    // 状態を付与するときは、必ずこの値を設定してください。
    [JsonProperty(PropertyName = "L")] public int LinkedUID;
    
    public override ConditionType Type => ConditionType.Debuff;
    
    // このアビリティは「オン/オフの切り替え」に近いので、通常は残り時間として表示される数字を隠します。
    public override string TextDuration => "";
    
    // この状態が解除されたら、締めつけている側のキャラクターからも、対になる状態を解除します。
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstricting>();
    }

    public override void Tick()
    {
        // キャラクターがワールドマップにいる場合は、この状態を終了します。
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // 締めつけられている側に、抜け出すチャンスを与えます。
        // まず、対象を締めつけているナーガを探します。この状態は近接攻撃の距離でしか付与できないので、隣接するタイルだけを調べます。
        Chara? constrictor = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // ナーガが死亡しているか、隣接していない場合は、この状態を解除します。
        if (constrictor is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // EClass.rnd(n) は 0 から n - 1 までの乱数を返します。
        // EClass.rndHalf(n) は、n の半分に、その半分より小さい乱数を足した値を返します。結果は必ず n の半分以上になります。
        // ここでは双方の筋力を競わせます。締めつける側が有利です。
        // 対象の筋力が締めつける側を上回っていない場合、抜け出すには 25% の判定にも成功する必要があります。
        if (EClass.rnd(owner.Evalue(SKILL.STR)) > EClass.rndHalf(constrictor.Evalue(SKILL.STR)) &&
            (owner.Evalue(SKILL.STR) > constrictor.Evalue(SKILL.STR) || EClass.rnd(4) == 0))
        {
            // 抜け出すことに成功しました。この状態を終了します。
            Msg.SayRaw("serpentine_constriction_escape".langGame(owner.NameSimple, constrictor.NameSimple));
            this.Kill();
        }
        else
        {
            // まだ締めつけられています。対象に ConEntangle（拘束）を強制的に付与し、移動できないようにします。
            owner.AddCondition<ConEntangle>(this.power, force: true);
            Msg.SayRaw("serpentine_constriction_damage".langGame(owner.NameSimple));
            // 対象の最大 HP に応じた締めつけダメージを与えます。
            owner.DamageHP(10 + owner.MaxHP / 20, AttackSource.Condition);   
        }
    }
}
```

`ConSerpentConstricting.cs` は、ナーガに付く状態です。上のコードと共通する部分が多くあります。

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstricting : BaseDebuff
{
    // 締めつけている対象の uid。状態を付与するときは、必ずこの値を設定してください。
    [JsonProperty(PropertyName = "L")] public int LinkedUID;

    // 使用者は、自分で締めつけをやめられます。
    public override bool CanManualRemove => true;

    public override ConditionType Type => ConditionType.Debuff;
    
    public override string TextDuration => "";

    // この状態が解除されたら、対象からも、対になる状態を解除します。
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstriction>();
    }
    
    public override void Tick()
    {
        // キャラクターがワールドマップにいる場合は、この状態を終了します。
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // 対象がテレポートなどで離れず、まだナーガに隣接しているか確認します。
        Chara? victim = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // 対象が死亡しているか、隣接していない場合は、この状態を解除します。
        if (victim is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // 締めつけを続けている間、ナーガの Serpentine Constrict に少しずつ経験値を与えます。
        owner.elements.ModExp(89062103, 20f); // Element シートの ActSerpentineConstriction の id
    }
}
```

</details>


<details>
<summary>アビリティ Serpentine Constrict のコード</summary>

```C#
using MyMod.Common;
using MyMod.Stats;
namespace MyMod.Elements;

public class ActSerpentineConstriction : Ability
{
    public override bool IsHostileAct => true;
    
    public override bool CanPerform()
    {
        // TC はアビリティの対象、CC はアビリティの使用者です。
        // 対象はキャラクターでなければならず、使用者自身には使えません。
        if (TC is not { isChara: true } || TC == CC)
        {
            return false;
        }
        
        // 複数のナーガが同じキャラクターを締めつけることはできません。
        // ただし、すでにこの対象を締めつけているナーガがもう一度アビリティを使うと締めつけが終わるので、その場合は使用を許可します。
        ConSerpentConstriction existingConstriction = TC.GetCondition<ConSerpentConstriction>();
        return existingConstriction == null || existingConstriction.LinkedUID == CC.uid;
    }
    
    public override bool Perform()
    {
        ConSerpentConstricting existingConstricting = CC.GetCondition<ConSerpentConstricting>();
        if (existingConstricting != null) {
            // 同じ対象にもう一度アビリティを使った場合は、締めつけを終えるだけです。
            if (existingConstricting.LinkedUID == TC.uid)
            {
                CC.RemoveCondition<ConSerpentConstricting>();
                CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, TC.NameSimple));
                return true;
            }
            else
            {
                // ナーガは別のキャラクターを締めつけています。新しい状態を付与する前に、今の状態を解除します。相手側の状態も同時に解除されます。
                Chara? previousTarget = HelperFunctions.FindLinkedConditionCarrier(CC, existingConstricting.LinkedUID);
                if (previousTarget != null) CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, previousTarget.NameSimple));
                CC.RemoveCondition<ConSerpentConstricting>();
            }
        }
        
        // 双方のキャラクターに状態を 1 つずつ付与し、相手の uid を設定します。
        if (TC.Chara.AddCondition<ConSerpentConstriction>(this.GetPower(CC), force: true) is ConSerpentConstriction victimCondition)
        {
            victimCondition.LinkedUID = CC.uid;
            if (CC.AddCondition<ConSerpentConstricting>(force: true) is ConSerpentConstricting userCondition)
            {
                userCondition.LinkedUID = TC.uid;
            }
            CC.Say("serpentine_constriction_start".langGame(CC.NameSimple, TC.NameSimple));
        }
        
        return true;
    }
}
```
</details>

## コード：フィート {#coding-the-feat}
フィート用に、新しいクラスファイルを作成します。

<details>
<summary>MyFeat.cs のテンプレート</summary>

```C#
using System.Collections.Generic;

// 名前空間は、Mod 内の関連するコードを整理するためのものです。これはエレメントのクラスなので、Elements の下に置きます。
namespace MyMod.Elements;

// クラス名は、Element シートの type の値と一致させてください。Elin の Feat クラスを継承します。
public class MyFeat : Feat
{
    // Apply 関数をオーバーライドして、フィートに機能を追加します。Elin 本体での書き方は、ゲームのコードの Feat.cs を参照してください。
    // int a - キャラクターが得る、または失うフィートの量。負の値の場合は、フィートが取り除かれます。
    // ElementContainer owner - このフィートが適用される対象。
    // bool hint - フィートのヒントテキストを表示するための呼び出しかどうか。
    public override List<string> Apply(int a, ElementContainer owner, bool hint = false)
    {
        // 基底クラスの関数は、シートの textExtra をヒントテキストとして表示します。ほかのヒントテキストは不要なので、その結果をそのまま返します。
        if (hint) return base.Apply(a, owner, hint);
        
        // 処理の枠を 2 つ用意します。1 つ目は、フィートを得たときの処理です。
        if (a == 1)
        {
        }
        // 2 つ目は、フィートが取り除かれたときの処理です。
        else if (a == -1)
        {
        }

        return hints;
    }
}
```

</details>

ナーガのフィートは、キャラクターに 2 つの種族アビリティを与えます。

また、魔法を 1 つ、アビリティとして与えます。この方法で追加した魔法は、使っても魔法のストックが減りません。使用回数に制限のない魔法を与えるフィートも、同じ方法で作れます。ナーガには毒を持たせたいので、最初から「毒の唄」を使えるようにします。

コードを読みやすくするため、id を `Constants` クラスにまとめてから、`FeatNaga.cs` を書きました。

<details>
<summary>Constants.cs と FeatNaga.cs のコード</summary>

```C#
namespace MyMod.Common;
public class Constants
{
    // この 3 つは、Element シートの id と同じ値です。
    public const int FeatNaga = 89062101; 
    public const int ActSerpentineAgility = 89062102;
    public const int ActSerpentineConstriction = 89062103;
}
```

```C#
using System.Collections.Generic;
using MyMod.Common;
namespace MyMod.Elements;

public class FeatNaga : Feat
{
    public override List<string> Apply(int a, ElementContainer owner, bool hint = false)
    {
        if (hint) return base.Apply(a, owner, hint);
        
        if (a == 1)
        {
            // プレイヤーと NPC では、アビリティを得る仕組みが少し違います。
            // NPC は使用できるアビリティのリストを持ち、プレイヤーは主に ElementContainer を使います。
            // そのため、キャラクターがプレイヤーかどうかで、アビリティの追加方法を変えます。
            if (owner.Chara.IsPC)
            {
                if (!owner.Chara.HasElement(Constants.ActSerpentineConstriction)) owner.Chara.elements.ModBase(Constants.ActSerpentineConstriction, 1);
                if (!owner.Chara.HasElement(Constants.ActSerpentineAgility)) owner.Chara.elements.ModBase(Constants.ActSerpentineAgility, 1);

                // プレイヤーに永続的な魔法を追加する処理です。
                owner.Chara._listAbility ??= new List<int>();
                owner.Chara._listAbility.Add(SPELL.weapon_Poison);
                if (owner.Chara.elements.GetElement(SPELL.weapon_Poison) == null) owner.Chara.elements.ModBase(SPELL.weapon_Poison, 1);
            }
            else
            {
                if (!owner.Chara.ability.Has(Constants.ActSerpentineConstriction)) owner.Chara.ability.Add(Constants.ActSerpentineConstriction, 100, false);
                if (!owner.Chara.ability.Has(Constants.ActSerpentineAgility)) owner.Chara.ability.Add(Constants.ActSerpentineAgility, 100, false);
                if (!owner.Chara.ability.Has(SPELL.weapon_Poison)) owner.Chara.ability.Add(SPELL.weapon_Poison, 100, false);
            }
        }
        else if (a == -1)
        {
            // 追加のときと同じように、削除するときもプレイヤーと NPC で場所が違います。
            if (owner.Chara.IsPC)
            {
                owner.Chara.elements.Remove(Constants.ActSerpentineConstriction);
                owner.Chara.elements.Remove(Constants.ActSerpentineAgility);

                // プレイヤーから永続的な魔法を削除する処理です。
                owner.Chara._listAbility?.Remove(SPELL.weapon_Poison);
                if (owner.Chara._listAbility?.Count == 0) owner.Chara._listAbility = null;
            }
            else
            {
                if (owner.Chara.ability.Has(Constants.ActSerpentineConstriction)) owner.Chara.ability.Remove(Constants.ActSerpentineConstriction);
                if (owner.Chara.ability.Has(Constants.ActSerpentineAgility)) owner.Chara.ability.Remove(Constants.ActSerpentineAgility);
                if (owner.Chara.ability.Has(SPELL.weapon_Poison)) owner.Chara.ability.Remove(SPELL.weapon_Poison);
            }
        }

        return hints;
    }
}
```

</details>

## シート編集：カスタム冒険者を作る

カスタム種族ができたので、次は `Chara` シートでカスタム冒険者を作ります。内容の大部分は自由に決められます。この例では、ナーガの音楽家 Simiril を追加します。

`trait` を `AdventurerCustom` にすると、キャラクターが冒険者になります。冒険者の出現場所と持ち物は `tag` 列で決めます。
- `addZone(specwing)`：妖精の街スペクウィングに出現させます。
- `addBio(simiril)`：伝記ファイル `bio_simiril.json` を関連付けます。キャラクターの背景を補うためのファイルで、`LangMod/EN/Data` フォルダに置きます。
- `addThing(instrument_violin)`：ヴァイオリンを持たせます。
- `addEq(martial_chakram#Superior)`：高品質（`Superior`）の円月輪を装備させます。
- `addEq(cloak_feather#Normal)`：普通（`Normal`）の羽を装備させます。羽は背中の装備です。
- `addThing(sword_nagawhip)`：次の節で定義する専用武器を持たせます。

`addEq` はアイテムを装備させ、`addThing` は所持品に入れるだけです。詳しくは[生成設定](../../10_Source%20Sheets/character#生成設定)を参照してください。

<details>
<summary>ナーガのカスタム冒険者：Simiril</summary>

| 列名 | 値 |
| ----------- | ----------- |
| `id` | simiril |
| `_id` | 89062107 |
| `name` | Simiril |
| `aka` | Mystic Mantra |
| `_idRenderData` | @chara |
| `colorMod` | 0 |
| `LV` | 40 |
| `chance` | 0 |
| `quality` | 4 |
| `hostility` | Friend |
| `tag` | addZone(specwing),addBio(simiril),addThing(instrument_violin),addEq(martial_chakram#Superior),addEq(cloak_feather#Normal),addThing(sword_nagawhip) |
| `trait` | AdventurerCustom |
| `race` | naga |
| `job` | pianist |
| `tactics` | summoner |
| `actCombat` | SongValor,ActGazeDim/50,SpSummonShadow/30 |
| `elements` | weaponSword/20,music/40,evasion/10,evasionPlus/5,eyeofmind/5 |
| `category` | chara |
| `bio` | f/29/550/470/friendly\|私\|君 |
| `works` | Instrument |
| `idText` | bard |

</details>

<details>
<summary>bio_simiril.json</summary>

```json
{
    "BirthDay": 21,
    "BirthMonth": 6,
    "BirthYear": 389,
    "BirthPlace": "Zersh Oasis",
    "BirthLocation": "Kjaraht",
    "Mom": "Temple Guardian",
    "Dad": "Temple Guardian",
    "Background": "A traveling musician from a far away desert region. Although initially people are frightened by her monstrous body, they are quickly won over when witnessing her enchanting performance of dance and song. Her presence is a welcome one for any bar, bringing up the spirits of all the patrons.",
    "FavFood": "yakiimo",
    "FavCategory": "booze",
    "LikeThing": "goods_charm",
    "LikeHobby": "music"
}
```

</details>

## シート編集：冒険者のカスタム武器を作る

専用武器は、Naga Whipsword（ナーガの蛇腹剣）という長剣です。`Thing` シートに追加します。すべての列の説明は [Thing シング](../../10_Source%20Sheets/thing)を参照してください。

<details>
<summary>カスタム武器：Naga Whipsword</summary>

| 列名 | 値 |
| ----------- | ----------- |
| `id` | sword_nagawhip |
| `name` | Naga Whipsword |
| `unknown` | serpent adorned sword |
| `category` | sword |
| `_idRenderData` | @obj_S flat |
| `colorMod` | 100 |
| `recipeKey` | - |
| `defMat` | steel |
| `tierGroup` | metal |
| `value` | 10000 |
| `LV` | 40 |
| `chance` | 0 |
| `quality` | 4 |
| `weight` | 2500 |
| `elements` | meleeDistance/2,negateParry/10,eleCut/25 |
| `range` | 1 |
| `attackType` | Slash |
| `offense` | 6,6,5,0 |
| `substats` | 20 |
| `detail` | A unique hybrid between a sword and a whip, chaining multiple bladed segments together. The extreme flexibility and versatility allows a user to strike from a distance. |

</details>

## その他：仕上げ

作ったコンテンツ用の画像を用意し、次の場所に置きます。`Portrait` と `Texture` に入れる画像は、背景が透明な `.png` ファイルです。ファイル名は、シートの id または alias と一致させてください。

```txt:no-line-numbers
Mod_Naga/
  package.xml
  preview.jpg
  MyMod.dll                            ← C# プロジェクトからビルド
  LangMod/EN/
    Source.xlsx
    Data/bio_simiril.json
  Portrait/
    UN_simiril.png                     ← ポートレート、240×320
  Texture/
    simiril.png                        ← キャラクターのスプライト
    sword_nagawhip.png                 ← アイテムのスプライト
    ActSerpentineAgility.png           ← アビリティのアイコン、48×48
    ActSerpentineConstriction.png
    ConSerpentineAgility.png           ← 状態のアイコン、32×32
    ConSerpentConstriction.png
    ConSerpentConstricting.png
```

アイコンファイルのないアビリティと状態には、デフォルトのアイコンが表示されます。フィートにアイコンは必要ありません。

C# プロジェクトをビルドし、Elin を起動します。キャラクター作成画面で `追加の種族と職業` にチェックを入れると、新しいナーガの種族を選べるはずです。
![](./Assets/NagaRaceSelect.png)

キャラクターを作成してゲームを始めると、アビリティの一覧に、2 つの種族アビリティと「毒の唄」が入っています。

![](./Assets/NagaAbilities.png)


次にスペクウィングへ行くと、新しい冒険者が見つかるはずです。冒険者は時間がたつとほかの場所へ移動します。スペクウィングにとどまらせたい場合は、`tag` 列に `addFlag(StayHomeZone)` を追加してください。この例のタグのうち、`addZone` 以外は、冒険者が生成されるときにだけ反映されます。セーブデータにすでにこの冒険者がいる場合は、別のセーブデータで変更を確認してください。  
![](./Assets/NagaCustomAdventurer.png)
![](./Assets/NagaCustomAdventurerTalk.png)

ゲームは、Mod を初めて読み込むときに、シートのテキストを `SourceLocalization.json` に書き出します。書き出し先は、`LangMod` 内にあるゲームの言語のフォルダ（`LangMod/JP` など）です。このファイルのテキストは、シートのテキストより優先されます。後から `Source.xlsx` の名前や説明文を変更してもゲームに古いテキストが表示される場合は、このファイルを削除してゲームを再起動してください。すでにこのファイルに翻訳を書いている場合は、削除せずにファイルを直接編集してください。詳しくは [Translation 翻訳](../../10_Source%20Sheets/localization)を参照してください。
