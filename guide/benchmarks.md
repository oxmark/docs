---
title: "Benchmarks: Oxmark vs Comark, Shiki, Mermaid and league/commonmark"
description: "Oxmark renders Markdown 15 to 22 times faster than Comark, highlights code 5 to 13 times faster than Shiki, and draws diagrams 30 to 73 times faster than Mermaid 12 and 3 to 8 times faster than Mermaid 13."
---

# Benchmarks

Every number below compares Oxmark with the library it replaces, on the same
input, on the same machine (a 4 vCPU cloud container). Each table names the
versions it measured and the day: shared cloud hosts vary from one day to the
next, so compare the columns of a table, not tables of different days. The
repositories hold the scripts to rerun each table.

## oxmark against Comark

Default options on both sides: oxmark 0.4 with oxlight 0.2 against Comark
0.10 (`@comark/html`, `@comark/plugin-shiki`) on Node 22, median of three
alternated sessions, 2026-12-12.

| Input | oxmark 0.4 | Comark 0.10 | Speedup |
| --- | ---: | ---: | ---: |
| 214 real-world READMEs, 899 KB | 10.7 ms | 164 ms | **15×** |
| Short document (143 bytes), rendered 1,000 times | 3.0 ms | 66 ms | **22×** |
| Markdown with 228 KB of Rust code, highlighted in light and dark themes | 50 ms (oxlight 0.2) | 325 ms (`@comark/plugin-shiki`) | **6.5×** |

oxlight 0.2.0 makes the highlighted document 3.2 times faster than oxlight
0.1.3 (144 ms). oxmark ships with it since 0.5.0.

Among Rust engines, on 835 KB of READMEs, `Options::gfm()` renders at about
148 MB/s, against 234 MB/s for pulldown-cmark and 105 MB/s for comrak
(measured before the 2026-12-08 optimizations). pulldown-cmark does less work:
it emits events and has no syntax tree, components or sanitizer.

[Method and commands](https://github.com/oxmark/oxmark/blob/main/docs/performance.md#whole-stack-comparison-2026-12-12)

## oxlight against Shiki

Same grammars and themes, so the same work and the same HTML. oxlight 0.2.0
against Shiki 4.6 on Node 22, best of 15 runs, 2026-12-11.

| Input | oxlight 0.2.0 | Shiki 4.6, Node 22 | Speedup |
| --- | ---: | ---: | ---: |
| Rust, 267 KB, `github-dark` | 42 ms | 371 ms | **8.8×** |
| Rust, 267 KB, `github-light` and `github-dark` | 60 ms | 780 ms | **13×** |
| JSON, 341 KB | 32 ms | 163 ms | **5.1×** |
| JavaScript, 49 KB | 15 ms | 103 ms | **6.8×** |

oxlight 0.2.0 replaces Oniguruma with [ferroni](https://crates.io/crates/ferroni)'s
multi-pattern scanner, tokenizes once for all themes and skips the regexes
that cannot match a line. Against oxlight 0.1.3, it is 4.3 times faster on
Rust with one theme, 2.9 times with two themes and 1.6 times on JSON.

[Method and commands](https://github.com/oxmark/oxlight/blob/main/docs/performance.md#ferronis-scanner-2026-12-11)

## oxmaid against Mermaid

oxmaid has a renderer for each major version of Mermaid, and each is measured
against the version it reproduces:

- the Mermaid 13 renderer, the default, is **3 to 8 times faster** than Mermaid
  13 in Node.js;
- the Mermaid 12 renderer, `RenderOptions::mermaid12()`, is **30 to 73 times
  faster** than Mermaid 12 in Chromium.

The gap is smaller with Mermaid 13 because Mermaid itself became much faster,
and no longer needs a browser.

### Mermaid 13

oxmaid's default renderer against Mermaid 13.0.0 in Node.js, both warm,
2026-12-20:

| Workload | oxmaid (Mermaid 13) | Mermaid 13.0.0 in Node | Speedup |
| --- | ---: | ---: | ---: |
| 2,617 test diagrams | 458 ms | 3,500 ms | **7.6×** |
| 739 of them that set no config | 59.8 ms | 365 ms | **6.1×** |
| Flowchart, 240 nodes and 6 subgraphs | 7.07 ms | 19.9 ms | **2.8×** |
| Sequence diagram, 300 messages | 1.76 ms | 6.91 ms | **3.9×** |
| Class diagram, 60 classes | 0.97 ms | 4.53 ms | **4.7×** |
| Gantt chart, 120 tasks | 0.42 ms | 2.17 ms | **5.2×** |

### Mermaid 12

oxmaid's Mermaid 12 renderer (`main` after 0.4.0) against Mermaid 12.4.1 in
Chromium, which it needs to run: best of 20 renders after 3 warm-up renders, two alternated sessions averaged,
2026-12-12. The Mermaid column does not count the browser start that a tool
such as mermaid-cli adds on top.

| Diagram | oxmaid (main) | Mermaid 12.4.1 in Chromium | Speedup |
| --- | ---: | ---: | ---: |
| Flowchart (`basic.mmd`) | 1.04 ms | 50.1 ms | **48×** |
| Class diagram (`class.mmd`) | 1.33 ms | 96.8 ms | **73×** |
| Flowchart with links (`links.mmd`) | 1.47 ms | 69.7 ms | **47×** |
| Nested flowchart (`nested.mmd`) | 1.23 ms | 52.1 ms | **42×** |
| Sequence diagram (`sequence.mmd`) | 0.50 ms | 23.5 ms | **47×** |
| Flowchart shapes (`shapes.mmd`) | 2.28 ms | 68.4 ms | **30×** |
| Subgraphs (`subgraphs.mmd`) | 1.34 ms | 52.7 ms | **39×** |

[Method and commands](https://github.com/oxmark/oxmaid/blob/main/docs/performance.md#comparison-with-mermaid)

## npm package against Comark

`@oxmark/oxmark` runs the same engine in WebAssembly. Package 0.4.0, Node.js 22,
median of 9 alternated rounds, 2026-12-25. Comark is `@comark/html`, with
`@comark/plugin-shiki` for the TypeScript.

| Input | oxmark, Comark defaults | oxmark, GFM preset | Comark 0.10 |
| --- | ---: | ---: | ---: |
| READMEs, 455 KB | 20.8 ms | 17.7 ms | 170 ms |
| Short document (114 bytes) ×1000 | 11.1 ms | 10.7 ms | 104 ms |
| 290 KB of TypeScript in fences, `github-light` and `github-dark` | 90 ms | | 440 ms |

With the same defaults, that is 8 times faster than Comark on READMEs, 9 times
on the short document and almost 5 times on highlighted code. The first call in
a process also loads and compiles the grammar: about 440 ms on the TypeScript
file.

[Method and commands](https://github.com/oxmark/oxmark-js#performance)

## PHP extension against PHP Markdown libraries

Extension 0.4.0, PHP 8.3 with OPcache and the tracing JIT on for every engine,
median of the runs, 2026-12-12.

| Input | oxmark, GFM preset | oxmark, Comark defaults | league/commonmark 2.10, GFM | league/commonmark 2.10, CommonMark | Parsedown 1.8 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 214 READMEs, 899 KB | 9.7 ms | 11.8 ms | 285 ms | 253 ms | 75 ms |
| Short document (143 bytes) ×1000 | 3.7 ms | 4.2 ms | 207 ms | 193 ms | 30 ms |

That is **29 times faster than league/commonmark** and **8 times faster than
Parsedown** on the READMEs. The engines do different work: Comark defaults add
components, attributes, heading ids and sanitization, and Parsedown follows
neither CommonMark nor GFM. Neither PHP library highlights code or renders
Mermaid; the extension does both natively. Since extension 0.5.0, which moved to
oxlight 0.2 and later, highlighting 228 KB of Rust code takes 50 ms instead of
152 ms (×3.0).

[Method and commands](https://github.com/oxmark/oxmark-php-ext#performance)
