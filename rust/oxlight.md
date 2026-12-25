---
title: "oxlight: Shiki syntax highlighting in Rust"
description: "oxlight is a Rust port of Shiki: TextMate grammars, VS Code themes, the same HTML byte for byte, dual themes and line transformers, 5 to 13 times faster."
---

# oxlight

oxlight is a Rust port of [Shiki](https://shiki.style): syntax highlighting with
TextMate grammars and VS Code themes. It reads the same language and theme JSON
files as Shiki and produces the same HTML, byte for byte.

```sh
cargo add oxlight
```

oxlight is pure Rust: it needs no C compiler and no system library, and builds
for WebAssembly as is. Its regex engine is
[ferroni](https://crates.io/crates/ferroni), a Rust port of
[Oniguruma](https://github.com/kkos/oniguruma), the engine the grammars are
written for.

## Highlight code

```rust
use oxlight::{HighlightOptions, Highlighter};

let mut highlighter = Highlighter::new();
highlighter.load_language_json(&std::fs::read_to_string("rust.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-dark.json")?)?;

let html = highlighter.code_to_html(
    "fn main() {}",
    &HighlightOptions::new("rust", "github-dark"),
)?;
// <pre class="shiki github-dark" style="background-color:#24292e;color:#e1e4e8" tabindex="0"><code>...
```

`code_to_tokens` returns the tokens instead of HTML, with **UTF-8 byte
offsets** (Shiki uses UTF-16 offsets).

A `Highlighter` is `Send + Sync`: create it once, load your grammars and
themes, and share it between threads. Each grammar is compiled once, lazily,
and its regexes are cached.

## Light and dark themes

Pass several themes to get Shiki's dual-theme output, with CSS variables:

```rust
let options = HighlightOptions::with_themes(
    "rust",
    [("light", "github-light"), ("dark", "github-dark")],
);
let html = highlighter.code_to_html(code, &options)?;
```

The default color, the CSS variable prefix (`--shiki-` by default) and
`light-dark()` rendering are set through `ThemeSelection::Multiple`, as with
Shiki's `defaultColor`, `cssVariablePrefix` and `colorsRendering`.

## Options

`HighlightOptions` mirrors Shiki's options:

| Shiki | oxlight |
| --- | --- |
| `lang`, `theme` | `HighlightOptions::new(lang, theme)` |
| `themes`, `defaultColor`, `cssVariablePrefix`, `colorsRendering` | `HighlightOptions::with_themes(lang, [...])`, `ThemeSelection::Multiple` |
| `colorReplacements` | `color_replacements` |
| `tokenizeMaxLineLength`, `tokenizeTimeLimit` | `tokenize_max_line_length`, `tokenize_time_limit` |
| `mergeWhitespaces`, `mergeSameStyleTokens` | `merge_whitespaces`, `merge_same_style_tokens` |
| `tabindex`, `rootStyle` | `tabindex`, `root_style` |
| `includeExplanation: 'scopeName'` | `include_scopes` |
| `transformers` (the transformers of `@shikijs/transformers`) | `transformers` |
| `meta: { __raw }` | `meta` |

## Transformers

`code_to_html` and `code_to_lines` apply the transformers of
`@shikijs/transformers`, in the order given, with their default options:

| Shiki | oxlight | Effect |
| --- | --- | --- |
| `transformerNotationDiff()` | `Transformer::NotationDiff` | `// [!code ++]`, `// [!code --]` |
| `transformerNotationHighlight()` | `Transformer::NotationHighlight` | `// [!code highlight]`, `// [!code hl:3]` |
| `transformerNotationWordHighlight()` | `Transformer::NotationWordHighlight` | `// [!code word:Hello]`, `// [!code word:Hello:1]` |
| `transformerNotationFocus()` | `Transformer::NotationFocus` | `// [!code focus]` |
| `transformerNotationErrorLevel()` | `Transformer::NotationErrorLevel` | `// [!code error]`, `warning`, `info` |
| `transformerRenderWhitespace()` | `Transformer::RenderWhitespace` | spaces and tabs as `.space` / `.tab` spans |
| `transformerRenderIndentGuides()` | `Transformer::RenderIndentGuides` | indentation as `.indent` spans, `{indent:4}` in `meta`; an empty line gets at most 100 guides (after 0.3.3) |
| `transformerRenderLineNumber()` | `Transformer::RenderLineNumber` | `<span class="line-number">1</span>` in each line |
| `transformerMetaHighlight()` | `Transformer::MetaHighlight` | `{1,3-5}` in `meta` |
| `transformerMetaWordHighlight()` | `Transformer::MetaWordHighlight` | `/Hello/` in `meta` |
| `transformerRemoveComments()` | `Transformer::RemoveComments` | drops comments (no `includeExplanation` needed) |
| `transformerRemoveLineBreak()` | `Transformer::RemoveLineBreak` | drops the `\n` between lines |
| `transformerRemoveNotationEscape()` | `Transformer::RemoveNotationEscape` | `[\!code ...]` shows as `[!code ...]` |
| `transformerStyleToClass()` | `Transformer::StyleToClass` | `__shiki_` classes, CSS from `Highlighter::style_to_class_css` |

```rust
use oxlight::{HighlightOptions, Transformer};

let mut options = HighlightOptions::new("typescript", "github-dark");
options.transformers = vec![Transformer::NotationDiff, Transformer::NotationFocus];
let html = highlighter.code_to_html("const a = 1 // [!code ++]", &options)?;
```

The notation comments are removed from the output, and a line holding only a
notation is dropped. Style the classes (`.line.diff.add`, `.has-focused
.line:not(.focused)`...) as the Shiki documentation shows.

`Transformer::StyleToClass` keeps its classes in the highlighter, like the
registry of the Shiki transformer: `style_to_class_css()` returns the CSS of
every class made so far, and `clear_style_to_class()` forgets them.

`Transformer::name` and `FromStr` use the names of `@shikijs/transformers`
(`notation-diff`, `notation-highlight-word`, `render-whitespace`,
`style-to-class`...), with or without the `@shikijs/transformers:` prefix,
for bindings that take them as strings.

`transformerNotationMap` and `transformerCompactLineOptions` need options
(class maps, line lists) and have no `Transformer`. Custom transformers are
not supported.

## Your own markup

`code_to_lines` returns what `code_to_html` renders, before rendering (Shiki's
`codeToHast`): the `<pre>` classes, then each remaining line with its classes
and tokens.

```rust
let code = highlighter.code_to_lines("const a = 1 // [!code ++]", &options)?;
assert_eq!(code.class, "shiki github-dark has-diff");
assert_eq!(code.lines[0].class, "line diff add");
```

## Compatibility

The test suite compares oxlight's HTML with Shiki 4.6's for 10 samples, 9
languages and 8 themes, plus a light and dark rendering, and the line
transformers with `@shikijs/transformers` 4.6 on 21 cases. The fixtures are
generated by the real Shiki. See [Migrate from Shiki](/migrate/shiki) for the
known differences.

## API reference

The full API is on [docs.rs/oxlight](https://docs.rs/oxlight). The source is on
[GitHub](https://github.com/oxmark/oxlight).
