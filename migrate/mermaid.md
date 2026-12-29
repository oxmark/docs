---
title: "Migrate from Mermaid and mermaid-cli to oxmaid"
description: "Render Mermaid diagrams to SVG on the server without a browser or mermaid-cli: oxmaid writes the same SVG, 3 to 8 times faster than Mermaid 13 and 30 to 73 times faster than Mermaid 12."
---

# Migrate from Mermaid

Up to version 12, Mermaid draws diagrams in the browser: it needs a DOM to
measure text. To get SVG on a server, projects usually run
[mermaid-cli](https://github.com/mermaid-js/mermaid-cli), which starts a
headless Chromium. Mermaid 13 also renders in Node.js. oxmaid writes the same
SVG as Mermaid 13 from Rust, with no browser and no JavaScript.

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
(`config:`) and `%%{init}%%` directives. oxmaid follows Mermaid 13's defaults:
the `default` theme, with the Neo look, and the `layered` layout. Mermaid 13
ignores `look`: `theme: classic` gives the default theme of Mermaid 12. For
Mermaid 12's exact output, see [Mermaid 12](/rust/oxmaid#mermaid-12).

| Mermaid | oxmaid |
| --- | --- |
| `mermaid.render(id, text)` | `oxmaid::render_with(text, &RenderOptions { id_prefix, .. })` |
| `mermaid.parse(text)` | `oxmaid::parse_with(text, &RenderOptions)` |
| `mermaid.detectType(text)` | `oxmaid::detect(text)` |
| `maxTextSize` | `RenderOptions::max_text_size` |
| `maxEdges` | `RenderOptions::max_edges` (a tenth of it, and 500 at least, for ELK and swimlane layouts) |
| Front matter and `%%{init}%%` | The same |

## In Markdown

If your Markdown goes through Comark or oxmark, set `HtmlOptions::mermaid` to
`Mermaid::Svg` and every `mermaid` fence becomes an inline SVG, in the markup of
Comark's `Mermaid` component. In PHP, it is the default. See
[Highlighting and Mermaid](/rust/highlighting-and-mermaid#mermaid-diagrams).

## Differences

oxmaid targets Mermaid **13.0.0**, with the layouts and the hand-drawn look of
`@mermaid-js/mermaid-max`. All 2,617 cases of its test corpus give the same SVG
byte for byte; see [Conformance](/rust/oxmaid-conformance). Known differences:

- ZenUML diagrams are drawn as with Mermaid 12;
- `c4-beta`, YAML diagrams and text output are not ported yet;
- warnings are not reported.

## What you gain

No browser to start, and faster renders, comparing each version with its own
renderer in oxmaid:

- **30 to 73 times faster than Mermaid 12** in Chromium, before counting the
  browser start, with `RenderOptions::mermaid12()`;
- **3 to 8 times faster than Mermaid 13** in Node.js, with the default options.

See the [benchmarks](/guide/benchmarks#oxmaid-against-mermaid).
