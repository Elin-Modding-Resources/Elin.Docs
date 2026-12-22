---
title: スプライトアニメーション
author: DK
description: キャラクターやアイテムのアニメーションスプライトの作り方
date: 2026/4/9 9:00
tags: Texture/Animation
---

# 準備

独立した `.png` を使うキャラクターとアイテム（`_idRenderData` 列が `@chara` または `@obj`）は、アニメーションさせることができます。

次の 2 つのファイルを Mod の **Texture** フォルダに置きます。

+ `id.png`：すべてのフレームを横一列に並べたスプライトシート。各フレームの幅は同じにします
+ `id.ini`：アニメーションの設定

`id` は、Mod の Excel ファイルの `id` 列と完全に一致させてください。

![](./assets/boxchicken.png)

## INI ファイル

```ini
frame = 6
time = 0.066
```

+ `frame` は、スプライトシートのフレーム数です
+ `time` は、1 フレームを表示する秒数です。デフォルトは `0.2`、最小値は `0.016` です

この例は、6 フレーム、66 ミリ秒間隔のアニメーションです。

## サンプル Mod

<LinkCard t="Keeper of Garden Pole Dance" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3711895231" i="/pole.gif" />

<LinkCard t="Lost Case Monster Girl Takeover" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3609895215" i="https://images.steamusercontent.com/ugc/13866943819130003260/AF709B61B8CC0DB914A09239906A08359D2B0316/?imw=5000&imh=5000&ima=fit&impolicy=Letterbox&imcolor=%23000000&letterbox=false" />

## バリエーション

アニメーションスプライトにも、雪バリエーションのように自動で切り替わる[バリエーション](./variation)を用意できます。アニメーションするバリエーションには、`id_snow.ini` のように、それぞれ専用の `.ini` が必要です。

## 実行時の切り替え

特定のキャラクター 1 人だけを別のスプライトにするには、スプライトオーバーライドを設定します。アニメーションでも静止画でもかまいません。ID には、**Texture** フォルダにある別のテクスチャのファイル名を指定します。

```cs
chara.SetSpriteOverride("my_chara_alt");   // my_chara_alt.png、同名の .ini と .pref は任意
chara.SetSpriteOverride();                 // 元のスプライトに戻す
```

ドラマシートでは [`set_sprite`](../10_Source%20Sheets/drama) を使います。

+ `my_chara_alt_snow.png` は、その雪バリエーションとして使われます。専用の `.pref` がない場合は、キャラクターの `.pref` が使われます。
+ オーバーライドはキャラクターと一緒にセーブされ、[カスタムスキン](./skins)より優先されます。
+ `_idRenderData` が `@chara` のキャラクターにだけ有効です。スプライトシートや PCC パーツで描画されるキャラクター（Elin 本体のすべての NPC を含む）では、マップ上のスプライトは変わりません。
