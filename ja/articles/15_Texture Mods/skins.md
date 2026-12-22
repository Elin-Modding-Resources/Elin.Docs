---
title: カスタムスキン
author: DK
description: カスタムスキンの追加方法
date: 2026/7/14 00:00
tags: Texture/Skin
---

# Skin フォルダ

Skin フォルダのテクスチャを使うには、ゲーム内で住人掲示板を開き、住人をクリックして**スキンを変更**を選びます。テクスチャが変わるのはその NPC だけで、同じ種類の他の NPC は変わりません。[PCC パーツ](./pcc)で描画される住人には、この項目は表示されません。

+ **場所：** 下記の[場所の節](#skin-folder-location)を参照
+ **サイズ：** 128×128 または 128×256
+ **背景：** 透明
+ **ファイル形式：** png
+ **ファイル名：** skinname.png
  + skinname は、自由に決められる名前（ファイル名のうち .png の前の部分）です。形式の決まりはありませんが、予期しないバグを防ぐため、英数字を推奨します。使用中のスキンのファイル名は変更しないでください。キャラクターは、ファイル名でスキンを記憶しています。

隣に `skinname_snow.png` を置くと、[雪バリエーション](./variation#雪バリエーション)を追加できます。

スキンもアニメーションにできます。png の隣に、同じ名前の `.ini` を置いてください。詳しくは[スプライトアニメーション](./animation)を参照してください。

## 場所 {#skin-folder-location}

ローカルに保存できます：

+ **場所：** `%localappdata%low\Lafrontier\Elin\Custom\Skin`
+ **開き方：** ゲーム内で Esc → ツール → 差し替えフォルダを開く → Skin フォルダを探す

Mod として使うこともできます：

+ **場所：** `<ElinGamePath>/Package/<ModName>/Skin`。[Mod パッケージ](../2_Getting%20Started/basic_mod)の必須ファイルも必要です。

## 互換性

Texture Expand Mod / Provisional TextureExpand Mod（以下「TE」）を使用している場合：

+ TE で設定されたキャラクターに住人掲示板の**スキンを変更**を使うと、バグが発生する可能性があります
+ 代わりに、自分で TE ルールを書くこともできます。詳細は TE Mod に同梱の説明書をお読みください