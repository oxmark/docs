---
layout: home

hero:
  name: Oxmark
  text: Markdown, highlighting and diagrams, in Rust
  tagline: Fast ports of Comark, Shiki and Mermaid that produce the same HTML and SVG as the originals, with a native extension for PHP.
  image:
    src: /logo.svg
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
      link: /migrate/comark

features:
  - icon: 📝
    title: oxmark
    details: Comark, Markdown with components, in Rust. Passes all 652 CommonMark examples and renders 18 to 21 times faster than Comark.
    link: /rust/oxmark
    linkText: Read the guide
  - icon: 🎨
    title: oxlight
    details: A port of Shiki. Same TextMate grammars, same VS Code themes, same HTML byte for byte, 2.3 to 4.1 times faster.
    link: /rust/oxlight
    linkText: Read the guide
  - icon: 🧜
    title: oxmaid
    details: A port of Mermaid 12.3 that writes SVG without a browser. Over 1,600 of Mermaid's own test cases match byte for byte, 40 to 66 times faster.
    link: /rust/oxmaid
    linkText: Read the guide
  - icon: 🐘
    title: PHP
    details: A native extension and a Composer library. 32 times faster than league/commonmark, with code highlighting and Mermaid built in.
    link: /php/library
    linkText: Use it from PHP
  - icon: 🛡️
    title: Safe by default
    details: The HTML renderer is made for untrusted input. Event handlers, script tags and dangerous URLs are removed without any setup.
    link: /rust/security
    linkText: Security model
  - icon: 🔁
    title: Drop-in migration
    details: Same syntax, same output, same options. Step-by-step guides for Comark, Shiki, Mermaid, league/commonmark and Parsedown.
    link: /migrate/comark
    linkText: Migration guides
---
