---
title: Translation
author: DK,OVERLORD
description: How to translate your own mod or someone else's mod.
date: 2026/7/4 00:00
tags: SourceSheet/Localization
---

# Source Sheet Translation

Source sheets contain English and Japanese columns by default, such as `name` and `name_JP`, or `aka` and `aka_JP`. Other languages are translated in a file named `SourceLocalization.json`.

Put your source sheets in the `EN` or `JP` folder. The game also accepts a mod whose only source sheet is in `CN` with Chinese in the `name` column, but other people will look for it in `EN` or `JP`.

`SourceLocalization.json` always takes priority over the sheet columns, `EN` and `JP` included. If a text is already in the json, editing `name` in the sheet has no visible effect. Edit the json as well, or delete that entry from it and restart the game to export the new text.

## Adding Translations to Your Mod

To add translations for your mod's source sheets in languages other than English and Japanese:

1. Make sure the mod is in your local `Package` folder and enabled. Workshop copies do not export automatically.
2. Switch the game to the target language. The translatable entries are exported immediately. Starting the game in that language also works.

A `SourceLocalization.json` file should now appear in your mod's `LangMod/XX` folder, where `XX` is the current language code, such as `CN` for Simplified Chinese.

Edit this `json` file to translate the source sheets. To see your changes, restart the game, or switch to another language and back.

> [!WARNING] Warning
> Check the `json` for syntax errors before you start the game, for example with the site under [Tools](#tools). If the game cannot read the file of a local mod at startup, it replaces the file with a new, untranslated one.

> [!NOTE] Tip
> For drama sheets and `dialog.xlsx`, see [this section](#drama-and-dialog).

> [!NOTE] Simplified and Traditional Chinese
> If only one of `CN` and `ZHTW` has a `SourceLocalization.json`, the game uses it for both languages and may not export the missing one. To create the missing file, click the mod in the Mod Viewer and choose **Export texts for localization**. The new file starts with the texts of the existing one.

## Providing Translations for Other Mods {#translating-other-mods}

### Publishing a Translation Patch Mod

If you want to provide translations for someone else's mod:

1. Copy the original mod into your local `Package` folder (`<ElinGamePath>/Package`, where `<ElinGamePath>` is the [folder Elin is installed in](../2_Getting%20Started/basic_mod)). If you are subscribed to it, you can click it in the Mod Viewer and choose **Convert to a local package** instead.
2. In the Mod Viewer, disable the Workshop copy and enable the local one, which has the `[Local]` prefix. The game loads only one of two mods with the same ID.
3. Restart the game in the language you want to translate into.

A `SourceLocalization.json` file should now appear in the `LangMod/XX` folder of the local copy. If a mod already translated into `CN` or `ZHTW` does not get the other file, see the note above. Edit the file to translate the source sheets.

For drama sheets and `dialog.xlsx`, see [this section](#drama-and-dialog).

After finishing the translation, you can:

- Send the translation file to the mod author.
- Publish a standalone translation patch mod that contains only `LangMod/XX/SourceLocalization.json`. **Do not include the source sheets.**

The patch has to load after the original mod. If both contain the same text for the same language, the mod that loads later is used. Declare the original mod with `loadAfter` in your `package.xml`.

For publishing a translation patch mod, see [Elin Mod Package](../2_Getting%20Started/basic_mod).

### Updating a Translation Patch Mod

When the original mod updates:

1. Replace the local copy in your `Package` folder with the latest version of the original mod.
2. Put your existing `SourceLocalization.json` back into the `LangMod/XX` folder of the local copy.
3. Start the game in that language.

The game adds new, untranslated source sheet entries to `SourceLocalization.json` and removes entries whose source rows no longer exist.

After translating the new entries, copy the file into your patch mod and update it. See [Upload & Update](../2_Getting%20Started/basic_mod#upload-update).

> [!NOTE] Tip
> New content is not added to drama sheets and `dialog.xlsx` automatically. You need to compare them and translate the new lines manually.

## Translating Drama Sheets and `dialog.xlsx` {#drama-and-dialog}

Drama sheets and `dialog.xlsx` are not source sheets and are not translated through `json`. You translate the sheets directly.

To add translations to your own mod, add a text column for each language, such as `text_CN` for Chinese. Use the Tiny Mita example mod below as a reference:

<LinkCard t="CWL Example: Tiny Mita" u="https://steamcommunity.com/sharedfiles/filedetails/?id=3396774199" i="https://raw.githubusercontent.com/gottyduke/Elin.Plugins/refs/heads/master/CwlExamples/TinyMita/preview.jpg" />

For more information, see [Chara](../10_Source%20Sheets/character) and [Drama](../10_Source%20Sheets/drama).

To translate someone else's mod:

1. Copy the original mod's drama sheets and `dialog.xlsx` into the same path under the target language folder of your patch mod. For example, `LangMod/EN/Dialog/Drama/example.xlsx` becomes `LangMod/CN/Dialog/Drama/example.xlsx`.
2. Add the column of the target language, such as `text_CN` for Chinese, and translate every line. In a drama sheet, a line without an `id` always shows `text_JP`, so give it a unique `id` first.
3. Keep all the original columns, including `text_EN` and `text_JP`. A line you have not translated shows `text_EN`, or in a drama sheet `text` if that column is filled in.

## Additional Notes

### Force Overwriting an Existing `json` File

::: details Click to expand

The game only writes `SourceLocalization.json` when entries were added or removed. To write the whole file again:

1. Put the mod into `<ElinGamePath>/Package`.
2. Make sure the mod name has the `[Local]` prefix, and make sure the mod is enabled (shown in blue).
3. Switch the game to the target language.
4. Click the mod and choose **Export texts for localization**.

<!-- This button label in Chinese / English / Japanese:
导出本地化文本
Export texts for localization
ローカライゼーション用のテキストをエキスポート -->

![](./assets/localization_export_json.png)

The game regenerates `LangMod/XX/SourceLocalization.json`.

> [!WARNING] Warning
> Loaded translations are preserved, but any edits made after the game last loaded the file are lost. Back it up first.

This does not reset entries to the text in the source sheets. To do that, exit the game, delete `SourceLocalization.json`, and start the game again.
:::

### Another Way to Translate Source Sheets

::: details Click to expand
Besides translating directly inside the `json` file as described above, you can also translate inside the source sheets first and then export the result as a `json` file.

Take `name_JP` and `name` as an example of a column group:

+ Columns with the `_JP` suffix are the Japanese columns.
+ In the same group, the column without a suffix is the English column, but it can also be used as the translation column.
+ `aka_JP` and `aka` are another such group.
+ Columns without a suffix that are not part of a group hold gameplay data. Do not translate them.

Using Chinese as the target language as an example:

1. Exit the game. If `LangMod/CN/SourceLocalization.json` exists, back it up and delete it. Otherwise its entries are kept and your translations in the sheet are not exported.
2. Copy the source sheets from `LangMod/EN` or `LangMod/JP` into `LangMod/CN`.
3. Translate the column without a suffix in each group.
4. Start the game in Chinese. It exports the translations to `LangMod/CN/SourceLocalization.json`.
5. Delete the source sheets you copied into `LangMod/CN`.

A mod only needs one copy of its source sheets, in either the `EN` or `JP` folder. A translation patch does not need any, because the original mod already contains them.

This workflow is better for manual translation in a spreadsheet. The [JSON export workflow above](#translating-other-mods) is usually better when translating with AI. If you use AI, have it produce a terminology glossary and use the same glossary for the [drama sheets and `dialog.xlsx`](#drama-and-dialog).
:::

## Tools

If you are not using a code editor, you can use [JSONLint](https://jsonlint.com/) to validate your JSON.
