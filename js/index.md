---
title: "JavaScript and TypeScript: Markdown in WebAssembly"
description: "@oxmark/oxmark renders Comark Markdown in Node.js, Deno, Bun and browsers with WebAssembly, with Shiki-compatible highlighting and Mermaid SVG."
---

# JavaScript and TypeScript

`@oxmark/oxmark` brings Oxmark to JavaScript. It compiles the three Rust cores,
[oxmark](/rust/oxmark) (the parser), [oxlight](/rust/oxlight) (Shiki-compatible
highlighting) and [oxmaid](/rust/oxmaid) (Mermaid diagrams as SVG), into one
WebAssembly module, with typed entry points for Node.js, Deno, Bun and
browsers.

```sh
npm install @oxmark/oxmark
```

Node.js 22 or later is required since 0.4.0.

## Render Markdown

In Node.js, Deno and Bun, the module loads when it is imported, and code blocks
are highlighted with Shiki's grammars out of the box:

```ts
import { render, toHtml } from "@oxmark/oxmark";

toHtml("# Hello *world*");
// <h1 id="hello-world">Hello <em>world</em></h1>

const page = render(markdown, { footnotes: true });
page.html;        // string
page.frontmatter; // the YAML front matter as an object, or null
page.headings;    // [{ level: 1, id: "hello-world", text: "Hello world" }, ...]
```

| Function | Returns |
| --- | --- |
| `toHtml(markdown, options?)` | The HTML |
| `render(markdown, options?)` | `{ html, frontmatter, headings }`: the HTML, the front matter as an object (or `null`), and the top-level headings for a table of contents |

## In the browser

Call `init()` once before rendering. Bundlers such as Vite and webpack find the
`.wasm` file next to the entry point; pass a URL, a `Response` or the bytes to
load it from elsewhere. Highlighting is opt-in in the browser, because the
grammar pack weighs 1.3 MB:

```ts
import { init, loadBundledHighlighter, toHtml } from "@oxmark/oxmark";

await init();
const highlighter = await loadBundledHighlighter(); // fetches @oxmark/oxmark/grammars.bin
toHtml(markdown, { highlighter });
```

The same code runs in Node.js, where `init()` does nothing and
`loadBundledHighlighter()` returns the shared highlighter.

## In a bundled server

When you bundle a Node.js server, keep `@oxmark/oxmark` external (esbuild:
`--external:@oxmark/oxmark`): at run time it reads its `.wasm` file and its
grammars from the package's directory, and esbuild and Rollup do not copy them.

## Options

| Option | Values | Default |
| --- | --- | --- |
| `preset` | `"comark"`, `"gfm"`, `"commonmark"`: the syntax extensions to start from | `"comark"` |
| `tables`, `strikethrough`, `tasklists`, `autolinks`, `headingIds`, `nestedHeadingIds`, `footnotes`, `components`, `attributes`, `frontmatter`, `alerts`, `html` | `boolean`: turn one syntax extension on or off | from the preset; `footnotes` and `nestedHeadingIds` are off in `"comark"` |
| `style` | `"comark"` or `"commonmark"` HTML | `"comark"` |
| `rawHtml` | `"escape"`, `"omit"` or `"allow"` raw HTML, when `html` is off | `"escape"` |
| `sanitize`, `tagfilter`, `unwrap` | `boolean` | `true` |
| `dangerousUrls` | `boolean`: keep `javascript:` and similar URLs | `false` |
| `mermaid` | `"svg"` (inline SVG), `"component"` (Comark's `<mermaid>` element) or `"off"` (code block) | `"svg"` |
| `idPrefix` | Prefix of the Mermaid SVG ids, 1 to 64 ASCII letters, digits, `-` or `_`, starting with a letter | derived from the Markdown |
| `highlighter` | a `Highlighter`, or `false` for none | the bundled grammars in Node.js, none in browsers |
| `transformers` | names of `@shikijs/transformers`, see [Transformers](#transformers) (0.2.0 and later) | `[]` |

Unknown options and wrong types throw a `TypeError`, so that a typo does not
fall back to a default silently.

::: warning
Only turn off `sanitize`, or turn on `dangerousUrls` or `rawHtml: "allow"`, for
trusted Markdown. See [Security](/rust/security).
:::

Mermaid SVG ids are derived from the Markdown, so the same document always
renders the same HTML. Pass `idPrefix` when the same document appears twice on
a page.

## Highlighting

Code blocks are highlighted with the GitHub light and dark themes, as Comark's
Shiki plugin does: the HTML carries both, and the dark colors are CSS variables
(`--shiki-dark`). Unknown languages render as plain code blocks.

- `bundledHighlighter()` (Node.js) and `loadBundledHighlighter(url?)`
  (everywhere) give a highlighter over Shiki's grammars (`tm-grammars` 1.31.0,
  about 250 languages and their aliases). A grammar is decompressed and
  compiled the first time a document uses it, then reused.
- `new Highlighter()` starts empty: add TextMate grammars as JSON with
  `highlighter.loadLanguage(json)`, which returns the names the grammar is
  known by. This keeps the download small in a browser that only needs a few
  languages.

```ts
import { Highlighter, init, toHtml } from "@oxmark/oxmark";

await init();
const highlighter = new Highlighter();
highlighter.loadLanguage(await (await fetch("/grammars/rust.json")).text());
toHtml(markdown, { highlighter });
```

A `Highlighter` lives in WebAssembly memory: create it once and reuse it.

## Transformers

`transformers` applies the transformers of `@shikijs/transformers` to
highlighted code blocks, in order, like Comark's `transformers` option. Pass
their names (with or without the `@shikijs/transformers:` prefix):

```ts
toHtml(markdown, { transformers: ["notation-diff", "notation-focus", "render-line-number"] });
```

| Name | Effect |
| --- | --- |
| `notation-diff` | `// [!code ++]`, `// [!code --]` |
| `notation-highlight` | `// [!code highlight]`, `// [!code hl:3]` |
| `notation-highlight-word` | `// [!code word:Hello]` |
| `notation-focus` | `// [!code focus]` |
| `notation-error-level` | `// [!code error]`, `warning`, `info` |
| `render-whitespace` | spaces and tabs as `.space` / `.tab` spans |
| `render-indent-guides` | indentation as `.indent` spans (`{indent:4}` in the info string) |
| `render-line-number` | `<span class="line-number">1</span>` in each line |
| `meta-highlight` | `{1,3-5}` in the info string |
| `meta-word-highlight` | `/Hello/` in the info string |
| `remove-comments` | removes comments |
| `remove-line-break` | removes the line breaks, for `.line { display: block }` |
| `remove-notation-escape` | `[\!code ...]` shows as `[!code ...]` |
| `style-to-class` | `__shiki_` classes instead of styles, CSS from `highlighter.styleToClassCss()` |

They run with their default options and the HTML matches Comark with
`@comark/plugin-shiki`, except that `remove-comments` works (Comark leaves the
block unhighlighted because it does not ask Shiki for scopes). Style the classes
as the [Shiki documentation](https://shiki.style/packages/transformers) shows.
`style-to-class` keeps its classes in the highlighter: `styleToClassCss()`
returns the CSS of all the classes made so far, and `clearStyleToClass()`
forgets them. Custom transformers are not supported.

## Performance

On 454 KB of real-world READMEs, `@oxmark/oxmark` renders **9 times faster
than Comark** with the same Comark defaults, and 12 times faster with the GFM
preset. Median of the runs, Node.js 22, 4 vCPU cloud container, 2026-12-12:

| Input | oxmark, Comark defaults | oxmark, GFM preset | Comark 0.10 (`@comark/html`) |
| --- | ---: | ---: | ---: |
| READMEs, 454 KB | 15.2 ms | 11.4 ms | 136 ms |
| Short document (114 bytes) ×1000 | 7.9 ms | 8.0 ms | 60 ms |

Since 0.2.0, the package highlights with oxlight 0.2 or later, which replaces
Oniguruma with ferroni: 290 KB of TypeScript in fences takes 83 ms, against
331 ms for `@comark/plugin-shiki` 0.10 (4 times faster) and 537 ms for the
0.1.0 package.

Comark renders Mermaid on the client with Mermaid itself; `@oxmark/oxmark`
renders the SVG during the conversion, without a browser.

## Source

[github.com/oxmark/oxmark-js](https://github.com/oxmark/oxmark-js), published on
npm as [`@oxmark/oxmark`](https://www.npmjs.com/package/@oxmark/oxmark).
