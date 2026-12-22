---
title: Contributing Guidelines
author: DK
description: How to write articles for this wiki and submit them.
date: 2024/11/26 11:00
tags: Wiki
---

# Contributing Guidelines

You can contribute guides, write-ups, notes, modding ideas, learning experiences, or anything else you find worth sharing with the community.

The wiki is built with [VitePress](https://github.com/vuejs/vitepress) and hosted under Elin Modding Resources using GitHub Pages. To contribute, you need a GitHub account.

<LinkCard t="Elin Modding Resources" u="https://github.com/Elin-Modding-Resources"/>

Articles are written in Markdown, HTML, or a combination of both.

## Setup Wiki Dev Environment

The dev environment lets you preview your pages locally before submitting them. If you don't need the preview, you only need Git or GitHub Desktop and a code editor: [clone the wiki](#clone-the-wiki), then skip to [Wiki Layout](#wiki-layout).

### Install Tools

Install these tools on your PC:
+ [Git](https://git-scm.com/downloads) or [GitHub Desktop](https://desktop.github.com/download/)
+ [Node.js](https://nodejs.org/en) 20.19 or later 20.x, or 22.12 and above
+ [pnpm](https://pnpm.io/installation)
+ A code editor, like [Visual Studio Code](https://code.visualstudio.com/)

### GitHub Codespace

Instead of installing the tools above, you can use GitHub Codespace, an online dev environment that comes with all of them. Each free GitHub account includes 120 core-hours per month, about 60 hours of use on the default 2-core machine.

::: details One Click Setup
Go to the [wiki's repository page](https://github.com/Elin-Modding-Resources/Elin.Docs), and start your codespace.
![codespace](./assets/codespace_click.png)
:::

### Clone the Wiki

Skip this step if you are using a GitHub Codespace. If you don't have write access, GitHub links the codespace to your own fork when you commit; if the terminal asks you to confirm, enter `y`.

If you don't have write access to the wiki repository, open its [GitHub page](https://github.com/Elin-Modding-Resources/Elin.Docs) and click `Fork` to create your own copy first.

Then clone the repository with GitHub Desktop, or with Git in a terminal. If you forked it, replace `Elin-Modding-Resources` in the URL with your GitHub username:
```ps
git clone https://github.com/Elin-Modding-Resources/Elin.Docs.git
```

### Install Dependencies

In the repository's root directory, install the dependencies with `pnpm`:
```ps
pnpm i
```

### Start Local Site

Start the local site in dev mode:
```ps
pnpm docs:dev
```

Open the address printed in the terminal to view the site. The page refreshes each time you save (`Ctrl+S`) a file. The sidebar does not: after adding an article, changing its title or date, or editing `meta.json`, restart the local site to see the change there.

To stop the local site, focus on the terminal and press `Ctrl+C`.

## Wiki Layout

+ `.github`
+ `.vitepress`
+ `articles` (English content)
+ `diff`
+ `public`
+ `zh/articles` (Chinese content)
+ `ja/articles` (Japanese content)
+ `<other files>`

To write articles, you only need the `articles`, `zh/articles`, and `ja/articles` folders. The other folders are for the site itself, such as styles, Vue components, and site configs.

### Multi-Language Support

Each language has its own folder:
* `articles` is for **English**, the default language.
* `zh/articles` is for **Simplified Chinese** (简体中文).
* `ja/articles` is for **Japanese** (日本語).

Every `.md` article and every file in `assets` must exist in all three folders, with the same file name and directory structure. Otherwise, readers cannot switch that page to the missing language.

When you create a new article, copy all your new files to the corresponding paths in the other two folders, even if the translation is not yet complete.

### Category

Folders directly under `articles` are the categories shown in the sidebar on the left. They are named `number_name`, such as `1_About Wiki`, and the number sets their sorting order. A folder without an underscore (`_`) in its name does not show up in the sidebar.

Place your article in the category that fits it. If none does, create a new folder. By default, the sidebar shows the folder name without the number, so `1_About Wiki` appears as `About Wiki`. To show a translated name, add an entry to `meta.json` in that language's `articles` folder. Use the full folder name as the key and put the name in the `text` field, such as `"1_About Wiki": { "text": "About Wiki" }`.

To create a subcategory, create a folder inside a category folder and place articles in it. Subcategories do not need a number prefix. Their translated names go in the `items` field of the category's entry in `meta.json`.

For example:

```txt
articles/
├─ 1_About Wiki/  (category)
│  ├─ assets/
│  ├─ contributing.md
│  └─ external_guides.md
├─ 2_Getting Started/  (category)
│  ├─ Script Mods/  (subcategory)
│  │  ├─ assets/
│  │  ├─ script_mod.md
│  │  └─ ...
│  ├─ assets/
│  ├─ basic_mod.md
│  └─ ...
├─ 5_Elin API/  (category)
├─ 10_Source Sheets/  (category)
├─ ...
└─ meta.json
```

### Article

Each article is a Markdown file (`.md`). To write a new article, create a file with the `.md` extension in the category folder. Put its images in the `assets` folder next to it.

### Frontmatter

Frontmatter is the article's metadata. Write it at the very beginning of the file, as `key: value` pairs surrounded by triple dashes (`---`). This page's frontmatter looks like this:
```md
---
title: Contributing Guidelines
author: DK
description: How to write articles for this wiki and submit them.
date: 2024/11/26 11:00
tags: Wiki
---

# Contributing Guidelines
... normal content continues
```

`title` is the name shown in the sidebar, and `description` is the summary shown in the article list on the home page. `date` sets the order of articles within a category, from oldest to newest.

You can assign multiple `tags` to one article by separating them with a forward slash (`/`):
```md
tags: Hello/Just a Thought/Okay
```

They are displayed like this:  
<span class="elin-tag mr-1.5" v-for="(tag, index) in ['Hello', 'Just a Thought', 'Okay']" :key="index">{{ tag }}</span>

### Formatting & Snippets

Common Markdown and HTML syntax includes:
```md
*italic*
**bold**
<u>underline</u>
~~strikethrough~~
[url text](https://google.com)
![img caption](./assets/image_name.png)
![img caption](https://image_url)
```

To write code snippets, use triple backtick blocks (\`\`\`), and add the language name after the opening backticks for syntax highlighting:

<<< ./assets/code_block.md#snippet

VitePress supports more formatting, such as tip blocks and tables:

<LinkCard t="VitePress Markdown Extension" u="https://vitepress.dev/guide/markdown#markdown-extensions"/>

## Upload the Article

1. If you set up the dev environment, run `pnpm docs:build` to check that the site builds without errors. Links to pages that don't exist also cause an error.
2. Commit your changes and push them with Git or GitHub Desktop.
3. If you are working on a fork or your own branch, open a pull request (a request to merge your changes) to the `master` branch of the wiki repository.

Once your changes are in `master`, the wiki automatically builds itself and serves the latest content.

If you run into any problem with the wiki, reach me @freshcloth on Elona Discord or via GitHub.
