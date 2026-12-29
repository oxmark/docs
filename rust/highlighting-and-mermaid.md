---
title: "Code highlighting and Mermaid diagrams in oxmark"
description: "Highlight code blocks with oxlight and render Mermaid fences to inline SVG with oxmaid, in the markup of Comark's plugins, with Shiki code annotations."
---

# Highlighting and Mermaid

Two optional Cargo features plug the other Oxmark crates into oxmark. Both are
off by default, so the core keeps no dependencies.

```toml
[dependencies]
oxmark = { version = "0.9", features = ["highlight", "mermaid"] }
```

## Code highlighting

The `highlight` feature highlights code blocks and inline code with
[oxlight](/rust/oxlight), in the same HTML as Comark 0.10's
`@comark/plugin-shiki`: a light and a dark theme as `--shiki-dark` CSS
variables, `line` spans that hold their line break (so `.line { display: block }`
works), the `highlight` class on the lines picked with `{1,3-5}`, and inline code with a `lang`
attribute (`` `let a = 1`{lang="ts"} ``).

```rust
let mut highlighter = oxmark::oxlight::Highlighter::new();
highlighter.load_language_json(&std::fs::read_to_string("typescript.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-light.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-dark.json")?)?;

let html = oxmark::HtmlOptions {
    highlight: Some(
        oxmark::Highlight::new(&highlighter).themes("github-light", "github-dark"),
    ),
    ..Default::default()
};
let out = oxmark::to_html_with("```ts\nconst a = 1\n```", &oxmark::Options::default(), &html);
```

Load the languages and themes once and share the `Highlighter` between
documents and threads; grammars are compiled on first use. To embed every Shiki
grammar in your binary, see [grammars and themes](/rust/oxlight-grammars).

When a document holds 8 KB of highlighted code or more, its code blocks are
highlighted on several threads (up to 8). A server that already renders
documents in parallel can turn this off with `.parallel(false)` (oxmark 0.7 and
later), so that requests do not compete for the same cores.

`Highlight` mirrors Comark's options: `light` and `dark` themes (Comark's
defaults, `material-theme-lighter` and `material-theme-palenight`, when none is
set), `inline_code` and `pre_styles`. A block whose language is not loaded keeps
its plain text with a `shiki` class, as in Comark.

The highlighted HTML is written by oxmark: code is escaped like any other text,
and the attributes of `::pre` components and inline code go through the usual
security rules. Theme colors are written as they appear in the theme files, so
only load themes you trust.

### Code annotations

`Highlight::transformers` applies the transformers of
`@shikijs/transformers` to code blocks, like Comark's `transformers` option.
They are off by default, as in Comark:

```rust
use oxmark::oxlight::Transformer;

let highlight = oxmark::Highlight::new(&highlighter)
    .themes("github-light", "github-dark")
    .transformers(&[
        Transformer::NotationDiff,       // // [!code ++], // [!code --]
        Transformer::NotationHighlight,  // // [!code highlight], // [!code hl:3]
        Transformer::NotationFocus,      // // [!code focus]
        Transformer::NotationErrorLevel, // // [!code error], warning, info
    ]);
```

The notation comments are removed, a line holding only a notation is dropped,
and Shiki's classes go on the lines (`diff add`, `highlighted`, `focused`,
`error`...) and on the `<pre>` (`has-diff`, `has-focused`...). Style them as the
[Shiki documentation](https://shiki.style/packages/transformers) shows.
`Transformer::MetaHighlight` reads the rest of the info string (`data-meta`);
Comark's own `{1,3-5}` keeps working on top of the transformers. Inline code is
not transformed, as in Comark.

The other transformers, such as line numbers and visible whitespace, work the
same way: see the [full list](/rust/oxlight#transformers).

Not ported: custom transformers, `transformerNotationMap`,
`transformerCompactLineOptions`, and the `ts-type` and `vue-html` inline grammar
contexts.

## Mermaid diagrams

A fence whose info string starts with `mermaid` is a diagram, as in Comark.
Props can follow it: ```` ```mermaid {.wide #flow title="Flow"} ````.
`HtmlOptions::mermaid` picks the output:

| Value | Output | Feature |
| --- | --- | --- |
| `Mermaid::Off` (default) | An ordinary code block | none |
| `Mermaid::Component { theme, theme_dark }` | Comark's mermaid plugin markup, `<mermaid content="...">`, for diagrams drawn in the browser | none |
| `Mermaid::Svg(&oxmaid::RenderOptions)` | The diagram drawn on the server by [oxmaid](/rust/oxmaid), in the markup of Comark's `Mermaid` component | `mermaid` |

```rust
let svg = oxmark::oxmaid::RenderOptions::default();
let html = oxmark::HtmlOptions {
    mermaid: oxmark::Mermaid::Svg(&svg),
    ..Default::default()
};
```

With `Mermaid::Svg`, each diagram becomes
`<div class="mermaid" style="display: flex; ..."><svg>...</svg></div>`. Each SVG
gets the id `{id_prefix}-0`, `{id_prefix}-1`..., so give each document of a page its own `id_prefix`. A diagram that oxmaid
cannot draw, such as one with a syntax error, is rendered as a code block.

Diagrams look like Mermaid 13's, whose default theme draws every type in the Neo
look; a diagram picks [another theme](/rust/oxmaid#render-a-diagram) in its
configuration. For Mermaid 12's output, enable the `mermaid12` feature instead
of `mermaid` and start from `oxmaid::RenderOptions::mermaid12()`:

```toml
[dependencies]
oxmark = { version = "0.9", features = ["highlight", "mermaid12"] }
```

`mermaid12` includes `mermaid` and adds several megabytes to a binary. See
[Mermaid 12](/rust/oxmaid#mermaid-12).

A formula in a label (`$$x^2$$`) stays as text, unless your crate enables
oxmaid's `math` feature:

```toml
[dependencies]
oxmaid = { version = "0.9", default-features = false, features = ["math"] }
```

The SVG is safe to inline: oxmaid escapes text and attributes, keeps only plain
inline tags (`<b>`, `<em>`...) in labels, turns `javascript:` links into
`about:blank`, and drops unsafe style values. The props of the fence go through
the usual security rules.

## Performance

On a Markdown file with 228 KB of Rust code, highlighted in a light and a dark
theme, oxmark with oxlight 0.2 takes 50 ms, against 325 ms for Comark with
`@comark/plugin-shiki`. See the [benchmarks](/guide/benchmarks).
