import React, { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Highlight, type PrismTheme } from 'prism-react-renderer';
import styles from './styles.module.css';

type CodeEditorProps = {
  code: string;
  language: string;
  theme: PrismTheme;
  onChange: (code: string) => void;
};

const INDENT = '  ';

/**
 * A code editor made of a transparent <textarea> laid over the highlighted code: typing, selection, copy and
 * paste, undo and the input methods are the native ones of the browser.
 * Tab indents (Shift+Tab unindents); Escape then Tab leaves the editor.
 */
export default function CodeEditor({ code, language, theme, onChange }: CodeEditorProps): ReactNode {
  const escapedRef = useRef(false);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      escapedRef.current = true;
      return;
    }
    if (e.key !== 'Tab' || escapedRef.current) {
      escapedRef.current = false;
      return;
    }
    e.preventDefault();
    const textarea = e.currentTarget;
    const { selectionStart, selectionEnd, value } = textarea;
    const lineStart = value.lastIndexOf('\n', selectionStart - 1) + 1;
    if (!e.shiftKey && selectionStart === selectionEnd) {
      // execCommand keeps the native undo history
      document.execCommand('insertText', false, INDENT);
      return;
    }
    // Indent or unindent every selected line
    const selected = value.slice(lineStart, selectionEnd);
    const lines = selected.split('\n');
    const changed = lines.map((line) =>
      e.shiftKey ? line.replace(new RegExp(`^ {1,${INDENT.length}}`), '') : INDENT + line,
    );
    textarea.setSelectionRange(lineStart, selectionEnd);
    document.execCommand('insertText', false, changed.join('\n'));
    const delta = changed[0].length - lines[0].length;
    textarea.setSelectionRange(
      Math.max(lineStart, selectionStart + delta),
      selectionEnd + changed.join('\n').length - selected.length,
    );
  };

  return (
    <div className={styles.codeEditor} style={{ ...theme.plain }}>
      <Highlight code={code} language={language} theme={theme}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className={styles.codeHighlight} aria-hidden="true">
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
      <textarea
        className={styles.codeInput}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        aria-label="Code of the example"
      />
    </div>
  );
}
