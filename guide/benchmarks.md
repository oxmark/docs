---
title: "Benchmarks: Oxmark vs Comark, Shiki, Mermaid and league/commonmark"
description: "Oxmark renders Markdown 18 to 21 times faster than Comark, highlights code up to 4 times faster than Shiki, and draws diagrams 40 to 66 times faster than Mermaid."
---

# Benchmarks

Every number below compares Oxmark with the library it replaces, on the same
input, with the same output, on the same machine (a 4 vCPU cloud container).
The repositories hold the scripts to rerun each table.

## oxmark against Comark

Default options on both sides: Comark 0.10 (`@comark/html`) on Node 22.

| Input | oxmark | Comark 0.10 | Speedup |
| --- | ---: | ---: | ---: |
| 232 real-world READMEs, 964 KB | 8.4 ms | 151 ms | **18×** |
| Short document (143 bytes), rendered 1,000 times | 2.1 ms | 45 ms | **21×** |
| Markdown with 220 KB of Rust code, highlighted in light and dark themes | 116 ms (oxlight) | 234 ms (`@comark/plugin-shiki`) | **2.0×** |

Among Rust engines, on 835 KB of READMEs, `Options::gfm()` renders at about
148 MB/s, against 234 MB/s for pulldown-cmark and 105 MB/s for comrak
(measured before the 2026-12-08 optimizations). pulldown-cmark does less work:
it emits events and has no syntax tree, components or sanitizer.

[Method and commands](https://github.com/oxmark/oxmark/blob/main/docs/performance.md#whole-stack-comparison-2026-12-08)

## oxlight against Shiki

Same grammars and themes, so the same work and the same HTML. Shiki 4.6 on
Node 22, best of 15 runs.

| Input | oxlight | Shiki 4.6 | Speedup |
| --- | ---: | ---: | ---: |
| Rust, 201 KB, `github-dark` | 118 ms | 277 ms | **2.3×** |
| Rust, 201 KB, `github-light` and `github-dark` | 134 ms | 549 ms | **4.1×** |
| JSON, 341 KB | 58 ms | 149 ms | **2.6×** |
| JavaScript, 48 KB | 84 ms | 97 ms | 1.15× |

On JavaScript, both spend their time in the same Oniguruma searches. syntect,
with its own Sublime syntaxes, takes 346 ms on the Rust file and 88 ms on the
JavaScript one.

[Method and commands](https://github.com/oxmark/oxlight/blob/main/docs/performance.md#comparison-with-shiki-and-syntect)

## oxmaid against Mermaid

Mermaid 12.3 in Chromium, best of 20 renders after 3 warm-up renders. The
Mermaid column does not count the browser start that a tool such as
mermaid-cli adds on top.

| Diagram | oxmaid | Mermaid 12.3 | Speedup |
| --- | ---: | ---: | ---: |
| Flowchart (`basic.mmd`) | 0.71 ms | 37.8 ms | **53×** |
| Class diagram (`class.mmd`) | 1.01 ms | 66.8 ms | **66×** |
| Flowchart with links (`links.mmd`) | 1.07 ms | 50.3 ms | **47×** |
| Nested flowchart (`nested.mmd`) | 0.84 ms | 38.0 ms | **45×** |
| Sequence diagram (`sequence.mmd`) | 0.36 ms | 15.9 ms | **45×** |
| Flowchart shapes (`shapes.mmd`) | 0.96 ms | 49.5 ms | **52×** |
| Subgraphs (`subgraphs.mmd`) | 0.95 ms | 38.4 ms | **40×** |

[Method and commands](https://github.com/oxmark/oxmaid/blob/main/docs/performance.md#comparison-with-mermaid)

## npm package against Comark

`@oxmark/oxmark` runs the same engine in WebAssembly. Node.js 22, median of the
runs.

| Input | oxmark, Comark defaults | oxmark, GFM preset | Comark 0.10 (`@comark/html`) |
| --- | ---: | ---: | ---: |
| READMEs, 527 KB | 18.9 ms | 14.3 ms | 198 ms |
| Short document (114 bytes) ×1000 | 12.0 ms | 11.3 ms | 84 ms |

That is 10 times faster than Comark with the same defaults. Highlighting is
slower than Shiki's for now in WebAssembly: 290 KB of TypeScript in fences takes
565 ms, against 375 ms for `@comark/plugin-shiki`, because Oniguruma runs
without the computed gotos it uses natively.

[Method and commands](https://github.com/oxmark/oxmark-js#performance)

## PHP extension against PHP Markdown libraries

PHP 8.3 with OPcache and the tracing JIT on for every engine, median of the
runs.

| Input | oxmark, GFM | oxmark, Comark defaults | league/commonmark 2.10, GFM | league/commonmark 2.10, CommonMark | Parsedown 1.7 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 232 READMEs, 964 KB | 7.8 ms | 11.2 ms | 250 ms | 223 ms | 40 ms |
| Short document (143 bytes) ×1000 | 2.6 ms | 3.0 ms | 149 ms | 152 ms | 14.7 ms |

That is **32 times faster than league/commonmark** and **5 times faster than
Parsedown** on the READMEs. The engines do different work: Comark defaults add
components, attributes, heading ids and sanitization, and Parsedown follows
neither CommonMark nor GFM. Neither PHP library highlights code or renders
Mermaid; the extension does both natively.

[Method and commands](https://github.com/oxmark/oxmark-php-ext#performance)
