---
title: "oxmaid conformance with Mermaid"
description: "How close oxmaid's SVG is to Mermaid 13.0.0 and 12.4.1, diagram type by diagram type, measured byte for byte on Mermaid's own end-to-end test corpus."
---

# Conformance with Mermaid

oxmaid's goal is to write **the same SVG as Mermaid, byte for byte**.

## Mermaid 13

Mermaid 13.0.0, the default, renders its own end-to-end test corpus, the sources
of its unit tests and generated ones in Node.js with `deterministic: true`, and
oxmaid writes the same SVG on **all 8,379 cases**. They cover every diagram type.

19,852 [formulas](/rust/oxmaid#formulas) are also checked on their own: oxmaid
draws them with the same paths as MathJax 4.1.3.

## Mermaid 12

With [`RenderOptions::mermaid12()`](/rust/oxmaid#mermaid-12), each diagram type is checked against the SVGs that Mermaid 12.4.1 renders in Chromium
for its own end-to-end test corpus: 2,467 diagram sources.

### How cases are counted

- **Byte-identical**: oxmaid writes the same SVG as Mermaid, byte for byte.
- **With seed**: Mermaid uses `Math.random` for this case (hand-drawn looks
  without a seed, generated ids). It is rendered again with `handDrawnSeed: 1`,
  which makes rough.js deterministic, and oxmaid matches that output.
- **Known gap**: the output still differs.
- **Random in Mermaid**: the case stays random even with a seed (generated
  ids, today's date), so it cannot be compared.

### Results

| Diagram | Cases | Byte-identical | With seed | Known gaps | Random in Mermaid |
| --- | ---: | ---: | ---: | ---: | ---: |
| agentflow | 39 | 18 | 21 | 0 | 0 |
| architecture | 20 | 10 | 0 | 0 | 10 |
| block | 58 | 41 | 6 | 0 | 11 |
| c4 | 32 | 32 | 0 | 0 | 0 |
| class | 229 | 0 | 229 | 0 | 0 |
| cynefin | 12 | 12 | 0 | 0 | 0 |
| er | 208 | 81 | 127 | 0 | 0 |
| event modeling | 6 | 6 | 0 | 0 | 0 |
| flowchart | 745 | 506 | 239 | 0 | 0 |
| gantt | 52 | 2 | 0 | 0 | 50 |
| gitgraph | 135 | 73 | 0 | 0 | 62 |
| grid | 37 | 33 | 4 | 0 | 0 |
| info | 2 | 2 | 0 | 0 | 0 |
| ishikawa | 13 | 12 | 1 | 0 | 0 |
| journey | 18 | 18 | 0 | 0 | 0 |
| kanban | 11 | 11 | 0 | 0 | 0 |
| mindmap | 34 | 34 | 0 | 0 | 0 |
| packet | 6 | 6 | 0 | 0 | 0 |
| pie | 24 | 24 | 0 | 0 | 0 |
| quadrant chart | 14 | 14 | 0 | 0 | 0 |
| radar | 6 | 6 | 0 | 0 | 0 |
| railroad | 9 | 9 | 0 | 0 | 0 |
| requirement | 171 | 0 | 171 | 0 | 0 |
| sankey | 18 | 18 | 0 | 0 | 0 |
| sequence | 193 | 193 | 0 | 0 | 0 |
| state | 147 | 91 | 27 | 0 | 29 |
| swimlane | 50 | 32 | 18 | 0 | 0 |
| timeline | 30 | 30 | 0 | 0 | 0 |
| tree view | 15 | 15 | 0 | 0 | 0 |
| treemap | 26 | 26 | 0 | 0 | 0 |
| usecase | 28 | 18 | 10 | 0 | 0 |
| venn | 21 | 21 | 0 | 0 | 0 |
| wardley | 10 | 10 | 0 | 0 | 0 |
| xychart | 48 | 47 | 0 | 1 | 0 |
| **total** | **2467** | **1451** | **853** | **1** | **162** |

The flowchart, sequence and class parsers are also checked against Mermaid's
parse results (440, 270 and 416 cases).

This table is generated from the fixture statuses by oxmaid's
`tests/svg_conformance.rs`, which fails when the table in oxmaid's README is
stale. The [README](https://github.com/oxmark/oxmaid#conformance) always has
the current figures.

### Known differences

- One case of the corpus, an XY chart, still differs from Mermaid.
- Icons depend on built-in assets and on the fonts available to the SVG viewer.
- Sequence diagrams ignore the `themeCSS` option.
- Class diagrams: `htmlLabels: false` still produces HTML labels, an empty
  namespace is not drawn, and nested emphasis in one member keeps only the
  outer level.
- Mermaid draws outlines with rough.js and random control points; oxmaid uses
  fixed ones.
