import React from 'react';

interface InlineRichTextProps {
  text: string;
}

/**
 * Renders literal PDF text containing inline markdown markers:
 * - **bold** (may contain inline `code`)
 * - *italic*
 * - `inline code`
 */
export const InlineRichText: React.FC<InlineRichTextProps> = ({ text }) => {
  return <>{parseNodes(text, 'rt')}</>;
};

function parseNodes(input: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = input;
  let idx = 0;

  // Match **bold**, `code`, or *italic* in order of precedence
  const tokenRegex = /(\*\*[\s\S]+?\*\*|`[^`]+`|\*[^*\n]+\*)/;

  while (remaining.length > 0) {
    const match = tokenRegex.exec(remaining);
    if (!match) {
      nodes.push(remaining);
      break;
    }

    if (match.index > 0) {
      nodes.push(remaining.slice(0, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('**') && token.endsWith('**')) {
      const inner = token.slice(2, -2);
      nodes.push(
        <strong key={key} className="font-semibold text-slate-100">
          {parseNodes(inner, `${key}-b`)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      const inner = token.slice(1, -1);
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 border border-slate-700/80 text-cyan-300 font-mono text-[0.88em]"
        >
          {inner}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      const inner = token.slice(1, -1);
      nodes.push(
        <em key={key} className="italic text-slate-200">
          {parseNodes(inner, `${key}-i`)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    remaining = remaining.slice(match.index + token.length);
  }

  return nodes;
}
