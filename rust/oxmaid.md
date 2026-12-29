---
title: "oxmaid: Mermaid diagrams to SVG in Rust"
description: "oxmaid is a Rust port of Mermaid 13 that renders flowcharts, sequence, class, state, ER, Gantt and 30 other diagram types to SVG without a browser."
---

# oxmaid

oxmaid is a Rust port of [Mermaid](https://mermaid.js.org), the text-to-diagram
library. It turns Mermaid source into SVG, or into [text](#text-output) for a
terminal, without a browser, a DOM or JavaScript, and renders like **Mermaid 13.0.0**, whose default theme draws
every diagram type in the Neo look. Mermaid 12.4.1 is [an option](#mermaid-12).

```sh
cargo add oxmaid
```

## Render a diagram

```rust
let svg = oxmaid::render(r#"
flowchart LR
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Ship it]
    B -->|No| D[Debug] --> B
"#)?;
```

| Function | Returns |
| --- | --- |
| `oxmaid::render(src)` | The SVG, with the default options |
| `oxmaid::render_with(src, &RenderOptions)` | The SVG, with your options |
| `oxmaid::render_text(src)` | The diagram [drawn as text](#text-output) |
| `oxmaid::render_text_with(src, &TextOptions, &RenderOptions)` | The text, with your options |
| `oxmaid::parse_with(src, &RenderOptions)` | A `Diagram`, to render later with `to_svg` |
| `oxmaid::parse(src)` | Mermaid 12's typed model, for tools that need it |
| `oxmaid::detect(src)` | The diagram kind, from the header |

Errors carry a kind, a line and a column (`Error::kind()`, `line()`,
`column()`, `message()`).

Diagram configuration works as in Mermaid: YAML front matter and
`%%{init}%%` directives. For example, Mermaid 12's default theme:

```
---
config:
  theme: classic
---
flowchart LR
  A --> B
```

Mermaid 13 has no `look` setting, and ignores the one of Mermaid 12: the theme
carries the look.

| Theme | Look |
| --- | --- |
| `default`, `dark` | Neo shapes, indigo nodes and a color palette |
| `redux`, `redux-dark`, `redux-color`, `redux-dark-color` | Neo shapes, monochrome or in color |
| `neo`, `neo-dark` | Neo shapes, gradient outlines |
| `classic`, `classic-dark` | Mermaid 12's `default` and `dark` themes |
| `neutral`, `forest`, `base` | Classic shapes |
| `auto` | `default`, or `dark` when the page prefers a dark color scheme, in one SVG |

`handDrawn: true` draws any of them by hand.

## Layouts

Graph diagrams use Mermaid 13's `layered` engine. Others are picked with
`layout` in the diagram's configuration: `elk`, `grid`, `swimlane` and
`tidy-tree`, for example:

```
---
config:
  layout: grid
---
flowchart LR
  A --> B --> C
```

## Formulas

A label can hold TeX between `$$`, in every diagram type:

```
flowchart LR
  A["Mass $$m$$"] --> B["$$E = mc^2$$"]
```

oxmaid draws it as Mermaid 13's math plugin does, with the layout and the TeX
font of MathJax 4.1.3. The result is SVG paths, which need no font or script. A
formula that MathJax does not read stays as it is written, and so does one that
goes past oxmaid's limits, such as 60 nested groups.

Formulas are behind the `math` Cargo feature, on by default. With
`default-features = false`, ask for it; its font takes about 440 kB:

```toml
[dependencies]
oxmaid = { version = "0.9", default-features = false, features = ["math"] }
```

The Mermaid 12 renderer and the text output leave the TeX as text.

## Embedded diagrams

A flowchart or a state diagram can hold a diagram of any type:

```
flowchart LR
  A --> chart
  mermaid chart["Sales"] {
    pie
      "Online": 60
      "Shops": 40
  }
```

`chart@{ view: collapsed }` folds it.

## Options

`RenderOptions` holds:

- `id_prefix`: set it when several diagrams share one HTML page, so that their
  ids do not collide;
- `max_text_size` (50,000 UTF-16 units) and `max_edges` (5,000): like Mermaid,
  rendering refuses larger input with `ErrorKind::LimitExceeded`. Where an edge
  costs far more to lay out, oxmaid accepts 500 of them, or a tenth of
  `max_edges` when that is more: the links of ELK and swimlane layouts, and the
  pairs of sets of Venn diagrams (32 sets). So untrusted input cannot make
  layout run for minutes. Raise the limits for trusted input;
- `now`: the instant that Gantt charts take as today.

Fonts, colors and spacing come from the diagram's own configuration.

## Text output

`oxmaid::render_text` draws a diagram with characters, like Mermaid 13's `ascii`
format: for a terminal, a log, a code comment or a plain text README. Every
diagram type has a text form.

```rust
let text = oxmaid::render_text(
    "flowchart LR\n  A[Start] --> B{Ok?}\n  B -->|yes| C[End]",
)?;
```

```text
┌───────┐      ┌──◇──┐           ┌─────┐
│ Start ├─────►◇ Ok? ├─── yes ──►│ End │
└───────┘      └──◇──┘           └─────┘
```

`TextOptions` holds the options of Mermaid's `ascii` configuration. A field left
at `None` follows the diagram's own configuration:

- `charset`: `Unicode` by default, or `Ascii` for `+--+` boxes and `->` arrows;
- `padding`: `Compact` by default, or `Roomy`;
- `max_width`: the columns to fit. The drawing gets narrower where its type
  allows it, and is never cropped.

```rust
use oxmaid::{RenderOptions, TextCharset, TextOptions};

let options = TextOptions {
    charset: Some(TextCharset::Ascii),
    max_width: Some(80),
    ..TextOptions::default()
};
let text = oxmaid::render_text_with(src, &options, &RenderOptions::default())?;
```

The text has no colors. The limits of `RenderOptions` apply to it too.

## Mermaid 12

Mermaid 13 is a rewrite whose SVG differs from Mermaid 12's for every diagram
type. oxmaid 0.8 made it the default. Ask for Mermaid 12.4.1's output with:

```rust
let options = oxmaid::RenderOptions::mermaid12();
let svg = oxmaid::render_with("pie\n\"a\": 1", &options)?;
```

Its edge limit is 500, on every graph-like diagram, and counts mindmap nodes,
Sankey links, architecture nodes and pairs of Venn sets. 500 dense swimlane
links take most of a minute: lower `max_edges` before rendering untrusted
swimlanes. The font, spacing, padding and `theme` fields of `RenderOptions`
apply to its classic flowcharts (`look: classic`) only.

This renderer and `oxmaid::parse` are behind the `mermaid12` Cargo feature, on
by default. Leave it out where size matters, such as in WebAssembly: it takes
several megabytes.

```toml
[dependencies]
oxmaid = { version = "0.9", default-features = false, features = ["math"] }
```

oxmark does not build it unless you enable
[its own `mermaid12` feature](/rust/highlighting-and-mermaid#mermaid-diagrams).
The PHP extension and the npm package render like Mermaid 13 only.

## Supported diagrams

| Diagram | Source headers |
| --- | --- |
| Flowchart and swimlane | `flowchart`, `graph`, `flowchart-elk`, `swimlane-beta` |
| Sequence and ZenUML | `sequenceDiagram`, `zenuml` |
| Class, state, ER, requirement and use case | `classDiagram`, `stateDiagram`, `stateDiagram-v2`, `erDiagram`, `requirementDiagram`, `usecase-beta` |
| Architecture and C4 | `architecture-beta`, `C4Context`, `C4Container`, `C4Component`, `C4Dynamic`, `C4Deployment`, `c4-beta` (Mermaid 13 only) |
| Agentflow, block, Git and mind map | `agentflow-beta`, `block`, `block-beta`, `gitGraph`, `mindmap` |
| Gantt, journey, kanban, timeline and event modeling | `gantt`, `journey`, `kanban`, `timeline`, `eventmodeling` |
| Pie, packet, quadrant, radar and XY | `pie`, `packet`, `packet-beta`, `quadrantChart`, `radar-beta`, `xychart`, `xychart-beta` |
| Sankey, treemap, tree view and Venn | `sankey`, `sankey-beta`, `treemap`, `treemap-beta`, `treeView-beta`, `venn-beta` |
| Cynefin, Ishikawa and Wardley map | `cynefin-beta`, `ishikawa`, `ishikawa-beta`, `wardley-beta` |
| Railroad grammars | `railroad-beta`, `railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta` |
| JSON and YAML data (Mermaid 13 only) | `json`, `json-beta`, `yaml`, `yaml-beta` |
| Version display | `info` |

How close each type is to Mermaid's output is measured on Mermaid's own test
corpus: see [Conformance with Mermaid](/rust/oxmaid-conformance).

## How it works

- **Port.** Mermaid 13 is written without a browser: a core and one package per
  diagram type. oxmaid ports it with the same split, file by file, from the
  parsers to the SVG writer.
- **Layout.** The `layered`, `swimlane`, `grid`, `tidy-tree`, `tree` and
  `compass` engines are ports of Mermaid's, and `elk` runs a port of ELK
  Layered, checked step by step against ELK Java's output.
- **Text.** Mermaid 13 measures text with its own font tables, and so does
  oxmaid: the output does not depend on the machine.
- **SVG.** Labels are SVG text, and colors read `--mermaid-*` CSS variables with
  a fallback, so a page can restyle a diagram without drawing it again.

## Safe to inline

oxmaid escapes text and attributes, keeps only plain inline tags (`<b>`,
`<em>`...) in labels, turns `javascript:` links into `about:blank`, and drops
unsafe style values. Its SVG can go straight into an HTML page built from
untrusted Markdown.

## API reference

The full API is on [docs.rs/oxmaid](https://docs.rs/oxmaid). The source is on
[GitHub](https://github.com/oxmark/oxmaid).
