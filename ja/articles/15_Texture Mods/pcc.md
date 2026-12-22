---
title: PCC パーツ
author: DK
description: カスタム PCC パーツの作成方法
date: 2026/4/19 13:00
tags: Texture/PCC
---

# PCC

プレイヤーのスプライトは PCC です。服、ズボン、目などのパーツを重ねて作られています。服のほかに、人魚の尾や狐の尾のようなパーツを作ったり、主人公をスライムに変えたりすることもできます。騎乗用ペットの画像も PCC です。

## PCC キャンバス

PCC パーツは、4x4 のタイルで構成されたスプライトシートです。1 タイルは 32×48 ピクセルなので、画像全体は 128×192 ピクセルになります。各行が向き（上から順に正面、左、右、背面）、各列がフレームを表します。

![](./assets/pcc_body_1.png)

## レイヤーとパス

PCC パーツは次の順に描画され、後のレイヤーが前のレイヤーを覆います。

* hairbk
* mantle
* body
* undie
* boots
* pants
* cloth
* chest
* belt
* glove
* eye
* hair
* subhair
* face
* head
* etc
* mantlebk

`hairbk` は、`hair` のうち体の後ろに描画される部分です。`mantlebk` は、`mantle` のうちほかのすべてのレイヤーより手前に描画される部分です。

## 命名規則

PCC パーツのファイル名は、次の形式にする必要があります：
`pcc_layer_uniqueId.png`

例：

* `pcc_face_mypccmod01.png`
* `pcc_cloth_customwardrobe3.png`

`uniqueId` は、次の条件を満たす必要があります。

* 競合を避けるため、一意であること。ただし `hairbk` と `mantlebk` には、対応する `hair` または `mantle` と同じ `uniqueId` を使います
* アンダースコア（`_`）を含まないこと

英数字の使用を推奨します。

## ファイルの配置場所

PCC ファイルは、[Mod パッケージ](../2_Getting%20Started/basic_mod)の `Actor/PCC/female` フォルダに置きます。パスは `<ElinGamePath>/Package/<ModName>/Actor/PCC/female` です。男性キャラクター用のパーツも `female` フォルダに置きます。

## 騎乗用ペット

騎乗用ペットの画像は `Actor/PCC/ride` フォルダに置き、`pcc_body_uniqueId.png` という名前にします。タイルは 32×48 より大きくてもかまいません。Elin 本体の騎乗用ペットは、40×60 以上のタイルを使っています。

ゲーム内でこの画像を選ぶには、騎乗用ペットをヒッチングポストの上に立たせ、クリックして**騎乗スキン変更**を選択します。スライダーには `uniqueId` が表示されます。

乗り手の位置を調整するには、ファイル名にピクセル単位のオフセットを付けます：`pcc_body_uniqueId-y-jump-x.png`

* `y` は、乗り手の位置を高くします
* `jump` は、1 フレームおきに乗り手の位置をさらに高くします
* `x` は、左または右を向いているときに、乗り手を後ろへ動かします
* 4 番目の数値も追加できます。乗り手がより手前に描画されます
* 負の数は `m` を付けて書きます。`m2` は -2 です

例えば、Elin 本体には `pcc_body_3-m2-6-0.png` があります。最初の 3 つのオフセットがそろっていない場合は、すべて 0 として扱われます。騎乗用ペットの `uniqueId` には `-` を使わないでください。

## 大きいキャンバス

パーツは体のキャンバスサイズに合わせて引き伸ばされるので、タイルが 32×48 ではないパーツはゆがんで表示されます。ほかのサイズを使うには、[Variable Sprite Support](https://steamcommunity.com/sharedfiles/filedetails/?id=3369451909) Mod をインストールしてください。使い方は Mod の説明欄にあります。

この Mod は、帽子などの追加パーツのためのものです。体そのものを巨人のような大きさにすることはできません。
