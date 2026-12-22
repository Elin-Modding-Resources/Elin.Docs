---
title: 自定义乐器音乐
author: DK
description: 添加或替换乐器音乐
date: 2025/1/3 01:00
tags: Guide/BGM
---

## 自定义乐器音乐

首先，在模组的 `Sound/Instrument` 文件夹中放入一个声音文件。

要替换游戏内乐器的音乐，用它的声音 ID 作为文件名：

::: details 游戏内乐器声音 ID
|乐器 ID|声音 ID|CN|EN|JP|
<!--@include: ./assets/instrument_id.md-->
:::

如果你在制作新的乐器，用该乐器的 ID（Thing ID）作为声音 ID。该 [Thing](../10_Source%20Sheets/thing#trait) 的 `trait` 必须是 `ToolMusic`，大型乐器用 `ToolMusicBig`。

接着，在声音文件旁边创建一个同名的元数据 JSON。可以复制下面的示例再修改，它对应的声音文件是 `cello_prelude.ogg`：

::: details cello_prelude.json
<<< ./assets/cello_prelude.json
:::

`type` 必须是 `"BGM"`。否则新乐器会播放小提琴的音乐，被替换的乐器会在演奏时报错。

`parts` 中的每一项是音乐的一个片段，`start` 是起始时间，`duration` 是持续时间，单位都是秒。玩家演奏时，片段按顺序播放：完成一段后进入下一段，最后一段之后回到第一段。演奏失败会重复当前片段，失误太多会回到第一段。

`start` 填 `0` 会被当作默认值 `0.5`。要从最开头播放，填 `0.01`。

编辑 JSON 后需要重启游戏。
