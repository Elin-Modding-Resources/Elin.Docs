---
title: 添加与替换 BGM
author: DK
description: 添加或替换游戏内背景音乐
date: 2025/1/3 01:00
tags: Guide/BGM
---

# Elin 背景音乐

游戏自带 100 多首 BGM，每首都有一个数字 ID 和一个声音文件 ID。你可以在这里查看：

<BgmPlayer />

::: warning BGM 播放器
如果播放器没有显示，请尝试刷新页面。

我们仍在为部分素材寻找出处。如果你有任何相关信息，请在 Elona Discord 中告诉我们。
:::

## 替换游戏内 BGM

将音频文件放入**自定义 BGM 文件夹**，即可替换游戏中的任意背景音乐。在模组中，把文件放进模组的 `Sound/BGM` 文件夹，命名规则相同。

某个城镇或地下城放的是哪几首 BGM，可以在上方播放器的**地点**里查到编号。

### 自定义文件夹

**文件夹位置：**
```
%localappdata%Low\Lafrontier\Elin\Custom\Sound\BGM
```

**游戏内打开方式：**  
按 Esc → **工具** → **打开自定义文件夹** → 找到 Sound 文件夹。

### 命名规则

文件名必须是 **BGM ID**，后面可以加下划线和任意文字。以下名称对于 BGM ID 56 都是有效的：

- `56.ogg`
- `56_myfav.ogg`
- `056.ogg`
- `056_battle_theme.ogg`

MP3 和 WAV 格式也可以使用，但**建议使用 OGG**，它占用的内存更少。

替换的只有音频，音量和循环方式仍与原 BGM 相同。

> `056 orc01` 是标题菜单的 BGM。

## 添加新 BGM

把自定义 BGM 放进模组的 `Sound/BGM` 文件夹。先启动一次游戏，为每个文件生成元数据 JSON，然后设置 JSON 中的 `id` 字段，再重启游戏。要让 BGM 循环播放，再加上 `"loop": -1`，生成的文件里没有这一项。

此时文件夹的内容如下：

```txt
MyMod/
└─ Sound/
   └─ BGM/
      ├─ MySoundFile.json
      └─ MySoundFile.ogg
```

`id` 可以是任意数字，但不能与游戏或其他模组已使用的重复。游戏使用 `1` 到 `127`，所以请选一个较大的数字，例如 `1000` 以上。如果 `id` 保持 `-1`，游戏会按上面的命名规则读取文件名开头的数字。文件名也没有数字时，游戏会自动分配一个 ID，增减其他模组后这个 ID 可能改变。

在[剧情的 `BGM` 动作](../10_Source%20Sheets/drama)中填写这个 `id`，或者在开发模式下[编辑地图的播放列表](../10_Source%20Sheets/zone#编辑地图)时选择这首曲目。

声音 ID 仍然是不含扩展名的文件路径，例如 `BGM/MySoundFile`。在代码中用它播放 BGM：

```cs
EClass.Sound.PlayBGM("BGM/MySoundFile");
```

### ID 覆盖

你也可以把 `id` 设为已有 BGM 的 ID 来替换原曲。例如 `"id": 56` 会替换 `056 orc01`。
