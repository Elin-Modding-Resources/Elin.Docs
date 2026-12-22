---
title: 新声音
author: DK
description: 从文件添加新声音
date: 2025/1/3 01:00
tags: Guide/BGM
---

# 自定义声音

把声音文件放进模组的 `Sound` 文件夹。支持 `mp3`、`ogg`、`wav` 格式，不含扩展名的文件名就是声音 ID。

## 元数据

声音第一次播放时，游戏会在声音文件旁边生成一个同名的元数据 JSON。`BGM` 文件夹里的声音在游戏启动时就会生成。编辑这个 JSON 可以调整 `volume`（音量）等设置，改动在下次启动游戏时生效。

生成的文件不包含值为 `0` 或 `false` 的设置，例如 `loop`。要修改这类设置，请自己加上。设置的名称可以参考[自定义乐器音乐](./1_instrument)中的 `cello_prelude.json`。

如果 JSON 有语法错误，游戏会用默认内容覆盖它，所以请另存一份你的改动。

如果一个设置的默认值不是 `0` 或 `false`，就不能把它改成 `0` 或 `false`，游戏会忽略这个值并使用默认值。例如填 `"volume": 0`，仍会按默认的 `0.5` 播放。请改用 `0.01` 这样的小数值。

## ID 前缀

`Sound` 文件夹中的子目录会成为 ID 的前缀。例如 `Sound/Instrument/flute.ogg` 的声音 ID 是 `Instrument/flute`。

有两个文件夹另有规则：

+ `BGM` 用于背景音乐，参见[添加与替换 BGM](./2_bgm)。
+ `Instrument` 用于乐器演奏，参见[自定义乐器音乐](./1_instrument)。

## 替换游戏内声音

使用相同的 ID 可以覆盖游戏内已有的声音。

例如，鸡的声音 ID 是 `Animal/Chicken/chicken`。要替换它，把你的声音文件命名为 `chicken`，放进模组的 `Sound/Animal/Chicken/` 文件夹。

### 自定义文件夹

不做模组也可以替换声音：把文件放进 Custom 文件夹，子目录与模组中的相同。

**文件夹位置：**
```
%localappdata%Low\Lafrontier\Elin\Custom\Sound
```

**游戏内打开方式：**  
按 Esc → **工具** → **打开自定义文件夹** → 找到 Sound 文件夹。

## 在代码中使用

例如，下面这个文件的声音 ID 是 `clown_horn`：

```txt
MyMod/
└─ Sound/
   └─ clown_horn.wav
```

通过声音 ID 播放声音：

```cs
EClass.pc.PlaySound("clown_horn"); // <- Card.PlaySound
SE.Play("clown_horn");
```
