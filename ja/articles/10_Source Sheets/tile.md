---
title: Tile タイル
author: DK
description: マップのタイルを定義する Block、Floor、Obj、Deco、CellEffect の 5 つのソースシートの列リファレンスです。
date: 2026/9/6 18:30
tags: SourceSheet/Tile
---

# タイルシート (Block / Floor / Obj / Deco / CellEffect)

<LinkCard t="SourceBlock (Block / Floor / Obj / Deco / CellEffect / Material)" u="https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v/edit" />

5 つのタイルシートは、ほとんどの列が共通です。壁、床、作物、カーペット、装飾、液体のエフェクトなど、マップのセルを構成するものは、すべていずれかのシートの 1 行です。

**ソースシートを作成するときは、必ず公式シートの最初の 3 行をそのままコピーし、4 行目からデータを入力してください。**

xlsx を編集した後は、ゲームを再起動してください。テクスチャの PNG は、画像サイズが同じであれば、ゲームのウィンドウに戻ったときに再読み込みされます。

::: details 列、空行、空セルについて
**公式のヘッダー行は、行全体をそのままコピーしてください。** 足りない列は空の値で埋められ、Player.log に `#source ill-format` の警告が出力されます。列の順序が入れ替わっている場合は、ヘッダー名で対応付けられます。

**`id` が空の行があると、シートの読み込みはそこで終わります。** それ以降の行は警告なしですべて無視されるので、データの区切りに空行を使わないでください。

**空のセルには、自分のシートの 3 行目のデフォルト値が使われます。** 3 行目も空の場合、`_tileType` には値が入らず、その行はビルドメニューに表示されません。`category` は `obj` になります。他の列でも同じような問題が起こります。

自分のシートの 3 行目を書き換えると、そのシートのすべての行のデフォルト値を設定できます。
:::

## ID と alias

`id` には **256〜65535** の数値を使ってください。0〜255 は Elin 本体が使っています。65535 より大きい ID を使うと、セーブデータが大きくなります。

+ 2 つの Mod が同じ ID を使うと、後から読み込まれた行が、先に読み込まれた行を上書きします。
+ `alias` は必須です。他の行と重複しないようにしてください。テクスチャのファイル名、`defBlock` / `bridgeBlock` / `autoFloor`、翻訳など、この行を名前で参照するものすべてで使われます。先頭に Mod 名を付けてください。

## 共通の列

|列|タイプ|説明|
|-|-|-|
|id|整数|一意の数値の ID です。上記を参照してください。|
|alias|テキスト|一意の名前です。上記を参照してください。|
|name_JP / name|テキスト|日本語名と英語名です。`name_JP` が空欄の場合は、日本語でも `name` が使われます（CellEffect シートを除く）。他の言語については[ローカライズ](#ローカライズ)を参照してください。|
|sort|整数|ビルドメニューのタブ内での並び順です。数値が小さいほど前に並びます。空欄の場合は、前の行の次の番号になります。そのため、Mod の行はたいてい本体の行の間に入ります。最後に並べるには、`2100` より大きい数値を書いてください。|
|reqHarvest|テキスト[]|撤去に必要な `スキル,レベル` です。スキルは `mining`、`digging`、`gathering`、`lumberjack` のいずれかです。|
|hp|整数|Obj でだけ有効です。頑丈さを表します。値が大きいほど、採取や撤去に時間がかかります。|
|_tileType|テキスト|タイルの種類です。Block：`Block`、`Wall`、`WallOpen`、`Fence`、`FenceClosed`、`HalfBlock`、`Slope`、`Stairs`、`Pillar`、`BlockDeco` など。Floor：`Floor`、`FloorWater`、`FloorWaterShallow`、`FloorWaterDeep`、`Bridge` など。Obj：`Obj`、`ObjBig`、`ObjHuge`、`Tree`、`Road`、`Chasm`、`WallMount`、`WallHang`、`Roof`、`Door`、`ObjWater` など。Deco：`FloorDeco`。CellEffect：`Liquid`。ただし、これを指定しても新しい行は液体になりません。液体として扱われるのは、ID が `1`、`2`、`4` の行だけです。タイルの種類を書き間違えると、その行はビルドメニューに表示されず、エラーログが出力されます。|
|_idRenderData|テキスト|タイルの描画方法です。セルのサイズもこの列で決まります。Block：空欄 / `block_thin` / `fence` / `halfblock`（64×64）。Floor：空欄 / `floor_obj`（64×48）。Obj：`obj`（64×64）、`obj_S` / `obj_S flat`（32×32）、`obj_L` / `obj_LV`（80×64）。Deco：`floor_deco`（64×48）。Deco の行を空欄にすると、32×32 の `objS` シートの画像が使われるので、必ず記入してください。|
|tiles|整数[]|スプライトシートのタイル番号です（`行*100+列`。テクスチャビューアーに表示される番号と同じです）。`Texture/<シート名>/<alias>.png` を用意した場合は、ゲームが自動で設定するので空欄にします。負の値は左右反転を表します。|
|anime|整数[]|アニメーションです。Floor：`フレーム数,ミリ秒`。CellEffect：`フレーム数,ミリ秒[,ループ]`。他のシートでは無視されます。|
|snowTile|整数|Block：デフォルトのままにします（屋根の積雪）。Obj：`0` より大きい値にすると、雪が積もったときにオブジェクトが表示されなくなり、代わりに雪の床が表示されます。|
|colorMod|整数|素材の色がスプライトに付く強さです。`100` では本体と同じように着色され、`0` では元の画像のまま表示されます（手描きの作物には `0` を使ってください）。|
|colorType|テキスト|Block / Obj：`alt` を指定すると、素材のメインカラーの代わりに、代替カラーで着色されます。|
|value|整数|基本価値です。|
|LV|整数|製作に必要なスキルレベルです。|
|recipeKey|テキスト[]|`*` = プレイヤーが対応する作業台を開くと、自動で習得します。`-` = ランダムには習得できません。ショップタイプ名（`Starter`、`Loytel` など）= その店でレシピが販売されます。|
|factory|テキスト[]|作業台のアイテム ID です。`factory_wall`、`factory_block`、`factory_floor`、`workbench` のいずれかを指定します。柱には `tool_carving` を使います。`self` = 簡易製作。`x` = 一覧に表示しません。`none` = 製作できません。アイテムの ID ではない値を書くと、レシピが使えなくなります。|
|components|テキスト[]|材料です。`id[/個数]` の形式で書き、`,` で区切ります。`\|` はどれか 1 つを選ぶことを、`id@タグ` はそのタグの付いた素材が必要なことを表します（`chunk@soil/1`）。`$` は色を決める材料、`#` はカテゴリ、`+` は任意の材料を表します。空欄または `-` = 丸太 1 本。書式を間違えると、レシピが削除されます。[Components](./thing#components) を参照してください。|
|defMat|テキスト|アイコンとマップ生成に使う素材の alias です。`!alias` と書くと、素材を固定できます。プレイヤーが建てたものには、最初の材料の素材が使われます。|
|category|テキスト|ビルドメニューのタブです。`wall`、`fence` → 壁。`foundation` → 基礎。`floor`、`floor_field`、`floor_deco` → 床。`obj` → マップオブジェ。`deco` → 装飾。存在しない値は `obj` として扱われます。|
|tag|テキスト[]|タグです。[タグ](#タグ)を参照してください。|
|detail_JP / detail|テキスト|説明文です。|

### タグ

|タグ|シート|効果|
|-|-|-|
|`noFloor`|Floor|床そのもののレシピが作られません。|
|`noBridge`|Floor|プラットフォームのレシピが作られません。[Floor](#floor) を参照してください。|
|`noSnow`|Floor|雪が降っている間も表示されます。|
|`noTransition`|Floor|隣のブロックとの境目のグラフィックが表示されません。|
|`beach`、`snowtile`、`nonGradient`|Floor|似ている公式の行からそのまま写してください。|
|`autotile`|Obj|隣のセルに応じて、グラフィックが変わります。[1セル1フレーム](/ja/articles/15_Texture%20Mods/replacement#_1セル1フレーム-ストリップ)を参照してください。|
|`seed`|Obj|種があります。[成長](#growth)を参照してください。|
|`rareSeed`|Obj|ランダムな種として出なくなります。|
|`crime`|Obj|採取が犯罪になります。|
|`flood`、`undersea`|Obj|浅い水の中に生えている間は、水やり済みとして扱われます。|
|`dyeable`|Obj|染色した種から、染色された植物が育ちます。|
|`hiddenRecipe`|共通|レシピをランダムに習得できなくなります。|
|`oneblock_only`|共通|サバイバルモード（プロローグで「ワンブロック（テスト）」を選んだゲーム）でだけ、レシピをランダムに習得できます。|

### Block

|列|タイプ|説明|
|-|-|-|
|idThing|テキスト|プレイヤーが製作して置くアイテムです。ブロックを撤去したときにも手に入ります。`block`、`wall`、`fence`、`pillar`、`ramp` のいずれかを指定します。|
|roof|整数|このブロックを壁に使った家の、デフォルトの屋根の種類です。`0`〜`5` で指定します。|
|autoFloor|テキスト|`HalfBlock`：上面に使う床の alias です。マップ生成でブロックが置かれるときは、その下にもこの床が敷かれます。空欄の場合や alias が存在しない場合、`HalfBlock` の上面は土の床になります。|
|concrete|真偽値|使われません。|
|transparent|真偽値|`1` = ブロックの下の床も描画します。向こう側が見えるブロックに使います。|
|transition|整数[]|ブロックが手前の床に描く、境目のグラフィックです。最初のタイル番号、タイル数の順に書きます。`-1` = なし。|
|soundFoot|テキスト|足音の ID です。|

### Floor

|列|タイプ|説明|
|-|-|-|
|defBlock|テキスト|地面が高くなっている場所で、床の下に描画されるブロックの alias です。alias が存在しない場合は、空のブロックになります。|
|bridgeBlock|テキスト|この床で作ったプラットフォームの下に描画される、柱のブロックの alias です（`pillar31`）。alias が存在しない場合は、空のブロックになります。|
|edge|整数|岸辺のグラフィックです。`0` = なし。本体では `3`、`4`、`5` が使われています。|
|autotile|整数|他の床と接する部分に描画される、縁のグラフィックです。`0` = なし。似ている公式の行の数値を写してください。|
|autotileBrightness|小数|縁のグラフィックの明るさです。正の値で明るく、負の値で暗くなります。|
|autotilePriority|整数|使われません。|
|soundFoot|テキスト|足音の ID です（`wood`、`dirt`、`carpet` など）。|
|idBiome|テキスト|この床を敷いたセルのバイオームです（`Sand`、`Snow`、`Water` など）。空欄の場合は、ゾーンのバイオームが使われます。ゲームにある ID を指定してください。**存在しない ID を書くと、ゲームが起動しなくなります。**|

`factory` が空欄でも `x` でもない Floor 行には、プラットフォームのレシピも付きます。プラットフォームは、プラットフォーム工房（`factory_platform`）で製作します。不要な場合は `noBridge` タグを付けてください。

Deco シートの列は、`defBlock` と `bridgeBlock` がないことを除いて、Floor シートと同じです。

### Obj

|列|タイプ|説明|
|-|-|-|
|_growth|テキスト[]|`Class,stageFrame,harvestFrame,harvestThing,maxCount` です。[成長](#growth)を参照してください。|
|costSoil|整数|植えたときに消費する肥沃度です。`10` と書くと、ゲーム内では 1 と表示されます。|
|objType|テキスト|`resource`、`crop`、`tree`、`plant` です。効果があるのは `crop` だけで（種に食べ物の特性が付くようになります）、それ以外は単なるラベルです。|
|vals|テキスト[]|`vals[0]` = 種のアイコンです。種アイテムの `skins` のリストの番号を書きます。`0` は基本の見た目です。|
|valType|テキスト|効果はありません。空欄にします。|
|matCategory|テキスト|素材のカテゴリです（`ore`、`gem`、`wood` など）。マップ生成では、これらのカテゴリから素材がランダムに選ばれます。|
|chance|整数|ランダムな種の重みです。植物が種を落とす頻度にも影響します（`tag` に `seed` を含む行）。|
|idRoof|整数|`_tileType` = `Roof` でだけ使います。この屋根と組み合わせる Block 行（`_tileType` = `Rooftop`）の数値の ID です。|

## ビルドメニュー

Block / Floor / Obj の行は、次の条件をすべて満たすと、ビルドメニューに表示されます。

1. `_tileType` が実在するタイルの種類である（空欄でも `Marker` でもない）。
2. `factory` が作業台のアイテム ID（`factory_wall`、`factory_block`、`factory_floor`、`workbench`、`tool_carving`）か `self` である（`x` や `none` ではない）。
3. プレイヤーがレシピを習得している。`recipeKey` = `*` の場合は、その作業台を開くと習得します。それ以外の場合は、同じ種類のタイルを撤去したときに習得するか、ランダムに習得するか、店で買ったレシピ（`recipeKey` = ショップタイプ名）で習得します。
4. `category` が、開いているタブに対応している。

## 成長 {#growth}

`_growth = Class,stageFrame,harvestFrame,harvestThing,maxCount` を書くと、Obj を作物、樹木、雑草にできます。`Class` は成長の種類で、`Crop`、`Wheat`、`Rice`、`Tree`、`Weed`、`Flower`、`Herb`、`Rose`、`Cactus`、`Cha`、`Kinoko`、`Berry`、`Pasture`、`Seaweed` などがあります。存在しない種類を書くと、その行は成長せず、警告ログが出力されます。

+ **ステージ**：植物は、時間とともにステージが進みます。ほとんどの種類では、最後のステージで枯れます。
+ **収穫**：`harvestThing`（アイテム ID。`#カテゴリ` と書くと、そのカテゴリのランダムなアイテム）が 1〜`maxCount` 個手に入ります。植物を掘り起こすと、通常は `components` の最後の材料が手に入ります。
+ **種**：専用のアイテムの行は必要ありません。本体の `seed` アイテムが、どの Obj の種かを記憶します。`tag` に `seed` を追加し、`vals` に種のアイコンを、`chance` にランダムな種の重みを書いてください。種に食べ物の特性が付くようにするには、`objType` を `crop` にします。
+ **テクスチャ**：すべてのステージを 1 枚のストリップに描き、`Texture/Obj/<alias>.png` に置きます。`stageFrame` と `harvestFrame` には、ストリップ内のフレーム番号（0 から数えます）を書きます。種類ごとのフレームの並びは、[テクスチャ差し替えとタイルテクスチャ](/ja/articles/15_Texture%20Mods/replacement#growth)を参照してください。テクスチャ差し替えのスロットを使う場合は、スロット番号を書きます。

7 フレームのストリップを使う、最小限の麦系の作物の例です。

|id|alias|name_JP|name|_growth|costSoil|objType|vals|tag|_idRenderData|colorMod|components|defMat|
|-|-|-|-|-|-|-|-|-|-|-|-|-|
|3006|mymod_wheat|麦|my wheat|`Wheat,0,5,wheat,2`|30|crop|2|seed|obj|0|grass|grass|

## マテリアル

素材は別のシートで定義し、独自のテクスチャは持ちません。[マテリアル](/ja/articles/10_Source%20Sheets/material)を参照してください。新しい鉱石は、Material シートの 1 行だけで追加できます。`category` = `ore`、`tier`、`chance`、色のタグを設定してください。本体の鉱脈が自動でその素材を使い、素材の色で着色されます。

## ローカライズ

`name` と `name_JP` は、英語と日本語に使われます。他の言語には [SourceLocalization.json](./localization) を使います。このファイルでは、タイルの行は `SourceBlock.mymod_wall.name` のように `alias` で表されます。
