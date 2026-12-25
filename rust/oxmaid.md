---
title: "oxmaid: Mermaid diagrams to SVG in Rust"
description: "oxmaid is a Rust port of Mermaid 12.4 that renders flowcharts, sequence, class, state, ER, Gantt and 30 other diagram types to SVG without a browser."
---

# oxmaid

oxmaid is a Rust port of [Mermaid](https://mermaid.js.org), the text-to-diagram
library. It turns Mermaid source into SVG without a browser, a DOM or
JavaScript, and targets **Mermaid 12.4.1** and its default appearance: the
`neo` look and the `redux-color` theme.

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
| `oxmaid::parse(src)`, `oxmaid::parse_with(src, &RenderOptions)` | A typed `Diagram`, for tools that need the model |
| `oxmaid::detect(src)` | The diagram kind, from the header |

Errors carry a kind, a line and a column (`Error::kind()`, `line()`,
`column()`, `message()`).

Diagram configuration works as in Mermaid: YAML front matter and
`%%{init}%%` directives. For example, the previous look:

```
---
config:
  look: classic
---
flowchart LR
  A --> B
```

## Layouts

Like Mermaid 12.4, oxmaid lays out diagrams with ELK Layered by default for
flowcharts, and supports the two layouts that Mermaid 12.4 added, picked with
`layout` in the diagram's configuration:

```
---
config:
  layout: grid
---
flowchart LR
  A --> B --> C
```

| Layout | Diagrams |
| --- | --- |
| `layered` | Flowcharts, class, state and requirement diagrams |
| `grid` | Flowcharts (rows, columns and alignment on nodes and subgraphs), agentflow and ER diagrams |

Both are ported from Mermaid 12.4.1 and checked number for number against it:
the `layered` engine on the 347 layout calls of Mermaid's end-to-end corpus and
5,000 random graphs, and the `grid` edge router by replaying the routing calls
recorded from Mermaid's grid corpus.

## Options

`RenderOptions` holds:

- `id_prefix`: set it when several diagrams share one HTML page, so that their
  ids and scoped styles do not collide;
- `max_text_size` (50,000 UTF-16 units, without front matter and comments) and
  `max_edges` (500): like Mermaid, rendering refuses larger input with
  `ErrorKind::LimitExceeded`. oxmaid applies the edge limit to every graph-like
  diagram, not only flowcharts, so untrusted input cannot make layout run for
  minutes. After 0.7.0, it also counts what costs its layout as much as an edge:
  each mindmap node, each Sankey link, each architecture node and each pair of
  Venn sets (32 sets at most). Swimlane links count once, as in Mermaid, but 500
  dense ones take most of a minute: lower `max_edges` before rendering untrusted
  swimlanes. Raise the limits for trusted input;
- font, spacing, padding and color overrides, which apply to classic
  flowcharts.

## Mermaid 13

Mermaid 13 is a rewrite whose SVG differs from Mermaid 12's for every diagram
type. oxmaid renders like Mermaid 12.4.1 by default, and like Mermaid 13.0.0
when you ask for it (oxmaid 0.7 and later):

```rust
let options = oxmaid::RenderOptions::mermaid13();
let svg = oxmaid::render_with("pie\n\"a\": 1", &options)?;
```

With these options, only `id_prefix`, the limits and `now` (the instant that
Gantt charts take as today) apply. Fonts and colors come from the diagram's own
configuration. The edge limit is 5,000, as in Mermaid 13; after 0.7.0,
a pair of Venn sets counts as ten edges.

The renderer is behind the `mermaid13` Cargo feature, on by default. It adds
several megabytes to a binary, so leave it out where size matters, such as in
WebAssembly:

```toml
[dependencies]
oxmaid = { version = "0.7", default-features = false }
```

oxmark does not build it unless you enable
[its own `mermaid13` feature](/rust/highlighting-and-mermaid#mermaid-diagrams).
The PHP extension and the npm package render Mermaid 12 only.

## Supported diagrams

| Diagram | Source headers |
| --- | --- |
| Flowchart and swimlane | `flowchart`, `graph`, `flowchart-elk`, `swimlane-beta` |
| Sequence and ZenUML | `sequenceDiagram`, `zenuml` |
| Class, state, ER, requirement and use case | `classDiagram`, `stateDiagram`, `stateDiagram-v2`, `erDiagram`, `requirementDiagram`, `usecase-beta` |
| Architecture and C4 | `architecture-beta`, `C4Context`, `C4Container`, `C4Component`, `C4Dynamic`, `C4Deployment` |
| Agentflow, block, Git and mind map | `agentflow-beta`, `block`, `block-beta`, `gitGraph`, `mindmap` |
| Gantt, journey, kanban, timeline and event modeling | `gantt`, `journey`, `kanban`, `timeline`, `eventmodeling` |
| Pie, packet, quadrant, radar and XY | `pie`, `packet`, `packet-beta`, `quadrantChart`, `radar-beta`, `xychart`, `xychart-beta` |
| Sankey, treemap, tree view and Venn | `sankey`, `sankey-beta`, `treemap`, `treemap-beta`, `treeView-beta`, `venn-beta` |
| Cynefin, Ishikawa and Wardley map | `cynefin-beta`, `ishikawa`, `ishikawa-beta`, `wardley-beta` |
| Railroad grammars | `railroad-beta`, `railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta` |
| Version display | `info` |

How close each type is to Mermaid's output is measured on Mermaid's own test
corpus: see [Conformance with Mermaid](/rust/oxmaid-conformance).

## How it works

- **Parsing.** Flowcharts use a hand-written parser that follows Mermaid's
  grammar and reports precise positions. Sequence and class diagrams port
  Mermaid's Jison lexer rule by rule, and class diagrams run Mermaid's own
  compiled parse tables.
- **Layout.** Mermaid 12 lays out flowcharts with ELK. oxmaid ports ELK Layered
  phase by phase from ELK Java (cycle breaking, layering, crossing
  minimization, Brandes-Köpf placement, orthogonal routing, compound graphs),
  checked step by step against ELK's output, and ports dagre for the diagrams
  that use it.
- **Text.** Mermaid measures text in the browser. oxmaid ships the metrics of
  the fonts Mermaid ends up measuring with (Arial, Times New Roman), kerning and
  ink bounds included.
- **SVG.** The renderers write the same SVG structure as Mermaid: the same
  `foreignObject` labels, ids, classes and stylesheets.

## Safe to inline

oxmaid escapes text and attributes, keeps only plain inline tags (`<b>`,
`<em>`...) in labels, turns `javascript:` links into `about:blank`, and drops
unsafe style values. Its SVG can go straight into an HTML page built from
untrusted Markdown.

## API reference

The full API is on [docs.rs/oxmaid](https://docs.rs/oxmaid). The source is on
[GitHub](https://github.com/oxmark/oxmaid).
