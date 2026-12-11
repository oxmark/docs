import { defineConfig } from 'vitepress'

const github = 'https://github.com/oxmark'

export default defineConfig({
  title: 'Oxmark',
  description:
    'Fast Rust ports of Comark, Shiki and Mermaid, with bindings for PHP and JavaScript.',
  lang: 'en-US',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: 'https://oxmark.cigalis.fr' },
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }]],

  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },

  themeConfig: {
    logo: { light: '/logo.svg', dark: '/logo-dark.svg', alt: 'Oxmark' },

    nav: [
      { text: 'Guide', link: '/guide/what-is-oxmark', activeMatch: '/guide/' },
      {
        text: 'Libraries',
        items: [
          {
            text: 'Rust',
            items: [
              { text: 'oxmark (Comark)', link: '/rust/oxmark' },
              { text: 'oxlight (Shiki)', link: '/rust/oxlight' },
              { text: 'oxmaid (Mermaid)', link: '/rust/oxmaid' },
            ],
          },
          {
            text: 'PHP',
            items: [
              { text: 'Composer library', link: '/php/library' },
              { text: 'Native extension', link: '/php/extension' },
            ],
          },
          {
            text: 'JavaScript',
            items: [{ text: 'npm package (WebAssembly)', link: '/js/' }],
          },
        ],
      },
      { text: 'Migrate', link: '/migrate/comark', activeMatch: '/migrate/' },
      { text: 'Benchmarks', link: '/guide/benchmarks' },
      {
        text: 'API reference',
        items: [
          { text: 'oxmark on docs.rs', link: 'https://docs.rs/oxmark' },
          { text: 'oxlight on docs.rs', link: 'https://docs.rs/oxlight' },
          { text: 'oxmaid on docs.rs', link: 'https://docs.rs/oxmaid' },
        ],
      },
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'What is Oxmark?', link: '/guide/what-is-oxmark' },
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Benchmarks', link: '/guide/benchmarks' },
        ],
      },
      {
        text: 'oxmark: Markdown',
        items: [
          { text: 'Overview', link: '/rust/oxmark' },
          { text: 'Comark syntax', link: '/rust/comark-syntax' },
          { text: 'Highlighting and Mermaid', link: '/rust/highlighting-and-mermaid' },
          { text: 'Streaming AI output', link: '/rust/streaming' },
          { text: 'Security', link: '/rust/security' },
        ],
      },
      {
        text: 'oxlight: highlighting',
        items: [
          { text: 'Overview', link: '/rust/oxlight' },
          { text: 'Grammars and themes', link: '/rust/oxlight-grammars' },
        ],
      },
      {
        text: 'oxmaid: diagrams',
        items: [
          { text: 'Overview', link: '/rust/oxmaid' },
          { text: 'Conformance with Mermaid', link: '/rust/oxmaid-conformance' },
        ],
      },
      {
        text: 'PHP',
        items: [
          { text: 'Composer library', link: '/php/library' },
          { text: 'Native extension', link: '/php/extension' },
          { text: 'Custom grammars', link: '/php/grammars' },
        ],
      },
      {
        text: 'JavaScript',
        items: [{ text: 'npm package', link: '/js/' }],
      },
      {
        text: 'Migrate',
        items: [
          { text: 'From Comark', link: '/migrate/comark' },
          { text: 'From Shiki', link: '/migrate/shiki' },
          { text: 'From Mermaid', link: '/migrate/mermaid' },
          { text: 'From league/commonmark', link: '/migrate/league-commonmark' },
          { text: 'From Parsedown', link: '/migrate/parsedown' },
        ],
      },
    ],

    socialLinks: [{ icon: 'github', link: github }],

    editLink: {
      pattern: `${github}/docs/edit/main/:path`,
      text: 'Edit this page on GitHub',
    },

    search: { provider: 'local' },

    footer: {
      message: 'Released under the Apache-2.0 License.',
      copyright: 'Maintained by <a href="https://cigalis.fr">Cigalis</a>',
    },
  },
})
