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

## Performance

On 527 KB of real-world READMEs, `@oxmark/oxmark` renders **10 times faster
than Comark** with the same Comark defaults, and 14 times faster with the GFM
preset. Median of the runs, Node.js 22, 4 vCPU cloud container:

| Input | oxmark, Comark defaults | oxmark, GFM preset | Comark 0.10 (`@comark/html`) |
| --- | ---: | ---: | ---: |
| READMEs, 527 KB | 18.9 ms | 14.3 ms | 198 ms |
| Short document (114 bytes) ×1000 | 12.0 ms | 11.3 ms | 84 ms |

Highlighting is slower than Shiki's for now: 290 KB of TypeScript in fences
takes 565 ms against 375 ms for `@comark/plugin-shiki` 0.10. Oniguruma, the
regex engine of TextMate grammars, runs in WebAssembly here, while Shiki
compiles the grammars to JavaScript regular expressions that V8 optimizes.
Natively, oxlight is 2.3 to 4.1 times faster than Shiki.

Comark renders Mermaid on the client with Mermaid itself; `@oxmark/oxmark`
renders the SVG during the conversion, without a browser.

## Source

[github.com/oxmark/oxmark-js](https://github.com/oxmark/oxmark-js), published on
npm as [`@oxmark/oxmark`](https://www.npmjs.com/package/@oxmark/oxmark).
