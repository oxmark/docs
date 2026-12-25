---
title: "Getting started"
description: "Install Oxmark for Rust, PHP or JavaScript and render your first Markdown page with highlighted code and Mermaid diagrams in a few lines."
---

# Getting started

## Rust

Add the crates you need. The `oxmark` core has no dependencies; the
`highlight` and `mermaid` features pull in oxlight and oxmaid.

```sh
cargo add oxmark                                   # Markdown only
cargo add oxmark --features highlight,mermaid      # with code highlighting and diagrams
cargo add oxlight                                  # highlighting alone
cargo add oxmaid                                   # diagrams alone
```

Render Markdown with safe defaults:

```rust
let html = oxmark::to_html("Hello *world*!");
assert_eq!(html, "<p>Hello <em>world</em>!</p>\n");
```

Highlight code:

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

Draw a diagram:

```rust
let svg = oxmaid::render("flowchart LR\n  A[Start] --> B[Ship it]")?;
```

Continue with the [oxmark](/rust/oxmark), [oxlight](/rust/oxlight) and
[oxmaid](/rust/oxmaid) guides, or the full API on docs.rs.

## PHP

The PHP library needs the native extension. Install the extension with
[PIE](https://github.com/php/pie), which downloads a prebuilt binary for PHP
8.4 and 8.5 (and 8.6 since extension 0.6.4) on Linux (x86_64, arm64, glibc
and musl) and macOS (arm64):

```sh
pie install oxmark/oxmark-php-ext
php --ri oxmark
```

Then add the Composer library:

```sh
composer require oxmark/oxmark
```

```php
use Oxmark\Oxmark;

$page = Oxmark::render($markdown);

echo $page->html;            // sanitized HTML, code highlighted, Mermaid as SVG
$page->frontmatter();        // the YAML front matter as an array
$page->headings;             // list<Oxmark\Heading>, for a table of contents
```

See the [PHP library guide](/php/library) for options, and how to use it with
[Symfony](/php/symfony) or [Laravel](/php/laravel). For Docker, Laravel Forge
and web hosts, see [Install on servers and hosts](/php/hosting).

## JavaScript and TypeScript

The npm package compiles the three cores to WebAssembly:

```sh
npm install @oxmark/oxmark
```

```ts
import { render, toHtml } from "@oxmark/oxmark";

toHtml("# Hello *world*");
// <h1 id="hello-world">Hello <em>world</em></h1>

const page = render(markdown, { footnotes: true });
page.html;        // string
page.frontmatter; // the YAML front matter as an object, or null
page.headings;    // [{ level: 1, id: "hello-world", text: "Hello world" }, ...]
```

In browsers, call `init()` once first. See the [JavaScript guide](/js/).
