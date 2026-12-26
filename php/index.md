---
title: "Oxmark for PHP: Composer library and native extension"
description: "Use Oxmark from PHP: the Composer library, the native extension, installation on servers and web hosts, and guides for Symfony and Laravel."
---

# PHP

Most projects need two things: the native extension, which does the rendering,
and the Composer library, which gives it a typed API.

## Install

- [Composer library](/php/library): install, render and configure.
- [Native extension](/php/extension): install `ext-oxmark` with PIE.
- [Install on servers and hosts](/php/hosting): Docker, Laravel Forge, shared
  hosting and more.

## Use

- [Use with Symfony](/php/symfony), through Twig's `markdown_to_html` filter.
- [Use with Laravel](/php/laravel), with a `Str` macro and a Blade directive.
- [Custom grammars](/php/grammars): replace the embedded grammars with your own.

Coming from another PHP library? Migrate from
[league/commonmark](/migrate/league-commonmark) or
[Parsedown](/migrate/parsedown).
