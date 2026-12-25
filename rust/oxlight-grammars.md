---
title: "oxlight grammars and themes"
description: "Load Shiki's TextMate grammars and VS Code themes into oxlight as JSON, or embed every Shiki grammar in your Rust binary with the bundled-grammars feature."
---

# Grammars and themes

oxlight does not choose your languages and themes: you load them as JSON, in the
format of Shiki's registrations. There are two ways to do it.

## Load JSON files

Sources include:

- the [`tm-grammars` and `tm-themes`](https://github.com/shikijs/textmate-grammars-themes)
  packages, or the `@shikijs/langs` and `@shikijs/themes` npm packages that
  Shiki itself uses;
- any VS Code theme (`tokenColors` and `colors`) or TextMate grammar in JSON.

```rust
let mut highlighter = oxlight::Highlighter::new();
for lang in ["html", "css", "javascript", "sql", "php"] {
    let json = std::fs::read_to_string(format!("grammars/{lang}.json"))?;
    highlighter.load_language_json(&json)?;
}
highlighter.load_theme_json(&std::fs::read_to_string("themes/github-dark.json")?)?;
```

A language that embeds others needs those languages to be loaded too. PHP, for
example, embeds HTML, CSS, JavaScript and SQL.

## Embed every Shiki grammar

The `bundled-grammars` feature reads a compressed pack of all of Shiki's
grammars, embedded in your binary:

```toml
[dependencies]
oxlight = { version = "0.3", features = ["bundled-grammars"] }
```

Generate the pack from an oxlight checkout. It uses `tm-grammars` with Shiki's
rules for language ids, aliases and dependencies, at the versions given in
[oxlight's README](https://github.com/oxmark/oxlight#embedding-shiki-grammars-in-a-binary):

```sh
cd scripts/fixtures
npm ci
node bundle-grammars.mjs /path/to/app/src/shiki-grammars.bin
```

Then embed it:

```rust
let mut highlighter =
    oxlight::Highlighter::with_bundled_grammars(include_bytes!("shiki-grammars.bin"))?;
highlighter.load_theme_json(&std::fs::read_to_string("github-dark.json")?)?;
let html = highlighter.code_to_html(
    "fn main() {}",
    &oxlight::HighlightOptions::new("rs", "github-dark"),
)?;
```

The constructor only reads the catalog. A grammar is decompressed and parsed
the first time it is looked up, then cached on that highlighter. The catalog
holds Shiki's language ids, aliases (`rs`, `md`...) and dependencies. Explicit
registrations take priority over bundled ones.

The grammars keep their upstream licenses: the generator writes the package's
`NOTICE` next to the pack, ship it with your application.
