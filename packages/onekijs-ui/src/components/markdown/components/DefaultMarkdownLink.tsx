import React, { FC } from 'react';
import { MarkdownLinkProps } from '../typings';

/**
 * The default renderer of the links of a Markdown text: an external link (`http:`, `https:`, `mailto:`) opens in a new
 * tab with `rel="noopener noreferrer"`, a relative link is a plain `<a href>`
 */
const DefaultMarkdownLink: FC<MarkdownLinkProps> = ({ href, external, title, className, children }) => {
  if (external) {
    return (
      <a href={href} title={title} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <a href={href} title={title} className={className}>
      {children}
    </a>
  );
};

export default DefaultMarkdownLink;
