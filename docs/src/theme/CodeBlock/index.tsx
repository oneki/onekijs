import React, { type ReactNode } from 'react';
import CodeBlock from '@theme-original/CodeBlock';
import type CodeBlockType from '@theme/CodeBlock';
import type { WrapperProps } from '@docusaurus/types';
import Playground from '@site/src/components/Playground';

type Props = WrapperProps<typeof CodeBlockType> & { live?: boolean };

/** A code fence with the `live` option (```tsx live) is rendered as an editable example */
export default function CodeBlockWrapper({ live, ...props }: Props): ReactNode {
  if (live) {
    return <Playground {...props} />;
  }
  return <CodeBlock {...props} />;
}
