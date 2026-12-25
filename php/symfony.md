---
title: "Use Oxmark with Symfony and Twig"
description: "Render Markdown in Symfony with Oxmark: Twig's markdown_to_html filter, a Renderer service, and code highlighting and Mermaid diagrams without Node.js."
---

# Use with Symfony

Oxmark plugs into Twig's own `markdown_to_html` filter, so templates that use
it keep working and gain highlighted code and Mermaid diagrams. There is no
bundle to install: a few lines of `services.yaml` are enough.

## Install

Install the [native extension](/php/extension#install) first, then the library
and Twig's Markdown filter:

```sh
composer require oxmark/oxmark twig/extra-bundle twig/markdown-extra
```

`Oxmark\TwigMarkdown`, the adapter used below, needs library 0.7.0 or later.

## Render Markdown in Twig

Replace the converter behind the filter:

```yaml
# config/services.yaml
services:
    # ...

    twig.markdown.default:
        class: Oxmark\TwigMarkdown
```

Your definition wins over the one of `twig/extra-bundle`, even when
league/commonmark is installed. The filter works as before:

```twig
{{ post.body|markdown_to_html }}

{% apply markdown_to_html %}
    # Changelog

    - Faster rendering
{% endapply %}
```

The filter marks its result as safe HTML, so Twig does not escape it. Oxmark
sanitizes it by default: see [Security](/rust/security).

## Set the options

Declare `RenderOptions` and `Renderer` as services. With the `autowire: true`
of Symfony's default `services.yaml`, the filter picks them up:

```yaml
# config/services.yaml
services:
    _defaults:
        autowire: true
        autoconfigure: true

    # ...

    Oxmark\RenderOptions:
        arguments:
            $preset: !php/enum Oxmark\Preset::Gfm
            $frontmatter: true
            $headingIds: true
            $transformers:
                - !php/enum Oxmark\Transformer::NotationDiff

    Oxmark\Renderer: ~

    twig.markdown.default:
        class: Oxmark\TwigMarkdown
```

Every [option of the library](/php/library#options) works the same way. Leave
out `$preset` to get Comark, the default. `Preset::Gfm` is the closest to what
league/commonmark renders with its GitHub extension.

## Use the renderer in PHP

The filter returns only the HTML. To read the front matter or build a table of
contents, inject the `Renderer` service declared above. Do the same for
`Transformer::StyleToClass`: the filter drops its stylesheet, which the renderer
returns in `$page->css`.

```php
use Oxmark\Renderer;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

final class PageController extends AbstractController
{
    #[Route('/changelog')]
    public function changelog(Renderer $renderer): Response
    {
        $markdown = file_get_contents($this->getParameter('kernel.project_dir').'/CHANGELOG.md');

        return $this->render('changelog.html.twig', ['page' => $renderer->render($markdown)]);
    }
}
```

```twig
<h1>{{ page.frontmatter.title ?? 'Changelog' }}</h1>

<nav>
    {% for heading in page.headings %}
        <a href="#{{ heading.id }}">{{ heading.text }}</a>
    {% endfor %}
</nav>

{{ page.html|raw }}
```

## Dark mode

Code blocks carry the colors of a light and a dark theme. Add
[Shiki's CSS](/php/library#styling) to switch between them.

## Twig without Symfony

Give the adapter to the runtime of Twig's Markdown extension:

```php
use Oxmark\{Renderer, TwigMarkdown};
use Twig\Extra\Markdown\{MarkdownExtension, MarkdownRuntime};
use Twig\RuntimeLoader\FactoryRuntimeLoader;

$twig->addExtension(new MarkdownExtension());
$twig->addRuntimeLoader(new FactoryRuntimeLoader([
    MarkdownRuntime::class => fn () => new MarkdownRuntime(new TwigMarkdown(new Renderer())),
]));
```
