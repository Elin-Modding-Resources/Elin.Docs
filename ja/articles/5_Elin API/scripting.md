---
title: Scripting
author: DK
description: ゲームの実行中に C# コードをコンパイルして実行する方法
date: 2026/6/2 19:00
tags: API/Scripting/C#
---

# Plugins.Scripting

`EScript` クラスを使うと、ゲームの実行中に C# コードをコンパイルして実行できます。プラグインから呼び出すには、`Elin/Elin_Data/Managed/Plugins.Scripting.dll` を参照します。プラグインテンプレートは、この DLL をすでに参照しています。

コンパイラは [Roslyn 5.3.0](https://www.nuget.org/packages/Microsoft.CodeAnalysis.CSharp.Scripting/5.3.0) で、組み込みの Elin Modding Kit に含まれています。プラグインの `Awake()` と `OnStartCore()` が実行される時点では、コンパイラの準備ができていません。このときに `EvaluateAsCsharp` や `Compile` を呼び出すと `EScriptDisabledException` が発生するので、`Start()` 以降で呼び出してください。コンパイラの準備ができているかどうかは、`EScript.IsScriptingAvailable` で確認できます。

## ランタイムの仕様

+ C# の言語バージョン：14
+ デフォルトの参照：読み込み済みのゲームと Mod のすべてのアセンブリ
+ デフォルトの名前空間：
  + `System`
  + `System.Collections`
  + `System.Collections.Generic`
  + `System.IO`
  + `System.Linq`
  + `System.Text`
  + `System.Text.RegularExpressions`
  + `System.Reflection`
  + `HarmonyLib`
  + `EModding`
  + `EModding.API`
  + `EModding.Helper`
  + `EModding.Helper.Runtime`
  + `EModding.Helper.Runtime.Exceptions`
  + `UnityEngine`
  + `UnityEngine.UI`
  + `ReflexCLI.Attributes`
  + `Newtonsoft.Json`
  + `Newtonsoft.Json.Serialization`

## スクリプトの書き方

スクリプトは、1 つの式だけでも、トップレベルステートメントでも、`using` やクラス定義を含むコードでもかまいません。最後の式の値が実行結果になります。

::: code-group

```cs [トップレベルステートメント]
var i = 100; return i << 5;
```

```cs [直接実行]
EClass._map.FindChara("putty").MakeAlly()
```

```cs [完全な構文]
using System.Globalization;

public class A(string thingy) 
{
    public string MakeThingy() 
    {
        return thingy;
    } 
}

new A("somethingy").MakeThingy()
```

:::

### コンソール

`Esc` > `その他` > `コンソール` からゲーム内コンソールを開き、次のコマンドで C# コードを実行します。
```
cs.eval <ここにコードを入力>
```

スクリプトファイルを実行するには、フルパスまたは相対パスを指定します。相対パスの基準になるのは、`Elin` のゲームフォルダと、有効な Mod の `Exec` フォルダです。`.cs` は省略できます。
```
cs.file D:/MyScript/DoStuff.cs
cs.file exporters/DoStuff
```

### API

```cs
string EScript.EvaluateScript(string script)
```
スクリプトを実行し、結果を整形済みの文字列で返します。スクリプトが失敗した場合、返される文字列は `(err)` で始まります。スクリプトは呼び出すたびに再コンパイルされます。

```cs
object EScript.EvaluateAsCsharp(this string script,
                                object globals = null,
                                string useState = null,
                                bool useCache = true,
                                bool throwOnError = false)
```
スクリプトを実行し、スクリプトの実際の戻り値を返します。

+ `globals`：public フィールドと public プロパティをスクリプトに渡すためのオブジェクト。スクリプトの中では `Script["名前"]` で読み取り、それぞれの型にキャストします。
+ `useState`：スクリプト状態の ID。状態は、事前にコンソールコマンド `cs.state push <id>` で作成しておきます。スクリプトが `Script["key"]` に入れた値はこの状態に保持され、以降の呼び出しでも使えます。省略すると、最後に push した状態が使われます。push した状態がない場合や、ID が存在しない場合は、呼び出しごとに一時的な状態が使われ、データは保持されません。
+ `useCache`：コンパイル済みのスクリプトをメモリに保持します。ゲームを再起動するまで、同じスクリプトは再コンパイルされません。
+ `throwOnError`：スクリプトにコンパイルエラーがあると、`EScriptCompilationException` を投げます。`false` の場合もコンパイルエラーで例外が発生しますが、その型は Roslyn の `CompilationErrorException` になります。

```cs
// 42
var result = "(int)Script[\"count\"] * 2".EvaluateAsCsharp(new { count = 21 });
```

## サブミッション（Submission）

`EScriptSubmission` は、コンパイル済みのスクリプトをディスクに保存します。最初のコンパイルには時間がかかります。その後は、スクリプトの内容が変わらない限り、保存済みの結果が読み込まれます。ゲームを再起動した後も同じです。

### バッチ

```cs
EScriptSubmission EScriptSubmission.Create(string submissionKey)
```

バッチ（スクリプトのグループ）を作成します。同じキーのバッチがすでにある場合は、それを返します。`submissionKey` は、コンパイル済みのスクリプトを保存するフォルダの名前にもなります。ほかの Mod と重複せず、フォルダ名として使えるキーを指定してください。たとえば、ドラマシートにはそれぞれ専用のバッチがあります。

### コンパイル

```cs
Func<T, object> EScriptSubmission.Compile<T>(string script)
```
バッチに対して呼び出します。スクリプトを実行するデリゲートを返します。コンパイルが行われるのは、そのスクリプトがバッチにまだない場合だけです。スクリプトにコンパイルエラーがあると、`EScriptCompilationException` を投げます。

+ `T`：グローバルオブジェクトの型。public クラスでなければなりません。スクリプトの中では、このクラスの public メンバーを名前だけで直接使えます。

### 実行

```cs
// グローバルオブジェクトの型
public class CustomScriptState : EScriptState {
    public int somethingy = 1000;
}

// バッチを作成
var batch = EScriptSubmission.Create("my_mod");
// runner を作成
var runner = batch.Compile<CustomScriptState>("Debug.Log(somethingy)");
// 実行
runner(new CustomScriptState());
```

### API

```cs
void EScriptSubmission.Remove(string submissionKey)
```
バッチと、そのバッチに保存されているスクリプトを削除します。

```cs
string EScriptSubmission.ListAllSubmissions()
```
保存済みのすべてのバッチのキーを、1 行に 1 つずつ返します。

## IScriptProvider

`IScriptProvider` は、コンパイラ本体のインターフェースです。アセンブリ全体をコンパイルするときに使います。自作のコンパイラに差し替えるときは、このインターフェースを実装します。

### 現在の実装

```cs
IScriptProvider EScript.ScriptProvider { get; }
```
現在の実装を取得します。通常は、Elin Modding Kit に含まれる Roslyn コンパイラです。

```cs
void EScript.SetProvider(IScriptProvider provider = null)
```
新しい実装を設定します。`null` を渡すと、スクリプト機能が無効になります。

### API

```cs
public delegate object EScriptRunner(object globals);

public interface IScriptProvider 
{
	bool IsAvailable { get; }
	string GetApiVersion();
	object EvaluateScript(string script, object globals = null, bool throwOnError = false);
	EScriptRunner CompileScript(string script, Type globalsType = null, bool throwOnError = false);
	byte[] CompileScriptAssembly(string script, Type globalsType = null, bool throwOnError = false);
	byte[] CompileAssembly((string content, string filePath)[] codes, string assemblyName, bool throwOnError = false);
}
```