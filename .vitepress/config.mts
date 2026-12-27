import { defineConfig, type HeadConfig } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'
import { benchmarkBars } from './benchmark-bars'

const github = 'https://github.com/oxmark'
const hostname = 'https://oxmark.cigalis.fr'
const siteDescription =
  'Fast Rust ports of Comark, Shiki and Mermaid: Markdown to HTML, syntax highlighting and diagrams to SVG, for Rust, PHP and JavaScript.'
const ogImage = `${hostname}/og-image.png`

/** The canonical URL of a page, from its source path (`rust/oxmark.md`). */
function pageUrl(relativePath: string): string {
  const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
  return `${hostname}/${path}`
}

/** Schema.org data: the site, and the projects it documents. */
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${hostname}/#website`,
      name: 'Oxmark',
      url: `${hostname}/`,
      description: siteDescription,
      inLanguage: 'en',
      publisher: { '@type': 'Organization', name: 'Cigalis', url: 'https://cigalis.fr' },
    },
    ...[
      ['oxmark', 'oxmark', 'Rust Markdown parser and HTML renderer for Comark, CommonMark and GFM.', 'Rust'],
      ['oxlight', 'oxlight', 'Rust port of Shiki: syntax highlighting with TextMate grammars and VS Code themes.', 'Rust'],
      ['oxmaid', 'oxmaid', 'Rust port of Mermaid: text-to-diagram rendering to SVG without a browser.', 'Rust'],
      ['oxmark-php-ext', 'ext-oxmark', 'Native PHP extension for Markdown, syntax highlighting and Mermaid SVG.', 'PHP'],
      ['oxmark-php', 'oxmark/oxmark', 'PHP Markdown library with Shiki highlighting and Mermaid diagrams.', 'PHP'],
      ['oxmark-js', '@oxmark/oxmark', 'Comark Markdown to HTML for JavaScript and TypeScript, in WebAssembly.', 'JavaScript'],
    ].map(([repo, name, description, language]) => ({
      '@type': 'SoftwareSourceCode',
      name,
      description,
      codeRepository: `${github}/${repo}`,
      programmingLanguage: language,
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      isPartOf: { '@id': `${hostname}/#website` },
    })),
  ],
}

export default defineConfig({
  title: 'Oxmark',
  description: siteDescription,
  lang: 'en-US',
  base: '/',
  cleanUrls: true,
  srcExclude: ['README.md'],
  lastUpdated: true,
  sitemap: { hostname },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#c2410c' }],
    ['meta', { property: 'og:site_name', content: 'Oxmark' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'en_US' }],
    ['meta', { property: 'og:image', content: ogImage }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Oxmark: fast Rust ports of Comark, Shiki and Mermaid' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: ogImage }],
    ['script', { type: 'application/ld+json' }, JSON.stringify(structuredData)],
  ],

  // Per-page canonical URL, Open Graph and Twitter tags.
  transformHead({ pageData, title, description }) {
    if (pageData.isNotFound) return [['meta', { name: 'robots', content: 'noindex' }]]
    const url = pageUrl(pageData.relativePath)
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    ]
    return head
  },

  // llms.txt, llms-full.txt and a Markdown copy of every page, for LLMs.
  vite: {
    plugins: [
      llmstxt({
        domain: hostname,
        // Hidden text on the home page can read as cloaking to search engines.
        injectLLMHint: false,
        title: 'Oxmark',
        description: siteDescription,
        details:
          'Oxmark is a family of Rust libraries: oxmark (Comark, CommonMark and GFM Markdown to HTML), oxlight (Shiki syntax highlighting) and oxmaid (Mermaid diagrams to SVG). They ship as Rust crates, a native PHP extension, a Composer library and an npm package in WebAssembly. API reference lives on docs.rs.',
      }),
    ],
  },

  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    config: benchmarkBars,
  },

  themeConfig: {
    logo: { light: '/logo.svg', dark: '/logo-dark.svg', alt: 'Oxmark' },

    nav: [
      { text: 'Guide', link: '/guide/', activeMatch: '/guide/' },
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
      { text: 'Migrate', link: '/migrate/', activeMatch: '/migrate/' },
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
        link: '/guide/',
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
        link: '/php/',
        items: [
          { text: 'Composer library', link: '/php/library' },
          { text: 'Native extension', link: '/php/extension' },
          { text: 'Install on servers and hosts', link: '/php/hosting' },
          { text: 'Custom grammars', link: '/php/grammars' },
          { text: 'Use with Symfony', link: '/php/symfony' },
          { text: 'Use with Laravel', link: '/php/laravel' },
        ],
      },
      {
        text: 'JavaScript',
        items: [{ text: 'npm package', link: '/js/' }],
      },
      {
        text: 'Migrate',
        link: '/migrate/',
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
