<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/oxmark/docs/main/.github/assets/banner-dark.png">
    <img alt="Oxmark documentation" src="https://raw.githubusercontent.com/oxmark/docs/main/.github/assets/banner-light.png" width="100%">
  </picture>
</h1>

The documentation site of the Oxmark libraries: [oxmark](https://github.com/oxmark/oxmark)
(Comark), [oxlight](https://github.com/oxmark/oxlight) (Shiki),
[oxmaid](https://github.com/oxmark/oxmaid) (Mermaid), and the PHP
[extension](https://github.com/oxmark/oxmark-php-ext) and
[library](https://github.com/oxmark/oxmark-php).

Published at <https://oxmark.cigalis.fr>. Built with
[VitePress](https://vitepress.dev) and deployed to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`.

## Development

```sh
npm ci
npm run dev      # local server with hot reload
npm run build    # static site in .vitepress/dist
npm run preview  # serve the build
```

The API reference lives on docs.rs; this site links to it rather than
duplicating it. Benchmark tables and the oxmaid conformance table are copied
from the libraries' READMEs: update them here when they change there.

## License

Apache-2.0

---

Oxmark is maintained by [Cigalis](https://cigalis.fr).
