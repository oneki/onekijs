import styled from 'styled-components';
import MarkdownComponent from './components/MarkdownComponent';
import { markdownStyle } from './style';

/**
 * Renders a Markdown text (paragraphs, headings, emphasis, code, lists, blockquotes, links, GFM tables) as React
 * elements. Supports a text received token by token (`streaming`). Default renderer of the answers of the `Chat`
 */
const Markdown = styled(MarkdownComponent)`
  ${markdownStyle}
`;

export default Markdown;
