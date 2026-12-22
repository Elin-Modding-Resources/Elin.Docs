---
title: 源表模组教程
author: Han
description: 源表模组常见用例教程
date: 2026/6/16 12:00
tags: SourceSheet/Tutorial
---

# 源表模组常见用例教程

## 简介
本教程介绍几类大家常做的模组。  
我们先创建一个自定义种族，它有自己的种族专长和种族能力。  
然后创建一名该种族的自定义冒险者，你可以在游戏里遇到并招募。  
这名冒险者会带着一把专属武器，稀有度是特殊物品（Artifact）。

## 前置知识与准备
请先看完这两篇教程：
1) [Elin基础Mod包](../../2_Getting%20Started/basic_mod)：如何建立模组的文件夹。
2) [新手指南：填表制作 Elin 模组](../../2_Getting%20Started/sourcesheet_setup)：源表是什么，游戏如何读取源表。

本教程只说明用到的列。本 Wiki 的 `源表` 分区为每种表各写了一页，说明每一列的作用。

![](./Assets/SourceSheetSidebar.png)  

种族、冒险者和武器只需要填表。专长和能力还需要少量 C# 代码，想做这部分的话，请按[创建脚本模组项目](../../2_Getting%20Started/Script%20Mods/script_mod)建立项目。

### 准备工作环境
1) 按上面的前两篇教程，新建一个模组包。
2) 准备代码编辑器。VS Code 免费，JetBrains Rider 供非商业用途免费使用。
3) 准备能编辑 `.xlsx` 文件的程序，例如 Microsoft Excel，或免费的 LibreOffice Calc。
4) 在模组的 `LangMod/EN` 文件夹里新建 `Source.xlsx`。本教程用到的工作表是 `Element`、`Stat`、`Race`、`Chara` 和 `Thing`，[后面](#adding-the-messages)还会加上第六张 `Game`。  
![](./Assets/AllSheets.png)
5) 每张工作表都要从导航栏**源表**的下拉菜单里打开同名的官方工作表，把前 3 行复制到自己的工作表里。`Element` 和 `Stat` 在 `SourceGame` 里，`Race` 和 `Chara` 在 `SourceChara` 里，`Thing` 在 `SourceCard` 里。自己的数据从第 4 行开始填。  
![](./Assets/SheetPrep.png)

## 填写源表：创建新种族
本教程要创建的种族是娜迦（Naga）。

娜迦和本体的人鱼（`mermaid`）很像，所以我从官方的 `Race` 工作表复制了人鱼的整行，放到自己 `Race` 工作表的第 4 行，再改成适合新种族的数值：
- 把 `id` 改成 `naga`。如果保留所复制行的 `id`，你的数据会覆盖本体的种族。
- 调整主能力。娜迦的魅力较低，偏重魔力和体质。她们有蛇的特性，所以感知很高。
- 提高种族自带的 DV 和速度。
- 把“水栖”专长（`featAquatic`）从 2 降到 1，其他元素大致不变。
- 加上 `resPoison/20`，让她们免疫毒。
- 把 `playable` 设为 5，这样在创建角色时勾选 `追加种族与职业` 后就能选到这个种族。
- 在 `elements` 列加上 `FeatNaga/1`，也就是下一节要创建的种族专长。如果只做种族，就不要加。

下表列出我检查或改动过的列，没列出的列保留所复制行的值。复制整行后，还要替换或清空 `_JP` 列里的文字，否则日语玩家看到的是原种族的文字。

<details>
<summary>娜迦的种族表数据</summary>

| 列名 | 值 |
| ----------- | ----------- |
| `id` | naga |
| `name` | Naga |
| `playable` | 5 |
| `tag` | humanSpeak,ride,water,sand |
| `life` | 100 |
| `mana` | 120 |
| `vigor` | 100 |
| `DV` | 25 |
| `PV` | 0 |
| `PDR` | 0 |
| `EDR` | 0 |
| `EP` | 0 |
| `STR` | 8 |
| `END` | 10 |
| `DEX` | 10 |
| `PER` | 14 |
| `LER` | 8 |
| `WIL` | 8 |
| `MAG` | 12 |
| `CHA` | 8 |
| `SPD` | 100 |
| `elements` | featAquatic/1,featRoran/1,FeatNaga/1,regeneration/4,meditation/3,tactics/3,swimming/3,resPoison/20 |
| `figure` | 頭\|首\|体\|背\|手\|手\|指\|指\|腕\| |
| `geneCap` | 6 |
| `height` | 450 |
| `detail` | A mythical creature possessing a human head and torso, but the lower body of a giant snake. A cross between powerful and flexible giant serpents with the intelligence and inquisitiveness of humans, the resulting species is incredibly versatile. Although reptiles normally favor warm and humid climates, some Naga have evolved to be sea-dwellers, allowing them to explore and create fantastic civilizations in the oceans. |

</details>

全部列的说明见[种族](../../10_Source%20Sheets/race)。

### 创建自定义职业
自定义职业的做法相同：在 `Job` 工作表里填一行，把职业专长加到 `elements` 列。详见[职业](../../10_Source%20Sheets/job)。

## 填写源表：创建专长和能力
专长和能力都填在 `Element` 工作表里。

每一行都需要一个数字 `id`。教程里的 id 只是示例，请自己选：
1) 不要使用其他模组用过的 id。两个模组的 id 相同时，后加载的会覆盖先加载的。
2) id 要大于 60000，避免和本体冲突。
3) 选一个别人不容易用到的数字当前缀，例如打乱顺序的生日。前缀是 890621 时，你的 id 就是 89062101 到 89062199。

最省事的办法是复制本体的行再修改，这样不了解的列也已经填好了合适的值。我需要 1 个专长和 2 个能力，所以从官方的 `Element` 工作表复制了 1 次 `featVampire` 行和 2 次 `ActBladeStorm` 行。

下面的表格列出要改的列。没列出的列保留所复制行的值，`_JP` 列除外，和之前一样替换或清空。`type` 填 C# 类的名称，这些类在[后面](#coding-the-abilities-and-conditions)编写。Serpentine Agility 不需要自己的类，所以直接用游戏的 `Ability` 类。

<details>
<summary>专长 Serpentine Ancestry 的源表数据</summary>

### 种族专长：Serpentine Ancestry（巨蛇血统）
| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062101 |
| `alias` | FeatNaga |
| `name` | Serpentine Ancestry |
| `type` | FeatNaga |
| `max` | 1 |
| `detail` | A trait inherited from race. |
| `textPhase` | You are descended from Great Serpents. |
| `textExtra` | Grants use of the Serpentine Agility ability,Grants use of the Serpentine Constrict ability |

</details>

<details>
<summary>能力 Serpentine Agility 的源表数据</summary>

### 种族能力：Serpentine Agility（蛇行）
| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062102 |
| `alias` | ActSerpentineAgility |
| `name` | Serpentine Agility |
| `aliasParent` | DEX |
| `cost` | 0 |
| `geneSlot` | -1 |
| `target` | Self |
| `proc` | Buff,ConSerpentineAgility |
| `type` | Ability |
| `abilityType` | buff |
| `tag` | noRandomAbility,noShop,noCopy,noCostInc,keepInvisi |
| `cooldown` | 5 |
| `detail` | Focus on your lower body mobility, greatly increasing speed and evasion until you perform a hostile action. |
| `textExtra` | （留空） |

</details>

<details>
<summary>能力 Serpentine Constrict 的源表数据</summary>

### 种族能力：Serpentine Constrict（缠绕）
| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062103 |
| `alias` | ActSerpentineConstriction |
| `name` | Serpentine Constrict |
| `aliasParent` | STR |
| `cost` | 0 |
| `geneSlot` | -1 |
| `target` | Neighbor |
| `proc` | Debuff,ConSerpentConstriction |
| `type` | ActSerpentineConstriction |
| `categorySub` | attack |
| `abilityType` | debuff |
| `tag` | neg,specialAbility,noRandomAbility,noCostInc |
| `cooldown` | 0 |
| `detail` | Constricts a melee target with your powerful tail, choking them over time and limiting their mobility. Both you and the target will suffer from complete loss of DV. |
| `textExtra` | You must remain adjacent to the target to continue the constriction,You cannot constrict a target already being constricted by another character,Targets can use their Strength to break free. |

</details>

`textExtra` 里的英文逗号会把文字分成多条要点。

全部列的说明见[元素](../../10_Source%20Sheets/element)。

## 填写源表：创建新能力附加的状态

这两个种族能力会附加增益和减益效果。它们在游戏数据里叫状态（condition），填在 `Stat` 工作表里。我要添加 3 行。

这几行是从头填写的，没列出的列留空即可，游戏会使用第 3 行的默认值。后面的 `Game`、`Chara` 和 `Thing` 工作表也一样。

*注：为了方便讲解，这几个状态做得很简单。从平衡上说，数值也许应该随强度变化，我个人大概会做成倍率，但那样更复杂，超出了本教程的范围。*

这几列的写法比较特别：
- `type` 和 `Element` 工作表一样，填 C# 类的名称。
- `elements` 两项一组，先写元素的 alias，再写增减的数值。`SPD,50,DV,50` 表示速度 +50、DV +50。
- `element` 决定状态使用哪个图标。要用自己的图标，就填这个状态的 alias。
- `textPhase` 和 `textEnd` 里的 `#1` 会换成角色的名字。英文动词写成 `lower(s)` 或 `are/is`，游戏会自动选用正确的形式。

<details>
<summary>状态 Serpentine Agility 的源表数据</summary>

### 增益状态：Serpentine Agility（蛇行）
提高速度和闪避的增益，做出敌对行动时会解除。娜迦可以用它伏击或快速脱身。

| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062104 |
| `alias` | ConSerpentineAgility |
| `name` | Serpentine Agility |
| `type` | ConSerpentineAgility |
| `group` | Buff |
| `duration` | 1 |
| `elements` | SPD,50,DV,50 |
| `colors` | buff |
| `element` | ConSerpentineAgility |
| `strPhase` | Serpentine Agility |
| `textPhase` | #1 lower(s) their body to focus on mobility. |
| `textEnd` | #1 return(s) to an upright position. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are focusing on your lower serpentine body to maximize your movement. |

</details>

<details>
<summary>状态 Serpent Constricted 的源表数据</summary>

### 减益状态：Serpent Constricted（被缠绕）
这个状态附加给被缠住的目标。目标几乎动不了，所以速度、闪避和命中都会降低。

| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062105 |
| `alias` | ConSerpentConstriction |
| `name` | Serpent Constricted |
| `type` | ConSerpentConstriction |
| `group` | Debuff |
| `duration` | 1 |
| `elements` | SPD,-25,DV,-100,HIT,-25 |
| `colors` | fear |
| `element` | ConSerpentConstriction |
| `strPhase` | Serpent Constricted |
| `textPhase` | #1 are/is constricted. |
| `textEnd` | #1 are/is no longer constricted. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are being constricted violently. |

</details>

<details>
<summary>状态 Serpent Constricting 的源表数据</summary>

### 减益状态：Serpent Constricting（正在缠绕）
娜迦对目标使用 Serpentine Constrict 时，这个状态附加给娜迦自己。她的闪避会降低，容易被攻击。不过她只用下半身缠住目标，上半身仍能全速攻击。

| 列名 | 值 |
| ----------- | ----------- |
| `id` | 89062106 |
| `alias` | ConSerpentConstricting |
| `name` | Serpent Constricting |
| `type` | ConSerpentConstricting |
| `group` | Debuff |
| `duration` | 1 |
| `elements` | DV,-100 |
| `colors` | stance |
| `element` | ConSerpentConstricting |
| `strPhase` | Serpent Constricting |
| `textPhase` | #1 constrict(s) their target. |
| `textEnd` | #1 are/is no longer constricting a target. |
| `gradient` | condition |
| `invert` | False |
| `detail` | A condition where you are focused on constricting a target. |

</details>

## 填写源表：添加能力的消息文本 {#adding-the-messages}

下一节的代码会在日志里显示四条消息，消息的文字按 `id` 查找。在 `Source.xlsx` 里添加 `Game` 工作表，从官方 `Lang` 文件的 `Game` 工作表复制前 3 行，再添加下面几行。如果缺少某个 `id`，日志里显示的就是 `id` 本身。

`#1` 和 `#2` 会换成角色的名字。这里的英文动词直接写，不要用 `(s)` 和 `are/is` 的形式。

<details>
<summary>Game 工作表数据</summary>

| `id` | `text` |
| ----------- | ----------- |
| `serpentine_constriction_start` | #1 coils around #2 and starts to constrict. |
| `serpentine_constriction_damage` | #1 is being choked. |
| `serpentine_constriction_escape` | #1 breaks free from #2. |
| `serpentine_constriction_release` | #1 releases #2. |

</details>

## 编写代码：能力和状态 {#coding-the-abilities-and-conditions}

这部分代码稍微复杂，而且大多针对我这个例子。如果你只想做专长，不做能力和状态，可以[跳过这一节](#coding-the-feat)。

类名必须和源表里 `type` 列的值相同，命名空间可以随意取。

<details>
<summary>Serpentine Agility 的代码</summary>

`ConSerpentineAgility.cs` 这个类很短。

```C#
namespace MyMod.Stats;

public class ConSerpentineAgility : BaseBuff
{
    public override ConditionType Type => ConditionType.Buff;
    
    // TimeBased 状态随游戏内的时间推进触发 Tick，而不是角色每回合触发一次。
    public override bool TimeBased => true;
    
    // 这个能力更像“开关”，所以隐藏平时用来显示持续时间的数字。
    public override string TextDuration => "";
    
    public override void Tick()
    {
        // 基类的 Tick() 会减少持续时间。这里留空，所以状态会一直持续到娜迦做出敌对行动为止。
    }
}
```

要在角色做出敌对行动时解除状态，还需要添加一个小的补丁类 `CharaPatches.cs`。插件调用 `Harmony.CreateAndPatchAll` 之后，补丁才会生效，插件模板的 `Plugin.cs` 已经写好了这一步。

```C#
using HarmonyLib;
using MyMod.Stats;
namespace MyMod.Patches;

[HarmonyPatch(typeof(Chara))]
internal class CharaPatches : EClass
{
    // Prefix 在指定的原函数之前运行，所以角色做出敌对行动时会先调用这个函数。
    [HarmonyPatch(nameof(Chara.DoHostileAction))]
    [HarmonyPrefix]
    internal static bool DoHostileAction_Prefix(Chara __instance, Card _tg, bool immediate = false)
    {
        // 娜迦：做出敌对行动时解除 Serpentine Agility。
        ConSerpentineAgility serpentineAgility = __instance.GetCondition<ConSerpentineAgility>();
        serpentineAgility?.Kill();

        // Prefix 返回 true 时，会继续执行原函数。
        return true;
    }
}
```

</details>
<details>
<summary>Serpent Constricting 和 Serpent Constricted 的代码</summary>

两个状态都要用到同样的查找，所以我建了 `HelperFunctions.cs`，把下面的函数放在里面。

```C#
using System.Linq;

namespace MyMod.Common;

public static class HelperFunctions
{    
    /// <summary>
    /// 查找带有关联状态的另一个角色。
    /// 施加方和承受方都使用这个函数。
    /// </summary>
    /// <param name="conditionCarrier">自身带有状态、且该状态与另一个角色的状态相关联的角色。</param>
    /// <param name="linkedUID">要查找的角色的 UID。</param>
    /// <returns>找到时返回带有关联状态的角色。</returns>
    internal static Chara? FindLinkedConditionCarrier(Chara conditionCarrier, int linkedUID)
    {
        Chara? linkedCarrier = null;
        conditionCarrier.pos.ForeachNeighbor(delegate(Point p)
        {
            // ForeachNeighbor 也包含原位置，所以要跳过。
            if (!p.Equals(conditionCarrier.pos))
            {
                // 检查相邻的角色中有没有关联的角色。
                foreach (Chara potentialLink in p.Charas.Where(potentialLink => potentialLink.uid == linkedUID))
                {
                    linkedCarrier = potentialLink;
                    break;
                }
            }
        });
        
        return linkedCarrier;
    }
}
```

`ConSerpentConstriction.cs` 是目标身上的状态。

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstriction : BaseDebuff
{
    // 和窒息类似，被缠绕时无法自然恢复。
    public override bool PreventRegen => true;
    
    // 娜迦一次只能缠绕一个目标，所以状态里记下对方角色的唯一标识（uid）。
    // 加上 JsonProperty 后，游戏会把这个值写入存档。
    // 添加状态时，记得设置这个值。
    [JsonProperty(PropertyName = "L")] public int LinkedUID;
    
    public override ConditionType Type => ConditionType.Debuff;
    
    // 这个能力更像“开关”，所以隐藏平时用来显示持续时间的数字。
    public override string TextDuration => "";
    
    // 这个状态解除时，同时解除施加缠绕的角色身上的关联状态。
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstricting>();
    }

    public override void Tick()
    {
        // 如果角色在世界地图上，就结束这个状态。
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // 给目标一个挣脱的机会。
        // 先找到正在缠绕目标的娜迦。这个状态只能在近战距离内施加，所以只查相邻的格子。
        Chara? constrictor = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // 如果娜迦已经死亡或不再相邻，就解除这个状态。
        if (constrictor is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // EClass.rnd(n) 返回 0 到 n - 1 的随机数。
        // EClass.rndHalf(n) 返回 n 的一半，再加上一个小于这一半的随机数，所以结果至少是 n 的一半。
        // 这里用双方的力量对抗，缠绕方占优势。
        // 如果目标的力量不高于缠绕方，还要通过一次 25% 的判定才能挣脱。
        if (EClass.rnd(owner.Evalue(SKILL.STR)) > EClass.rndHalf(constrictor.Evalue(SKILL.STR)) &&
            (owner.Evalue(SKILL.STR) > constrictor.Evalue(SKILL.STR) || EClass.rnd(4) == 0))
        {
            // 挣脱成功，结束这个状态。
            Msg.SayRaw("serpentine_constriction_escape".langGame(owner.NameSimple, constrictor.NameSimple));
            this.Kill();
        }
        else
        {
            // 仍然被缠住。强制给目标附加 ConEntangle（拘束），使其无法移动。
            owner.AddCondition<ConEntangle>(this.power, force: true);
            Msg.SayRaw("serpentine_constriction_damage".langGame(owner.NameSimple));
            // 按目标的最大 HP 造成伤害。
            owner.DamageHP(10 + owner.MaxHP / 20, AttackSource.Condition);   
        }
    }
}
```

`ConSerpentConstricting.cs` 是娜迦身上的状态，有不少代码与上面相同。

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstricting : BaseDebuff
{
    // 目标的 uid。添加状态时，记得设置这个值。
    [JsonProperty(PropertyName = "L")] public int LinkedUID;

    // 使用者可以自己停止缠绕。
    public override bool CanManualRemove => true;

    public override ConditionType Type => ConditionType.Debuff;
    
    public override string TextDuration => "";

    // 这个状态解除时，同时解除目标身上的关联状态。
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstriction>();
    }
    
    public override void Tick()
    {
        // 如果角色在世界地图上，就结束这个状态。
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // 确认目标仍与娜迦相邻，没有被传送走。
        Chara? victim = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // 如果目标已经死亡或不再相邻，就解除这个状态。
        if (victim is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // 持续缠绕时，给娜迦的 Serpentine Constrict 能力增加少量经验。
        owner.elements.ModExp(89062103, 20f); // Element 工作表里 ActSerpentineConstriction 的 id
    }
}
```

</details>


<details>
<summary>能力 Serpentine Constrict 的代码</summary>

```C#
using MyMod.Common;
using MyMod.Stats;
namespace MyMod.Elements;

public class ActSerpentineConstriction : Ability
{
    public override bool IsHostileAct => true;
    
    public override bool CanPerform()
    {
        // TC 是能力的目标，CC 是能力的使用者。
        // 目标必须是角色，而且不能是使用者自己。
        if (TC is not { isChara: true } || TC == CC)
        {
            return false;
        }
        
        // 不允许多个娜迦缠绕同一个角色。
        // 不过，如果娜迦正缠着这个目标，再次使用能力会结束缠绕，所以要允许这种情况。
        ConSerpentConstriction existingConstriction = TC.GetCondition<ConSerpentConstriction>();
        return existingConstriction == null || existingConstriction.LinkedUID == CC.uid;
    }
    
    public override bool Perform()
    {
        ConSerpentConstricting existingConstricting = CC.GetCondition<ConSerpentConstricting>();
        if (existingConstricting != null) {
            // 对同一个目标再次使用能力时，只结束缠绕。
            if (existingConstricting.LinkedUID == TC.uid)
            {
                CC.RemoveCondition<ConSerpentConstricting>();
                CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, TC.NameSimple));
                return true;
            }
            else
            {
                // 娜迦正缠着别的角色。先解除状态（原有的关联也会一起结束），再添加新的。
                Chara? previousTarget = HelperFunctions.FindLinkedConditionCarrier(CC, existingConstricting.LinkedUID);
                if (previousTarget != null) CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, previousTarget.NameSimple));
                CC.RemoveCondition<ConSerpentConstricting>();
            }
        }
        
        // 给双方各添加一个状态，并记下对方的 uid。
        if (TC.Chara.AddCondition<ConSerpentConstriction>(this.GetPower(CC), force: true) is ConSerpentConstriction victimCondition)
        {
            victimCondition.LinkedUID = CC.uid;
            if (CC.AddCondition<ConSerpentConstricting>(force: true) is ConSerpentConstricting userCondition)
            {
                userCondition.LinkedUID = TC.uid;
            }
            CC.Say("serpentine_constriction_start".langGame(CC.NameSimple, TC.NameSimple));
        }
        
        return true;
    }
}
```
</details>

## 编写代码：专长 {#coding-the-feat}
为专长新建一个类文件。

<details>
<summary>MyFeat.cs 模板</summary>

```C#
using System.Collections.Generic;

// 命名空间用来整理模组里相关的代码。这是元素类，所以放在 Elements 下面。
namespace MyMod.Elements;

// 类名必须和 Element 工作表里 type 列的值一致。它继承自 Elin 的 Feat 类。
public class MyFeat : Feat
{
    // 重写 Apply 函数，为专长添加功能。本体的写法可以参考游戏代码里的 Feat.cs。
    // int a - 角色获得或失去的专长等级。a 为负数时表示移除专长。
    // ElementContainer owner - 专长所作用的对象。
    // bool hint - 这次调用是否只为了显示专长的提示文字。
    public override List<string> Apply(int a, ElementContainer owner, bool hint = false)
    {
        // 基类函数会把源表里的 textExtra 显示为提示文字。我不需要其他提示文字，所以直接返回它的结果。
        if (hint) return base.Apply(a, owner, hint);
        
        // 这里留出两段空框架，一段处理获得专长……
        if (a == 1)
        {
        }
        // ……另一段处理移除专长。
        else if (a == -1)
        {
        }

        return hints;
    }
}
```

</details>

娜迦的专长会给角色两个种族能力。

专长还会把一个魔法作为能力交给角色。这样添加的魔法不消耗魔法存量，所以想让专长提供可以无限使用的魔法时，也用这个办法。娜迦应该有毒，所以我让她们一开始就会“剧毒之歌”。

我把 id 放进 `Constants` 类，让代码更容易看懂，再写完 `FeatNaga.cs`。

<details>
<summary>Constants.cs 和 FeatNaga.cs 的代码</summary>

```C#
namespace MyMod.Common;
public class Constants
{
    // 这 3 个 id 和 Element 工作表里的相同。
    public const int FeatNaga = 89062101; 
    public const int ActSerpentineAgility = 89062102;
    public const int ActSerpentineConstriction = 89062103;
}
```

```C#
using System.Collections.Generic;
using MyMod.Common;
namespace MyMod.Elements;

public class FeatNaga : Feat
{
    public override List<string> Apply(int a, ElementContainer owner, bool hint = false)
    {
        if (hint) return base.Apply(a, owner, hint);
        
        if (a == 1)
        {
            // 玩家和 NPC 获得能力的方式略有不同。
            // NPC 有一份可用能力的列表，玩家则主要依靠 ElementContainer。
            // 所以要先判断角色是不是玩家，再用不同的方式添加能力。
            if (owner.Chara.IsPC)
            {
                if (!owner.Chara.HasElement(Constants.ActSerpentineConstriction)) owner.Chara.elements.ModBase(Constants.ActSerpentineConstriction, 1);
                if (!owner.Chara.HasElement(Constants.ActSerpentineAgility)) owner.Chara.elements.ModBase(Constants.ActSerpentineAgility, 1);

                // 给玩家添加永久魔法的步骤。
                owner.Chara._listAbility ??= new List<int>();
                owner.Chara._listAbility.Add(SPELL.weapon_Poison);
                if (owner.Chara.elements.GetElement(SPELL.weapon_Poison) == null) owner.Chara.elements.ModBase(SPELL.weapon_Poison, 1);
            }
            else
            {
                if (!owner.Chara.ability.Has(Constants.ActSerpentineConstriction)) owner.Chara.ability.Add(Constants.ActSerpentineConstriction, 100, false);
                if (!owner.Chara.ability.Has(Constants.ActSerpentineAgility)) owner.Chara.ability.Add(Constants.ActSerpentineAgility, 100, false);
                if (!owner.Chara.ability.Has(SPELL.weapon_Poison)) owner.Chara.ability.Add(SPELL.weapon_Poison, 100, false);
            }
        }
        else if (a == -1)
        {
            // 和上面一样，移除时也要从不同的地方移除。
            if (owner.Chara.IsPC)
            {
                owner.Chara.elements.Remove(Constants.ActSerpentineConstriction);
                owner.Chara.elements.Remove(Constants.ActSerpentineAgility);

                // 移除玩家的永久魔法的步骤。
                owner.Chara._listAbility?.Remove(SPELL.weapon_Poison);
                if (owner.Chara._listAbility?.Count == 0) owner.Chara._listAbility = null;
            }
            else
            {
                if (owner.Chara.ability.Has(Constants.ActSerpentineConstriction)) owner.Chara.ability.Remove(Constants.ActSerpentineConstriction);
                if (owner.Chara.ability.Has(Constants.ActSerpentineAgility)) owner.Chara.ability.Remove(Constants.ActSerpentineAgility);
                if (owner.Chara.ability.Has(SPELL.weapon_Poison)) owner.Chara.ability.Remove(SPELL.weapon_Poison);
            }
        }

        return hints;
    }
}
```

</details>

## 填写源表：创建自定义冒险者

种族完成后，在 `Chara` 工作表里创建自定义冒险者。这部分大多由你自己设定。本例要添加的是娜迦乐师 Simiril。

`trait` 填 `AdventurerCustom`，角色就会成为冒险者。`tag` 列决定她出现在哪里、带着什么：
- `addZone(specwing)`：让她出现在妖精之城斯普睿。
- `addBio(simiril)`：关联传记文件 `bio_simiril.json`，用来补充她的背景。文件放在 `LangMod/EN/Data` 文件夹里。
- `addThing(instrument_violin)`：给她一把小提琴。
- `addEq(martial_chakram#Superior)`：为她装备一件优质品（`Superior`）圆月轮。
- `addEq(cloak_feather#Normal)`：为她装备一件凡品（`Normal`）“羽”，这是背部装备。
- `addThing(sword_nagawhip)`：给她一把专属武器，下一节会定义。

`addEq` 会直接装备物品，`addThing` 只把物品放进她的背包。详见[生成配置](../../10_Source%20Sheets/character#生成配置)。

<details>
<summary>自定义娜迦冒险者：Simiril</summary>

| 列名 | 值 |
| ----------- | ----------- |
| `id` | simiril |
| `_id` | 89062107 |
| `name` | Simiril |
| `aka` | Mystic Mantra |
| `_idRenderData` | @chara |
| `colorMod` | 0 |
| `LV` | 40 |
| `chance` | 0 |
| `quality` | 4 |
| `hostility` | Friend |
| `tag` | addZone(specwing),addBio(simiril),addThing(instrument_violin),addEq(martial_chakram#Superior),addEq(cloak_feather#Normal),addThing(sword_nagawhip) |
| `trait` | AdventurerCustom |
| `race` | naga |
| `job` | pianist |
| `tactics` | summoner |
| `actCombat` | SongValor,ActGazeDim/50,SpSummonShadow/30 |
| `elements` | weaponSword/20,music/40,evasion/10,evasionPlus/5,eyeofmind/5 |
| `category` | chara |
| `bio` | f/29/550/470/friendly\|私\|君 |
| `works` | Instrument |
| `idText` | bard |

</details>

<details>
<summary>bio_simiril.json</summary>

```json
{
    "BirthDay": 21,
    "BirthMonth": 6,
    "BirthYear": 389,
    "BirthPlace": "Zersh Oasis",
    "BirthLocation": "Kjaraht",
    "Mom": "Temple Guardian",
    "Dad": "Temple Guardian",
    "Background": "A traveling musician from a far away desert region. Although initially people are frightened by her monstrous body, they are quickly won over when witnessing her enchanting performance of dance and song. Her presence is a welcome one for any bar, bringing up the spirits of all the patrons.",
    "FavFood": "yakiimo",
    "FavCategory": "booze",
    "LikeThing": "goods_charm",
    "LikeHobby": "music"
}
```

</details>

## 填写源表：为冒险者创建自定义武器

这把专属武器是名为 Naga Whipsword（娜迦蛇腹剑）的长剑，填在 `Thing` 工作表里。全部列的说明见[物品](../../10_Source%20Sheets/thing)。

<details>
<summary>自定义武器：Naga Whipsword</summary>

| 列名 | 值 |
| ----------- | ----------- |
| `id` | sword_nagawhip |
| `name` | Naga Whipsword |
| `unknown` | serpent adorned sword |
| `category` | sword |
| `_idRenderData` | @obj_S flat |
| `colorMod` | 100 |
| `recipeKey` | - |
| `defMat` | steel |
| `tierGroup` | metal |
| `value` | 10000 |
| `LV` | 40 |
| `chance` | 0 |
| `quality` | 4 |
| `weight` | 2500 |
| `elements` | meleeDistance/2,negateParry/10,eleCut/25 |
| `range` | 1 |
| `attackType` | Slash |
| `offense` | 6,6,5,0 |
| `substats` | 20 |
| `detail` | A unique hybrid between a sword and a whip, chaining multiple bladed segments together. The extreme flexibility and versatility allows a user to strike from a distance. |

</details>

## 其他：收尾工作

为你的内容准备图片，放到下面的位置。`Portrait` 和 `Texture` 里的图片都是透明背景的 `.png` 文件，文件名要和源表里的 id 或 alias 对应。

```txt:no-line-numbers
Mod_Naga/
  package.xml
  preview.jpg
  MyMod.dll                            ← 由 C# 项目构建
  LangMod/EN/
    Source.xlsx
    Data/bio_simiril.json
  Portrait/
    UN_simiril.png                     ← 肖像，240×320
  Texture/
    simiril.png                        ← 角色精灵图
    sword_nagawhip.png                 ← 物品精灵图
    ActSerpentineAgility.png           ← 能力图标，48×48
    ActSerpentineConstriction.png
    ConSerpentineAgility.png           ← 状态图标，32×32
    ConSerpentConstriction.png
    ConSerpentConstricting.png
```

没有图标文件的能力和状态会显示默认图标。专长不需要图标。

构建 C# 项目，然后启动 Elin。在创建角色的界面勾选 `追加种族与职业`，就可以选择新的娜迦种族。
![](./Assets/NagaRaceSelect.png)

创建角色并进入游戏后，能力列表里会有两个种族能力和那个魔法。

![](./Assets/NagaAbilities.png)


然后前往斯普睿，你应该能找到新的冒险者。冒险者过一段时间会去别的地方，想让她一直留在斯普睿，就在 `tag` 列加上 `addFlag(StayHomeZone)`。除 `addZone` 外，本例的这些标签只在生成角色时生效。如果你的存档里已经有她了，请换一个存档测试。  
![](./Assets/NagaCustomAdventurer.png)
![](./Assets/NagaCustomAdventurerTalk.png)

游戏第一次加载你的模组时，会把源表里的文本导出为 `SourceLocalization.json`，放在 `LangMod` 下与游戏语言对应的文件夹里，例如 `LangMod/CN`。这个文件里的文本优先于源表。如果之后修改了 `Source.xlsx` 里的名称或说明，游戏里仍显示旧文本，就删除这个文件并重启游戏。如果已经在文件里写了翻译，就直接修改文件。详见[翻译](../../10_Source%20Sheets/localization)。
