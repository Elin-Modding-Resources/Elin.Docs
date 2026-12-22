---
title: Scripting
author: DK
description: Compile and run C# code while the game is running.
date: 2026/6/2 19:00
tags: API/Scripting/C#
---

# Plugins.Scripting

Use the `EScript` class to compile and run C# code while the game is running. To call it from your plugin, reference `Elin/Elin_Data/Managed/Plugins.Scripting.dll`. The plugin template already does.

The compiler is [Roslyn 5.3.0](https://www.nuget.org/packages/Microsoft.CodeAnalysis.CSharp.Scripting/5.3.0), included in the built-in Elin Modding Kit. It is not ready yet in your plugin's `Awake()` and `OnStartCore()`, where `EvaluateAsCsharp` and `Compile` throw `EScriptDisabledException`. Call them in `Start()` or later. `EScript.IsScriptingAvailable` tells you whether the compiler is ready.

## Runtime Spec

+ C# language version: 14
+ Default references: all loaded game and mod assemblies
+ Default namespaces:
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

## Scripting

A script can be a single expression, top-level statements, or code with its own `using` lines and classes. The value of the last expression is the result.

::: code-group

```cs [top level statement]
var i = 100; return i << 5;
```

```cs [direct execution]
EClass._map.FindChara("putty").MakeAlly()
```

```cs [full syntax]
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

### Console

Open the in-game console from `Esc` > `Other` > `Console`, then run C# code with:
```
cs.eval <code here>
```

To run a script file, give its full path, or a path relative to the `Elin` game folder or to the `Exec` folder of an active mod. You can leave out `.cs`.
```
cs.file D:/MyScript/DoStuff.cs
cs.file exporters/DoStuff
```

### API

```cs
string EScript.EvaluateScript(string script)
```
Runs the script and returns the result as formatted text. If the script fails, the text starts with `(err)`. The script is compiled again on every call.

```cs
object EScript.EvaluateAsCsharp(this string script,
                                object globals = null,
                                string useState = null,
                                bool useCache = true,
                                bool throwOnError = false)
```
Runs the script and returns its actual return value.

+ `globals`: an object whose public fields and properties are passed to the script. Read them in the script as `Script["name"]` and cast them to their type.
+ `useState`: id of a script state, created beforehand with the console command `cs.state push <id>`. Values that scripts store in `Script["key"]` are kept in that state between calls. When omitted, the most recently pushed state is used. If no state has been pushed, or the id does not exist, each call gets a temporary state and nothing is kept.
+ `useCache`: keep the compiled script in memory, so the same script is not compiled again until the game restarts.
+ `throwOnError`: throw `EScriptCompilationException` when the script has compile errors. When `false`, compile errors still throw, but as Roslyn's `CompilationErrorException`.

```cs
// 42
var result = "(int)Script[\"count\"] * 2".EvaluateAsCsharp(new { count = 21 });
```

## Submission

`EScriptSubmission` saves compiled scripts to disk. The first compile is slow. After that, as long as the script text does not change, the saved result is loaded instead, even after a game restart.

### Batch

```cs
EScriptSubmission EScriptSubmission.Create(string submissionKey)
```

Creates a batch, or gets the existing one with the same key. `submissionKey` is also the name of the folder the compiled scripts are saved in, so use a unique key that is a valid folder name. For example, each drama sheet has its own batch.

### Compile

```cs
Func<T, object> EScriptSubmission.Compile<T>(string script)
```
Called on a batch. Returns a delegate that runs the script, compiling the script only if the batch does not have it yet. Throws `EScriptCompilationException` when the script has compile errors.

+ `T`: type of the globals object, which must be a public class. The script can use its public members directly by name.

### Execute

```cs
// globals type
public class CustomScriptState : EScriptState {
    public int somethingy = 1000;
}

// create batch
var batch = EScriptSubmission.Create("my_mod");
// create runner
var runner = batch.Compile<CustomScriptState>("Debug.Log(somethingy)");
// execute
runner(new CustomScriptState());
```

### API

```cs
void EScriptSubmission.Remove(string submissionKey)
```
Deletes a batch and its saved scripts.

```cs
string EScriptSubmission.ListAllSubmissions()
```
Returns the keys of all saved batches, one per line.

## IScriptProvider

`IScriptProvider` is the interface to the compiler itself. Use it to compile whole assemblies, or implement it to supply your own compiler.

### Current Provider

```cs
IScriptProvider EScript.ScriptProvider { get; }
```
Gets the current provider, normally the Roslyn compiler in Elin Modding Kit.

```cs
void EScript.SetProvider(IScriptProvider provider = null)
```
Sets a new provider. `null` disables scripting.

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