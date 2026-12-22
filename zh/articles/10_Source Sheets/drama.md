---
title: Drama 剧情
author: DK
description: 如何制作带选项和动作的对话。
date: 2026/6/9 01:00
tags: Chara/Drama
---

# 剧情

剧情是带有选项和附加动作的对话。

![](./assets/drama_eg.png)

## 添加剧情

要给角色添加默认剧情，把 `id.xlsx` 放到 `LangMod/**/Dialog/Drama/` 文件夹下，以角色 ID 作为文件名（例如 `tinymita` 角色对应 `tinymita.xlsx`）。游戏会自动加载与角色同 ID 的剧情文件。

如果剧情文件用了别的名字，例如 `DramaFileId.xlsx`，需要在角色源表的 `tag` 列额外添加 `addDrama(DramaFileId)` 标签。

在 C# 里，可以用 `chara.SetDramaOverride("DramaFileId")` 更换角色的默认剧情，或用 `chara.ShowDialog("DramaFileId", "step")` 直接打开一段剧情。

制作新剧情表时可参考游戏内置表 `<游戏安装目录>/Package/_Lang_Chinese/Lang/CN/Dialog/Drama`，或下载 Tiny Mita 示例作为模板。

<LinkCard t="CWL 示例：Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />

::: tip 热重载
剧情表可以在游戏运行时编辑。保存文件后，改动会在下次打开对话时生效。
:::

## 定义

### 行

剧情表从上到下逐行读取，只使用文件里的第一个工作表。第 1 行是列名，第 2 至 4 行会被跳过，剧情从第 5 行开始写。连续的空行不要超过 10 行，否则后面的内容可能读不到。

每行包含以下列：

* **step**：标记步骤起点；后续行均属于该步骤，直到出现下一个 `step`。填 `//` 会跳过整行，可以用来临时停用这一行。
* **jump**：本行执行后跳转的目标步骤。
* **if / if2**：本行的[条件](#静态条件)。两列都填写时，必须同时满足。`if` 填 `*` 时，沿用上一行的条件。
* **action**：要执行的动作。
* **param**：动作参数。
* **actor**：动作或对话行的说话者。
  * `tg`：剧情目标角色。`actor` 为空时默认使用。
  * `pc`：玩家。
  * 任意[角色 ID][character-id-link]：对应的角色。
  * `narrator`：默认旁白者。
  * `*`：旁白，显示为没有说话人的居中文字。
  * `?`：把说话人的名字显示为 `???`。可以加在其他 actor 后面，例如 `fiama?`。单独填写时表示 `tg`。
* **id**：唯一标识，所有带文本的行（包括 `choice`）<span style="color: red;">必须</span>填写。其他行无需填写。
* **text_XX / text / text_EN**：对话内容。`XX` 为语言代码（例如 `text_JP`、`text_CN`、`text_ZHTW`）。游戏先用玩家当前语言的列，该列为空时用 `text`，再为空时用 `text_EN`，所以 `text_EN` 一定要填写。

下面是一段完整的剧情在表格里的样子：

||A|B|C|D|E|F|G|H|
|-|-|-|-|-|-|-|-|-|
|**1**|`step`|`jump`|`if`|`action`|`param`|`id`|`text_EN`|`text_CN`|
|**2**|||||||||
|**3**|||||||||
|**4**|||||||||
|**5**||`*`|||||||
|**6**|`main`||||||||
|**7**||||||1|The apples are ripe. Want one?|苹果熟了，要来一个吗？|
|**8**||`take_apple`|`!hasFlag,my_apple_taken`|`choice`||2|I'll take one.|我要一个。|
|**9**||`end`||`choice`||3|Maybe later.|以后再说吧。|
|**10**||`end`||`cancel`|||||
|**11**|||||||||
|**12**|`take_apple`||||||||
|**13**||||`drop`|`apple`||||
|**14**||||`setFlag`|`my_apple_taken`||||
|**15**||`end`||||4|Here you go. Enjoy!|给你，慢慢吃！|

示例省略了没有用到的列，例如 `actor`。两个选项和 `cancel` 都属于第 7 行的文本行。玩家拿过苹果后，下次打开对话时不再显示第一个选项。

### 步骤

剧情流程由多个步骤组成。每个步骤可包含一行或多行对话、动作与条件。

在第一行的 `jump` 列填写 `*`，会跳转到起始步骤。起始步骤默认是 `main`，也可以由 `ShowDialog` 指定。没有这一行时，剧情从表的开头开始执行。

跳转到 `end` 会退出剧情。

创建表时请避免使用以 `_` 或 `flag` 开头的步骤名，以免与内部步骤冲突。

#### 内置步骤

::: details 内置步骤
只要剧情有目标角色，就可以使用以下步骤，把它们设为 `jump` 目标即可。参数为 `Unique` 的 `inject` 动作会添加通往这些步骤的默认选项（“来聊天吧”等），所以通常不必自己添加。

|步骤名|用途|
|-|-|
|`_banish`|结束剧情|
|`_bye`|结束剧情|
|`_toggleSharedEquip`|切换 `tg` 能否使用公用装备|
|`_daMakeMaid`|将 `tg` 设为女仆|
|`_joinParty`|把已是居民的 `tg` 加入队伍，前提是其特性允许。**不会招募 `tg`**|
|`_leaveParty`|将 `tg` 从队伍移除，并送回其据点|
|`_makeLivestock`|将 `tg` 设为派系家畜|
|`_makeResident`|将 `tg` 设为派系居民|
|`_depart`|将 `tg` 从派系移除|
|`_rumor`|`tg` 讲一条传闻|
|`_sleepBeside`|切换 `tg` 是否在玩家旁睡觉|
|`_disableLoyal`|切换 `tg` 是否保护同伴（专长“忠诚心”）|
|`_suck`|`tg` 有专长“夜之支配者”时吸玩家的血，否则吸玩家的气味（吸猫）|
|`_insult`|切换 `tg` 是否辱骂玩家|
|`_makeHome`|将当前据点设为 `tg` 的家|
|`_invite`|尝试邀请 `tg` 成为同伴，会检查玩家的魅力和 `tg` 是否可邀请。要无条件招募，请使用拓展动作 [`join_party()`](#拓展动作)|
|`_Guide`|选择当前区域里的地点或人物，并走到那里|
|`_tail`|发生肉体关系，`tg` 付钱给玩家|
|`_whore`|发生肉体关系，玩家付钱给 `tg`|
|`_bloom`|选择一名符合条件的队友，使其获得专长“牵绊觉醒”，消耗当前区域 10 点影响力|
|`_buy`|从 `tg` 购买物品|
|`_buyPlan`|从 `tg` 购买计划书|
|`_give`|给 `tg` 物品|
|`_blessing`|对队伍施加祝福|
|`_train`|跟 `tg` 训练玩家的技能|
|`_changeDomain`|改变玩家的专业领域|
|`_revive`|复活死亡的同伴|
|`_buySlave`|从 `tg` 购买奴隶|
|`_trade`|打开 `tg` 的物品栏|
|`_identify`|让 `tg` 鉴定物品|
|`_identifyAll`|让 `tg` 鉴定所有物品|
|`_identifySP`|让 `tg` 用高级技能鉴定物品|
|`_bout`|发起决斗|
|`_news`|在世界地图上生成一个随机地点|
|`_heal`|付费治疗全队|
|`_food`|从 `tg` 为全队购买一餐|
|`_deposit`|向 `tg` 存款|
|`_withdraw`|向 `tg` 取款|
|`_copyItem`|登记让 `tg` 复制的物品|
|`_extraTax`|设置每月的额外税金|
|`_upgradeHearth`|升级盟约之石|
|`_sellFame`|出售名声|
|`_investZone`|投资当前区域|
|`_investShop`|投资 `tg` 的商店|
|`_changeTitle`|把玩家的敬称改为随机的一个|
|`_buyLand`|扩展当前区域地图|
|`_disableMove`|使 `tg` 无法移动|
|`_enableMove`|使 `tg` 可以移动|
:::

## 文本

有 `id` 和文本、没有 `action` 的行是文本行。剧情显示这行文本，等玩家点击或按键后才继续。

### 随机话题

让文本以 `$` 加话题 ID 开头，就会从 `chara_talk.xlsx` 的这个话题里随机选用一行。这个文件可以是 Elin 默认的 `Package/_Lang_Chinese/Lang/CN/Data/chara_talk.xlsx`，也可以是你自己的 `LangMod/**/Data/chara_talk.xlsx`。例如，`$sup` 会显示以下行之一：
```
什么？
什么东西？
哦？
咦？
喂！
哦哦。
咦。
嗯？
```

### 替换

下表中的“说话人”是本行的 `actor`。

| 文本 | 替换值 |
|--------|--------|
| `#tg_his` | `tg` 的所有格代词 |
| `#tg_him` | `tg` 的宾格代词 |
| `#tg` | `tg` 角色名 |
| `#last_choice` | 玩家上一次选择的选项的文本 |
| `#newline` | 换行符 |
| `#costHire` | 雇佣说话人的花费，例如“(成本: 权力 #1)”，其中的数字会自动填好 |
| `#self` / `#me` | 说话人的全名（含别名） |
| `#his` | 说话人的所有格代词 |
| `#him` | 说话人的宾格代词 |
| `#1` ~ `#5` | C# 中设置的 `GameLang.refDrama1` ~ `GameLang.refDrama5` 的值（数字会自动格式化） |
| `#god` | 说话人所信仰的神的名称（说话人不是角色时，随机选一位神） |
| `#player` / `#title` | 玩家的敬称 |
| `#zone` | 当前区域名 |
| `#guild_title` | 玩家在当前公会的头衔 |
| `#guild` | 当前公会的名称，见[静态条件](#静态条件) |
| `#pc` | 玩家简名 |
| `#pc_full` | 玩家全名（含别名） |
| `#pc_his` | 玩家的所有格代词 |
| `#pc_him` | 玩家的宾格代词 |
| `#pc_race` / `#race` | 玩家种族 |
| `#aka` | 玩家别名 |
| `#bigdaddy` | “Mr.Adams” |
| `#festival` | 节日名（若区域有节日则用对应节日名，否则通用） |
| `#brother2` | “哥哥”或“姐姐”（根据玩家性别） |
| `#brother` | 随机称呼，例如“兄长”或“大小姐”（根据玩家性别） |
| `#onii2` | “老哥”或“老姐”（根据玩家性别） |
| `#onii` | “哥哥”或“姐姐”，语气随机（根据玩家性别） |
| `#gender` | “男”或“女”（根据玩家性别） |
| `#he` | “他”或“她”（根据玩家性别） |
| `#He` | 与 `#he` 相同，首字母大写 |

这些替换在 `dialog.xlsx` 里也能用。

### 动态内容

让文本行的文本以 `#eval` 开头，后面写返回 `string` 的 [C# 脚本](#脚本)，就会在显示这行时生成文本。生成的结果会一直保留，直到重新打开对话或执行 `reload`。选项不支持这种写法。

## 文字样式

可以用下面这些标签给文字加上粗体、斜体、颜色等样式：

| 标签 | 说明 | 用法示例 |
|------|------|----------|
| `<b>` `</b>` | 粗体 | `<b>粗体文本</b>` |
| `<i>` `</i>` | 斜体 | `<i>斜体文本</i>` |
| `<size=...>` `</size>` | 字号（像素） |  `<size=22>大</size>` |
| `<color=...>` `</color>` | 文字颜色（英文名称/#hex） | `<color=red>红</color>` `<color=#add8e6ff>亮蓝</color>` |

要换行，在单元格里按 `Alt` + `Enter`，或填写 `#newline`。在 `dialog.xlsx` 里只能用 `#newline`，因为那里单元格中的每一行都是一条独立的随机文本。

完整说明见 [Unity 富文本标签文档](https://docs.unity3d.com/Packages/com.unity.ugui@1.0/manual/StyledText.html)。

## 动作

填写了 `action` 的行是动作行。动作行自动执行，不需要玩家操作，并且会忽略 `text`，除非动作的说明里另有说明。

各行按顺序执行，所以文本行后面的动作行要等玩家点过文本才会执行。

### 内置动作

::: details 内置动作
|动作|参数|说明|
|-|-|-|
|`inject`|`Unique`|为上一个文本行添加“来聊天吧”等默认选项。要放在 `main` 之后|
|`choice`|条件(可选)|为上一个文本行添加选项。需要填写 `id`、`text` 和 `jump`。`param` 可以填写[动态条件](#动态条件)|
|`choice/bye`||插入默认告别选项|
|`cancel`||允许玩家用右键或 ESC 键离开上一个文本行。放在选项之后。`jump` 填写要前往的步骤，通常是 `end`；省略时结束剧情。文本行没有选项时，玩家点过文本后也会前往 `jump`|
|`setFlag`|flag 名称,值(可选)|设置 flag 值，未提供值时默认为 1|
|`reload`||重新检查 `if` 列，让当前剧情里改过的 flag 生效。`jump` 通常设为 `main`；省略时在原地继续执行。修改剧情表文件后不需要用它来生效|
|`enableTone`||在整个剧情里把 `tg` 的台词转换为该角色的语气|
|`enableFullPortrait`||切换到可选的[全身立绘](#全身立绘)对话框|
|`disableFullPortrait`||切回普通对话框|
|`addActor`||添加不是角色的说话人。`actor` 填写自己起的新 ID，`text`（需同时填写 `id`）填写显示的名称。`actor` 为 `tg` 或 `pc` 时，可以更改其显示的名称。其他角色不需要这个动作：在台词行的 `actor` 单元格填写[角色 ID][character-id-link]就够了。对模组添加的角色使用 `addActor` 会丢失头像，`text` 为空时还会丢失名称|
|`invoke`|方法名|调用本体剧情专用的方法。自己的剧情请用 [`invoke*`](#invoke-表达式)|
|`setBG`|图片名(可选)|设置背景图，留空则清除。可以使用 **Texture** 文件夹里的图片|
|`BGM`|BGM ID|切换至指定 BGM。自定义 BGM 详见 [声音/BGM 页面](../20_Sound%20Mods/0_sound)|
|`stopBGM`|淡出时长(可选)|停止 BGM 且不继续|
|`lastBGM`|淡出时长(可选)|停止 BGM 并继续播放上一个|
|`sound`|声音 ID,BGM 静音时长(可选)|播放指定声音，可以同时让 BGM 静音指定秒数。自定义声音详见 [声音/BGM 页面](../20_Sound%20Mods/0_sound)|
|`wait`|时长|隐藏对话框并暂停指定秒数，适合等待动画完成|
|`alphaIn` `alphaOut`|时长|让整个剧情画面逐渐显现/消失（秒）|
|`alphaInOut`|时长,等待时间|先 `alphaOut`，等待指定秒数，再 `alphaIn`|
|`fadeIn` `fadeOut`|时长,`white`/`black`(可选)|画面从纯色淡入/淡出到纯色（秒），默认 `black`|
|`fadeInOut`|时长,等待时间,`white`/`black`(可选)|先 `fadeOut`，等待指定秒数，再 `fadeIn`|
|`hideUI`|时长|在指定秒数内逐渐隐藏 HUD 元素，退出剧情时恢复|
|`hideDialog`||隐藏剧情对话框以便制作过场动画，但文本行会强制显示对话框，需配合 `wait` 使用|
|`end`||直接结束剧情，等同于 `jump` 至 `end` 步骤|
|`addKeyItem`|[重要物品 alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107),数量(可选)|给予玩家重要物品，默认数量 `1`。数量为负数时收回|
|`drop`|[物品 ID][item-id-link]|在玩家位置掉落奖励物品|
|`addResource`|[资源名称](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-homeresource-md),数量|添加家园资源|
|`shake`||屏幕震动|
|`slap`||`tg` 扇**玩家**（在对话关闭后执行，玩家受到少量伤害）|
|`destroyItem`|[物品 ID][item-id-link]|销毁玩家背包中的指定物品，整组一起销毁。玩家没有该物品时剧情会报错并关闭，所以要先用 `hasItem` 检查|
|`focus`||立即将镜头聚焦到 `tg`|
|`focusChara`|[角色 ID][character-id-link],速度(可选)|将镜头移动并聚焦到**同地图角色**。该角色不在当前地图时，剧情会报错并关闭|
|`focusPC`|速度(可选)|将镜头聚焦到玩家|
|`unfocus`||重置并取消聚焦镜头|
|`destroy`|[角色 ID][character-id-link]|移除**同地图角色**|
|`save`||存档|
|`setHour`|小时数|设置游戏时间的小时|

有多个参数时，用半角逗号（`,`）分隔，**中间不要有空格**。
:::

## 全身立绘

全身立绘是一种可选的对话模式，画面接近 galgame：大幅立绘站在画面左侧，底部是带名牌的文本框，选项排在文本框上方。剧情不开启这个模式时仍使用普通对话框，即使模组里放了 `-full` 图片也一样。

![](./assets/drama_full_portrait.png)

### 开启方法

1. 把立绘放进模组的 `Portrait` 文件夹，文件名为头像 ID 加 `-full`。例如头像是 `UN_myChara.png` 的角色，立绘就是 `UN_myChara-full.png`。同 ID 的普通头像也必须存在。
2. 在第一句台词之前加一行动作 `enableFullPortrait`。放在 `*` 跳转行之前，每次打开对话都会执行。

|step|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|-|
|||`enableFullPortrait`|||||
||`*`||||||
|`main`|||||||
||||||1|Welcome back.|

`disableFullPortrait` 切回普通对话框。这两个动作在表中所在的位置生效，同一段剧情里可以来回切换多次。

### 立绘图片

图片尺寸不限，显示时保持原比例。立绘位于画面左侧，底边落在文本框的上沿，不会被文本框挡住。它按文本框左半边上方到画面顶端的空间缩放，比显示区域小的图会被放大。名牌会盖住立绘底边的一小条。

全身图里的人物会显得比较小，脚下请留一点透明空白，否则会被名牌盖住。裁成半身或膝上，人物就会大一些。请使用竖图和透明背景，横向的宽图会按宽度缩小。

### 说话人

- 说话人有 `-full` 图时，显示这张立绘。
- 说话人没有 `-full` 图时，立绘隐藏，文本框左侧显示该角色的普通头像。
- actor 为 `pc` 的台词不改变立绘，文本框左侧显示玩家的头像。
- actor 为 `*` 的旁白仍然是居中的旁白文字，到下一句台词时立绘重新出现。

`wait` 和 `hideDialog` 会把立绘和文本框一起隐藏。

![](./assets/drama_full_portrait_pc.png)

### 更换立绘

`set_portrait` 会同时切换全身立绘。执行 `set_portrait(happy)` 后，角色改用 `UN_myChara_happy.png` 和 `UN_myChara_happy-full.png`，两张都要提供。如果只有普通头像，这个角色的全身立绘会消失，直到用 `set_portrait()` 重置。

|动作|参数|actor|
|-|-|-|
|`invoke*`|`set_portrait(happy)`|`tg`|

![](./assets/drama_full_portrait_expression.png)

### 选项

选项排在文本框上方，靠右对齐。10 项以内全部显示，超过 10 项时用鼠标滚轮滚动。数字键 1 到 9 可以直接选择。

![](./assets/drama_full_portrait_scroll.png)

### 限制

- 不显示普通对话框里的兴趣度和好感度面板。
- 中文和日文换行时不避开行首标点，一行可能以 `，` 或 `。` 开头。
- 正文超过五行时文本框会变高，盖住立绘的底部。
- `enableFullPortrait` 或 `disableFullPortrait` 切换模式时，之前用 `setDialog` 设置的对话框会被替换。

## 条件

条件用于判断该行是否执行。

### 静态条件

静态条件**只在打开对话时判定一次**。剧情进行中改变的 flag 不会影响判定结果，直到执行 `reload` 动作或重新打开对话。

在任意行的 `if` 列填写条件和参数，用半角逗号分隔，例如 `hasFlag,example_flag`。

|条件|参数|说明|
|-|-|-|
|`hasFlag`|flag 名称|玩家拥有该 flag 且值不为 0|
|`!hasFlag`|flag 名称|玩家没有该 flag 或值为 0|
|`hasMelilithCurse`||玩家拥有专长“洋馆的诅咒”|
|`merchant`||当前公会是商人公会（玩家在区域 `guild_merchant`）|
|`thief`||当前公会是盗贼公会（玩家在特尔斐）|
|`mage`||当前公会是魔法师公会（玩家在鲁米艾斯特）|
|`fighter`||当前公会是战士公会（玩家在**其他任何区域**）|
|`hasItem`|物品 ID|玩家背包中拥有该物品|
|`isCompleted`|任务 ID|玩家已完成指定任务|

要比较 flag 的数值，写成 `运算符,flag 名称,数字`。运算符有 `=`、`!`（不等于）、`>`、`>=`、`<`、`<=`：
```
=,example_flag,1
>,example_counter,20
!,example_flag,69
```

flag 从未设置过时，`>`、`>=` 和 `=,example_flag,0` 不成立，`!`、`<`、`<=` 总是成立。要判断 flag 未设置或为 `0`，请用 `!hasFlag,example_flag`。

一行需要两个条件时，添加 `if2` 列。

### 动态条件

动态条件在每次即将显示该行时判定。

对于选项，在 `param` 填写[拓展条件](#拓展条件)，返回 `true` 时才显示这个选项：

|jump|action|param|actor|id|text_EN|
|-|-|-|-|-|-|
|`my_step`|`choice`|`if_flag(my_flag, >=1)`|`pc`|2|Remember me?|

对于文本行，把 `action` 设为 `eval`，在 `param` 填写返回 `bool` 的 [C# 脚本](#脚本)，`jump` 留空。脚本返回 `true` 时才显示文本：

|action|param|id|text_EN|
|-|-|-|-|
|`eval`|`return pc.LV >= 15;`|3|You have grown strong.|

剧情每次执行到这一行时，脚本执行一次，文本显示期间不再执行。之后跳转回这一行时，脚本会再执行一次。所以这里可以使用 `return EClass.rnd(15) == 0;` 这样的随机条件。

## 分支

把 `jump` 设为某个剧情步骤，即可跳转到该步骤。

要用脚本决定跳转到哪个步骤，把 `jump` 设为 `eval_result`，并使用以 `string` 返回步骤名的 `eval` 动作：

![](./assets/drama_branch_line.png)

## invoke* 表达式

特殊动作 `invoke*`（可以简写为 `i*`）用来调用拓展方法：
![](./assets/dramae_invoke.png)

### 语法

把 `action` 设为 `invoke*` 或 `i*`，`param` 填一个有效方法：

|动作|参数|actor|
|-|-|-|
|`invoke*`/`i*`|`honk_honk(arg1, arg2)`|`pc`|

这会调用名为 `honk_honk` 的方法，并传入 `arg1`、`arg2` 两个参数。

条件组合可使用简写前缀：`!expr` = `not(expr)`、`&expr` = `and(expr)`、`?expr` = `or(expr)`。

### 参数

参数写在方法的括号内，用半角逗号 `,` 分隔，和代码写法类似。没有参数时写空括号 `()`。参数本身含有半角逗号时，用半角双引号括起来，例如 `pop_text("你好,世界")`。

大多数方法会以 `actor` 单元格指定的角色为目标，例如 `pc`、`tg`（剧情目标角色）或任何有效的[角色 ID][character-id-link]。默认值为 `tg`。

同一行的 `jump` 单元格有值时，由方法的返回值决定是否跳转：返回 `true` 时跳转，返回 `false` 时继续执行下一行。下面各表的“跳转条件”列说明方法何时返回 `true`。

### 数值表达式语法

下面各表中名为“数值表达式”的参数用来修改一个数值，或把它与某个数字比较：

|表达式|含义|
|-|-|
|`69`|赋值为 `69`。用在条件里时，判断是否等于 `69`|
|`=69`|与 `69` 相同|
|`+5`|在原值基础上增加 `5`|
|`-3`|在原值基础上减少 `3`|
|`*10`|在原值基础上乘以 `10`|
|`/2`|在原值基础上除以 `2`|
|`++`|在原值基础上增加 `1`|
|`--`|在原值基础上减少 `1`|
|`x10`|在原值基础上乘以 `10`（`*` 的别名）|
|`==69`|判断是否等于 `69`|
|`!=114`|判断是否不等于 `114`|
|`>10`|判断是否大于 `10`|
|`>=20`|判断是否大于等于 `20`|
|`<5`|判断是否小于 `5`|
|`<=3`|判断是否小于等于 `3`|

### 拓展动作

|方法|参数|说明|跳转条件|
|-|-|-|-|
|`add_item`|[物品 ID][item-id-link], [材质 alias][material-alias-link](可选), 等级(可选), 数量(可选)|为 `actor` 添加指定物品，默认使用物品自身材质、自动等级、数量 `1`|总是|
|`equip_item`|[物品 ID][item-id-link]|创建指定物品并让 `actor` 装备|总是|
|`destroy_item`|[物品 ID][item-id-link], 数量(可选)|销毁 `actor` 持有的指定物品，默认数量 `-1`，即销毁**全部**同 ID 物品|总是|
|`join_faith`|[信仰 ID][religion-id-link](可选)|使 `actor` 加入指定信仰，留空则退出当前信仰|总是|
|`join_party`||无条件招募 `actor` 为同伴并加入队伍|总是|
|`apply_condition`|[状态 alias][condition-alias-link], 强度(可选)|为 `actor` 施加状态，默认强度 `100`|总是|
|`remove_condition`|[状态 alias][condition-alias-link]|移除 `actor` 的状态|总是|

### 拓展演出

|方法|参数|说明|跳转条件|
|-|-|-|-|
|`move_next_to`|[角色 ID][character-id-link]|使 `actor` 移动到**同地图角色**身旁|找到目标时|
|`move_tile`|X 偏移, Y 偏移|让 `actor` 按**相对坐标**移动，例如 `1,1` 或 `2,-1`|总是|
|`move_to`|X, Y|让 `actor` 按**绝对坐标**移动，例如 `64,44` 或 `12,0`|总是|
|`move_zone`|[区域 ID][zone-id-link], 层数(可选)|传送 `actor` 到指定区域，默认 `0` 层|成功时|
|`move_zone_2`|区域全名|使用区域全名语法传送 `actor`，例如 `derphy@-1`|成功时|
|`play_anime`|[动画 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-animeid-md)|使 `actor` 执行动画|总是|
|`play_effect`|[特效 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md)|使 `actor` 播放特效|总是|
|`play_effect_at`|[特效 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-effects-md), X, Y|在地图指定位置播放特效|总是|
|`play_emote`|[表情 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-elin-emo-md), 时长(可选)|使 `actor` 显示表情，默认时长 `1` 秒|总是|
|`play_screen_effect`|[屏幕特效 ID](https://gist.github.com/gottyduke/6e2847e37d205a5621bfd0615e5bd9e7#file-screeneffect-md)|播放屏幕特效|总是|
|`pop_text`|文本|使 `actor` 发出喊叫文本（气泡框）|总是|
|`set_portrait`|头像 ID(可选)|设置 `actor` 在当前对话里使用的头像，留空则重置。使用 **Portrait** 文件夹中的图片。对于角色 `myChara`，`UN_myChara_happy.png` 可以写作 `happy` 或 `UN_myChara_happy`。有 `<头像 ID>-full.png` 时，[全身立绘](#全身立绘)也会跟着切换|找到 actor 时|
|`set_portrait_override`|头像 ID(可选)|永久更换 `actor` 的默认头像，留空则重置。使用 **Portrait** 文件夹中的图片，必须填写完整 ID。对话中的头像从下一次对话开始改变，要更换当前对话的头像请用 `set_portrait`|总是|
|`set_sprite`|贴图 ID(可选)|设置 `actor` 的自定义贴图，留空则重置。使用 **Texture** 文件夹中的图片，支持动画贴图。只对使用独立贴图的角色生效|总是|
|`show_book`|分类/书籍 ID|打开一本书，支持 `LangMod/**/Text` 文件夹，例如 `Book/ok` 对应 `Text/Book/ok.txt`|成功时|

### 拓展修改

|方法|参数|说明|跳转条件|
|-|-|-|-|
|`mod_affinity`|数值表达式|使用数值表达式修改 `actor` 的好感度。好感度增加时会计入游戏本身的加成和惩罚，实际结果可能与填写的数字不同|总是|
|`mod_currency`|货币种类, 数值表达式|使用数值表达式修改 `actor` 的货币。`money` `money2` `plat` `medal` `influence` `casino_coin` `ecopo`。其中 `influence` 是当前区域的影响力|总是|
|`mod_element`|[元素 alias][element-alias-link], 数值(可选), 潜能(可选)|设置 `actor` 指定元素（专长/抗性/技能等）的基础值和潜能，会覆盖原来的值并清空经验值。默认数值 `1`，潜能 `100`。对于专长，数值是专长等级，潜能不起作用|总是|
|`mod_element_exp`|[元素 alias][element-alias-link], 数值表达式|修改 `actor` 指定元素的经验值。经验增加时会计入潜能等加成|总是|
|`mod_fame`|数值表达式|使用数值表达式修改玩家的名声|总是|
|`mod_flag`|flag, 数值表达式(可选)|使用数值表达式修改 `actor` 的 flag 值，例如 `+1`、`=1`、`0`，默认 `=1`。每个角色有各自的 flag，其中 `pc` 的 flag 就是 `setFlag` 和 `hasFlag` 使用的 flag|总是|
|`mod_keyitem`|[重要物品 alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), 数值表达式(可选)|使用表达式修改玩家的重要物品数量，默认 `=1`|alias 存在时|

### 拓展条件

这些也是用 `invoke*` 动作调用的拓展方法，用途是通过返回值判断条件。

|方法|参数|说明|跳转条件|
|-|-|-|-|
|`if_affinity`|数值表达式|使用表达式检查 `actor` 好感度，例如 `<5`、`>=90`、`!=0`|满足时|
|`if_condition`|[状态 alias][condition-alias-link], 数值表达式(可选)|检查 `actor` 是否拥有指定状态，可用表达式检查其剩余时间，默认 `>=1`|拥有时|
|`if_currency`|货币种类, 数值表达式|使用表达式检查 `actor` 的货币，货币种类与 `mod_currency` 相同|满足时|
|`if_element`|[元素 alias][element-alias-link], 数值表达式|使用表达式检查 `actor` 的元素。`actor` 没有该元素，或数值为 `0` 及以下时，任何表达式都不满足，包括 `<5`|满足时|
|`if_faith`|[信仰 ID][religion-id-link], 数值表达式(可选)|检查 `actor` 是否加入指定信仰，可用表达式检查神赐奖励的等级，默认 `>=0`|满足时|
|`if_fame`|数值表达式|使用表达式检查玩家的名声|满足时|
|`if_flag`|flag 名称, 数值表达式(可选)|使用表达式检查 `actor` 的 flag 值，例如 `=5`、`1`、`!=0`，默认 `>=1`。读取的 flag 与 `mod_flag` 相同|满足时|
|`if_lv`|数值表达式|使用表达式检查 `actor` 的等级|满足时|
|`if_has_item`|[物品 ID][item-id-link], 数值表达式(可选)|使用表达式检查 `actor` 拥有该物品的数量，默认 `>=1`|满足时|
|`if_hostility`|敌对关系表达式|检查 `actor` 的敌对关系，例如 `=Ally` 或 `>Enemy`。这里要用 `=`，不能用 `==`。从小到大依次为 `Enemy`、`Neutral`、`Friend`、`Ally`|满足时|
|`if_in_party`|`true` 或 `false`(可选)|检查 `actor` 是否在玩家队伍中，默认 `true`|满足时|
|`if_keyitem`|[重要物品 alias](https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=836018107#gid=836018107), 数值表达式(可选)|使用表达式检查玩家拥有该重要物品的数量，默认 `>0`。玩家从未获得过时，任何表达式都不满足，包括 `=0`；这种情况请用 `!if_keyitem(alias)`|满足时|
|`if_race`|[种族 ID](https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=140821251#gid=140821251)|检查 `actor` 是否为对应种族|满足时|
|`if_tag`|标签|检查 `actor` 是否拥有 Chara 行中定义的标签|满足时|
|`if_zone`|[区域 ID][zone-id-link], 层数(可选)|检查 `actor` 是否处于指定区域（可选检查层数）|满足时|
|`if_zone_2`|区域全名|使用区域全名语法检查 `actor` 是否处于指定区域，例如 `derphy@-1`|满足时|

### 特殊方法

|方法|参数|说明|跳转条件|
|-|-|-|-|
|`console_cmd`|控制台命令 参数1 参数2...|执行控制台命令|总是|
|`eval`|C# 脚本或使用 `<<<path.cs` 语法指定文件|执行 C# 脚本。能用 [`eval` 动作](#脚本)时请改用它，这里的脚本含有引号和逗号时可能出错|返回 `true` 时|
|`and`|`and(if_flag(flag1, >0), if_flag(flag2, <0)...)`|将 invoke* 表达式作为参数，评估全部条件|全部满足时|
|`or`|`or(if_race(lich), if_race(snail)...)`|将 invoke* 表达式作为参数，评估全部条件|任意满足时|
|`not`|`not(if_zone(dungeon), if_zone(field), if_zone(underground)...)`|将 invoke* 表达式作为参数，评估全部条件|全部不满足时|

### API

你可以在脚本模组里添加自己的动作和 `invoke*` 方法。

#### 动作解析器

解析器用来添加新的 `action`。加载剧情时，每个使用该动作的行都会调用一次解析器，由它为该行创建事件。处理完该行后返回 `true`。已处理的行会忽略 `jump` 列，需要跳转时由解析器自己读取 `line["jump"]`。内置动作不能被替换。

```cs
[ElinDramaActionParser("my_action")]
public static bool ExampleParser(DramaManager dm, Dictionary<string, string> line) 
{
    dm.AddEvent(new DramaEventTalk(line["actor"], () => {
        // 处理逻辑
        return "一行文本！";
    }));
    // 该行已处理
    return true;
}
// 或手动注册
CustomDramaExpansion.AddDramaActionParser("my_action", ExampleParser);
```

#### 动作调用

`[ElinDramaActionInvoke]` 特性（Attribute）用来添加可以由 `invoke*` 调用的方法。表里填写的名称就是方法名，不区分大小写。与内置方法同名时会替换内置方法，所以请使用独特的名称。

::: code-group
```cs [自动转换参数]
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

```cs [不解包参数]
[ElinDramaActionInvoke]
public static bool run_command(DramaManager dm, Dictionary<string, string> line,
                               params string[] parameters)
{
    string.Join(' ', parameters).EvaluateAsCommand();
    return true;
}
```

:::

方法必须为 `static`，返回 `bool`，参数以 `DramaManager dm, Dictionary<string, string> line` 开头。

后面的参数来自表达式，会转换为声明的类型。可以使用 `string`、数字、`bool`、枚举、`DramaValueExpression`，以及带有 `public static bool TryParse(string, out T)` 方法的类型。给参数设置默认值，它就可以省略。要以文本形式接收全部参数，只声明一个 `string[]`。

更多示例可以用反编译器查看游戏的 `CustomDramaExpansion` 类。

## 脚本

你可以直接在剧情表里运行 C# 代码：把 `action` 设为 `eval`，代码写在 `param`。支持的 C# 版本和默认命名空间见[脚本](../5_Elin%20API/scripting)。

脚本里可以使用以下名称：

- `dm`：当前的 `DramaManager`
- `line`：当前行，类型为 `Dictionary<string, string>`
- `tg`：目标 `Chara`
- `pc`：玩家 `Chara`

|jump|action|param|
|-|-|-|
|`my_step`|`eval`|`return tg.GetInt("my_flag") == 0 && pc.LV >= 15;`|

接下来的行为取决于返回值和 `jump` 列：

- 返回 `bool`，且 `jump` 填写了步骤：`true` 时跳转，`false` 时继续执行下一行。
- 返回 `string`，且 `jump` 为 `eval_result`：跳转到字符串指定的步骤。返回空字符串时继续执行下一行，步骤不存在时剧情会报错并关闭。
- 返回 `bool`，且该行有 `id`、没有 `jump`：`true` 时显示该行的文本，判定时机见[动态条件](#动态条件)。
- 没有返回值：执行脚本，然后按 `jump` 跳转（如果填写了）。

脚本无法编译或抛出异常时，剧情会报错并关闭。

要运行剧情表所在文件夹里的脚本文件，在 `param` 填写 `<<<script_snippet.cs`。

### 传递变量

要把值传给后面的脚本，把它存进 `Script`，读取时转换成原来的类型：

```cs
// 第一次 eval
Script["my_random_value"] = EClass.rnd(100) * 5;

// 后续 eval
var value = (int)Script["my_random_value"];
```

同一次对话里的所有脚本共享这些值，包括 `eval` 动作、[`invoke*` 表达式](#特殊方法)里的 `eval(...)` 和 [`#eval` 文本](#动态内容)。用 `var` 声明的变量只能在自己的脚本里使用。

执行 `reload` 后这些值仍然保留，关闭对话后清空。没有写入过的键读出来是 `null`。把 `null` 转换成数字会报错。如果写入值的脚本可能没有执行，读取时写成 `(int)(Script["my_random_value"] ?? 0)`，没有写入过时得到 `0`。

要在以后的对话里继续使用一个数字，把它存为 `pc` 的 flag：

```cs
pc.SetInt("my_saved_value", 5);
var saved = pc.GetInt("my_saved_value");
```

`setFlag` 和 `hasFlag` 使用的也是这些 flag。flag 会随存档保存，所以请使用独特的名称。

### 常用示例

|功能|代码|
|-|-|
|跳转到指定步骤|`dm.Goto("my_new_step");`|
|跳转到指定步骤（`jump` 设为 `eval_result`）|`return "my_new_step";`|
|显示一行文本，然后跳转到指定步骤|`dm.AddTempTalk("text", "actor", "jump");`|
|获取 actor 对应的 `Chara`|`var chara = dm.GetChara("tg");`|
|招募到队伍|`chara.MakeAlly();`|
|提升 5 级|`chara.SetLv(chara.LV + 5);`|

调用 `dm.Goto` 的行，`jump` 列要留空。剧情从该步骤的第一行继续，脚本里 `dm.Goto` 后面的代码仍会执行。步骤不存在时，`dm.Goto` 什么都不做。

需要帮助可以在 Elona Discord 上联系 **@freshcloth**，或[发邮件](mailto:dk@elin-modding.net)。

[item-id-link]: https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z/edit?gid=1479265439#gid=1479265439
[material-alias-link]: https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit?gid=580505110#gid=580505110
[condition-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=921112246#gid=921112246
[character-id-link]: https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn/edit?gid=1622484657#gid=1622484657
[religion-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=729486062#gid=729486062
[zone-id-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1819250752#gid=1819250752
[element-alias-link]: https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_/edit?gid=1766305727#gid=1766305727