---
title: "Migrate from Shiki to oxlight"
description: "Highlight code in Rust with the same TextMate grammars, VS Code themes and HTML as Shiki, 2.3 to 4.1 times faster: function, option and transformer mapping."
---

# Migrate from Shiki

oxlight reads the same grammars and themes as [Shiki](https://shiki.style) and
produces the same HTML, byte for byte. CSS written for Shiki's output keeps
working.

## Grammars and themes

Shiki loads grammars and themes from `@shikijs/langs` and `@shikijs/themes`.
oxlight takes the same registrations as JSON. Get them from the
[`tm-grammars` and `tm-themes`](https://github.com/shikijs/textmate-grammars-themes)
packages, or embed all of Shiki's grammars with the `bundled-grammars` feature.
See [grammars and themes](/rust/oxlight-grammars).

## Function calls

With Shiki:

```js
import { createHighlighter } from 'shiki'

const highlighter = await createHighlighter({
  langs: ['rust'],
  themes: ['github-dark'],
})
const html = highlighter.codeToHtml('fn main() {}', { lang: 'rust', theme: 'github-dark' })
```

With oxlight:

```rust
use oxlight::{HighlightOptions, Highlighter};

let mut highlighter = Highlighter::new();
highlighter.load_language_json(&std::fs::read_to_string("rust.json")?)?;
highlighter.load_theme_json(&std::fs::read_to_string("github-dark.json")?)?;

let html = highlighter.code_to_html(
    "fn main() {}",
    &HighlightOptions::new("rust", "github-dark"),
)?;
```

| Shiki | oxlight |
| --- | --- |
| `createHighlighter({ langs, themes })` | `Highlighter::new()`, then `load_language_json` and `load_theme_json` |
| `codeToHtml(code, options)` | `code_to_html(code, &options)` |
| `codeToTokens(code, options)` | `code_to_tokens(code, &options)` |
| `bundledLanguages` | `Highlighter::with_bundled_grammars(pack)` |

## Options

| Shiki | oxlight |
| --- | --- |
| `lang`, `theme` | `HighlightOptions::new(lang, theme)` |
| `themes: { light, dark }`, `defaultColor`, `cssVariablePrefix`, `colorsRendering` | `HighlightOptions::with_themes(lang, [("light", ..), ("dark", ..)])`, `ThemeSelection::Multiple` |
| `colorReplacements` | `color_replacements` |
| `tokenizeMaxLineLength`, `tokenizeTimeLimit` | `tokenize_max_line_length`, `tokenize_time_limit` |
| `mergeWhitespaces`, `mergeSameStyleTokens` | `merge_whitespaces`, `merge_same_style_tokens` |
| `tabindex`, `rootStyle` | `tabindex`, `root_style` |
| `includeExplanation: 'scopeName'` | `include_scopes` |
| `meta: { __raw }` | `meta` |

## Transformers

The line transformers of `@shikijs/transformers` are built in, and also
available through oxmark (`Highlight::transformers`) and PHP
(`transformers` option of the library and the extension):

| Shiki | oxlight |
| --- | --- |
| `transformerNotationDiff()` | `Transformer::NotationDiff` |
| `transformerNotationHighlight()` | `Transformer::NotationHighlight` |
| `transformerNotationFocus()` | `Transformer::NotationFocus` |
| `transformerNotationErrorLevel()` | `Transformer::NotationErrorLevel` |
| `transformerMetaHighlight()` | `Transformer::MetaHighlight` |

Custom transformers (functions that edit the HAST tree) cannot be ported as
such. Post-process the HTML, or use `code_to_tokens` and write your own HTML.

## Differences

- Token offsets are **UTF-8 byte offsets**, not UTF-16 offsets.
- A regex that Oniguruma cannot compile never matches, instead of failing the
  whole highlighting.
- Not ported yet: custom transformers, the word-highlight and rendering
  transformers of `@shikijs/transformers`, decorations, the `ansi` language,
  the `inline` structure, grammar state across calls, and explanations with
  theme settings.

## What you gain

2.3 to 4.1 times faster highlighting, and no JavaScript engine. See the
[benchmarks](/guide/benchmarks#oxlight-against-shiki).
