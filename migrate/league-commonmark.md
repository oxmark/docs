---
title: "Migrate from league/commonmark to Oxmark"
description: "Replace league/commonmark with a native PHP extension that renders CommonMark and GFM 29 times faster, with code highlighting and Mermaid diagrams built in."
---

# Migrate from league/commonmark

[league/commonmark](https://commonmark.thephpleague.com) is the reference
Markdown parser for PHP. The [Oxmark library](/php/library) renders the same
CommonMark and GFM, 29 times faster on real READMEs, and highlights code and
draws Mermaid diagrams on top.

## Install

```sh
pie install oxmark/oxmark-php-ext
composer require oxmark/oxmark
```

## Converters

| league/commonmark | Oxmark |
| --- | --- |
| `new CommonMarkConverter()` | `new Renderer(new RenderOptions(preset: Preset::CommonMark))` |
| `new GithubFlavoredMarkdownConverter()` | `new Renderer(new RenderOptions(preset: Preset::Gfm))` |
| `$converter->convert($md)->getContent()` | `$renderer->render($md)->html` |

```php
// Before
use League\CommonMark\GithubFlavoredMarkdownConverter;

$converter = new GithubFlavoredMarkdownConverter([
    'html_input' => 'escape',
    'allow_unsafe_links' => false,
]);
$html = $converter->convert($markdown)->getContent();

// After
use Oxmark\{Preset, RenderOptions, Renderer};

$renderer = new Renderer(new RenderOptions(preset: Preset::Gfm));
$html = $renderer->render($markdown)->html;
```

`Preset::Comark`, the default, adds components, attributes, heading ids,
front matter and alerts to GFM. Start with `Preset::Gfm` to keep the output of
your existing content unchanged.

In a framework, see how to replace the converter of Twig's `markdown_to_html`
filter in [Symfony](/php/symfony), or what to use instead of `Str::markdown()`
in [Laravel](/php/laravel).

## Configuration

| league/commonmark | Oxmark `RenderOptions` |
| --- | --- |
| `html_input: 'escape'` | default with `Preset::Gfm` and `Preset::CommonMark` (`rawHtml: RawHtml::Escape`) |
| `html_input: 'strip'` | `rawHtml: RawHtml::Omit` |
| `html_input: 'allow'` (league's default) | `rawHtml: RawHtml::Allow` for trusted content (the GFM tag filter still applies, nothing else is removed), or `html: true` to parse raw HTML into elements and **sanitize** them, like Comark |
| `allow_unsafe_links: false` | default (`dangerousUrls: false`) |
| `max_nesting_level` | built in: nesting is capped at 100 levels |

::: warning
league/commonmark lets raw HTML through by default; Oxmark's GFM preset escapes
it. If your content contains HTML, pick one of the two options above.
:::

## Extensions

| league/commonmark extension | Oxmark |
| --- | --- |
| `GithubFlavoredMarkdownExtension` (tables, strikethrough, task lists, autolinks, disallowed raw HTML) | `Preset::Gfm`, or the `tables`, `strikethrough`, `tasklists`, `autolinks` and `tagfilter` options |
| `FrontMatterExtension` | `frontmatter` (on in `Preset::Comark`), read with `$page->frontmatter()` |
| `HeadingPermalinkExtension` | `headingIds` adds ids; add the anchor links in your template |
| `TableOfContentsExtension` | `$page->headings`, to build the list yourself |
| `FootnoteExtension` | `footnotes: true` |
| `AttributesExtension` | `attributes` (on in `Preset::Comark`) |
| Highlighting with a JavaScript library, or `spatie/commonmark-shiki-highlighter` (which calls Node.js) | Built in: `highlight: true`, the default |

Custom extensions (your own parsers, renderers or event listeners) have no
equivalent. Post-process the HTML, or open an issue on
[oxmark-php](https://github.com/oxmark/oxmark-php/issues) to discuss the need.

## Differences

- With `html: true`, Oxmark sanitizes raw HTML instead of letting it through:
  `<script>`, `<iframe>`, event handlers and `javascript:` URLs are removed.
  Turn `sanitize` off only for trusted content.
- The library requires PHP 8.4 or later and the native extension.

## What you gain

| 214 READMEs, 899 KB | Time |
| --- | ---: |
| Oxmark, GFM | 9.7 ms |
| league/commonmark 2.10, GFM | 285 ms |

See the [benchmarks](/guide/benchmarks#php-extension-against-php-markdown-libraries).
