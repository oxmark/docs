---
title: "Custom grammars for the PHP extension"
description: "Use your own TextMate grammars with the oxmark PHP extension: grammar catalog, lazy loader and auto-detection of unlabeled code fences."
---

# Custom grammars

The extension embeds Shiki's grammars, which is enough for most sites. To use
your own grammars instead (a newer version, a private language, or a smaller
set), pass a **catalog** and a **loader**. They replace the embedded grammars.

```php
use Oxmark\{RenderOptions, Renderer};

$catalog = require __DIR__ . '/grammar-catalog.php';

$renderer = new Renderer(new RenderOptions(
    catalog: $catalog,
    loadGrammar: static function (string $name): string {
        $json = file_get_contents(__DIR__ . '/grammars/' . $name . '.json');
        if ($json === false) {
            throw new RuntimeException("Could not read grammar {$name}");
        }
        return $json;
    },
));
```

## The catalog

The catalog is an array keyed by canonical Shiki registration names, with a
unique TextMate scope per registration:

```php
return [
    'rust' => [
        'sha256' => 'a3f1…',                 // SHA-256 of the exact JSON bytes
        'aliases' => ['rs'],
        'detect' => '(?m)^\s*(?:pub\s+)?fn\s+[A-Za-z_]\w*\s*\(',
    ],
    'php' => [
        'sha256' => '9c0e…',
        'dependencies' => ['html', 'css', 'javascript', 'sql'],
    ],
    // ...
];
```

| Field | Value |
| --- | --- |
| `sha256` | The 64-character hexadecimal SHA-256 of the exact grammar JSON bytes. |
| `aliases` | Optional list of alternative names, used for both Markdown and dependency lookup. |
| `detect` | Optional Rust regex matching code written in this language, used when auto-detection is on. |
| `dependencies` | Optional ordered list of other registrations the language requires, such as grammar injections. The extension also follows `embeddedLangs` in the grammar JSON. |

Include every required registration in the catalog. The extension verifies each
grammar against its digest and throws `ValueError` for invalid entries or
missing dependencies.

## The loader

The loader receives a canonical name and returns one Shiki registration object
as UTF-8 JSON. It is called only for grammars that a document uses, and their
missing dependencies. Equivalent catalogs reuse loaded registrations within a
PHP process, up to [64 grammars](/php/extension#embedded-grammars-and-themes)
in releases after 0.6.3. Exceptions from the loader reach the caller.

The names `text`, `txt`, `plain` and `plaintext` are reserved for plain text,
and names starting with `mermaid` for Mermaid fences.

## Auto-detecting unlabeled fences

With `autoDetect: true`, a fence without a language gets one when exactly one
catalog entry's `detect` pattern matches its code. Fences with zero or several
matches render as plain code, and explicit labels always win.

```php
$catalog['rust']['detect'] = '(?m)^\s*(?:pub\s+)?fn\s+[A-Za-z_]\w*\s*\(';

$renderer = new Renderer(new RenderOptions(
    catalog: $catalog,
    loadGrammar: $loadGrammar,
    autoDetect: true,
));
```

Write the patterns in Rust regex syntax, without PHP delimiters. They see the
code as rendered, without the fence and the final newline.
