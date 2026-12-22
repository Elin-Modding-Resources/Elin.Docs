---
title: 贴图变体
author: DK
description: 如何添加方向性贴图、皮肤集、雪地变体和自定义状态
date: 2026/4/9 9:00
tags: Texture/Variation
---

# 变体不是必需的

在贴图文件名后、`.png` 之前加上后缀，就可以提供变体。文件存在并且满足条件时，游戏使用变体；否则使用基础贴图。

例如，当贴图 ID 为 `doorframe_arch` 时：

+ `doorframe_arch.png`
+ `doorframe_arch_snow.png`
+ `doorframe_arch_dir0.png`
+ `doorframe_arch_dir0_snow.png`
+ `doorframe_arch_skin1_snow.png`
+ `doorframe_arch_skin1_dir3_snow.png`
+ ...

变体适用于角色、物品、[自定义皮肤](./skins)和[动画贴图](./animation)。角色和物品在源表里的 `_idRenderData` 必须以 `@` 开头，例如 `@chara`、`@obj`。填其他值时，地图上仍然显示图集里的贴图，你的贴图只会出现在菜单里。

::: warning 不要忘记基础贴图
即使提供变体，你仍然需要提供一张基础贴图 `ID.png`，其中 `ID` 是你的角色或物品的 ID。
:::

## 角色皮肤集

皮肤集让同一个 ID 的角色有不同外观。贴图成对提供，一张给男性，一张给非男性（女性与???），每个新角色随机分到一对。编号从 0 开始：偶数为男性，奇数为非男性。

配对的数量没有上限。

### 角色性别为随机时

**例子1：一对贴图**

要为角色 `ninja` 提供一张男性贴图和一张非男性贴图，请在 Excel 的 `tiles` 列填入 `0,1`，然后提供 `ninja_skin0.png` 和 `ninja_skin1.png`。

**例子2：多对贴图**

要给一个角色 6 个变体（男性 3 张，非男性 3 张）：
+ 提供 `_skin0` 到 `_skin5` 六张贴图。
+ 在 Excel 的 `tiles` 列填入 `0,1,2,3,4,5`。

### 角色性别固定为一种时

男性角色仍然只使用偶数编号，非男性角色只使用奇数编号。每种外观都要在 `tiles` 里占两个数字，但只需要提供该性别用到的贴图。

例如要给角色三种随机外观，请在 Excel 的 `tiles` 列填入 `0,1,2,3,4,5`。角色为男性时提供 `_skin0`、`_skin2`、`_skin4`，否则提供 `_skin1`、`_skin3`、`_skin5`。

### 备注

在 C# 中，`idSkin` 用来设置角色的皮肤编号，只有在 `tiles` 列多于一项时才生效。填 `0` 表示沿用上面的随机分配；角色带有 `staticSkin` 标签时，`0` 表示 `_skin0`。想在运行时切换单个角色的贴图，请用[贴图覆盖](./animation#运行时切换)。

## 物品外观

一个物品可以有多种外观。基础贴图是第一种，其余的命名为 `id_skin1.png`、`id_skin2.png`，依此类推。

你还需要在 [Thing](../10_Source%20Sheets/thing) 表的 `skins` 列里为每种额外外观填一个数字，例如 `_skin1` 和 `_skin2` 对应 `1,2`。游戏只看数字的个数，不看数值。

之后，建造菜单和制作菜单会列出包括基础外观在内的所有外观。加上 `randomSkin` 标签，物品会在生成时随机选一种外观。

## 方向性贴图

方向性贴图用于可以旋转的物品，主要是家具。你可以通过 `id_dir0.png`、`id_dir1.png`、`id_dir2.png` 和 `id_dir3.png` 提供最多 4 个方向变体，依次是正面、正面翻转、背面、背面翻转。没有对应文件的方向使用基础贴图。

在地图上，游戏会把方向 1 和 3 的图片水平翻转。要增加背面视图，请提供 `id_dir2.png`，再复制一份命名为 `id_dir3.png`。

角色始终使用方向 0 的贴图，转向时由游戏左右翻转。其他方向的贴图对角色无效。

## 雪地变体

提供 `id_snow.png` 后，角色或物品处在积雪的格子上时会自动换成这张贴图。积雪的格子是指冬季或雪地区域的室外格子。

## 后缀顺序

上述变体可以任意顺序组合：`id_snow_skin1.png` 和 `id_skin1_snow.png` 对游戏来说是一样的。

有多个文件同时匹配时，游戏使用下表中最靠前的一个：

+ `_skinN_dirN_snow`
+ `_skinN_dirN`
+ `_skinN_snow`
+ `_skinN`
+ `_dirN_snow`
+ `_dirN`
+ `_snow`
+ 基础贴图

## 自定义状态

模组可以添加自己的状态，比如战斗贴图。在模组加载时注册一次后缀和规则：

```cs
SpriteReplacer.states.Add(("_combat", c => c.Chara?.IsInCombat == true));
```

规则成立时，`id_combat.png` 会替换普通贴图。加一个 `id_combat.ini` 就能做成动图。这个后缀可以和其他变体以任意顺序组合，比如 `id_combat_snow.png`、`id_skin1_combat.png`。

+ 一次只生效一个状态。多条规则同时成立时，`states` 里靠前的优先，想让某个状态压过其他状态，用 `states.Insert(0, ...)`。
+ 屏幕上有对应文件的对象每帧都会执行规则，绘制图标时也会执行，这时角色可能不在当前地图。规则要尽量轻、不要有副作用。规则抛出异常时视为不成立，日志只记录一次。
+ 状态贴图使用基础贴图的 `.pref`。

规则表达不了的需求，可以给 `GetSpriteData(int dir = 0, bool snow = false)` 打补丁，让它返回要绘制的 `SpriteData`。物品用 `Card.GetSpriteData`，角色用 `Chara.GetSpriteData`。静态和动画的独立贴图都使用这个返回值。
