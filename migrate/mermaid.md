---
title: "Migrate from Mermaid and mermaid-cli to oxmaid"
description: "Render Mermaid diagrams to SVG on the server without a browser or mermaid-cli: oxmaid writes the same SVG as Mermaid 12.4, 30 to 73 times faster."
---

# Migrate from Mermaid

Mermaid draws diagrams in the browser: it needs a DOM to measure text. To get
SVG on a server, projects usually run
[mermaid-cli](https://github.com/mermaid-js/mermaid-cli), which starts a
headless Chromium. oxmaid writes the same SVG from Rust, with no browser.

## From the browser

With Mermaid:

```js
import mermaid from 'mermaid'

mermaid.initialize({ startOnLoad: false })
const { svg } = await mermaid.render('diagram-1', source)
element.innerHTML = svg
```

With oxmaid, render on the server and send the SVG with the page:

```rust
let options = oxmaid::RenderOptions {
    id_prefix: "diagram-1".into(),
    ..Default::default()
};
let svg = oxmaid::render_with(source, &options)?;
```

Your visitors no longer download Mermaid (several hundred kilobytes of
JavaScript), and the diagram is visible before any script runs.

## From mermaid-cli

```sh
mmdc -i diagram.mmd -o diagram.svg
```

becomes a call to `oxmaid::render`, or, from an oxmaid checkout:

```sh
cargo run --release --example render -- diagram.mmd > diagram.svg
```

## Configuration

Configuration in the diagram source works as in Mermaid: YAML front matter
(`config:`) and `%%{init}%%` directives. oxmaid follows Mermaid 12's defaults:
the `neo` look, the `redux-color` theme and the ELK layout for flowcharts;
`look: classic` gives the previous look.

| Mermaid | oxmaid |
| --- | --- |
| `mermaid.render(id, text)` | `oxmaid::render_with(text, &RenderOptions { id_prefix, .. })` |
| `mermaid.parse(text)` | `oxmaid::parse(text)` |
| `mermaid.detectType(text)` | `oxmaid::detect(text)` |
| `maxTextSize` | `RenderOptions::max_text_size` |
| `maxEdges` | `RenderOptions::max_edges` (applied to every graph-like diagram) |
| Front matter and `%%{init}%%` | The same |

## In Markdown

If your Markdown goes through Comark or oxmark, set `HtmlOptions::mermaid` to
`Mermaid::Svg` and every `mermaid` fence becomes an inline SVG, in the markup of
Comark's `Mermaid` component. In PHP, it is the default. See
[Highlighting and Mermaid](/rust/highlighting-and-mermaid#mermaid-diagrams).

## Differences

oxmaid targets Mermaid **12.4.1**, including its `layered` and `grid` layouts. Most of Mermaid's own end-to-end cases give
the same SVG byte for byte; the [conformance table](/rust/oxmaid-conformance)
shows, per diagram type, how many still differ. Known differences:

- placement, edge routing and text wrapping on the cases counted as gaps;
- icons depend on built-in assets and the fonts available to the SVG viewer;
- `themeCSS` is ignored for sequence diagrams;
- the hand-drawn look uses fixed rough.js control points instead of random
  ones.

## What you gain

30 to 73 times faster than Mermaid in Chromium, before counting the browser
start. See the [benchmarks](/guide/benchmarks#oxmaid-against-mermaid).
