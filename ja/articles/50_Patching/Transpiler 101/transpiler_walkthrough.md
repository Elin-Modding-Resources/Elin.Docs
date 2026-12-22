---
title: Transpiler 入門
author: DK
description: Harmony の Transpiler パッチでメソッドの IL 命令を変更する方法
date: 2024/11/27 01:00
tags: Guide/Transpiler
---

# Harmony Transpiler

この記事を読むには、パッチの基礎知識が必要です。

<LinkCard t="Harmony Patching" u="https://harmony.pardeike.net/articles/patching.html"/>

## Transpiler の役割

プラグインをビルドすると、C# コードは IL 命令にコンパイルされます。IL 命令は、.NET ランタイムが実行する低レベルの命令です。ゲームのメソッドも、同じ形式で `Elin.dll` に入っています。

`Transpiler` パッチは、メソッドの IL 命令を受け取り、変更した命令を返します。これにより、メソッド内のどの位置でも、コードを変更、削除、挿入できます。

Transpiler メソッドは、`Harmony.PatchAll()` を呼び出したときなど、パッチを当てるときに実行されます。ゲームが対象メソッドを呼び出すたびに実行されるわけではありません。

## Transpiler を使う場面

変更したい動作がメソッドの途中にある場合や、1 行のコードだけを変更したい場合に、Transpiler を使います。`Prefix` と `Postfix` は、メソッド全体の前か後にしか実行されません。

次のような回避策もあります。
+ `Prefix` で元のメソッドをスキップし、メソッド全体を書き直す。
+ `Prefix` で状態を設定し、メソッドの途中で呼び出される別のメソッドにも `Prefix` を当てて、その状態を確認する。
+ `Postfix` で、メソッドの処理の一部をやり直す。

これらの方法でも目的は達成できます。ただし、全体を書き直した場合は、ゲーム側でメソッドが変更されるたびに更新が必要です。状態を共有する方法では、コードが増えるにつれて処理の流れを追いにくくなります。

## パッチ

`Transpiler` パッチの宣言方法は、ほかのパッチとほぼ同じです。違いは、パッチメソッドが IL 命令を `IEnumerable<CodeInstruction>` 型の引数で受け取り、`IEnumerable<CodeInstruction>` を返すことです。
```cs
// パッチクラスの中に書く
[HarmonyTranspiler]
[HarmonyPatch(typeof(CertainClass), nameof(CertainClass.CertainMethod))]
internal static IEnumerable<CodeInstruction> OnCertainMethodIl(
    IEnumerable<CodeInstruction> instructions)
{
    // 何も変更せず、命令をログに出力するだけ
    instructions.Do(Debug.Log);
    // 元の命令をそのまま返す
    return instructions;
}
```

メソッド名を `Transpiler()` にすると、`[HarmonyTranspiler]` アトリビュート（属性）を省略できます。

## 呼び出し規約

IL 命令は、**スタック**を使って値を受け渡します。ある命令が値をスタックに積み、後の命令がその値を取り出します。

メソッドを呼び出すときは、引数が左から右の順にスタックに積まれます。static でないメソッドでは、クラスのインスタンス（`this`）が隠れた引数として最初に積まれるので、ほかの引数のインデックスは `1` ずつ増えます。呼び出しが実行されると、すべての引数がスタックから取り出され、戻り値があればスタックに残ります。

## スタックのバランス

変更後の命令は、スタックのバランスを保つ必要があります。スタックに積まれた値は、すべて使うか取り除いてください。バランスが崩れていると、ロジックが正しく見えても、パッチを当てるときに Harmony が `IL Compile Error` を投げます。

たとえば、メソッドの呼び出しを、メソッドの末尾への無条件分岐に置き換えるとします。呼び出しの引数はすでにスタックに積まれていますが、それを取り出す命令がなくなるので、パッチは失敗します。分岐の前に `pop` で引数を取り除いてください。

## Code Matcher

`CodeMatcher` は、Transpiler で IL 命令を検索、編集するためのユーティリティクラスです。[CodeMatcher](./codematcher)を参照してください。

## コード例

次の記事では、Transpiler を順を追って作成します。
+ [メソッドの呼び出しをスキップする](../Transpiler%20Examples/example_karma_on_caught_pt1)
+ [メソッドの呼び出しを置き換える](../Transpiler%20Examples/example_karma_on_caught_pt2)
+ [引数を変更する](../Transpiler%20Examples/example_succubus_potential)

筆者の Mod でも Transpiler を使っています。

<LinkCard t="gottyduke/Elin.Plugins" u="https://github.com/gottyduke/Elin.Plugins"/>
