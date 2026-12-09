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

Each release ships prebuilt binaries for PHP 8.4 and 8.5, NTS and ZTS, on Linux
x86_64 and arm64 (glibc and musl) and macOS arm64. PIE downloads the one that
matches your PHP, so no toolchain is needed.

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

With the official PHP image, install the build tools, unpack the extension
source to `/usr/src/php/ext/oxmark`, then run `docker-php-ext-install oxmark`.

## Functions

### `oxmark_render()`

```php
oxmark_render(string $markdown, ?array $options = null): array
```

Returns `['html' => string, 'frontmatter' => ?string, 'headings' => list<array{level: int, id: ?string, text: string}>]`.
`frontmatter` is the YAML front matter as JSON (decode it with `json_decode`),
or `null`. Code blocks are highlighted out of the box with the embedded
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
| `id_prefix` | 1 to 64 ASCII letters, digits, `-` or `_` | derived from the Markdown |
| `highlight` | `bool` | `true` |
| `catalog`, `load_grammar`, `auto_detect` | [Custom grammars](/php/grammars) | none |

Unknown options and wrong types throw `ValueError`.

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
reused for the life of the PHP process. Unknown languages render as plain code
blocks. The grammars keep their upstream licenses, listed in the extension's
`assets/grammars/shiki-grammars.bin.NOTICE`.

Mermaid SVG ids are derived from the Markdown, so the same document always
renders the same HTML. Pass `id_prefix` when the same document appears twice on
a page.

## Source

[github.com/oxmark/oxmark-php-ext](https://github.com/oxmark/oxmark-php-ext).
