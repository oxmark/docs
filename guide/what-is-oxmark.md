---
title: "What is Oxmark? Rust ports of Comark, Shiki and Mermaid"
description: "Oxmark is a family of Rust libraries that render Markdown, highlight code and draw Mermaid diagrams with the same HTML and SVG as Comark, Shiki and Mermaid."
---

# What is Oxmark?

Oxmark is a family of Rust libraries that turn Markdown into HTML pages, with
highlighted code and diagrams, on the server and without JavaScript. Each
library is a faithful port of a well-known JavaScript project, checked against
that project's own test suite, and built for speed.

| Library | Port of | What it does | Crate |
| --- | --- | --- | --- |
| [oxmark](/rust/oxmark) | [Comark](https://github.com/comarkdown/comark) | Markdown with components to HTML or a typed syntax tree | [`oxmark`](https://crates.io/crates/oxmark) |
| [oxlight](/rust/oxlight) | [Shiki](https://shiki.style) | Syntax highlighting with TextMate grammars and VS Code themes | [`oxlight`](https://crates.io/crates/oxlight) |
| [oxmaid](/rust/oxmaid) | [Mermaid](https://mermaid.js.org) 13 | Text-to-diagram rendering to SVG | [`oxmaid`](https://crates.io/crates/oxmaid) |

The three crates work alone or together: oxmark plugs in oxlight and oxmaid
through two optional Cargo features, and renders code blocks and Mermaid fences
in the same markup as Comark's plugins.

Bindings for other languages are built on top of these cores, in their own
repositories:

| Package | Language | What it is |
| --- | --- | --- |
| [`oxmark/oxmark`](/php/library) | PHP | Composer library with a typed API (`Oxmark\Oxmark`, `Renderer`, `RenderOptions`) |
| [`oxmark/oxmark-php-ext`](/php/extension) | PHP | Native extension (`ext-oxmark`), installed with PIE |
| [`@oxmark/oxmark`](/js/) | JavaScript, TypeScript | npm package: the three cores compiled to WebAssembly, for Node.js, Deno, Bun and browsers |

## Why a port?

Comark, Shiki and Mermaid are excellent, but they run in JavaScript, and Mermaid
needs a browser to measure text. A Rust, PHP or Python backend that renders
Markdown documentation, blog posts or AI chat output has to run Node, or a
headless Chromium, next to it.

Oxmark gives the same output from a native library:

- **Same output.** oxmark follows Comark's syntax and HTML; oxlight writes the
  same HTML as Shiki; oxmaid writes the same SVG as Mermaid 13 for all
  2,617 of Mermaid's own test cases. A page rendered with Oxmark looks the same
  as one rendered with the originals, and styles written for them keep working.
- **Faster.** 15 to 22 times faster than Comark, 5 to 13 times faster than
  Shiki. Diagrams draw 3 to 8 times faster than Mermaid 13 in Node.js and, with
  oxmaid's Mermaid 12 renderer, 30 to 73 times faster than Mermaid 12 in
  Chromium. See the [benchmarks](/guide/benchmarks).
- **Safe.** The HTML is sanitized by default, parsing is linear on hostile
  input, nesting is bounded, and the cores have no `unsafe` code.
- **Portable.** The three cores run in WebAssembly through the npm package; the
  PHP extension ships prebuilt binaries for Linux and macOS.

## Where to go next

- [Getting started](/guide/getting-started): install the library for your language.
- Every guide for [Rust](/rust/), [PHP](/php/) and [JavaScript](/js/).
- [Migrate](/migrate/): move an existing project from Comark, Shiki,
  Mermaid, league/commonmark or Parsedown.
- API reference: [oxmark](https://docs.rs/oxmark), [oxlight](https://docs.rs/oxlight)
  and [oxmaid](https://docs.rs/oxmaid) on docs.rs.

## License

Every Oxmark library is released under the Apache-2.0 license. The ports keep
the notices of the MIT-licensed projects they translate code from (Comark,
Shiki, vscode-textmate, Mermaid); see each repository's `NOTICE` and `LICENSE`
files.
