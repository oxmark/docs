---
layout: home
title: "Oxmark: fast Rust Markdown, Shiki highlighting and Mermaid diagrams"
titleTemplate: false
description: "Oxmark renders Comark Markdown, highlights code like Shiki and draws Mermaid diagrams to SVG, in Rust, PHP and JavaScript, with the same output and many times faster."

hero:
  name: Oxmark
  text: Markdown, highlighting and diagrams, in Rust
  tagline: Fast ports of Comark, Shiki and Mermaid that produce the same HTML and SVG as the originals, for Rust, PHP and JavaScript.
  image:
    light: /logo.svg
    dark: /logo-dark.svg
    alt: Oxmark
  actions:
    - theme: brand
      text: Get started
      link: /guide/getting-started
    - theme: alt
      text: What is Oxmark?
      link: /guide/what-is-oxmark
    - theme: alt
      text: Migrate
      link: /migrate/

features:
  - icon:
      light: /brand/oxmark.svg
      dark: /brand/oxmark-dark.svg
      width: 40
      height: 40
    title: oxmark
    details: Comark, Markdown with components, in Rust. Passes all 652 CommonMark examples and renders 15 to 22 times faster than Comark.
    link: /rust/oxmark
    linkText: Read the guide
  - icon:
      light: /brand/oxlight.svg
      dark: /brand/oxlight-dark.svg
      width: 40
      height: 40
    title: oxlight
    details: A port of Shiki. Same TextMate grammars, same VS Code themes, same HTML byte for byte, 5 to 13 times faster.
    link: /rust/oxlight
    linkText: Read the guide
  - icon:
      light: /brand/oxmaid.svg
      dark: /brand/oxmaid-dark.svg
      width: 40
      height: 40
    title: oxmaid
    details: A port of Mermaid 13 that writes SVG without a browser or JavaScript. All 2,617 of Mermaid's own test cases give the same SVG. 3 to 8 times faster than Mermaid 13 and, in its Mermaid 12 mode, 30 to 73 times faster than Mermaid 12.
    link: /rust/oxmaid
    linkText: Read the guide
  - icon:
      light: /brand/php.svg
      dark: /brand/php-dark.svg
      width: 40
      height: 40
    title: PHP
    details: A native extension and a Composer library. 29 times faster than league/commonmark, with code highlighting and Mermaid built in.
    link: /php/library
    linkText: Use it from PHP
  - icon:
      light: /brand/security.svg
      dark: /brand/security-dark.svg
      width: 40
      height: 40
    title: Safe by default
    details: The HTML renderer is made for untrusted input. Event handlers, script tags and dangerous URLs are removed without any setup.
    link: /rust/security
    linkText: Security model
  - icon:
      light: /brand/migrate.svg
      dark: /brand/migrate-dark.svg
      width: 40
      height: 40
    title: Drop-in migration
    details: Same syntax, same output, same options. Step-by-step guides for Comark, Shiki, Mermaid, league/commonmark and Parsedown.
    link: /migrate/
    linkText: Migration guides
---
