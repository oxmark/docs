---
title: "Oxmark for Rust: Markdown, highlighting and diagram crates"
description: "The three Oxmark crates for Rust: oxmark for Markdown, oxlight for syntax highlighting and oxmaid for Mermaid diagrams, with a guide to each."
---

# Rust

Three crates, which work alone or together. To install them, see
[Getting started](/guide/getting-started#rust).

## oxmark: Markdown

- [Overview](/rust/oxmark): parse Markdown and render it to HTML.
- [Comark syntax](/rust/comark-syntax): components, attributes and slots.
- [Highlighting and Mermaid](/rust/highlighting-and-mermaid): plug in oxlight
  and oxmaid.
- [Streaming AI output](/rust/streaming): render Markdown as a model writes it.
- [Security](/rust/security): what the renderer does with untrusted input.

## oxlight: highlighting

- [Overview](/rust/oxlight): highlight code with the same HTML as Shiki.
- [Grammars and themes](/rust/oxlight-grammars): load or embed them.

## oxmaid: diagrams

- [Overview](/rust/oxmaid): render Mermaid diagrams to SVG without a browser.
- [Conformance with Mermaid](/rust/oxmaid-conformance): how close the SVG is,
  by diagram type.
