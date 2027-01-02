---
title: "PHP Markdown library (oxmark/oxmark)"
description: "A fast PHP Markdown library with Shiki syntax highlighting and Mermaid diagrams, powered by a native extension: install with Composer, render, configure."
---

# PHP library

`oxmark/oxmark` is the Composer library for PHP. It gives a typed API over the
native [`oxmark` extension](/php/extension), which does the rendering in Rust:
Markdown with Comark's syntax, code highlighted like Shiki, and Mermaid
diagrams as inline SVG, with no Node.js and no browser.

## Installation

Requirements: PHP 8.4 or later, on Linux or macOS.

1. Install the extension with [PIE](https://github.com/php/pie). It downloads a
   prebuilt binary that matches your PHP:

   ```sh
   pie install oxmark/oxmark-php-ext
   php --ri oxmark
   ```

   Docker, Laravel Forge and web hosts: see
   [Install on servers and hosts](/php/hosting). Building from source: see
   [the extension page](/php/extension#from-source).

2. Add the library:

   ```sh
   composer require oxmark/oxmark
   ```

## Render Markdown

```php
use Oxmark\Oxmark;

$page = Oxmark::render($markdown);

echo $page->html;            // the HTML, sanitized
$page->frontmatter();        // the YAML front matter as an array
$page->headings;             // list<Oxmark\Heading>, for a table of contents
```

`Oxmark::render()` returns an `Oxmark\RenderResult`:

| Member | Type | Content |
| --- | --- | --- |
| `html` | `string` | The rendered HTML |
| `frontmatterJson` | `?string` | The YAML front matter as JSON, or `null` |
| `frontmatter()` | `array` | The front matter decoded, `[]` when there is none |
| `headings` | `list<Heading>` | The top-level headings: `level`, `id` and plain `text` |
| `css` | `?string` | The stylesheet of `Transformer::StyleToClass`, or `null` |

Code blocks are highlighted with the grammars embedded in the extension (about
250 languages) and the GitHub light and dark themes, and Mermaid fences become
inline SVG, drawn like Mermaid 13 in the Neo look (Mermaid 12 before extension
0.7). Rendering the same Markdown always gives the same HTML.

### Build a table of contents

```php
foreach ($page->headings as $heading) {
    if ($heading->level <= 3 && $heading->id !== null) {
        printf(
            '<a class="toc-%d" href="#%s">%s</a>',
            $heading->level,
            htmlspecialchars($heading->id),
            htmlspecialchars($heading->text),
        );
    }
}
```

## Options

Build a `Renderer` once and reuse it:

```php
use Oxmark\{MermaidMode, Preset, RenderOptions, Renderer};

$renderer = new Renderer(new RenderOptions(
    preset: Preset::Gfm,
    footnotes: true,
    mermaid: MermaidMode::Component,
));
$page = $renderer->render($markdown);
```

| Option | Default |
| --- | --- |
| `preset`: `Preset::Comark`, `Gfm` or `CommonMark` | `Comark` |
| `tables`, `strikethrough`, `tasklists`, `autolinks`, `headingIds`, `nestedHeadingIds`, `footnotes`, `components`, `attributes`, `frontmatter`, `alerts`, `html`: turn one syntax extension on or off | from the preset |
| `style`: `HtmlStyle::Comark` or `CommonMark` | `Comark` |
| `rawHtml`: `RawHtml::Escape`, `Omit` or `Allow`, when `html` is off | `Escape` |
| `sanitize`, `tagfilter`, `unwrap` | `true` |
| `dangerousUrls`: keep `javascript:` and similar URLs | `false` |
| `mermaid`: `MermaidMode::Svg`, `Component` or `Off` | `Svg` |
| `idPrefix`: prefix of the Mermaid SVG ids, when a document appears twice on a page: 1 to 64 ASCII letters, digits, `-` or `_`, starting with a letter | derived from the Markdown |
| `highlight`: highlight code blocks | `true` |
| `catalog`, `loadGrammar`, `autoDetect`: use your own grammars instead of the embedded ones ([guide](/php/grammars)) | none |
| `transformers`: list of `Transformer` cases for [code annotations](#code-annotations) | `[]` |

::: warning
Only turn off `sanitize`, or turn on `dangerousUrls` or `RawHtml::Allow`, for
trusted Markdown. Invalid options and invalid UTF-8 throw `ValueError`.
:::

The syntax is described in [Comark syntax](/rust/comark-syntax) and the
sanitization rules in [Security](/rust/security): they are the same in PHP.

## Code annotations

Shiki's notation comments annotate lines of highlighted code blocks, as with
`@shikijs/transformers` in Comark. They are off by default, as in Comark
(library 0.4.0 and later; all 14 transformers since 0.5.0):

```php
use Oxmark\{RenderOptions, Renderer, Transformer};

$renderer = new Renderer(new RenderOptions(transformers: Transformer::notations()));
```

````md
```ts
const a = 1 // [!code --]
const a = 2 // [!code ++]
console.log(a) // [!code focus]
```
````

`Transformer::notations()` enables the five comment notations; pick cases to
enable fewer:

| Case | Comment | Line classes |
| --- | --- | --- |
| `Transformer::NotationDiff` | `// [!code ++]`, `// [!code --]` | `diff add`, `diff remove` |
| `Transformer::NotationHighlight` | `// [!code highlight]`, `// [!code hl:3]` | `highlighted` |
| `Transformer::NotationFocus` | `// [!code focus]` | `focused` |
| `Transformer::NotationErrorLevel` | `// [!code error]`, `warning`, `info` | `highlighted error`... |
| `Transformer::NotationHighlightWord` | `// [!code word:name]` | `highlighted-word` around the word |
| `Transformer::MetaHighlight` | `{1,3-5}` in the rest of the info string, such as `lines={1,3}` | `highlighted` |
| `Transformer::MetaWordHighlight` | `/name/` in the rest of the info string | `highlighted-word` around the word |

The other transformers of `@shikijs/transformers` change the rendering itself:

| Case | Effect |
| --- | --- |
| `Transformer::RenderWhitespace` | `space` and `tab` spans around whitespace |
| `Transformer::RenderIndentGuides` | `indent` spans around each level of indentation |
| `Transformer::RenderLineNumber` | a `line-number` span at the start of each line |
| `Transformer::RemoveComments` | removes the comments |
| `Transformer::RemoveLineBreak` | joins the lines |
| `Transformer::RemoveNotationEscape` | turns `[\!code` back into `[!code` |
| `Transformer::StyleToClass` | `__shiki_` classes instead of inline styles, with their stylesheet in `$page->css` |

`StyleToClass` names each class after its style, so the names are stable. The
extension remembers the classes from one render to the next, so `$page->css` can
hold classes made earlier in the same PHP process, a superset of what the page
needs.

The comments are removed, a line holding only a comment is dropped, and the
`<pre>` gets `has-diff`, `has-highlighted` or `has-focused`. Style these
classes as the [Shiki documentation](https://shiki.style/packages/transformers)
shows. Comark's own `{1,3}` after the language highlights lines without any
transformer. Inline code is not annotated.

## Frameworks

Oxmark needs no bundle or package to work in a framework. Follow the guide for
[Symfony](/php/symfony), which also covers Twig alone, or for
[Laravel](/php/laravel).

## Styling

The HTML uses the markup of Comark and Shiki, so their stylesheets apply. For
the dual-theme code blocks, switch to the dark colors with Shiki's CSS:

```css
html.dark .shiki,
html.dark .shiki span {
  color: var(--shiki-dark) !important;
  background-color: var(--shiki-dark-bg) !important;
}
```

## Performance

On 214 real-world READMEs, the library renders GitHub Flavored Markdown 29
times faster than league/commonmark and 8 times faster than Parsedown. See the
[benchmarks](/guide/benchmarks#php-extension-against-php-markdown-libraries).

## Source

[github.com/oxmark/oxmark-php](https://github.com/oxmark/oxmark-php), published
on Packagist as `oxmark/oxmark`.
