---
title: Sam の _idRenderData ノート
author: SamInJapan
description: _idRenderData の @obj に付ける接尾辞ごとに、アイテムがどう配置されるかを画像で説明します。
date: 2024/12/20 22:00
tags: Texture/Color
---

# obj _idRenderData

カスタムアイテムのゲーム内での配置は、`_idRenderData` 列の `@obj` の後ろに付ける接尾辞で決まります。例：`@obj door`

以下は、表示がそれぞれ異なるもの（2024/12/20 現在）とその例です。

用語：
+ **フォーカス列（Focus Column）：** アイテム（配置時に表示される明るい菱形）を置く、地面グリッドの基準となる列です。
+ **フォーカス行（Focus Row）：** アイテムを置く、地面グリッドの基準となる行です。
+ **オブジェクト中心（obj center）：** 下向きの矢印のような 3 本の線です。接尾辞を付けないときに、オブジェクトが地面グリッドのどこに置かれるかを示します。
+ **クリッピング行（Clipping Row）：** アイテムの端を切り取り、地面に置かれているように見せる地面グリッドの行です。行の番号は、配置位置から下に向かって振られています。
+ **通常（Regular）：** デフォルトでのアイテムの配置です。
+ **代替（Alternate）：** アイテムを回転または反転したときの表示です。

以下の例では、64 x 64 ピクセルの画像を基準として使います。

![pixel_refe](https://i.postimg.cc/XvPC9qq7/ptb.png)

この基準アイテムには、画像の左、右、中央の位置と、小さなアイテム用の 32x32px のグリッド、おおまかな床の位置を示すためにずらして置いたキューブが描かれています。

なお、Elin のブロックは、水平 2 ピクセルに対して垂直 1 ピクセルの角度で描かれています。

## @obj ceil

|ceil|注釈|
|-|-|
|![](https://i.postimg.cc/VLv49QZv/r-ceil.png)|![](https://i.postimg.cc/X7PLQHt8/r-ceil-notes.png)|

オブジェクトは 2 行上がり、オブジェクト中心に揃います。

## @obj door

最もよく使われる設定の一つです。

![r-door](https://i.postimg.cc/66YYG50F/r-door.gif)

|door（通常）|注釈|
|-|-|
|![](https://i.postimg.cc/Dwsr52rv/r-door-regular.png)|![](https://i.postimg.cc/HLgQhfzQ/r-door-regular-notes.png)|
|オブジェクトはフォーカスセルからわずかに下がり、オブジェクト中心がフォーカス中心に揃います|**行 1 でクリップ**|

|door（代替）|注釈|
|-|-|
|![](https://i.postimg.cc/mrfwGcL1/r-door-alternate.png)|![](https://i.postimg.cc/Dzrcf20j/r-door-alternate-notes.png)|
|オブジェクトは少し上がり、オブジェクト中心がフォーカスの右隣の列に揃います|**行 1 でクリップ**|

全体図：

![r-door-both2](https://i.postimg.cc/gJ4qRNv3/r-door-both2.png)

## @obj doorcurtain

|doorcurtain|注釈|
|-|-|
|![](https://i.postimg.cc/fyL7vmKp/r-doorcurtain.png)|![](https://i.postimg.cc/D0Mrp0pZ/r-doorcurtain-notes.png)|
|オブジェクトはわずかに下がり、オブジェクト中心がフォーカスに揃います|**行 2 でクリップ**|

## @obj doorframe

この配置には一番手こずりました。このノートを作ったきっかけでもあります。なぜこのような動作をするのか、いまだによく理解できていません。

![r-doorframe](https://i.postimg.cc/sf64gHfr/r-doorframe.gif)

|doorframe|doorframe（代替）|
|-|-|
|![](https://i.postimg.cc/CLRHBCdf/r-doorframe.png)|![](https://i.postimg.cc/7Yj1gCTt/r-doorframe-alt.png)|
|オブジェクトは 1 行下がり、1 列左に移動します|同じ配置ですが、少し上がります|
|**両方とも行 1 でクリップ**|**両方とも行 1 でクリップ**|

## @obj eq

手に持つアイテム用の設定なので、キャラクターのスプライトにうまく合います。設置するオブジェクトには、通常は使いません。

|eq（通常）|eq|
|-|-|
|![](https://i.postimg.cc/Twkghh69/r-eq-regular.png)|![](https://i.postimg.cc/PqQms2V0/r-EQ.gif)|
|オブジェクトは左に 16px ずれ、少し上がります|**両方とも行 1 でクリップ**|

## @obj flat

|flat|注釈|
|-|-|
|![](https://i.postimg.cc/4ymtcZ4T/r-flat.png)|![](https://i.postimg.cc/MZF1SctZ/r-flat-notes.png)|
|オブジェクトは、水平・垂直ともにフォーカスの中央に来る位置まで下がります|**行 1 でクリップ**|

## @obj hangboard

この設定では、クリッピングの位置に注意してください。

|hangboard|hangboard（配置）|
|-|-|
|![](https://i.postimg.cc/m21C2b6Y/r-hangboard.gif)|![](https://i.postimg.cc/8CN6HLk4/r-hangboard-placement.png)|

|hangboard（通常）|hangboard（代替）|
|-|-|
|![](https://i.postimg.cc/0NnJHrbs/r-hangboard-regular.png)|![](https://i.postimg.cc/Z5k3W111/r-hangboard-alternate.png)|
|オブジェクトは左に 16px ずれ、行 2 の上まで下がります|オブジェクトは少し上がりますが、中心は通常と同じです|
|**行 3 でクリップ**|**行 1 でクリップ**|

## @obj hangroof

|hangroof（配置）|hangroof（注釈）|
|-|-|
|![](https://i.postimg.cc/j2ww5Xvx/r-hangroof-placement.png)|![](https://i.postimg.cc/FF8k6Ms7/r-hangroof-notes.png)|

![r-hangroof](https://i.postimg.cc/TwPW8GDW/r-hangroof.gif)

|hangroof（通常）|hangroof（代替）|
|-|-|
|![](https://i.postimg.cc/mkvcFH6Q/r-hangroof-regular.png)|![](https://i.postimg.cc/d1SZwX2N/r-hangroof-alternative.png)|
|オブジェクトは左に 1 列、下に 2 行ずれます|オブジェクトは左に 16px、下に 1 行ずれます|
|**行 3 でクリップ**|**行 2 でクリップ**|

## @obj tall

|tall|注釈|
|-|-|
|![](https://i.postimg.cc/zXhHYxVp/r-tall.png)|![](https://i.postimg.cc/RZz6Swtm/r-tal-notesl.png)|
|オブジェクトは約 6px 上にずれます|**行 1 でクリップ**|

## @obj vine

|vine|注釈|
|-|-|
|![vine](https://i.postimg.cc/GmJBH9Py/r-vine.gif)|![](https://i.postimg.cc/XJhqT5WT/r-vine-regular-notes.png)|

|vine（通常）|vine（代替）|
|-|-|
|![](https://i.postimg.cc/PqSPQcRf/r-vine-regular.png)|![](https://i.postimg.cc/FKrYcmGn/r-vine-alternate.png)|
|オブジェクトは右に約 8px、上に約 8px ずれます|オブジェクトは左に約 8px、下に約 8px ずれます|
|**行 1 でクリップ**|**行 2 でクリップ**|

## 自作アイテムの位置を確認する

この画像をゲームのスクリーンショットに重ねると、自作アイテムがグリッドのどこに置かれるかを確認できます。それをもとにデザインを調整してください。

![Sprite](https://i.postimg.cc/FR11WZMy/Sprite-0010a.png)

<style scoped>
.vp-doc h1,
.vp-doc h2,
.vp-doc h3,
.vp-doc h4,
.vp-doc h5,
.vp-doc h6 {
  text-transform: none;
}
</style>
