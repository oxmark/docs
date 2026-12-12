---
title: "Migrate from Comark to Oxmark"
description: "Move a Comark renderer to Rust, PHP or WebAssembly with Oxmark: same syntax, same HTML, function and plugin mapping, and the few deliberate differences."
---

# Migrate from Comark

oxmark parses the same syntax as [Comark](https://github.com/comarkdown/comark)
and writes the same HTML. Moving a renderer from Node.js to Rust or PHP is
mostly a matter of replacing function calls. To stay in JavaScript, the
[npm package](/js/) runs the same engine in WebAssembly, 9 times faster than
Comark: `toHtml(md)` replaces `await renderHtml(md)`. Styles, components written for
Comark's output, and existing content keep working.

## Function calls

| Comark (JavaScript) | oxmark (Rust) | PHP |
| --- | --- | --- |
| `await renderHtml(md)` (`@comark/html`) | `oxmark::to_html(md)` | `Oxmark::render($md)->html` |
| `createHtmlRenderer(options)` | `oxmark::to_html_with(md, &options, &html_options)` | `new Renderer(new RenderOptions(...))` |
| `await parseMarkdown(md)` | `oxmark::parse(md)` (a typed Rust tree) | not exposed |
| `doc.frontmatter` | `doc.frontmatter_json()` | `$page->frontmatter()` |
| `toc` plugin | `doc.headings()` | `$page->headings` |
| `autoClose` and streaming parsing | `oxmark::StreamParser` | not exposed |

The tree returned by `oxmark::parse` is a set of Rust types (`oxmark::ast`), not
Comark's JSON tree: walk it with `match` instead of reading arrays.

## Plugins

| Comark plugin | oxmark |
| --- | --- |
| Components, attributes, frontmatter, alerts, task lists, headings | Built in, on by default (`Options::default()`) |
| `comark/plugins/footnotes` | `Options { footnotes: true, .. }`, or `footnotes: true` in PHP |
| `comark/plugins/security` | Built in and **on by default** (`HtmlOptions::sanitize`) |
| `@comark/plugin-shiki` | The `highlight` feature with [oxlight](/rust/oxlight); built into the PHP extension and the npm package |
| `transformers` option with `@shikijs/transformers` (code annotations) | `Highlight::transformers` ([guide](/rust/highlighting-and-mermaid#code-annotations)), or `RenderOptions::transformers` in PHP ([guide](/php/library#code-annotations)) |
| Mermaid plugin | `HtmlOptions::mermaid`: `Mermaid::Component` for Comark's `<mermaid>` element, or `Mermaid::Svg` to draw the SVG on the server with [oxmaid](/rust/oxmaid) |
| `linkify` | GFM extended autolinks (`Options::autolinks`, on by default) |

Other Comark plugins (emoji, breaks, external links, summary...) and custom
plugins written with `defineComarkPlugin` have no equivalent. Process the tree
from `oxmark::parse`, or the HTML, instead.

## Highlighting

With Comark:

```js
import { createHtmlRenderer } from '@comark/html'
import shiki from '@comark/plugin-shiki'
import rust from '@shikijs/langs/rust'
import githubLight from '@shikijs/themes/github-light'
import githubDark from '@shikijs/themes/github-dark'

const render = createHtmlRenderer({
  plugins: [shiki({ languages: [rust], themes: { light: githubLight, dark: githubDark } })],
})
const html = await render(markdown)
```

With oxmark, load the same JSON grammars and themes into an oxlight
`Highlighter`:

```rust
let mut highlighter = oxmark::oxlight::Highlighter::new();
highlighter.load_language_json(&std::fs::read_to_string("rust.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-light.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-dark.json")?)?;

let options = oxmark::HtmlOptions {
    highlight: Some(oxmark::Highlight::new(&highlighter).themes("github-light", "github-dark")),
    ..Default::default()
};
let html = oxmark::to_html_with(markdown, &oxmark::Options::default(), &options);
```

In PHP, nothing to do: code blocks are highlighted with the GitHub themes by
default.

## Differences

oxmark passes 259 of Comark's 260 runnable SPEC examples. The differences are
deliberate:

- Components and HTML elements that can run code or load content (`script`,
  `iframe`, `style`, `object`...) are dropped with their content, even where
  Comark's security plugin would keep them.
- In text, `&` is escaped wherever a browser could read a character reference,
  so `\&amp;` shows `&amp;` as written.
- Footnote definitions hold inline Markdown (Comark keeps them as plain text), a
  footnote referenced several times gets unique ids (`fnref-a`, `fnref-a-2`),
  and heading text is not NFC-normalized before computing its id.
- A Mermaid fence inside a component is kept (Comark drops it).

The security rules are on by default: if you relied on Comark keeping event
handlers or `javascript:` URLs for trusted content, use
`HtmlOptions::trusted()` (Rust) or `sanitize: false` (PHP) for that content
only.

## What you gain

15 to 22 times faster rendering, 6.5 times faster with highlighting, server-side
Mermaid SVG, and no Node.js process next to your Rust or PHP application. See
the [benchmarks](/guide/benchmarks#oxmark-against-comark).
