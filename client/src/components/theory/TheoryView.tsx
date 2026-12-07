import React from 'react';
import { AlertTriangle, ArrowRight, BookOpen } from 'lucide-react';
import { ChapterData, TheoryBlock } from '../../types/course';
import { InlineRichText } from './InlineRichText';
import { CodeBlock } from './CodeBlock';
import { MarkdownTable } from './MarkdownTable';
import { useCourseStore } from '../../store/useCourseStore';

interface TheoryBlocksRendererProps {
  blocks: TheoryBlock[];
  compact?: boolean;
}

export const TheoryBlocksRenderer: React.FC<TheoryBlocksRendererProps> = ({
  blocks,
  compact = false,
}) => {
  return (
    <div className={compact ? 'space-y-3' : 'space-y-4'}>
      {blocks.map((block, index) => {
        if (block.type === 'heading') {
          if (block.level === 2) {
            return (
              <h2
                key={index}
                className="pt-4 first:pt-0 text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2 border-b border-slate-800/80 pb-2"
              >
                <span className="w-1.5 h-5 rounded-full bg-cyan-400 shrink-0" />
                <span>
                  <InlineRichText text={block.text} />
                </span>
              </h2>
            );
          }
          return (
            <h3
              key={index}
              className="pt-2 text-base font-semibold text-cyan-200"
            >
              <InlineRichText text={block.text} />
            </h3>
          );
        }

        if (block.type === 'paragraph') {
          if (block.isWarning) {
            return (
              <div
                key={index}
                className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-100 leading-relaxed"
              >
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-sm sm:text-base">
                  <InlineRichText text={block.text} />
                </div>
              </div>
            );
          }
          return (
            <p
              key={index}
              className={`${compact ? 'text-sm' : 'text-base'} text-slate-300 leading-relaxed`}
            >
              <InlineRichText text={block.text} />
            </p>
          );
        }

        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={index}
              className={`space-y-2.5 ${
                block.ordered ? 'list-decimal pl-5' : 'pl-1'
              }`}
            >
              {block.items.map((item, itemIdx) => {
                if (item.isWarning) {
                  return (
                    <li
                      key={itemIdx}
                      className="list-none -ml-1 flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-100 leading-relaxed"
                    >
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                      <div className={compact ? 'text-sm' : 'text-[0.95rem]'}>
                        <InlineRichText text={item.text} />
                        {item.subitems && item.subitems.length > 0 && (
                          <ul className="mt-2 space-y-1.5 pl-4 list-disc text-amber-200/90">
                            {item.subitems.map((sub, subIdx) => (
                              <li key={subIdx}>
                                <InlineRichText text={sub} />
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                }

                return (
                  <li
                    key={itemIdx}
                    className={`${
                      block.ordered ? 'pl-1 text-slate-300' : 'flex items-start gap-2.5 text-slate-300'
                    } ${compact ? 'text-sm' : 'text-[0.95rem]'} leading-relaxed`}
                  >
                    {!block.ordered && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <InlineRichText text={item.text} />
                      {item.subitems && item.subitems.length > 0 && (
                        <ul className="mt-2 space-y-1.5 pl-4 border-l border-slate-800">
                          {item.subitems.map((sub, subIdx) => (
                            <li
                              key={subIdx}
                              className="flex items-start gap-2 text-slate-300/95"
                            >
                              <span className="w-1 h-1 rounded-full bg-slate-500 mt-2 shrink-0" />
                              <span>
                                <InlineRichText text={sub} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ListTag>
          );
        }

        if (block.type === 'code') {
          return (
            <CodeBlock
              key={index}
              code={block.code}
              language={block.language}
            />
          );
        }

        if (block.type === 'table') {
          return (
            <MarkdownTable
              key={index}
              headers={block.headers}
              rows={block.rows}
            />
          );
        }

        return null;
      })}
    </div>
  );
};

interface TheoryViewProps {
  chapter: ChapterData;
}

export const TheoryView: React.FC<TheoryViewProps> = ({ chapter }) => {
  const setActiveTab = useCourseStore((s) => s.setActiveTab);

  return (
    <div className="h-full overflow-y-auto px-4 sm:px-8 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center gap-2.5 text-xs font-medium uppercase tracking-wider text-cyan-400">
          <BookOpen className="w-4 h-4" />
          <span>Fundamentos teóricos — {chapter.numberLabel}</span>
        </div>

        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 p-6 sm:p-8 shadow-xl">
          <TheoryBlocksRenderer blocks={chapter.theory} />
        </div>

        <div className="mt-6 flex justify-end pb-6">
          <button
            type="button"
            onClick={() => setActiveTab('solved')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors shadow-lg shadow-cyan-500/20"
          >
            <span>Ir al Ejercicio resuelto</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
