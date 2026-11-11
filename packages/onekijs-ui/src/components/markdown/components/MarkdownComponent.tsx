import React, { createElement, FC, Fragment, ReactNode, useMemo } from 'react';
import { addClassname } from '../../../utils/style';
import { parseMarkdown } from '../parser';
import { MarkdownBlock, MarkdownInline, MarkdownLinkProps, MarkdownProps } from '../typings';
import DefaultMarkdownLink from './DefaultMarkdownLink';

type LinkRenderer = FC<MarkdownLinkProps>;

const renderInlines = (nodes: MarkdownInline[], Link: LinkRenderer): ReactNode[] =>
  nodes.map((node, key) => renderInline(node, key, Link));

const renderInline = (node: MarkdownInline, key: number, Link: LinkRenderer): ReactNode => {
  switch (node.type) {
    case 'text':
      return <Fragment key={key}>{node.value}</Fragment>;
    case 'strong':
      return <strong key={key}>{renderInlines(node.children, Link)}</strong>;
    case 'emphasis':
      return <em key={key}>{renderInlines(node.children, Link)}</em>;
    case 'delete':
      return <del key={key}>{renderInlines(node.children, Link)}</del>;
    case 'inlineCode':
      return <code key={key}>{node.value}</code>;
    case 'break':
      return <br key={key} />;
    case 'link':
      return (
        <Link key={key} href={node.url} external={node.external} title={node.title} className="o-markdown-link">
          {renderInlines(node.children, Link)}
        </Link>
      );
    default:
      return null;
  }
};

// in a tight list, the paragraphs of an item are rendered without <p>
const renderBlocks = (blocks: MarkdownBlock[], Link: LinkRenderer, tight = false): ReactNode[] =>
  blocks.map((block, key) => renderBlock(block, key, tight, Link));

const renderBlock = (block: MarkdownBlock, key: number, tight: boolean, Link: LinkRenderer): ReactNode => {
  switch (block.type) {
    case 'paragraph':
      if (tight) {
        return <Fragment key={key}>{renderInlines(block.children, Link)}</Fragment>;
      }
      return <p key={key}>{renderInlines(block.children, Link)}</p>;
    case 'heading':
      return createElement(
        `h${block.level}`,
        { key, className: `o-markdown-h${block.level}` },
        renderInlines(block.children, Link),
      );
    case 'code':
      return (
        <pre key={key} className={block.closed ? undefined : 'o-markdown-code-open'}>
          <code className={block.lang ? `language-${block.lang}` : undefined}>{block.value}</code>
        </pre>
      );
    case 'list': {
      const items = block.items.map((item, index) => (
        <li key={index}>{renderBlocks(item.children, Link, !block.loose)}</li>
      ));
      if (block.ordered) {
        return (
          <ol key={key} start={block.start !== undefined && block.start !== 1 ? block.start : undefined}>
            {items}
          </ol>
        );
      }
      return <ul key={key}>{items}</ul>;
    }
    case 'blockquote':
      return <blockquote key={key}>{renderBlocks(block.children, Link)}</blockquote>;
    case 'thematicBreak':
      return <hr key={key} />;
    case 'table':
      return (
        <div key={key} className="o-markdown-table">
          <table>
            <thead>
              <tr>
                {block.header.map((cell, index) => (
                  <th key={index} style={block.align[index] ? { textAlign: block.align[index] } : undefined}>
                    {renderInlines(cell, Link)}
                  </th>
                ))}
              </tr>
            </thead>
            {block.rows.length > 0 && (
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, index) => (
                      <td key={index} style={block.align[index] ? { textAlign: block.align[index] } : undefined}>
                        {renderInlines(cell, Link)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      );
    default:
      return null;
  }
};

/**
 * Renders a Markdown text as React elements (never as raw HTML: any HTML in the text is displayed as text). The text
 * is parsed again only when it changes. The links are rendered by `LinkComponent`
 */
const MarkdownComponent: React.FC<MarkdownProps> = ({
  content,
  streaming = false,
  className,
  LinkComponent = DefaultMarkdownLink,
}) => {
  const blocks = useMemo(() => parseMarkdown(content, { streaming }), [content, streaming]);
  let classNames = addClassname('o-markdown', className, false);
  if (streaming) {
    classNames = addClassname('o-markdown-streaming', classNames);
  }
  return <div className={classNames}>{renderBlocks(blocks, LinkComponent)}</div>;
};

export default MarkdownComponent;
