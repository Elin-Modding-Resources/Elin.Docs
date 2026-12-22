---
title: 実行時にソースシートを編集する
author: Mr Pops Alot
description: イベントや Harmony パッチを使って、実行時に Thing と Race のソースシートを編集する方法
date: 2025/11/16 21:00
tags: Guide/Patch/C#
---
# 実行時にソースシートを編集する

特定の Mod 設定が有効なときだけ、Thing（アイテム）やほかのソースシートの行を変更したいことがあります。既存の Thing を自分の Mod に合わせて変更したいこともあります。XLSX シートで行を上書きすることもできますが、上書きすると行全体が置き換わります。その結果、同じ行を上書きするほかの Mod と競合します。noa 氏が元のデータを変更したときに、その Thing に不具合が出る可能性もあります。

必要な値だけを実行時に編集すれば、どちらの問題も避けられます。

## Thing の編集

`Awake()` の中で [`EVENT.SourceImported`](../5_Elin%20API/modutil.md#ソースデータ) イベントを購読し、ハンドラの中で行を編集します。このイベントはゲームの起動時、Elin 本体と**すべての** Mod のソースシートがインポートされた後に発行されます。そのため、編集した内容が Mod のソースシートで上書きされることはありません。Harmony は不要です。

次のプラグインは、Mod の設定が有効なときだけ、アイテム「骨」の名前と価格を変更します。

```cs
using BepInEx;
using BepInEx.Configuration;

[BepInPlugin("author.example", "Example", "1.0.0")]
public class ExamplePlugin : BaseUnityPlugin
{
    private ConfigEntry<bool> configEditBone = null!;

    private void Awake()
    {
        configEditBone = Config.Bind("General", "EditBone", true, "Rename the bone item. Takes effect after a restart.");
        BaseModManager.SubscribeEvent(EVENT.SourceImported, EditThings);
    }

    private void EditThings()
    {
        if (!configEditBone.Value) return; //設定が有効なときだけ編集する
        SourceThing.Row row = EMono.sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //ID が "bone" の行
        if (row == null) return; //この ID の行がゲームからなくなっている場合
        //ここで変更する
        row.name = "Things"; //例：「骨」の名前を "Things" に変更する
        row.value = 500; //例：基本価格を 500 にする
    }
}
```

設定を変更してもハンドラは再実行されないので、変更はゲームの再起動後に反映されます。設定項目の作り方は[カスタム設定](../2_Getting%20Started/Script%20Mods/creating_custom_configurations.md)を参照してください。

このイベントは、コンソールコマンド `mod.load_sources` などでソースシートを再読み込みしたときにも発行されます。上の例のように、固定の値を代入してください。`row.value += 100` のように書くと、再読み込みのたびに値が加算されます。

`name` は英語名で、日本語名は `name_JP` です。ほかの言語では `name_L` が使われ、ソースシートのインポート後に、ゲームが言語パックから値を読み込みます。`name_L` を変更するには、[`EVENT.SourceLangSet`](../5_Elin%20API/modutil.md#ソースデータ) のハンドラで行を編集します。

Thing のエンチャントや主能力を変更するには、`elementMap` を編集します。`elementMap` は、エレメント ID をキー、数値を値とする辞書です。ゲームは、この時点で `elements` 列をすでに読み取っています。

`Food` シートと `ThingV` シートのアイテムも、`sources.things.rows` に入っています。`sources.foods.rows` と `sources.thingV.rows` は空です。

## テスト
ゲームの言語を英語に設定し、セーブデータを読み込みます。`Esc` > `Other` > `Console` からコンソールを開き、`Cheat` と入力してチートを有効にします。続けて `Spawn bone` と入力し、編集したアイテムを生成します。

![spawning](./assets/Screenshot_20251111_121412.png)
![spawning](./assets/Screenshot_20251111_121421.png)

この Thing の名前が「Things」に変わっています。

変更が反映されていない場合は、正しい行を編集しているか確認してください。似た ID を 2 つ持つアイテムがあります。たとえば、拠点に現れる「クソ」は `_poop` ですが、ソースシートには `poop` という行もあります。

## 種族の編集
種族も Thing と同じ方法で編集します。違いは、`SourceThing` の行の代わりに `SourceRace` の行を使うことだけです。種族の主能力、スキル、フィートは `elementMap` に入っています。

```cs
private void Awake()
{
    BaseModManager.SubscribeEvent(EVENT.SourceImported, () =>
    {
        SourceRace.Row c = EMono.sources.races.rows.Find((SourceRace.Row x) => x.id == "mifu"); //ID が "mifu" の行
        if (c == null) return;
        //ここで変更する
        c.elementMap[1512] = 3; //変異「鋭い目」をレベル 3 で追加する
        c.name = "test race"; //種族の名前を "test race" に変更する
        c.playable = 1; //「追加の種族と職業」にチェックを入れなくても、この種族を表示する
    });
}
```

ゲームの言語を英語にしたまま新しいゲームを始め、キャラクター作成画面で種族の一覧を開きます。新しい名前、追加した「鋭い目」（Sharp Eye）、`playable` の変更がすべて反映されています。

![](./assets/Screenshot_20251116_204729.png)

## Mod のソースシートがインポートされる前に編集する

`SourceManager.Init` に Harmony の Prefix パッチを当てる必要があるのは、Mod のソースシートがインポートされる前に編集を済ませておかなければならない場合だけです。

+ `rows` に新しい行を追加する場合。`EVENT.SourceImported` のハンドラで追加した行は、ID で検索しても見つかりません。ID 検索用のデータが、その時点ですでに作成されているためです。
+ `elements`、`_idRenderData`、`_tileType` など、インポート中にゲームが変換する列を編集する場合。

Prefix から見えるのは Elin 本体の行だけです。Mod のソースシートが同じ行を上書きすると、編集した内容は失われます。

```cs
[HarmonyPatch]
internal class PatchSomeRows
{
    internal static bool Prepare()
    {
        //HasModConfigOptionEnabled が true のときだけパッチを当てる
        return HasModConfigOptionEnabled;
    }

    //この 2 つのアトリビュートは、SourceManager.Init の Prefix パッチであることを示す
    [HarmonyPrefix]
    [HarmonyPatch(typeof(SourceManager), nameof(SourceManager.Init))]
    internal static void Thingy()
    {
        SourceManager sources = EMono.sources; //ゲームのすべてのソースシート
        SourceThing.Row row = sources.things.rows.Find((SourceThing.Row x) => x.id == "bone"); //ID が "bone" の行
        if (row == null) return; //この ID の行がゲームからなくなっている場合
        //ここで変更する
        row._idRenderData = "obj_S"; //例：「骨」を少し高い位置に描画する
    }
}
```

`HasModConfigOptionEnabled` は自分の設定項目に置き換えてください。Harmony は、`Prepare` が `true` を返したときだけパッチを当てます。Mod の設定で切り替えない場合は、`Prepare` を削除します。

ゲームは `OnStartCore()` の後、`Start()` の前に `SourceManager.Init` を呼び出します。パッチは `Awake()` または `OnStartCore()` の中で、設定項目をバインドした後に当ててください。

```cs
private void Awake()
{
    Harmony.CreateAndPatchAll(typeof(PatchSomeRows));
}
```

ほかの Mod が同じメソッドに当てた Prefix より後に実行するには、`Thingy` に `[HarmonyPriority(Priority.Low)]` を付けます。
