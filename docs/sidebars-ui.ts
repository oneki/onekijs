import type { SidebarsConfig } from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  ui: [
    'introduction',
    {
      type: 'category',
      label: 'Components',
      link: { type: 'doc', id: 'components/index' },
      items: [
        {
          type: 'category',
          label: 'Actions & feedback',
          collapsed: false,
          items: ['components/button'],
        },
        {
          type: 'category',
          label: 'Data display',
          collapsed: false,
          items: ['components/table'],
        },
      ],
    },
  ],
};

export default sidebars;
