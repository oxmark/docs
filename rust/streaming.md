---
title: "Streaming Markdown for AI chat output"
description: "Render Markdown incrementally as an AI model streams it, with temporary closing of unfinished markup, using oxmark's StreamParser."
---

# Streaming AI output

Chat interfaces show Markdown while a model is still writing it. Rendering the
partial text as it stands shows broken markup: `Hello **wor` is not bold yet.

`oxmark::StreamParser` closes that markup for you. Feed it decoded UTF-8 text as
it arrives, and render a preview [at a fixed pace](#how-often-to-preview):

```rust
use oxmark::{render_html, HtmlOptions, StreamParser};

let mut stream = StreamParser::default();
let html = HtmlOptions::default();

stream.push("Hello **wor");
assert_eq!(render_html(&stream.preview(), &html), "<p>Hello <strong>wor</strong></p>\n");

stream.push("ld**!");
let finished = stream.finish();
assert_eq!(render_html(&finished, &html), "<p>Hello <strong>world</strong>!</p>\n");
```

## What a preview shows

- Unfinished inline markup, such as emphasis and code spans, is closed
  temporarily.
- Open code fences, component blocks and GFM tables render as they fill in.
- Incomplete links and images can show their labels before their destination
  arrives.

`finish()` returns the same tree as parsing the whole text in one call with the
same options.

## Updating the page

Replace the previous HTML with each preview. Later text can change earlier
output, for example when a link reference definition arrives at the end.

## How often to preview

Do not render a preview for every token. oxmark keeps the parsed block state
between chunks, but each preview still builds a whole document, so it costs
about as much as parsing all the text received so far. With a preview per
token, an answer twice as long takes four times as long to stream.

Call `push()` for every chunk, and `preview()` once per animation frame or every
50 to 100 ms, only when text arrived since the last one.
