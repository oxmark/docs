---
title: "oxmark: a fast Rust Markdown parser for Comark"
description: "oxmark is a CommonMark and GFM compliant Rust Markdown parser and HTML renderer with Comark components, a typed syntax tree and safe defaults."
---

# oxmark

oxmark is a Rust implementation of [Comark](https://github.com/comarkdown/comark),
Markdown with components. It parses Markdown into a typed syntax tree and
renders it to HTML, with the same syntax and the same HTML as Comark.

- **CommonMark 0.31.2**, fully compliant (652/652 spec examples).
- **GFM**: tables, strikethrough, task lists, extended autolinks and the raw
  HTML tag filter, on by default and each one can be turned off.
- **Comark**: block and inline components, spans, attributes, YAML frontmatter,
  GFM alerts, raw HTML parsed into elements, heading ids and footnotes. 259 of
  Comark's 260 runnable SPEC examples pass; the last one is a
  [deliberate difference](/migrate/comark#differences).
- **Safe HTML** by default for untrusted input ([security](/rust/security)).
- Optional **code highlighting** (oxlight) and **Mermaid diagrams** (oxmaid)
  ([guide](/rust/highlighting-and-mermaid)).
- **Streaming** previews for AI output ([guide](/rust/streaming)).
- Linear-time parsing on hostile input, bounded nesting, no `unsafe` code, no
  runtime dependencies without the optional features.

```sh
cargo add oxmark
```

## Markdown to HTML

```rust
let html = oxmark::to_html("Hello *world*!");
assert_eq!(html, "<p>Hello <em>world</em>!</p>\n");
```

`to_html` uses the default options. To choose the syntax and the rendering, use
`to_html_with`:

```rust
let options = oxmark::Options { footnotes: true, ..Default::default() };
let html = oxmark::to_html_with(
    "Text[^1].\n\n[^1]: The note.",
    &options,
    &oxmark::HtmlOptions::default(),
);
```

## Options

Options are split in two.

`oxmark::Options` selects the syntax extensions. `Options::default()` follows
Comark's defaults: GFM, heading ids, components, attributes, frontmatter and
alerts on; footnotes and nested heading ids off. Two presets start from
something else:

| Preset | Syntax |
| --- | --- |
| `Options::default()` | Comark |
| `Options::gfm()` | GitHub Flavored Markdown |
| `Options::commonmark()` | Strict CommonMark |

Each extension is a public `bool` field: `tables`, `strikethrough`,
`tasklists`, `autolinks`, `heading_ids`, `nested_heading_ids`, `footnotes`,
`components`, `attributes`, `frontmatter`, `alerts` and `html`.

`oxmark::HtmlOptions` controls rendering:

| Field | Purpose | Default |
| --- | --- | --- |
| `style` | `HtmlStyle::Comark` or `HtmlStyle::CommonMark` output | `Comark` |
| `raw_html` | What to do with raw HTML when `Options::html` is off: `Escape`, `Omit` or `Allow` | `Escape` |
| `sanitize` | Comark's security rules on attributes and elements | `true` |
| `dangerous_urls` | Keep `javascript:` and similar URLs | `false` |
| `tagfilter` | GFM tag filter | `true` |
| `unwrap` | Drop the `<p>` of a component holding a single paragraph | `true` |
| `highlight` | Code highlighting with oxlight (`highlight` feature) | `None` |
| `mermaid` | How to render Mermaid fences | `Mermaid::Off` |

`HtmlOptions::trusted()` turns every protection off, and
`HtmlOptions::commonmark_trusted()` matches the CommonMark reference output.
Only use them with input you trust.

### Comark and CommonMark HTML

The default `HtmlStyle::Comark` writes what Comark writes: a component with a
single paragraph loses its `<p>`, list items keep theirs, code blocks carry
`data-language`, `data-filename` and `data-meta`, and void tags have no slash.
`HtmlStyle::CommonMark` gives the reference CommonMark output instead.

## Working on the tree

`oxmark::parse` returns a typed `Document` that borrows text from the input
whenever possible. Render it later with `render_html`:

```rust
use oxmark::ast::{Block, Inline};

let doc = oxmark::parse("# Title\n\nSome `code`.");
match &doc.children[0] {
    Block::Heading(h) => assert_eq!(h.level, 1),
    _ => unreachable!(),
}
let html = oxmark::render_html(&doc, &oxmark::HtmlOptions::default());
```

The document also gives the data a page needs around the HTML:

- `doc.frontmatter_json()` returns the frontmatter as JSON, like Comark's `data`.
- `doc.headings()` lists the top-level headings with their level, id and plain
  text, for a table of contents.

## WebAssembly

The core and the `mermaid` feature compile for `wasm32-unknown-unknown` and
`wasm32-wasip1`. The `highlight` feature needs Oniguruma, a C library: the
[npm package](/js/) builds it for `wasm32-unknown-unknown` with the few C
library functions it needs, and ships all three cores in one module.

## API reference

The full API is on [docs.rs/oxmark](https://docs.rs/oxmark). The source is on
[GitHub](https://github.com/oxmark/oxmark).
