import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import playground from './plugins/playground';

// BROKEN_LINKS=warn npm run build: to build while pages are being written
const brokenLinks = process.env.BROKEN_LINKS === 'warn' ? 'warn' : 'throw';

const config: Config = {
  title: 'Oneki.js',
  tagline: 'The batteries-included React framework and UI library',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
    faster: true,
  },

  url: 'https://oneki.github.io',
  baseUrl: '/',
  trailingSlash: false,

  // Used by `docusaurus deploy`: the built site is pushed to the master branch of oneki/oneki.github.io
  organizationName: 'oneki',
  projectName: 'oneki.github.io',
  deploymentBranch: 'master',

  onBrokenLinks: brokenLinks,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    // .md pages are plain CommonMark (readable as is by the LLMs, HTML comments allowed), .mdx pages are MDX
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: brokenLinks,
    },
  },

  presets: [
    [
      'classic',
      {
        docs: {
          id: 'default',
          path: 'docs',
          routeBasePath: 'docs',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/oneki/onekijs/edit/master/docs/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: ['docs', 'ui'],
        docsDir: ['docs', 'ui'],
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  plugins: [
    playground,
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'ui',
        path: 'ui',
        routeBasePath: 'ui',
        sidebarPath: './sidebars-ui.ts',
        editUrl: 'https://github.com/oneki/onekijs/edit/master/docs/',
      },
    ],
    [
      // llms.txt, llms-full.txt and a Markdown copy of every page, for the LLMs and the AI assistants
      'docusaurus-plugin-llms',
      {
        title: 'Oneki.js documentation',
        description:
          'Oneki.js is an opinionated React framework (state, services, data fetching, security, forms, i18n) and Oneki UI is its component library.',
        docsDir: [
          { path: 'docs', routeBasePath: 'docs', label: 'Oneki.js framework' },
          { path: 'ui', routeBasePath: 'ui', label: 'Oneki UI components' },
        ],
        generateMarkdownFiles: true,
        includeOrder: [
          'docs/introduction.md',
          'docs/quickstart.md',
          'docs/guides/**',
          'docs/**',
          'ui/introduction.md',
          'ui/components/index.md',
          'ui/**',
        ],
        rootContent: [
          'Packages: `onekijs` (framework for a Vite / React Router application), `onekijs-next` (the same framework for a',
          'Next.js App Router application), `onekijs-ui` (components, styled-components 6), `onekijs-theme-clarity` (a theme).',
          'Everything of the framework is imported from `onekijs` or `onekijs-next`, never from `onekijs-framework`.',
          'Target versions: React 19, React Router 8, Next.js 16, styled-components 6.',
        ].join('\n'),
        logLevel: 'quiet',
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Oneki.js',
      logo: {
        alt: 'Oneki.js logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'learn',
          position: 'left',
          label: 'Get started',
        },
        {
          type: 'docSidebar',
          sidebarId: 'guides',
          position: 'left',
          label: 'Guides',
        },
        {
          type: 'docSidebar',
          docsPluginId: 'ui',
          sidebarId: 'ui',
          position: 'left',
          label: 'Oneki UI',
        },
        {
          href: 'https://github.com/oneki/onekijs/blob/master/CHANGELOG.md',
          label: 'Changelog',
          position: 'right',
        },
        {
          href: 'https://github.com/oneki/onekijs',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Learn',
          items: [
            { label: 'Introduction', to: '/docs/introduction' },
            { label: 'Quickstart', to: '/docs/quickstart' },
          ],
        },
        {
          title: 'Oneki UI',
          items: [
            { label: 'Overview', to: '/ui/introduction' },
            { label: 'Components', to: '/ui/components' },
          ],
        },
        {
          title: 'More',
          items: [
            { label: 'GitHub', href: 'https://github.com/oneki/onekijs' },
            { label: 'npm', href: 'https://www.npmjs.com/package/onekijs' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Oneki. Released under the MIT license.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['bash', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
