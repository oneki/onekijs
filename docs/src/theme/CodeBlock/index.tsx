import React, { type ReactNode } from 'react';
import CodeBlock from '@theme-original/CodeBlock';
import type CodeBlockType from '@theme/CodeBlock';
import type { WrapperProps } from '@docusaurus/types';
import Playground from '@site/src/components/Playground';

type Props = WrapperProps<typeof CodeBlockType> & { live?: boolean | string };

/**
 * A code fence with the `live` option (```tsx live) is rendered as an editable example.
 * The option is read from the metastring: in the .md pages (CommonMark), the `live` prop arrives as an empty string.
 */
export default function CodeBlockWrapper({ live, ...props }: Props): ReactNode {
  const isLive = live === true || (props.metastring ?? '').split(/\s+/).includes('live');
  if (isLive) {
    return <Playground {...props} />;
  }
  return <CodeBlock {...props} />;
}
