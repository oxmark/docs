---
title: "Security: safe Markdown to HTML for untrusted input"
description: "How oxmark sanitizes Markdown and raw HTML by default: dangerous URLs, event handlers, script tags, attribute injection and denial of service."
---

# Security

The default `HtmlOptions` are meant for untrusted input: comments, user
profiles, AI output. You do not need a separate HTML sanitizer.

| Threat | Default behavior |
| --- | --- |
| Raw HTML (`<script>`, `<img onerror=...>`, HTML blocks) | Parsed into elements, like in Comark, then rendered with the rules below: `<img src=x onerror=alert(1)>` gives `<img src="x">`. A `>` inside an HTML comment is escaped, so `--!>` cannot end it early. With `Options::html` off, raw HTML is escaped and shown as text (`RawHtml::Escape`), or dropped (`RawHtml::Omit`). |
| Dangerous URL schemes | `javascript:`, `vbscript:`, `file:` and `data:` URLs become an empty `href` or `src`. `data:image/{png,gif,jpeg,webp}` stays allowed for images. The check decodes entities and ignores case, leading control characters, tabs and line breaks, like browsers do. |
| Attribute injection | URLs are percent-encoded; titles, alt text, info strings and all text are HTML-escaped. |
| Attributes of components, HTML elements and `{...}` lists | Comark's security rules, on by default (`sanitize`): event handlers (`onclick`, `@click`, `:onClick`), `*html` props (`v-html`, `innerHTML`), `srcdoc`, `formaction`, unsafe URLs in `href`, `src`, `srcset`, `action`, `poster`... and `style` with `javascript:`, `expression(` or `url(data:text` are dropped. Values are checked as the browser reads them, with character references and JSON bindings decoded. |
| Dangerous components and HTML elements | `script`, `style`, `iframe`, `object`, `embed`, `base`, `meta`, `link`, `textarea`, `title`, `noscript`, `xmp` and other such tags are dropped with their content, also through `as` or `is`; an `object` never gets attributes. |
| `U+0000` | Replaced by `U+FFFD`, as the spec requires. |
| Denial of service | Pathological inputs, including unclosed components, spans, attribute lists, props and HTML tags, run in linear time. Container and inline nesting are capped at 100 levels, open HTML tags at 64, YAML nesting and table auto-completion are capped too. After oxmark 0.8.0, what bindings and link references copy is capped at 1 MiB plus four times the size of the document: past that, they are written unresolved. |

## Turning protections off

With `Options::html` off, `RawHtml::Allow` passes raw HTML through. It keeps the
GFM tag filter (`<script>`, `<style>`, `<iframe>`... are neutralized) unless
`tagfilter` is turned off, but it is not a sanitizer: only use it with trusted
input, or sanitize the output.

`HtmlOptions::trusted()` turns every protection off;
`HtmlOptions::commonmark_trusted()` does the same and matches the CommonMark
reference output.

## Highlighting and diagrams

Highlighted code is escaped like any other text. Theme colors are written as
they appear in the theme files, so only load themes you trust. Mermaid SVG from
oxmaid escapes text and attributes and filters styles, so it is safe to inline.
oxmaid also refuses sources above 50,000 characters and diagrams with more than
500 edges by default, so untrusted input cannot make layout run for minutes.
Dense swimlanes can still take most of a minute: lower
[`max_edges`](/rust/oxmaid#options) if that is too slow for you.
