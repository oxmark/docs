---
title: "Comark syntax: Markdown components, attributes and slots"
description: "Comark extends Markdown with block and inline components, props, slots, spans and attributes. Examples with the HTML oxmark renders for each."
---

# Comark syntax

Comark extends CommonMark and GFM with components, attributes and frontmatter,
so Markdown can carry the building blocks of a page. oxmark supports the whole
syntax, checked against Comark's own SPEC examples. The outputs below come from
`oxmark::to_html` with the default options.

## Block components

A block component starts with `::name` and ends with `::`. Attributes go in
braces, the content is Markdown.

```md
::alert{type="warning"}
This is **important**.
::
```

```html
<alert type="warning">This is <strong>important</strong>.</alert>
```

A component holding a single paragraph loses its `<p>` (turn this off with
`HtmlOptions::unwrap`).

### Nesting

Nest components by adding a colon for each level:

```md
::grid
:::card
One
:::

:::card
Two
:::
::
```

```html
<grid>
<card>One</card>
<card>Two</card>
</grid>
```

### YAML props

Props can also go in a YAML block at the start of the component, either
between `---` lines or in a ```` ```yaml [props] ```` fence:

```md
::card
---
title: Hello
icon: star
---
Body text.
::
```

```html
<card title="Hello" icon="star">Body text.</card>
```

### Named slots

`#name` starts a slot:

```md
::card
#title
The **title**

#default
The body.
::
```

```html
<card>
<template name="title">The <strong>title</strong></template>
<template name="default">The body.</template>
</card>
```

## Inline components

```md
A :badge[New]{color="green"} and :icon{name="star"}.
```

```html
<p>A <badge color="green">New</badge> and <icon name="star"></icon>.</p>
```

## Spans and attributes

A `[text]` followed by attributes is a span. Attributes also apply to inline
elements, headings, paragraphs and list items. `.class`, `#id` and
`key="value"` are accepted.

```md
Some [highlighted text]{.highlight #note} here.

**bold**{.red} and [link](/a){target="_blank"}

# Title {#custom-id .big}
```

```html
<p>Some <span class="highlight" id="note">highlighted text</span> here.</p>
<p><strong class="red">bold</strong> and <a href="/a" target="_blank">link</a></p>
<h1 id="custom-id" class="big">Title</h1>
```

::: tip
Like in Comark, a `[text]` that is not a link is a span, so shortcut reference
links (`[label]` alone) are only links when components are off.
:::

## Frontmatter

YAML frontmatter is parsed and removed from the HTML. Read it as JSON with
`Document::frontmatter_json()`. A prop can bind to a frontmatter key with a
leading colon:

```md
---
title: My page
---

::hero{:title="frontmatter.title"}
::
```

```html
<hero title="My page"></hero>
```

## Alerts

GitHub's alert syntax:

```md
> [!NOTE]
> Useful information.
```

## Raw HTML

Raw HTML is parsed into elements, like components, and the Markdown between the
tags is parsed too. Tags left open are closed at the end of the document.

```md
<div class="box">
**bold** inside
</div>
```

```html
<div class="box"><strong>bold</strong> inside</div>
```

The [security rules](/rust/security) apply to these elements: `<script>`,
`<iframe>` and the like are dropped, and so are event handlers and dangerous
URLs.

## Code blocks

The info string can carry a filename in brackets and lines to highlight in
braces:

````md
```ts [app.ts] {2}
const a = 1
const b = 2
```
````

```html
<pre data-language="ts" data-filename="app.ts" data-highlights="[2]"><code class="language-ts">const a = 1
const b = 2</code></pre>
```

With the `highlight` feature, the code is highlighted with oxlight. See
[Highlighting and Mermaid](/rust/highlighting-and-mermaid).

## Heading ids and footnotes

Headings get ids with Comark's slug algorithm (`Options::heading_ids`, on by
default; `nested_heading_ids` prefixes them with their parent's id). Footnotes
are opt-in with `Options::footnotes` and use the markup of Comark's footnotes
plugin.
