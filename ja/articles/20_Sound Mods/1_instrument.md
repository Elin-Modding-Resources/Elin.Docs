---
title: 楽器のカスタム演奏曲
author: DK
description: 楽器の演奏曲を追加する方法と置き換える方法
date: 2025/1/3 01:00
tags: Guide/BGM
---

## 楽器のカスタム演奏曲

まず、Mod の `Sound/Instrument` フォルダに音声ファイルを入れます。

ゲーム内の楽器の演奏曲を置き換える場合は、その楽器の音声 ID をファイル名にします。

::: details ゲーム内の楽器の音声 ID
|楽器 ID|音声 ID|CN|EN|JP|
<!--@include: ./assets/instrument_id.md-->
:::

新しい楽器を作る場合は、その楽器の ID（Thing ID）を音声 ID として使います。[Thing](../10_Source%20Sheets/thing#trait) の `trait` は、必ず `ToolMusic` にしてください。大型の楽器の場合は `ToolMusicBig` にします。

次に、音声ファイルと同じ場所に、同じ名前のメタデータ JSON を作成します。次の例をコピーして編集してもかまいません。これは `cello_prelude.ogg` 用の JSON です。

::: details cello_prelude.json
<<< ./assets/cello_prelude.json
:::

`type` は必ず `"BGM"` にしてください。それ以外の値にすると、新しい楽器ではヴァイオリンの曲が流れ、置き換えた楽器では演奏時にエラーが発生します。

`parts` の各項目は、曲の 1 つの区間を表します。`start` は開始位置、`duration` は長さで、どちらも秒単位です。演奏中は、区間が順番に再生されます。1 つの区間を最後まで演奏すると次の区間に進み、最後の区間の後は最初の区間に戻ります。演奏に失敗すると同じ区間を繰り返し、ミスが多すぎると最初の区間に戻ります。

`start` を `0` にすると、デフォルト値の `0.5` として扱われます。曲の先頭から再生するには、`0.01` を指定してください。

JSON を編集した後は、ゲームを再起動してください。
