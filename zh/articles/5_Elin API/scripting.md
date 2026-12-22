---
title: Scripting
author: DK
description: 在游戏运行时编译并执行 C# 代码
date: 2026/6/2 19:00
tags: API/Scripting/C#
---

# Plugins.Scripting

用 `EScript` 类可以在游戏运行时编译并执行 C# 代码。要在插件里调用它，请引用 `Elin/Elin_Data/Managed/Plugins.Scripting.dll`。插件模板已经引用了它。

编译器是 [Roslyn 5.3.0](https://www.nuget.org/packages/Microsoft.CodeAnalysis.CSharp.Scripting/5.3.0)，包含在内置的 Elin Modding Kit 里。插件的 `Awake()` 和 `OnStartCore()` 运行时，编译器还没有就绪，此时调用 `EvaluateAsCsharp` 和 `Compile` 会抛出 `EScriptDisabledException`，请在 `Start()` 或之后调用。`EScript.IsScriptingAvailable` 表示编译器是否就绪。

## 运行时规格

+ C# 语言版本：14
+ 默认引用：游戏和模组已加载的所有程序集
+ 默认命名空间：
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

## 脚本编写

脚本可以是单个表达式、顶层语句，也可以是带 `using` 和类定义的代码。最后一个表达式的值就是执行结果。

::: code-group

```cs [顶层语句]
var i = 100; return i << 5;
```

```cs [直接执行]
EClass._map.FindChara("putty").MakeAlly()
```

```cs [完整语法]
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

### 控制台

从 `Esc` > `其他` > `控制台` 打开游戏内控制台，用下面的命令执行 C# 代码：
```
cs.eval <在此输入代码>
```

要执行脚本文件，填完整路径，或相对于 `Elin` 游戏目录、已启用模组的 `Exec` 文件夹的路径。`.cs` 可以省略。
```
cs.file D:/MyScript/DoStuff.cs
cs.file exporters/DoStuff
```

### API

```cs
string EScript.EvaluateScript(string script)
```
执行脚本，并把结果作为格式化后的文字返回。脚本出错时，返回的文字以 `(err)` 开头。每次调用都会重新编译脚本。

```cs
object EScript.EvaluateAsCsharp(this string script,
                                object globals = null,
                                string useState = null,
                                bool useCache = true,
                                bool throwOnError = false)
```
执行脚本，并返回脚本的实际返回值。

+ `globals`：一个对象，它的公共字段和公共属性会传给脚本。在脚本里用 `Script["名称"]` 读取，并转换成对应的类型。
+ `useState`：脚本状态的 id，需先用控制台命令 `cs.state push <id>` 创建。脚本存进 `Script["key"]` 的值会保留在该状态里，供后续调用使用。省略时使用最近一次 push 的状态。没有 push 过状态或 id 不存在时，每次调用都使用临时状态，数据不会保留。
+ `useCache`：把编译后的脚本保留在内存里，重启游戏之前不再重复编译相同的脚本。
+ `throwOnError`：脚本有编译错误时抛出 `EScriptCompilationException`。设为 `false` 时，编译错误仍会抛出异常，但类型是 Roslyn 的 `CompilationErrorException`。

```cs
// 42
var result = "(int)Script[\"count\"] * 2".EvaluateAsCsharp(new { count = 21 });
```

## 提交

`EScriptSubmission` 会把编译后的脚本保存到磁盘。首次编译较慢。之后只要脚本内容不变，就直接加载已保存的结果，重启游戏后也一样。

### 提交组

```cs
EScriptSubmission EScriptSubmission.Create(string submissionKey)
```

创建一个提交组，已有相同 key 的提交组时直接返回它。`submissionKey` 也是保存编译结果的文件夹名，所以要用不与其他模组重复、且能作为文件夹名的 key。例如，每张剧情表都有自己的提交组。

### 编译

```cs
Func<T, object> EScriptSubmission.Compile<T>(string script)
```
在提交组上调用。返回执行脚本的委托，提交组里还没有该脚本时才会编译。脚本有编译错误时抛出 `EScriptCompilationException`。

+ `T`：全局对象的类型，必须是公共类。脚本里可以直接用名称访问它的公共成员。

### 执行

```cs
// 全局对象类型
public class CustomScriptState : EScriptState {
    public int somethingy = 1000;
}

// 创建提交组
var batch = EScriptSubmission.Create("my_mod");
// 创建 runner
var runner = batch.Compile<CustomScriptState>("Debug.Log(somethingy)");
// 执行
runner(new CustomScriptState());
```

### API

```cs
void EScriptSubmission.Remove(string submissionKey)
```
删除一个提交组和它保存的脚本。

```cs
string EScriptSubmission.ListAllSubmissions()
```
返回所有已保存的提交组的 key，每行一个。

## IScriptProvider

`IScriptProvider` 是编译器本身的接口。可以用它编译整个程序集，也可以实现它来换用自己的编译器。

### 当前实现

```cs
IScriptProvider EScript.ScriptProvider { get; }
```
获取当前实现，通常是 Elin Modding Kit 里的 Roslyn 编译器。

```cs
void EScript.SetProvider(IScriptProvider provider = null)
```
设置新的实现。传入 `null` 会禁用脚本功能。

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