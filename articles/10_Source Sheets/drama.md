---
title: Drama
author: DK
description: How to make rich dialogs.
date: 2026/6/9 01:00
tags: Chara/Drama
---

# Drama

A drama is a rich dialog that usually has options and additional actions.

![](./assets/drama_eg.png)

## Routing

To give a character a default drama, place `id.xlsx` in `LangMod/**/Dialog/Drama/`, using the character's ID as the file name (e.g., `tinymita.xlsx` for `tinymita`). The game automatically loads the drama file whose name matches the character ID.

To use a differently named drama file, such as `DramaFileId.xlsx`, also add the tag `addDrama(DramaFileId)` to the character's source `tag` column.

From C#, use `chara.SetDramaOverride("DramaFileId")` to change a character's default drama, or `chara.ShowDialog("DramaFileId", "step")` to open one right away.

Refer to the game sheets in `<ElinGamePath>/Package/_Elona/Lang/_Dialog/Drama` when making new drama sheets, or download the Tiny Mita example for a template. `<ElinGamePath>` is the [folder Elin is installed in](../2_Getting%20Started/basic_mod).

<LinkCard t="CWL Example: Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" /> 

::: tip Hot Reload
Drama sheets can be edited while the game is running. Save the file and the changes apply the next time the dialog opens.
:::

## Definition

### Line

A drama sheet is read top to bottom, one line per row. Only the first sheet of the file is used. The first row holds the column names, rows 2 to 4 are skipped, and the drama starts at row 5. Don't leave more than 10 consecutive blank rows, or the lines after them may not be read.

Each line has these columns:

* **step**: Marks the start of a step; all following lines belong to this step until another `step` appears. Put `//` here to skip the whole row, for example to disable it temporarily.
* **jump**: The step to jump to after this line runs.
* **if / if2**: [Conditions](#static-conditions) for the line. If both are filled in, both must be true. `*` in `if` repeats the conditions of the line above.
* **action**: The action to perform.
* **param**: Parameter for the action.
* **actor**: The speaker for the action or talk line.
  * `tg`: Target drama character. Default when `actor` is blank.
  * `pc`: Player.
  * Any [character id][character-id-link]: That character.
  * `narrator`: Default narrator.
  * `*`: Narration, shown as centered text without a speaker.
  * `?`: Shows the speaker's name as `???`. Add it to another actor, such as `fiama?`. On its own, it means `tg`.
* **id**: Unique ID, <span style="color: red;">required</span> for every line that has text, including `choice`. Not needed for other lines.
* **text_XX / text / text_EN**: Dialogue content. `XX` is a language code (e.g., `text_JP`, `text_CN`, `text_ZHTW`). The game uses the column of the player's language. If that is empty it uses `text`, then `text_EN`, so always fill in `text_EN`.

This example is a complete drama as it looks in the spreadsheet:

||A|B|C|D|E|F|G|
|-|-|-|-|-|-|-|-|
|**1**|`step`|`jump`|`if`|`action`|`param`|`id`|`text_EN`|
|**2**||||||||
|**3**||||||||
|**4**||||||||
|**5**||`*`||||||
|**6**|`main`|||||||
|**7**||||||1|The apples are ripe. Want one?|
|**8**||`take_apple`|`!hasFlag,my_apple_taken`|`choice`||2|I'll take one.|
|**9**||`end`||`choice`||3|Maybe later.|
|**10**||`end`||`cancel`||||
|**11**||||||||
|**12**|`take_apple`|||||||
|**13**||||`drop`|`apple`|||
|**14**||||`setFlag`|`my_apple_taken`|||
|**15**||`end`||||4|Here you go. Enjoy!|

The example leaves out the columns it does not use, such as `actor`. The two choices and `cancel` belong to the text line in row 7. After the player has taken an apple, the first choice is no longer shown the next time the dialog opens.

### Step

Drama flow is organized into steps. Each step contains one or many lines, which can include dialogue, actions, and conditions.

Put `*` in the `jump` column of the first line. It jumps to the starting step, which is `main` unless `ShowDialog` was given another one. Without it, the drama plays from the top of the sheet.

Jumping to `end` exits the drama.

Avoid step names starting with `_` or `flag`; they can conflict with internal steps.

#### Builtin Steps

::: details Builtin Steps
These steps are available in every drama that has a target character. To use one, set it as the `jump` target. The `inject` action with the param `Unique` adds the default options ("Let's talk." etc.) that lead to these steps, so you usually don't need to add them yourself.

|step name|usage|
|-|-|
|`_banish`|End the drama|
|`_bye`|End the drama|
|`_toggleSharedEquip`|Toggle whether `tg` can use shared equipment|
|`_daMakeMaid`|Set `tg` as maid|
|`_joinParty`|Add `tg`, already a resident, to the party if its trait allows it. **This does not recruit `tg`**|
|`_leaveParty`|Remove `tg` from party and send to home zone|
|`_makeLivestock`|Set `tg` as faction livestock|
|`_makeResident`|Set `tg` as faction resident|
|`_depart`|Remove `tg` from faction|
|`_rumor`|`tg` tells a rumor|
|`_sleepBeside`|Toggle whether `tg` sleeps beside the player|
|`_disableLoyal`|Toggle whether `tg` protects its comrades (the Loyal feat)|
|`_suck`|`tg` sucks the player's blood if it has the Lord of the Night feat, otherwise it sniffs the player|
|`_insult`|Toggle whether `tg` insults the player|
|`_makeHome`|Set current zone branch as `tg` home branch|
|`_invite`|Try to invite `tg` as an ally; checks the player's Charisma and whether `tg` can be invited. To recruit without any check, use the expanded action [`join_party()`](#expanded-actions)|
|`_Guide`|Choose a place or person in the current zone and walk there|
|`_tail`|Have sex, `tg` pays the player|
|`_whore`|Have sex, the player pays `tg`|
|`_bloom`|Choose an eligible party member to receive the Awakening of Bonds feat, costs 10 influence of the current zone|
|`_buy`|Buy stuff from `tg`|
|`_buyPlan`|Buy research plan from `tg`|
|`_give`|Give stuff to `tg`|
|`_blessing`|Bless the party|
|`_train`|Train the player's skills with `tg`|
|`_changeDomain`|Change the player's domains|
|`_revive`|Revive dead allies|
|`_buySlave`|Buy slave from `tg`|
|`_trade`|Open the inventory of `tg`|
|`_identify`|Identify items with `tg`|
|`_identifyAll`|Identify all items with `tg`|
|`_identifySP`|Identify items with `tg` using superior skill|
|`_bout`|Challenge to a duel|
|`_news`|Spawn a random site on the world map|
|`_heal`|Heal the party, for a fee|
|`_food`|Buy a meal for the party from `tg`|
|`_deposit`|Deposit with `tg`|
|`_withdraw`|Withdraw with `tg`|
|`_copyItem`|Register items for `tg` to copy|
|`_extraTax`|Set the monthly additional tax|
|`_upgradeHearth`|Upgrade hearth stone|
|`_sellFame`|Sell fame|
|`_investZone`|Invest in the current zone|
|`_investShop`|Invest in the shop of `tg`|
|`_changeTitle`|Change the player's title to a random one|
|`_buyLand`|Expand current zone map|
|`_disableMove`|Set `tg` to not move|
|`_enableMove`|Set `tg` can move|
:::

## Text

A line with an `id` and text but no `action` is a text line. The drama shows it and waits for the player to click or press a key.

### Random Topic

Start the text with `$` and a topic id to use a random line of that topic from `chara_talk.xlsx`. This can be the Elin default file at `Package/_Elona/Lang/EN/Data/chara_talk.xlsx` or your own `LangMod/**/Data/chara_talk.xlsx`. For example, `$sup` shows one of these lines:
```
What?
Huh?
...?
Did you need something?
What do you want?
What's up?
Is something wrong?
What is it?
```

### Substitutions

"Speaker" below is the `actor` of the line.

| text | value |
|--------|--------|
| `#tg_his` | `tg`'s possessive pronoun |
| `#tg_him` | `tg`'s object pronoun |
| `#tg` | `tg` character name |
| `#last_choice` | text of the choice the player picked last |
| `#newline` | newline character |
| `#costHire` | cost to hire the speaker, such as `(Cost: #1 Power)` with the number filled in |
| `#self` / `#me` | full name of the speaker (including alias) |
| `#his` | the speaker's possessive pronoun |
| `#him` | the speaker's object pronoun |
| `#1` ~ `#5` | values of `GameLang.refDrama1` ~ `GameLang.refDrama5`, set from C# (numbers are formatted) |
| `#god` | name of the speaker's god (a random god if the speaker is not a character) |
| `#player` / `#title` | player's title |
| `#zone` | current zone name |
| `#guild_title` | player's rank in the current guild |
| `#guild` | name of the current guild, see [Static Conditions](#static-conditions) |
| `#pc` | player's short name |
| `#pc_full` | player's full name (including alias) |
| `#pc_his` | player's possessive pronoun |
| `#pc_him` | player's object pronoun |
| `#pc_race` / `#race` | player's race |
| `#aka` | player's alias |
| `#bigdaddy` | "Mr. Adams" |
| `#festival` | festival name (if the zone has a festival, use its name; otherwise generic) |
| `#brother2` | "onii-chan" or "onee-chan" (based on player gender) |
| `#brother` | random term such as "brother" or "sis" (based on player gender) |
| `#onii2` | "Onii" or "Onee" (based on player gender) |
| `#onii` | random variant of "Oni-chan" or "Onee-chan" (based on player gender) |
| `#gender` | "boy" or "girl" (based on player gender) |
| `#he` | "he" or "she" (based on player gender) |
| `#He` | same as `#he`, with a capital letter |

These substitutions can also be used in `dialog.xlsx`.

### Dynamic Content

Start the text of a text line with `#eval`, followed by a [C# script](#scripting) that returns a `string`, to generate the text when the line is shown. The result is kept until the dialog is opened again or `reload` runs. Choices don't support this.

## Text Styles

You can use the following tags to add styles like bold/italic/color to the text.

| Tag | Description | Example Usage |
|------|------|----------|
| `<b>` `</b>` | Bold | `<b>Bold Text</b>` |
| `<i>` `</i>` | Italic | `<i>Italic Text</i>` |
| `<size=...>` `</size>` | Font size (pixels) |  `<size=22>Large</size>` |
| `<color=...>` `</color>` | Text color (color name/#hex) | `<color=red>Red</color>` `<color=#add8e6ff>Light Blue</color>` |

To break a line, press `Alt` + `Enter` in the cell or write `#newline`. In `dialog.xlsx`, only `#newline` works, because each line of a cell there is a separate random entry.

For full details, see the [Unity Rich Text documentation](https://docs.unity3d.com/Packages/com.unity.ugui@1.0/manual/StyledText.html).

## Actions

A line with an `action` is an action line. It runs without player input and ignores `text`, unless the action's description says otherwise.

Lines run in order, so an action line placed after a text line runs only after the player clicks through the text.

### Builtin Actions

::: details Builtin Actions
|action|param|description|
|-|-|-|
|`inject`|`Unique`|Add "Let's talk." and the other default options to the last text line. Put it after `main`|
|`choice`|condition(optional)|Add a choice to the last text line. Requires `id`, `text` and `jump`. `param` can hold a [dynamic condition](#dynamic-conditions)|
|`choice/bye`||Insert a default bye choice|
|`cancel`||Let the player leave the last text line with right click or the escape key. Put it after the choices. `jump` sets the step to go to, usually `end`; when omitted, the drama ends. If the text line has no choices, clicking through it also goes to `jump`|
|`setFlag`|flag name,value(optional)|Set a flag with value or default 1 if not provided|
|`reload`||Check the `if` columns again, so that flags changed in the current drama take effect. `jump` is usually `main`; when omitted, the drama continues in place. You don't need it to apply edits made to the file|
|`enableTone`||Apply `tg`'s way of speaking to its lines in the entire drama|
|`enableFullPortrait`||Switch to the optional [full portrait](#full-portrait) dialog|
|`disableFullPortrait`||Switch back to the regular dialog|
|`addActor`||Add a speaker that is not a character. `actor` is a new id of your choice, and `text` (with an `id`) is the name to show. With `tg` or `pc` in `actor`, it changes the name shown for them. Other characters don't need it: the [character id][character-id-link] in the `actor` cell of their lines is enough. For a character added by a mod, `addActor` removes the portrait, and also the name if `text` is empty|
|`invoke`|method name|Call a method made for the base game's own dramas. For your own drama, use [`invoke*`](#invoke-expression)|
|`setBG`|image name(optional)|Set an image as the background, or leave empty to clear it. Images can come from the **Texture** folder|
|`BGM`|BGM id|Switch the BGM to specific one by id. Check the [Sound & BGM page](../20_Sound%20Mods/0_sound) for custom BGM|
|`stopBGM`|fade time(optional)|Stop the BGM and do not continue|
|`lastBGM`|fade time(optional)|Stop the BGM and continue the last one played|
|`sound`|sound id,BGM mute time(optional)|Play a sound by id, optionally muting the BGM for the given number of seconds. Check the [Sound & BGM page](../20_Sound%20Mods/0_sound) for custom sounds|
|`wait`|duration|Hide the dialog and pause for the given number of seconds; useful for letting an animation finish|
|`alphaIn` `alphaOut`|duration|Make the whole drama screen appear / disappear, in seconds|
|`alphaInOut`|duration,wait time|`alphaOut` first, wait in seconds, then `alphaIn`|
|`fadeIn` `fadeOut`|duration,`white`/`black`(optional)|Fade the screen in from / out to a solid color, in seconds. Default `black`|
|`fadeInOut`|duration,wait time,`white`/`black`(optional)|`fadeOut` first, wait in seconds, then `fadeIn`|
|`hideUI`|transition|Hide the HUD elements with a transition in seconds. Restored when exiting drama|
|`hideDialog`||Hide the drama dialog for cutscenes. Text lines force the dialog to show again, so combine this with `wait`|
|`end`||Explicitly end the drama. Same as `jump` to drama step `end`|
|`addKeyItem`|[key item alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107),count(optional)|Give the player a key item, default `1`. A negative count takes it away|
|`drop`|[item id][item-id-link]|Drop an item as reward at player's position|
|`addResource`|[resource name](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-homeresource-md),count|Add home resource by count|
|`shake`||Shake the screen|
|`slap`||`tg` slaps the **player** (executes after the dialog closes, player takes minor damage)|
|`destroyItem`|[item id][item-id-link]|Destroy the item with id in the player's inventory, the whole stack. If the player doesn't have it, the drama closes with an error, so check with `hasItem` first|
|`focus`||Immediately move and focus camera to `tg`|
|`focusChara`|[character id][character-id-link],speed(optional)|Move and focus camera to the character with id **on the same map**. If the character is not there, the drama closes with an error|
|`focusPC`|speed(optional)|Move and focus camera to the player|
|`unfocus`||Reset and unfocus camera|
|`destroy`|[character id][character-id-link]|Destroy a character with id **on the same map**|
|`save`||Save game|
|`setHour`|hour|Set the hour of the game time|

Separate multiple parameters with commas (`,`) and **no spaces in between**.
:::

## Full Portrait

Full portrait is an optional dialog mode styled like a visual novel. A large portrait stands on the left side of the screen, the text and the speaker's name sit in a box along the bottom, and choices are listed above the box. Dramas that don't turn it on keep the regular dialog, even if the mod includes `-full` images.

![](./assets/drama_full_portrait.png)

### Setup

1. Put the image in the `Portrait` folder of your mod and name it after the portrait id with a `-full` suffix. A character whose portrait is `UN_myChara.png` uses `UN_myChara-full.png`. The regular portrait is still required.
2. Add an `enableFullPortrait` action line before the first text line. Put it above the `*` jump line and it runs every time the drama opens.

|step|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|-|
|||`enableFullPortrait`|||||
||`*`||||||
|`main`|||||||
||||||1|Welcome back.|

`disableFullPortrait` switches back to the regular dialog. Both actions take effect where they appear in the sheet, so a drama can switch back and forth as often as it needs.

### Image

The image can be any size and keeps its aspect ratio. It stands on the left with its bottom edge on the top of the text box, so the box does not cover it. It is scaled to fit the space above the left half of the text box, up to the top of the screen, and smaller images are scaled up. The name label on the box overlaps a thin strip along the bottom edge of the image.

A full-body image shows the whole figure fairly small. Leave a little transparent space under the feet, or the name label covers them. Cropping at the knees or waist makes the character larger. Use a tall image with a transparent background; a wide image is scaled down to fit the width.

### Speakers

- If the speaker has a `-full` image, that image is shown.
- If not, the full portrait is hidden and the speaker's regular portrait appears at the left of the text box.
- Lines from `pc` leave the full portrait as it is and show the player's portrait at the left of the text box.
- Narration lines (actor `*`) still use the centered narration text. The full portrait returns with the next line.

`wait` and `hideDialog` hide the full portrait along with the text box.

![](./assets/drama_full_portrait_pc.png)

### Changing the Portrait

`set_portrait` switches the full portrait as well. After `set_portrait(happy)`, the actor uses `UN_myChara_happy.png` and `UN_myChara_happy-full.png`, so provide both. If only the regular portrait exists, the actor has no full portrait until `set_portrait()` resets it.

|action|param|actor|
|-|-|-|
|`invoke*`|`set_portrait(happy)`|`tg`|

![](./assets/drama_full_portrait_expression.png)

### Choices

Choices are listed above the text box, aligned right. Up to 10 are shown at once, and a longer list scrolls with the mouse wheel. Number keys 1 to 9 select a choice.

![](./assets/drama_full_portrait_scroll.png)

### Limits

- The interest and affinity panel from the regular dialog is not shown.
- Japanese and Chinese text can wrap so that a line starts with `，` or `。`.
- Text longer than five lines makes the text box taller, and the box then covers the bottom of the full portrait.
- When `enableFullPortrait` or `disableFullPortrait` changes the mode, it replaces any dialog set earlier with `setDialog`.

## Conditions

Conditions decide whether a line runs.

### Static Conditions

Static conditions are checked **once**, when the dialog opens. A flag changed during the drama does not affect them until the `reload` action runs or the dialog is opened again.

Write them in the `if` column of any line, as the condition and its param separated by a comma, such as `hasFlag,example_flag`.

|Condition|Param|Description|
|-|-|-|
|`hasFlag`|flag name|Player has flag and value ≠ 0|
|`!hasFlag`|flag name|Player doesn't have flag or value = 0|
|`hasMelilithCurse`||Player has the Curse of The Manor feat|
|`merchant`||Current guild is the Merchants Guild (player is in the zone `guild_merchant`)|
|`thief`||Current guild is the Thieves Guild (player is in Derphy)|
|`mage`||Current guild is the Mages Guild (player is in Lumiest)|
|`fighter`||Current guild is the Fighters Guild (player is in **any other zone**)|
|`hasItem`|item id|Player has the item in inventory|
|`isCompleted`|quest id|Player has completed the quest|

To compare the value of a flag, write `operator,flag name,number`. The operators are `=`, `!` (not equal), `>`, `>=`, `<` and `<=`:
```
=,example_flag,1
>,example_counter,20
!,example_flag,69
```

If a flag was never set, `>`, `>=` and `=,example_flag,0` are false, and `!`, `<` and `<=` are always true. To check for a flag that is unset or `0`, use `!hasFlag,example_flag`.

If a line needs two conditions, add an `if2` column.

### Dynamic Conditions

Dynamic conditions are checked every time the line is about to be shown.

For a choice, put an [expanded condition](#expanded-conditions) in `param`. The choice is shown only when it returns `true`:

|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|
|`my_step`|`choice`|`if_flag(my_flag, >=1)`|`pc`|2|Remember me?|

For a text line, set `action` to `eval` and `param` to a [C# script](#scripting) that returns a `bool`, and leave `jump` blank. The text is shown only when the script returns `true`:

|action|param|id|text_EN|
|-|-|-|-|
|`eval`|`return pc.LV >= 15;`|3|You have grown strong.|

The script runs once each time the drama reaches the line, and not again while the text is on screen. If the drama later jumps back to the line, the script runs again. You can therefore use a random condition here, such as `return EClass.rnd(15) == 0;`.

## Branching

Set `jump` to a drama step to branch into that step.

To choose the step with a script, set `jump` to `eval_result` and use an `eval` action that returns the step name as a `string`:

![](./assets/drama_branch_line.png)

## Invoke* Expression

The special action `invoke*` (or `i*` for short) calls expansion methods:
![](./assets/dramae_invoke.png)

### Syntax

Set `action` to `invoke*` or `i*`, and `param` to one of the valid methods:

|action|param|actor|
|-|-|-|
|`invoke*`/`i*`|`honk_honk(arg1, arg2)`|`pc`|

This invokes a method called `honk_honk` with 2 parameters, `arg1` and `arg2`.

Shorthand prefixes are available for condition composition: `!expr` = `not(expr)`, `&expr` = `and(expr)`, `?expr` = `or(expr)`.

### Parameter

Parameters go inside the method's parentheses, separated by commas, as in code. With no parameters, use empty `()` parentheses. If a parameter itself contains a comma, put it in double quotes, such as `pop_text("Hello, world")`.

Most methods use the `actor` cell as the target character, such as `pc`, `tg` (the drama target character), or any valid [character id][character-id-link]. Default is `tg`.

If the line's `jump` has a value, the method's return value decides whether the jump happens: `true` jumps, `false` continues with the next line. The `jump` column in the tables below shows when each method returns `true`.

### Value Expression Syntax

Parameters called "value expression" in the tables below change a value or compare it with a number:

|Expression|Meaning|
|-|-|
|`69`|Assign value `69`. In a condition, check if equal to `69`|
|`=69`|Same as `69`|
|`+5`|Increase original value by `5`|
|`-3`|Decrease original value by `3`|
|`*10`|Multiply original value by `10`|
|`/2`|Divide original value by `2`|
|`++`|Increase original value by `1`|
|`--`|Decrease original value by `1`|
|`x10`|Multiply original value by `10` (alias of `*`)|
|`==69`|Check if equal to `69`|
|`!=114`|Check if not equal to `114`|
|`>10`|Check if greater than `10`|
|`>=20`|Check if greater than or equal to `20`|
|`<5`|Check if less than `5`|
|`<=3`|Check if less than or equal to `3`|

### Expanded Actions

|method|param|description|jump|
|-|-|-|-|
|`add_item`|[item id][item-id-link], [material alias][material-alias-link](optional), level(optional), count(optional)|Add the item with id to `actor`. Defaults to the item's default material, auto level, and a count of `1`|always|
|`equip_item`|[item id][item-id-link]|Create and equip the item with id on `actor`|always|
|`destroy_item`|[item id][item-id-link], count(optional)|Destroy items with id on `actor`, default `-1` which destroys **all** matching items|always|
|`join_faith`|[religion id][religion-id-link](optional)|Make `actor` join the religion with id, or leave the current religion if the id is empty|always|
|`join_party`||Recruit `actor` as an ally and add it to the party, without any check|always|
|`apply_condition`|[condition alias][condition-alias-link], power(optional)|Apply a condition to `actor`, default power `100`|always|
|`remove_condition`|[condition alias][condition-alias-link]|Remove the condition on `actor`|always|

### Expanded Scene Play

|method|param|description|jump|
|-|-|-|-|
|`move_next_to`|[character id][character-id-link]|Move `actor` next to the character with id **on the same map**|If target found|
|`move_tile`|x offset, y offset|Move `actor` with the **relative** tile offset, such as `1, 1` or `2, -1`|always|
|`move_to`|x, y|Move `actor` to the **absolute** tile position on the map, such as `64, 44` or `12, 0`|always|
|`move_zone`|[zone id][zone-id-link], level(optional)|Move `actor` to a specific zone with id, and specific level, default level `0`|if success|
|`move_zone_2`|zone full name|Move `actor` to a specific zone using zone full name syntax, such as `derphy@-1`|if success|
|`play_anime`|[anime id](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-animeid-md)|Play animation on `actor`|always|
|`play_effect`|[effect id](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md)|Play effect on `actor`|always|
|`play_effect_at`|[effect id](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md), x, y|Play effect at tile position on the map|always|
|`play_emote`|[emote id](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-emo-md), duration(optional)|Play emote on `actor`, default duration `1` second|always|
|`play_screen_effect`|[screen effect id](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-screeneffect-md)|Play screen effect|always|
|`pop_text`|text|Pop a text bubble above `actor` head|always|
|`set_portrait`|portrait id(optional)|Set the portrait of `actor` for the current dialog, or reset it with an empty id. Uses images from the **Portrait** folder. For the character `myChara`, `UN_myChara_happy.png` can be written as `happy` or `UN_myChara_happy`. Also switches the [full portrait](#full-portrait) when `<portrait id>-full.png` exists|If actor found|
|`set_portrait_override`|portrait id(optional)|Set the default portrait of `actor` permanently, or reset it with an empty id. Uses images from the **Portrait** folder and requires the full id. In dialogs it takes effect from the next one; use `set_portrait` for the current one|always|
|`set_sprite`|texture id(optional)|Set a custom sprite for `actor`, or reset it with an empty id. Uses images from the **Texture** folder, including animated sprites. Only works on characters using standalone textures|always|
|`show_book`|category/book id|Open a book, supports `LangMod/**/Text` folder, for example, use `Book/ok` for `Text/Book/ok.txt`|If success|

### Expanded Modifications

|method|param|description|jump|
|-|-|-|-|
|`mod_affinity`|value expression|Modify `actor` affinity with value expression. The usual affinity modifiers apply to gains, so the result may differ from the number you write|always|
|`mod_currency`|currency type, value expression|Modify `actor` currency with value expression. `money` `money2` `plat` `medal` `influence` `casino_coin` `ecopo`. `influence` is that of the current zone|always|
|`mod_element`|[element alias][element-alias-link], value(optional), potential(optional)|Set the base value and potential of an element (feat/resistance/skill, etc.) of `actor`, replacing the old ones and clearing its exp. Default value `1` and potential `100`. For a feat, the value is its rank and potential is not used|always|
|`mod_element_exp`|[element alias][element-alias-link], value expression|Modify the exp of an element of `actor`. The usual exp modifiers, such as potential, apply to gains|always|
|`mod_fame`|value expression|Modify player fame with value expression|always|
|`mod_flag`|flag, value expression(optional)|Modify the flag value from `actor` with value expression, such as `+1`, `=1`, `0`, default `=1`. Each character has its own flags. The flags of `pc` are the same ones used by `setFlag` and `hasFlag`|always|
|`mod_keyitem`|[key item alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), value expression(optional)|Modify the number of a key item the player has, default `=1`|If the alias exists|

### Expanded Conditions

These are also expansion methods called with the `invoke*` action, but here the return value is what matters.

|method|param|description|jump|
|-|-|-|-|
|`if_affinity`|value expression|Check `actor` affinity with expression, such as `<5`, `>=90`, `!=0`|If satisfies|
|`if_condition`|[condition alias][condition-alias-link], value expression(optional)|Check if `actor` has the condition, optionally checking its remaining duration with expression, default `>=1`|If active|
|`if_currency`|currency type, value expression|Check `actor` currency with value expression. Same currency types as `mod_currency`|If satisfies|
|`if_element`|[element alias][element-alias-link], value expression|Check `actor` element with expression. If the value is `0` or lower, or `actor` does not have the element, no expression is satisfied, not even `<5`|If satisfies|
|`if_faith`|[religion id][religion-id-link], value expression(optional)|Check if `actor` follows the religion, optionally checking the reward rank received from the god with expression, default `>=0`|If satisfies|
|`if_fame`|value expression|Check player's fame with value expression|If satisfies|
|`if_flag`|flag name, value expression(optional)|Check `actor` flag value with expression, such as `=5`, `1`, `!=0`, default `>=1`. Reads the same flags as `mod_flag`|If satisfies|
|`if_lv`|value expression|Check `actor` level with value expression|If satisfies|
|`if_has_item`|[item id][item-id-link], value expression(optional)|Check how many of the item `actor` has with expression, default `>=1`|If satisfies|
|`if_hostility`|hostility expression|Check the hostility of `actor`, such as `=Ally` or `>Enemy`. Use `=` here, `==` does not work. Values in ascending order: `Enemy`, `Neutral`, `Friend`, `Ally`|If satisfies|
|`if_in_party`|`true` or `false`(optional)|Check if `actor` is in player's party, default `true`|If satisfies|
|`if_keyitem`|[key item alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), value expression(optional)|Check how many of a key item the player has with expression, default `>0`. If the player never had it, no expression is satisfied, not even `=0`; use `!if_keyitem(alias)` for that|If satisfies|
|`if_race`|[race id](https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=140821251#gid=140821251)|Check if `actor` is of certain race|If satisfies|
|`if_tag`|tag|Check if `actor` has the tag in its Chara row|If defined|
|`if_zone`|[zone id][zone-id-link], level(optional)|Check if `actor` is in certain zone and optionally check level|If present|
|`if_zone_2`|zone full name|Check if `actor` is in certain zone with zone full name syntax, such as `derphy@-1`|If present|

### Special Methods

|method|param|description|jump|
|-|-|-|-|
|`console_cmd`|command param1 param2...|Run a console command|always|
|`eval`|C# script or file with `<<<path.cs` syntax|Run a C# script. Use the [`eval` action](#scripting) instead where you can: quotes and commas in the script may break here|If returns `true`|
|`and`|`and(if_flag(flag1, >0), if_flag(flag2, <0)...)`|Takes invoke* expressions as parameters and evaluates all of them|If all satisfy|
|`or`|`or(if_race(lich), if_race(snail)...)`|Takes invoke* expressions as parameters and evaluates all of them|If any satisfies|
|`not`|`not(if_zone(dungeon), if_zone(field), if_zone(underground)...)`|Takes invoke* expressions as parameters and evaluates all of them|If none satisfies|

### API

You can add your own actions and `invoke*` methods from a script mod.

#### Action Parser

A parser adds a new `action`. When the drama loads, it is called for each line that uses the action and creates the events for that line. Return `true` once the line is handled. The `jump` column of a handled line is ignored unless your parser reads `line["jump"]` itself. Builtin actions cannot be replaced.

```cs
[ElinDramaActionParser("my_action")]
public static bool ExampleParser(DramaManager dm, Dictionary<string, string> line) 
{
    dm.AddEvent(new DramaEventTalk(line["actor"], () => {
        // processing
        return "A text line!";
    }));
    // this line is handled
    return true;
}
// or register manually
CustomDramaExpansion.AddDramaActionParser("my_action", ExampleParser);
```

#### Action Invoke

The `[ElinDramaActionInvoke]` attribute adds a method that can be called with `invoke*`. The name in the sheet is the method name, regardless of case. A method with the same name as a builtin one replaces it, so choose a unique name.

::: code-group
```cs [Auto Convert Parameter]
[ElinDramaActionInvoke]
public static bool give_item(DramaManager dm, Dictionary<string, string> line,
                             string itemId,
                             int count = 1)
{
    var chara = dm.GetChara(line["actor"]);
    chara.Pick(ThingGen.Create(itemId).SetNum(count));

    return true;
}

[ElinDramaActionInvoke]
public static bool check_element(DramaManager dm, Dictionary<string, string> line,
                                 string elementAlias,
                                 DramaValueExpression expr)
{
    var chara = dm.GetChara(line["actor"]);
    return chara.HasElement(elementAlias) && expr.Compare(chara.Evalue(elementAlias));
}
```

```cs [No Parameter Unpacking]
[ElinDramaActionInvoke]
public static bool run_command(DramaManager dm, Dictionary<string, string> line,
                               params string[] parameters)
{
    string.Join(' ', parameters).EvaluateAsCommand();
    return true;
}
```

:::

The method must be `static` and return `bool`, and its parameters must start with `DramaManager dm, Dictionary<string, string> line`.

The parameters after those come from the expression and are converted to the declared type. You can use `string`, numbers, `bool`, enums, `DramaValueExpression`, and any type with a `public static bool TryParse(string, out T)` method. Give a parameter a default value to make it optional. To receive all parameters as text, declare a single `string[]`.

For more examples, see the game's `CustomDramaExpansion` class in a decompiler.

## Scripting

You can run C# code directly in a drama sheet: set `action` to `eval` and put the code in `param`. See [Scripting](../5_Elin%20API/scripting) for the supported C# version and default namespaces.

These names are available in the script:

- `dm`: the current `DramaManager`
- `line`: the current line, as a `Dictionary<string, string>`
- `tg`: the target `Chara`
- `pc`: the player `Chara`

|jump|action|param|
|-|-|-|
|`my_step`|`eval`|`return tg.GetInt("my_flag") == 0 && pc.LV >= 15;`|

What happens next depends on the return value and the `jump` column:

- `bool` with a `jump` step: jumps if `true`, continues with the next line if `false`.
- `string` with `jump` set to `eval_result`: jumps to the step named by the string. An empty string continues with the next line. If the step does not exist, the drama closes with an error.
- `bool` on a line with an `id` and no `jump`: shows the text of the line if `true`. See [Dynamic Conditions](#dynamic-conditions) for when it is checked.
- No return value: runs the script, then follows `jump` if there is one.

If the script does not compile or throws an exception, the drama closes with an error.

To run a script file from the folder of the drama sheet, write `<<<script_snippet.cs` in `param`.

### Passing Variables

To pass a value to a later script, store it in `Script`. Convert it back to its type when you read it:

```cs
// First eval
Script["my_random_value"] = EClass.rnd(100) * 5;

// Later eval
var value = (int)Script["my_random_value"];
```

Every script in the same dialog shares these values: `eval` actions, `eval(...)` in [`invoke*` expressions](#special-methods) and [`#eval` text](#dynamic-content). A variable declared with `var` can only be used in its own script.

The values are kept after `reload` and cleared when the dialog closes. A key that has not been written reads as `null`. Converting `null` to a number causes an error. If the first script may not have run, read the value as `(int)(Script["my_random_value"] ?? 0)`, which gives `0` when nothing was stored.

To keep a number for later dialogs, store it as a flag of `pc`:

```cs
pc.SetInt("my_saved_value", 5);
var saved = pc.GetInt("my_saved_value");
```

`setFlag` and `hasFlag` use the same flags. Flags are saved with the game, so use a unique name.

### Common Examples

|Function|Code|
|-|-|
|Jump to a step|`dm.Goto("my_new_step");`|
|Jump to a step (with `jump` set to `eval_result`)|`return "my_new_step";`|
|Show a text line, then jump to a step|`dm.AddTempTalk("text", "actor", "jump");`|
|Get the `Chara` of an actor|`var chara = dm.GetChara("tg");`|
|Recruit to party|`chara.MakeAlly();`|
|Raise level by 5|`chara.SetLv(chara.LV + 5);`|

Leave the `jump` column blank on a line that calls `dm.Goto`. The drama continues from the first line of that step, and the code after `dm.Goto` in the script still runs. If the step does not exist, `dm.Goto` does nothing.

For help, ask on Elona Discord: **@freshcloth** or [reach via email](mailto:dk@elin-modding.net).

[item-id-link]: https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=1479265439#gid=1479265439
[material-alias-link]: https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit?gid=580505110#gid=580505110
[condition-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=921112246#gid=921112246
[character-id-link]: https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1622484657#gid=1622484657
[religion-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=729486062#gid=729486062
[zone-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752
[element-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1766305727#gid=1766305727