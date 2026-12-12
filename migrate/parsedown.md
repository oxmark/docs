---
title: "Migrate from Parsedown to Oxmark"
description: "Replace Parsedown with a CommonMark and GFM compliant PHP Markdown renderer that is 8 times faster, safe by default, with highlighting and Mermaid diagrams."
---

# Migrate from Parsedown

[Parsedown](https://parsedown.org) is fast for a pure-PHP parser, but it
follows neither CommonMark nor GFM, so its HTML differs from other engines on
many documents. The [Oxmark library](/php/library) is 8 times faster, follows
both specifications, and is safe by default.

## Install

```sh
pie install oxmark/oxmark-php-ext
composer require oxmark/oxmark
```

## Function calls

| Parsedown | Oxmark |
| --- | --- |
| `(new Parsedown())->text($md)` | `$renderer->render($md)->html` |
| `$parsedown->line($md)` | no equivalent: render, then strip the outer `<p>` |
| `setSafeMode(true)` | default: raw HTML is escaped and dangerous URLs removed |
| `setMarkupEscaped(true)` | default with `Preset::Gfm` (`rawHtml: RawHtml::Escape`) |
| raw HTML let through (Parsedown's default) | `html: true`: raw HTML parsed into elements and sanitized |
| `setUrlsLinked(true)` | `autolinks: true` (on in every preset but CommonMark) |
| `setBreaksEnabled(true)` | not supported: end lines with two spaces or `\` |

```php
// Before
$parsedown = new Parsedown();
$parsedown->setSafeMode(true);
$html = $parsedown->text($markdown);

// After
use Oxmark\{Preset, RenderOptions, Renderer};

$renderer = new Renderer(new RenderOptions(preset: Preset::Gfm));
$html = $renderer->render($markdown)->html;
```

## Check your content

Because Parsedown does not follow CommonMark, some documents render
differently, mostly around list indentation, emphasis and HTML blocks. Render a
sample of your content with both and compare the HTML before switching.

## What you gain

| 214 READMEs, 899 KB | Time |
| --- | ---: |
| Oxmark, GFM | 9.7 ms |
| Parsedown 1.8 | 75 ms |

On top of the speed: tables, task lists, footnotes, front matter, code
highlighting and Mermaid diagrams, and a [security model](/rust/security) made
for untrusted input. See the
[benchmarks](/guide/benchmarks#php-extension-against-php-markdown-libraries).
