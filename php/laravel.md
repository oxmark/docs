---
title: "Use Oxmark with Laravel"
description: "Render Markdown in Laravel with Oxmark: a Str::oxmark() macro, a Blade directive and a config file, with highlighted code and Mermaid diagrams."
---

# Use with Laravel

`Str::markdown()` always uses league/commonmark, and Laravel has no setting to
change that. Add your own `Str::oxmark()` next to it instead. There is no
package to install: copy the two files below.

## Install

Install the [native extension](/php/extension#install) first, then the library:

```sh
composer require oxmark/oxmark
```

## Set the options

The keys of this file are the [options of the library](/php/library#options):

```php
<?php
// config/oxmark.php

use Oxmark\Preset;
use Oxmark\Transformer;

return [
    'preset' => Preset::Gfm,
    'frontmatter' => true,
    'headingIds' => true,
    'transformers' => [Transformer::NotationDiff],
];
```

`Preset::Gfm` is the closest to `Str::markdown()`. Leave it out to get Comark,
the default. The file works with `php artisan config:cache`, as long as you do
not set `loadGrammar`: Laravel cannot cache a closure.

## Register the macro

```php
<?php
// app/Providers/AppServiceProvider.php

namespace App\Providers;

use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Oxmark\Renderer;
use Oxmark\RenderOptions;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(Renderer::class, fn () => new Renderer(
            new RenderOptions(...config('oxmark')),
        ));
    }

    public function boot(): void
    {
        Str::macro('oxmark', fn (?string $markdown): string => app(Renderer::class)->render($markdown ?? '')->html);

        Blade::directive('oxmark', fn (string $expression): string => "<?php echo \\Illuminate\\Support\\Str::oxmark({$expression}); ?>");
    }
}
```

A renderer holds nothing but its options, so the singleton is also safe with
Octane.

## Render Markdown in Blade

These two lines are equivalent:

```blade
@oxmark($post->body)

{!! Str::oxmark($post->body) !!}
```

Neither escapes the HTML. Oxmark sanitizes it by default: see
[Security](/rust/security).

::: warning
`Str::markdown()` lets raw HTML through; Oxmark's GFM preset escapes it. If your
content contains HTML, see
[Migrate from league/commonmark](/migrate/league-commonmark#configuration).
:::

## Use the renderer in PHP

`Str::oxmark()` returns only the HTML. To read the front matter or build a table
of contents, inject the renderer:

```php
use Illuminate\Support\Facades\Route;
use Oxmark\Renderer;

Route::get('/changelog', function (Renderer $renderer) {
    $markdown = file_get_contents(base_path('CHANGELOG.md'));

    return view('changelog', ['page' => $renderer->render($markdown)]);
});
```

```blade
<h1>{{ $page->frontmatter()['title'] ?? 'Changelog' }}</h1>

<nav>
    @foreach ($page->headings as $heading)
        <a href="#{{ $heading->id }}">{{ $heading->text }}</a>
    @endforeach
</nav>

{!! $page->html !!}
```

## Dark mode

Code blocks carry the colors of a light and a dark theme. Add
[Shiki's CSS](/php/library#styling) to switch between them.
