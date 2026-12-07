import React from 'react';
import { InlineRichText } from './InlineRichText';

interface MarkdownTableProps {
  headers: string[];
  rows: string[][];
}

export const MarkdownTable: React.FC<MarkdownTableProps> = ({
  headers,
  rows,
}) => {
  return (
    <div className="my-5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/70 shadow-md">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-slate-900 border-b border-slate-800 text-slate-200">
            {headers.map((header, idx) => (
              <th
                key={idx}
                className="px-4 py-3 font-semibold tracking-wide text-xs uppercase text-cyan-300"
              >
                <InlineRichText text={header} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/80">
          {rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className="hover:bg-slate-800/40 transition-colors"
            >
              {row.map((cell, cellIdx) => (
                <td
                  key={cellIdx}
                  className="px-4 py-3 text-slate-300 leading-relaxed align-top"
                >
                  <InlineRichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
