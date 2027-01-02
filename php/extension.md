---
title: "PHP Markdown extension (ext-oxmark)"
description: "Install the oxmark PHP extension with PIE and render Markdown, highlighted code and Mermaid diagrams natively from PHP 8.4 and later."
---

# Native extension

`oxmark/oxmark-php-ext` is the PHP extension (`ext-oxmark`) behind the
[Composer library](/php/library). It links the Rust cores, oxmark, oxlight and
oxmaid, into PHP. Use it directly when you do not want the Composer library, or
when you write your own wrapper.

## Install

### With PIE

```sh
pie install oxmark/oxmark-php-ext
php --ri oxmark
```

Each release ships prebuilt binaries for PHP 8.4 and 8.5 (and 8.6 since 0.6.4),
NTS and ZTS, on Linux x86_64 and arm64 (glibc and musl) and macOS arm64. PIE
downloads the one that matches your PHP, so no toolchain is needed. On Linux with glibc, the binaries
need glibc 2.28 or later (RHEL 8, Debian 11, Ubuntu 20.04, Amazon Linux 2023).

For Docker, Laravel Forge, Upsun, AWS Lambda and shared hosting, follow
[Install on servers and hosts](/php/hosting), which also lists the hosts where
the extension cannot be installed.

::: info
Releases before 0.4.0 named their binaries after the bare version
(`php_oxmark-0.3.0_…`) while PIE looks for the tag (`php_oxmark-v0.3.0_…`), so
PIE built them from source. From 0.4.0 on, the binaries are named
`php_oxmark-vX.Y.Z_…` and PIE downloads them.
:::

On other platforms, PIE builds from source for PHP 8.4, 8.5 and 8.6 on Linux
and macOS. Install Rust and Cargo, a C toolchain, libclang, and the PHP build
tools for your target PHP: `phpize`, `php-config`, Autoconf, Make and libtool.

### From source

```sh
phpize
./configure --with-php-config="$(command -v php-config)"
make
NO_INTERACTION=1 make test TESTS=tests/
```

Set `LIBCLANG_PATH` to the directory containing libclang if bindgen cannot find
it.

### Docker

Use PIE in your Dockerfile: see [the Docker steps](/php/hosting#docker).

## Functions

### `oxmark_render()`

```php
oxmark_render(string $markdown, ?array $options = null): array
```

Returns `['html' => string, 'frontmatter' => ?string, 'headings' => list<array{level: int, id: ?string, text: string}>, 'css' => ?string]`.
`frontmatter` is the YAML front matter as JSON (decode it with `json_decode`),
or `null`. `css` is the stylesheet of the `style-to-class` transformer, or
`null` when it is off. Code blocks are highlighted out of the box with the embedded
grammars.

```php
$page = oxmark_render($markdown, ['footnotes' => true, 'id_prefix' => 'post-42']);
$data = $page['frontmatter'] === null ? [] : json_decode($page['frontmatter'], true);
```

| Option | Values | Default |
| --- | --- | --- |
| `preset` | `"comark"`, `"gfm"`, `"commonmark"` | `"comark"` |
| `tables`, `strikethrough`, `tasklists`, `autolinks`, `heading_ids`, `nested_heading_ids`, `footnotes`, `components`, `attributes`, `frontmatter`, `alerts`, `html` | `bool` | from the preset |
| `style` | `"comark"` or `"commonmark"` HTML | `"comark"` |
| `raw_html` | `"escape"`, `"omit"` or `"allow"`, when `html` is off | `"escape"` |
| `sanitize`, `tagfilter`, `unwrap` | `bool` | `true` |
| `dangerous_urls` | `bool` | `false` |
| `mermaid` | `"svg"`, `"component"` or `"off"` | `"svg"` |
| `id_prefix` | 1 to 64 ASCII letters, digits, `-` or `_`, starting with a letter | derived from the Markdown |
| `highlight` | `bool` | `true` |
| `catalog`, `load_grammar`, `auto_detect` | [Custom grammars](/php/grammars) | none |
| `transformers` | `list<string>`: [code annotations](#code-annotations) to apply, by their `@shikijs/transformers` name | `[]` |

Unknown options and wrong types throw `ValueError`.

### Code annotations

Shiki's notation comments mark lines of highlighted code blocks, as in Comark
with `@shikijs/transformers`. They are off by default, as in Comark: list the
transformers to apply (extension 0.4.0 and later).

```php
$html = oxmark_render($markdown, ['transformers' => [
    'notation-diff',        // // [!code ++] and // [!code --]
    'notation-highlight',   // // [!code highlight], // [!code hl:3]
    'notation-focus',       // // [!code focus]
    'notation-error-level', // // [!code error], warning, info
]])['html'];
```

The comments are removed and the lines get Shiki's classes (`line diff add`,
`line highlighted`, `line focused`, `line highlighted error`...), and the
`<pre>` gets `has-diff`, `has-highlighted` or `has-focused`. Style them as the
[Shiki documentation](https://shiki.style/packages/transformers) shows.
Inline code is not transformed. All 14 transformers of `@shikijs/transformers`
are available (extension 0.5.0 and later), with or without the
`@shikijs/transformers:` prefix:

| Name | Effect |
| --- | --- |
| `notation-diff` | `[!code ++]`, `[!code --]` |
| `notation-highlight` | `[!code highlight]`, `[!code hl:3]` |
| `notation-highlight-word` | `[!code word:name]` wraps the word in `highlighted-word` |
| `notation-focus` | `[!code focus]` |
| `notation-error-level` | `[!code error]`, `[!code warning]`, `[!code info]` |
| `meta-highlight` | lines listed in the info string, such as `lines={1,3}`; Comark's own `{1,3}` after the language works without it |
| `meta-word-highlight` | words listed in the info string, such as `/name/` |
| `render-whitespace` | `space` and `tab` spans for whitespace |
| `render-indent-guides` | `indent` spans for indentation |
| `render-line-number` | a `line-number` span at the start of each line |
| `remove-comments` | removes comments |
| `remove-line-break` | joins the lines |
| `remove-notation-escape` | turns `[\!code` back into `[!code` |
| `style-to-class` | `__shiki_` classes instead of inline styles, their CSS in the `css` entry of the result |

`style-to-class` names each class after its style, so the names are stable. The
highlighter remembers the classes from one render to the next, so `css` can hold
the rules of classes made earlier in the same PHP process, a superset of what
the page needs.

### `oxmark_to_html()`

```php
oxmark_to_html(
    string $markdown,
    ?array $catalog = null,
    ?callable $load_grammar = null,
    bool $auto_detect = false,
): string
```

The function of the 0.1 extension: it returns only the HTML, with the default
options, and highlights code only when a grammar catalog and a loader are
given. Invalid UTF-8 throws `ValueError`.

## Embedded grammars and themes

The extension embeds Shiki's grammars (`tm-grammars`, about 250 languages and
their aliases, 1.3 MB compressed) and the GitHub light and dark themes. A
grammar is decompressed and compiled the first time a document uses it, then
reused by the next renders of the same PHP process. Since 0.6.4, a
process that has loaded more than 64 grammars drops them all after the render
and starts again, which bounds its memory; the same limit applies to your own
[catalogs](/php/grammars). Unknown languages render as plain code
blocks. The grammars keep their upstream licenses, listed in the extension's
`assets/grammars/shiki-grammars.bin.NOTICE`.

Since 0.7.0, diagrams are drawn like Mermaid 13, whose default theme has the Neo
look. Set [another theme](/rust/oxmaid#render-a-diagram) in the diagram, for
example `theme: classic` for the default theme of Mermaid 12.

Mermaid SVG ids are derived from the Markdown, so the same document always
renders the same HTML. Pass `id_prefix` when the same document appears twice on
a page.

## Source

[github.com/oxmark/oxmark-php-ext](https://github.com/oxmark/oxmark-php-ext).
