---
title: 动画特效
author: DK
description: 基于贴图的特效。
date: 2026/6/14 21:00
tags: Texture/Effect
---

# 添加自定义特效

Elin 自带一系列[预构建特效](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md)，可以用 `PlayEffect` 或 `Effect.Get` 播放。你也可以添加自己的特效。

## 纹理设置

自定义特效的图集必须满足以下要求：

1. **格式**：动画的所有帧水平排成一行。
2. **帧尺寸**：每帧都是正方形，例如 32x32、64x64、128x128，因此图片宽度是高度的整数倍。
3. **位置**：直接放在 **Texture** 文件夹内，不要放进子文件夹。
4. **特效 ID**：不带扩展名的文件名就是特效的 ID，不能与其他特效重复。

::: warning
第一帧不会显示。请留空，或者放一张与第二帧相同的图。
:::

例如，要创建名为 `magic_burst` 的特效，就把 `magic_burst.png` 放进 `Texture` 文件夹。对角色、物品或 `Point` 调用 `PlayEffect("magic_burst")` 即可播放。只想调整单次播放的特效时，先用 `Effect.Get("magic_burst")` 取得它，修改后再调用它的 `Play`。

## 修改特效模板

要让之后生成的所有该特效都应用改动，在插件类里修改一次它的模板：

```cs
void OnStartCore()
{
    var template = Effect.manager.effects.GetOriginal("magic_burst");
    template.duration = 1f; // 整个动画的时长（秒），默认 0.5
}
```

请在 `OnStartCore` 或之后修改。在 `Awake` 里还找不到你的特效，并且重启游戏之前都无法再使用它。
