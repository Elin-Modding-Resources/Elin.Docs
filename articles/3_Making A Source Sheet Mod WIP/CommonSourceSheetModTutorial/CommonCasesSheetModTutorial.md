---
title: Sheet Mod Tutorial
author: Han
description: The Common Use Case Sheet Mod Tutorial
date: 2026/6/16 12:00
tags: SourceSheet/Tutorial
---

# Common Use Case Sheet Mod Tutorial

## Introduction
This tutorial goes through some common types of mods people would like to make.  
We will first create a custom race with its own racial feat and racial abilities.  
We will then create a custom adventurer of that race, whom you can meet in game and recruit.  
That adventurer will carry a custom artifact weapon unique to them.

## Prerequisites and Setup
Go through these tutorials first:
1) [Basic Elin Mod Package](../../2_Getting%20Started/basic_mod) teaches you how to set up the folder of your mod.
2) [Basic Elin Sheet Modding and You](../../2_Getting%20Started/sourcesheet_setup) teaches you what Source Sheets are and how the game loads them.

This tutorial only explains the columns it uses. The `Source Sheets` section of this wiki has a page for each sheet type, which explains what every column does.

![](./Assets/SourceSheetSidebar.png)  

The race, the adventurer and the weapon only need sheets. The feat and the abilities also need a small amount of C# code. If you want to make those, set up a project with [Setup Script Mod Project](../../2_Getting%20Started/Script%20Mods/script_mod).

### Set Up Your Workspace
1) Set up a new mod package, following the first two tutorials above.
2) Get a code editor ready. VS Code is free, and JetBrains Rider is free for non-commercial use.
3) Get a program that can edit `.xlsx` files ready, such as Microsoft Excel or LibreOffice Calc, which is free.
4) Create a file called `Source.xlsx` in the `LangMod/EN` folder of your mod. For this tutorial it has the sheets `Element`, `Stat`, `Race`, `Chara` and `Thing`. A sixth sheet, `Game`, is added [later](#sheet-editing-adding-the-messages-of-the-abilities).  
![](./Assets/AllSheets.png)
5) For each sheet, open the official sheet of the same name from the **Sources** dropdown on the nav bar, then copy its first three rows into your own sheet. `Element` and `Stat` are in `SourceGame`, `Race` and `Chara` are in `SourceChara`, and `Thing` is in `SourceCard`. Your own data starts on row 4.  
![](./Assets/SheetPrep.png)

## Sheet Editing: Creating a new Race
For this tutorial I will be creating the Naga race.

Nagas are very similar to the vanilla `mermaid` race, so I copied that entire row from the official `Race` sheet into row 4 of my own `Race` sheet, then changed it to fit the new race:
- Changed `id` to `naga`. If you keep the `id` of the row you copied, your row replaces the vanilla race.
- Balanced their stats. Nagas have lower Charisma, but are focused on magic and endurance. Being snakes, they are very perceptive.
- Increased their inherent DV and Speed.
- Reduced the Aquatic feat from 2 to 1. The other elements stay about the same.
- Added `resPoison/20` to make them immune to poison.
- Set `playable` to 5, so that the race can be selected in character creation after checking `Extra Races and Classes`.
- Added `FeatNaga/1` to the `elements` column. This is the racial feat we will create in the next section. Leave it out if you only want the race.

The table lists the columns I looked at or changed. The columns that are not listed keep the values of the copied row. If you copy a row, also replace or clear the text in its `_JP` columns. Otherwise Japanese players see the text of the original race.

<details>
<summary>Naga Race Sheet Data</summary>

| ColumnId | Value |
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

See [Race](../../10_Source%20Sheets/race) for all the columns.

### Creating a Custom Job
Creating a custom job works the same way. Fill in a row in the `Job` sheet and add the job feats to its `elements` column. See [Job](../../10_Source%20Sheets/job).

## Sheet Editing: Creating the Feat and the Abilities
Feats and abilities both go into the `Element` sheet.

Every row needs a numeric `id`. The ids in this tutorial are only examples, so choose your own:
1) Do not use an id that another mod uses. When two mods have the same id, the one loaded later overwrites the other.
2) Keep your ids above 60000, so that they do not conflict with the vanilla game.
3) Pick a number that is unique to you, like your birthday scrambled, and use it as a prefix. With the prefix 890621, your ids go from 89062101 to 89062199.

It is easiest to copy vanilla rows and edit them, because the columns you do not know are then already filled in properly. I need 1 feat and 2 abilities, so I copied the `featVampire` row once and the `ActBladeStorm` row twice from the official `Element` sheet.

The tables below list the columns to change. Leave the columns that are not listed as they are in the copied row, except for the `_JP` columns, which you replace or clear as before. `type` is the name of the C# class that we will write [later](#coding-the-abilities-and-conditions). Serpentine Agility does not need its own class, so it uses the `Ability` class of the game.

<details>
<summary>Serpentine Ancestry Feat Sheet Data</summary>

### Racial Feat: Serpentine Ancestry
| ColumnId | Value |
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
<summary>Serpentine Agility Ability Sheet Data</summary>

### Racial Ability: Serpentine Agility
| ColumnId | Value |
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
| `textExtra` | (empty) |

</details>

<details>
<summary>Serpentine Constrict Ability Sheet Data</summary>

### Racial Ability: Serpentine Constrict
| ColumnId | Value |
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

In `textExtra`, commas separate the text into bullet points.

See [Element](../../10_Source%20Sheets/element) for all the columns.

## Sheet Editing: Creating the Conditions applied by the new Abilities

My racial abilities apply a buff and debuffs. In the game data these are called conditions, and they go into the `Stat` sheet. I am going to add 3 rows.

These rows are written from scratch, so leave the columns that are not listed empty. The game then uses the default values on row 3. The same applies to the `Game`, `Chara` and `Thing` sheets below.

*Note: For the sake of this tutorial I am keeping these conditions simple. Balancewise, they should probably scale off of power, and personally I would probably do them as multipliers, but that is a little more complicated and out of scope for this tutorial.*

These columns are written in a special way:
- `type` is the name of the C# class, as in the `Element` sheet.
- `elements` is a list of pairs: an element alias, then the amount it changes. `SPD,50,DV,50` adds 50 Speed and 50 DV.
- `element` decides which icon the condition uses. Enter the alias of the condition to use your own icon.
- In `textPhase` and `textEnd`, `#1` is replaced with the name of the character. Write verbs as `lower(s)` or `are/is`, and the game picks the right form.

<details>
<summary>Serpentine Agility Condition Sheet Data</summary>

### Buff Condition: Serpentine Agility
This is a speed and evasion buff that gets cancelled when doing hostile actions, allowing the Naga to ambush or escape situations quickly.

| ColumnId | Value |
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
<summary>Serpent Constricted Condition Sheet Data</summary>

### Debuff Condition: Serpent Constricted
This condition is added to the victim. Since they aren't able to really move, it lowers their speed, evasion, and accuracy.

| ColumnId | Value |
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
<summary>Serpent Constricting Condition Sheet Data</summary>

### Debuff Condition: Serpent Constricting
This condition is added to the Naga themselves when they use Serpentine Constrict on a victim, limiting their own evasiveness and leaving them open to attack. However, since they're only using their lower body to hold the victim still, they can still strike at full speed with their humanoid parts.

| ColumnId | Value |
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

## Sheet Editing: Adding the Messages of the Abilities

The code in the next section shows four messages in the log, and it looks up their text by `id`. Add a `Game` sheet to `Source.xlsx`, copy the first three rows from the `Game` sheet of the official `Lang` file, and add the rows below. If an `id` is missing, the log shows the `id` instead of the message.

`#1` and `#2` are replaced with character names. Write the verbs as they are. Do not use the `(s)` and `are/is` forms here.

<details>
<summary>Game Sheet Data</summary>

| `id` | `text` |
| ----------- | ----------- |
| `serpentine_constriction_start` | #1 coils around #2 and starts to constrict. |
| `serpentine_constriction_damage` | #1 is being choked. |
| `serpentine_constriction_escape` | #1 breaks free from #2. |
| `serpentine_constriction_release` | #1 releases #2. |

</details>

## Coding: The Abilities and Conditions

This code is a little more complex, and mostly tailored to my specific scenario. If you want to focus on the Feat itself rather than the abilities and the conditions, [skip this section](#coding-the-feat).

The class names must be the same as the `type` values in the sheets. The namespaces can be anything.

<details>
<summary>Serpentine Agility Code</summary>

The `ConSerpentineAgility.cs` class itself is pretty short.

```C#
namespace MyMod.Stats;

public class ConSerpentineAgility : BaseBuff
{
    public override ConditionType Type => ConditionType.Buff;
    
    // A TimeBased condition ticks as time passes in the game, instead of once per turn of the character.
    public override bool TimeBased => true;
    
    // Since this is more of a "Toggle" ability, this hides the number that normally would show the duration.
    public override string TextDuration => "";
    
    public override void Tick()
    {
        // The base Tick() counts the duration down. This one is empty, so the condition stays active until the Naga performs a hostile action.
    }
}
```

To cancel the condition when the character makes a hostile action, I also add a small patch class, `CharaPatches.cs`. Patches only work after your plugin has called `Harmony.CreateAndPatchAll`. The `Plugin.cs` of the plugin template already does this.

```C#
using HarmonyLib;
using MyMod.Stats;
namespace MyMod.Patches;

[HarmonyPatch(typeof(Chara))]
internal class CharaPatches : EClass
{
    // Prefixes run before the specified original function, so when a character performs a hostile action, this function is called first.
    [HarmonyPatch(nameof(Chara.DoHostileAction))]
    [HarmonyPrefix]
    internal static bool DoHostileAction_Prefix(Chara __instance, Card _tg, bool immediate = false)
    {
        // Naga - Cancel out Serpentine Agility upon doing a hostile action.
        ConSerpentineAgility serpentineAgility = __instance.GetCondition<ConSerpentineAgility>();
        serpentineAgility?.Kill();

        // Returning true in a Prefix will resume execution of the original function.
        return true;
    }
}
```

</details>
<details>
<summary>Serpent Constricting and Serpent Constricted Code</summary>

Both conditions need the same lookup, so I created a `HelperFunctions.cs` class with the following function in it.

```C#
using System.Linq;

namespace MyMod.Common;

public static class HelperFunctions
{    
    /// <summary>
    /// This is a helper function to search for the carrier of the linked condition.
    /// It is used both on the dealing and receiving end.
    /// </summary>
    /// <param name="conditionCarrier">The character that has a condition that has a linked condition on another character.</param>
    /// <param name="linkedUID">The UID of the character that is being looked for.</param>
    /// <returns>If found, the character object that possesses the linked condition.</returns>
    internal static Chara? FindLinkedConditionCarrier(Chara conditionCarrier, int linkedUID)
    {
        Chara? linkedCarrier = null;
        conditionCarrier.pos.ForeachNeighbor(delegate(Point p)
        {
            // ForeachNeighbor also includes the original position, so skip it.
            if (!p.Equals(conditionCarrier.pos))
            {
                // Look to see if any of the neighboring characters is the character linked.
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

`ConSerpentConstriction.cs` is the condition on the victim.

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstriction : BaseDebuff
{
    // Similar to being suffocated, prevent regeneration while being constricted. 
    public override bool PreventRegen => true;
    
    // A Naga can only constrict a single target at a time, so the condition stores the unique identifier (uid) of the other character.
    // JsonProperty makes the game write this value to the save file.
    // Make sure to set this property when adding the condition.
    [JsonProperty(PropertyName = "L")] public int LinkedUID;
    
    public override ConditionType Type => ConditionType.Debuff;
    
    // Since this is more of a "Toggle" ability, this hides the number that normally would show the duration.
    public override string TextDuration => "";
    
    // When this Condition is removed, we want to remove the linked condition on the character doing the constricting.
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstricting>();
    }

    public override void Tick()
    {
        // End this condition if the owner is in the world map.
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // I want to give the victim a chance to escape.
        // First, find the Naga currently constricting the target. This condition can only be applied in melee range, so I can simply look into the neighboring tiles.
        Chara? constrictor = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // If the Naga is dead or no longer adjacent, remove this condition.
        if (constrictor is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // EClass.rnd(n) returns a random number from 0 to n - 1.
        // EClass.rndHalf(n) returns half of n plus a random number below that half, so the result is at least half of n.
        // This pits the victim's strength against the constrictor's strength, with an advantage for the constrictor.
        // If the victim is not stronger than the constrictor, they must also win a 25% roll to escape.
        if (EClass.rnd(owner.Evalue(SKILL.STR)) > EClass.rndHalf(constrictor.Evalue(SKILL.STR)) &&
            (owner.Evalue(SKILL.STR) > constrictor.Evalue(SKILL.STR) || EClass.rnd(4) == 0))
        {
            // They have successfully broken free! End this condition.
            Msg.SayRaw("serpentine_constriction_escape".langGame(owner.NameSimple, constrictor.NameSimple));
            this.Kill();
        }
        else
        {
            // They're still being choked. Force apply ConEntangle to the victim, so they cannot move.
            owner.AddCondition<ConEntangle>(this.power, force: true);
            Msg.SayRaw("serpentine_constriction_damage".langGame(owner.NameSimple));
            // They will take choking damage relevant to their Max HP.
            owner.DamageHP(10 + owner.MaxHP / 20, AttackSource.Condition);   
        }
    }
}
```

`ConSerpentConstricting.cs` is the condition on the Naga. It shares quite a bit of the same code.

```C#
using Newtonsoft.Json;
using MyMod.Common;
namespace MyMod.Stats;

public class ConSerpentConstricting : BaseDebuff
{
    // The uid of the victim. Make sure to set this property when adding the condition.
    [JsonProperty(PropertyName = "L")] public int LinkedUID;

    // The user can simply choose to stop constricting the target.
    public override bool CanManualRemove => true;

    public override ConditionType Type => ConditionType.Debuff;
    
    public override string TextDuration => "";

    // When this Condition is removed, we want to remove the linked condition on the Victim.
    public override void OnRemoved()
    {
        Chara? linkedChara = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        linkedChara?.RemoveCondition<ConSerpentConstriction>();
    }
    
    public override void Tick()
    {
        // End this condition if the owner is in the world map.
        if (EClass._zone.IsRegion)
        {
            this.Kill();
            return;
        }
        
        // Make sure the victim is still neighboring the Naga and hasn't teleported away or something.
        Chara? victim = HelperFunctions.FindLinkedConditionCarrier(owner, LinkedUID);
        
        // If the victim is dead or no longer adjacent, remove this condition.
        if (victim is not { IsAliveInCurrentZone: true })
        {
            this.Kill();
            return;
        }
        
        // Let's give the Naga a little bit of exp in the Serpentine Constrict ability for continually choking someone.
        owner.elements.ModExp(89062103, 20f); // The id of ActSerpentineConstriction in the Element sheet
    }
}
```

</details>


<details>
<summary>Serpentine Constrict Ability Code</summary>

```C#
using MyMod.Common;
using MyMod.Stats;
namespace MyMod.Elements;

public class ActSerpentineConstriction : Ability
{
    public override bool IsHostileAct => true;
    
    public override bool CanPerform()
    {
        // TC is the target and CC is the user of the ability.
        // This ability must be used on a character target, and not on the user themselves.
        if (TC is not { isChara: true } || TC == CC)
        {
            return false;
        }
        
        // We cannot have multiple Nagas choking the same individual.
        // However, if the Naga is currently choking this target, using the ability on them again ends the constriction, so that has to be allowed.
        ConSerpentConstriction existingConstriction = TC.GetCondition<ConSerpentConstriction>();
        return existingConstriction == null || existingConstriction.LinkedUID == CC.uid;
    }
    
    public override bool Perform()
    {
        ConSerpentConstricting existingConstricting = CC.GetCondition<ConSerpentConstricting>();
        if (existingConstricting != null) {
            // If the Naga re-uses the ability on the same target, end the constriction and that's it.
            if (existingConstricting.LinkedUID == TC.uid)
            {
                CC.RemoveCondition<ConSerpentConstricting>();
                CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, TC.NameSimple));
                return true;
            }
            else
            {
                // The Naga is constricting someone else. Remove the condition, which also ends the existing link, before adding a new one.
                Chara? previousTarget = HelperFunctions.FindLinkedConditionCarrier(CC, existingConstricting.LinkedUID);
                if (previousTarget != null) CC.Say("serpentine_constriction_release".langGame(CC.NameSimple, previousTarget.NameSimple));
                CC.RemoveCondition<ConSerpentConstricting>();
            }
        }
        
        // Add a condition to each character and set the uid of the other one.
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

## Coding: The Feat
Create a new class file for your Feat.

<details>
<summary>Template for MyFeat.cs</summary>

```C#
using System.Collections.Generic;

// The namespace is used to organize related code in your mod. Since this is an Elements class, it makes sense to add it under Elements.
namespace MyMod.Elements;

// Make sure the class name matches the type defined in the Element sheet. It inherits from the base "Feat" class used in Elin.
public class MyFeat : Feat
{
    // I am overriding the Apply function to allow my mod to add functionality to my Feat. See Feat.cs in the base code to see what goes in there!
    // int a - The amount of this Feat that will be applied to whoever is gaining/losing this feat. If a is negative, that means the feat is being removed.
    // ElementContainer owner - The object that this feat is being applied to.
    // bool hint - If this is meant to be called to show hint text or not for this feat.
    public override List<string> Apply(int a, ElementContainer owner, bool hint = false)
    {
        // The base function shows the textExtra defined in the sheet as hint text. I don't need any other hint text, so I call it and return.
        if (hint) return base.Apply(a, owner, hint);
        
        // I add two skeleton sections, one to handle if I am adding the feat...
        if (a == 1)
        {
        }
        // and one to handle if the feat is being removed.
        else if (a == -1)
        {
        }

        return hints;
    }
}
```

</details>

For the Naga, the feat gives the character the two racial abilities.

It also gives them a spell as an ability. A spell that is added this way does not use up spell stock, so this is also how you can make a Feat that grants a spell with unlimited uses. The Nagas start with Intonation of Poison, to make them venomous.

I put the ids into a `Constants` class to make the code easier to read, then filled in `FeatNaga.cs`.

<details>
<summary>Code for Constants.cs and FeatNaga.cs</summary>

```C#
namespace MyMod.Common;
public class Constants
{
    // These 3 are the same ids as in the Element sheet.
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
            // Players and NPCs are slightly different when gaining abilities.
            // The NPCs maintain a list of abilities they can use, while Players are dependent more on the Element Container.
            // So the abilities are added in a different way depending on whether the character is the player or not.
            if (owner.Chara.IsPC)
            {
                if (!owner.Chara.HasElement(Constants.ActSerpentineConstriction)) owner.Chara.elements.ModBase(Constants.ActSerpentineConstriction, 1);
                if (!owner.Chara.HasElement(Constants.ActSerpentineAgility)) owner.Chara.elements.ModBase(Constants.ActSerpentineAgility, 1);

                // This is the process used to add a permanent spell to the PC.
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
            // Similar to above, removing also requires me to remove it from different places.
            if (owner.Chara.IsPC)
            {
                owner.Chara.elements.Remove(Constants.ActSerpentineConstriction);
                owner.Chara.elements.Remove(Constants.ActSerpentineAgility);

                // This is the process to remove a permanent spell from the PC.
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

## Sheet Editing: Creating a Custom Adventurer

Now that we have a custom race, let's create a custom adventurer in the `Chara` sheet. Most of this part is up to your own imagination. For this example, I'm going to add a Naga musician, Simiril.

Set `trait` to `AdventurerCustom` to make the character an adventurer. The `tag` column decides where she appears and what she carries:
- `addZone(specwing)` spawns her in the fairy city of Specwing.
- `addBio(simiril)` links the biography file `bio_simiril.json`, which I include to flesh out her background a bit more. Put it in the `LangMod/EN/Data` folder.
- `addThing(instrument_violin)` gives her a violin to start.
- `addEq(martial_chakram#Superior)` equips her with a moon chakram of `Superior` rarity.
- `addEq(cloak_feather#Normal)` equips her with a feather of `Normal` rarity, which is worn on the back.
- `addThing(sword_nagawhip)` gives her the unique weapon I will define in the next section.

`addEq` equips the item, while `addThing` only puts it in her inventory. See [Spawn Setting](../../10_Source%20Sheets/character#spawn-setting) for details.

<details>
<summary>Custom Naga Adventurer: Simiril</summary>

| ColumnId | Value |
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

## Sheet Editing: Creating a Custom Weapon for the Adventurer

The unique weapon is a sword called Naga Whipsword. Add it to the `Thing` sheet. See [Thing](../../10_Source%20Sheets/thing) for all the columns.

<details>
<summary>Custom Weapon: Naga Whipsword</summary>

| ColumnId | Value |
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

## Misc: Finishing Touches

Make some images for your work and put them in these places. The images in `Portrait` and `Texture` are `.png` files with a transparent background, and their file names must match the ids and aliases in your sheets.

```txt:no-line-numbers
Mod_Naga/
  package.xml
  preview.jpg
  MyMod.dll                            ← built from your C# project
  LangMod/EN/
    Source.xlsx
    Data/bio_simiril.json
  Portrait/
    UN_simiril.png                     ← portrait, 240×320
  Texture/
    simiril.png                        ← character sprite
    sword_nagawhip.png                 ← item sprite
    ActSerpentineAgility.png           ← ability icons, 48×48
    ActSerpentineConstriction.png
    ConSerpentineAgility.png           ← condition icons, 32×32
    ConSerpentConstriction.png
    ConSerpentConstricting.png
```

Abilities and conditions without an icon file show a default icon. The feat does not need an icon.

Build your C# project and start Elin. In character creation, check `Extra Races and Classes`, and you should be able to select the new Naga race.
![](./Assets/NagaRaceSelect.png)

After you create the character and start the game, the two racial abilities and the spell are in your ability list.

![](./Assets/NagaAbilities.png)


Then head to Specwing, where you should find your new adventurer. Adventurers move to other places over time. If you want her to stay in Specwing, add `addFlag(StayHomeZone)` to the `tag` column. Except for `addZone`, the tags in this example only take effect when she is created. If she already exists in your save, test the change in another save.  
![](./Assets/NagaCustomAdventurer.png)
![](./Assets/NagaCustomAdventurerTalk.png)

The first time the game loads your mod, it exports the texts of your sheets to `SourceLocalization.json` in the `LangMod` subfolder of your game language, such as `LangMod/EN`. The texts in this file take priority over the sheets. If you change a name or a description in `Source.xlsx` later and the game still shows the old text, delete this file and restart the game. If you have already translated texts in it, edit the file instead. See [Translation](../../10_Source%20Sheets/localization).
