import type { ReactNode } from 'react';
import InteractiveVisualizerWrapper from '../visuals/InteractiveVisualizerWrapper';
import VisualPipelineDiagram from '../visuals/VisualPipelineDiagram';
import { renderInline } from './inline';

export interface ListItem {
  content: string;
  formula?: string;
  pipeline?: string;
  pipelineTitle?: string;
}

export interface ListRootItem extends ListItem {
  subItems?: ListItem[];
}

export interface ListState {
  type: 'ul' | 'ol';
  start?: number;
  items: ListRootItem[];
}

function PipelineBlock({ item }: { item: ListItem }) {
  return (
    <InteractiveVisualizerWrapper
      title={item.pipelineTitle || 'Schemat blokowy toru transmisyjnego'}
      subtitle="Wizualizacja sekwencji elementów toru"
      badge="SCHEMAT TORU"
      icon="pipeline"
      defaultOpen={false}
    >
      <VisualPipelineDiagram raw={item.pipeline!} />
    </InteractiveVisualizerWrapper>
  );
}

function SubItems({ items }: { items: ListItem[] }) {
  return (
    <ul className="mt-2.5 ml-1 pl-3.5 border-l border-line space-y-2 text-[16px]">
      {items.map((sub, sIdx) => (
        <li key={sIdx} className="leading-relaxed">
          <div className="flex items-start gap-2">
            <span className="text-amber-soft/80 font-mono text-[15px] mt-px select-none shrink-0 font-bold">–</span>
            <div className="flex-1 min-w-0 text-txt/90">
              {sub.pipeline ? <PipelineBlock item={sub} /> : <span>{renderInline(sub.content)}</span>}
              {sub.formula && (
                <div className="my-2 py-1.5 px-2.5 bg-ink2/80 rounded-lg border border-line text-center overflow-x-auto text-[16px]">
                  {renderInline(sub.formula)}
                </div>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ItemBody({ item }: { item: ListRootItem }) {
  return (
    <div className="flex-1 min-w-0">
      {item.pipeline ? <PipelineBlock item={item} /> : <span className="text-txt">{renderInline(item.content)}</span>}
      {item.formula && (
        <div className="my-2.5 py-2 px-3 bg-ink2/80 rounded-lg border border-line text-center overflow-x-auto text-[17px]">
          {renderInline(item.formula)}
        </div>
      )}
      {item.subItems && item.subItems.length > 0 && <SubItems items={item.subItems} />}
    </div>
  );
}

/** Renderuje listę numerowaną lub punktowaną (z podpunktami, wzorami i schematami toru). */
export function renderList(list: ListState, key: string): ReactNode {
  if (list.type === 'ol') {
    return (
      <ol key={key} className="space-y-3 mb-5 text-[17px] text-txt font-sans">
        {list.items.map((item, iIdx) => (
          <li key={iIdx} className="leading-relaxed">
            <div className="flex items-start gap-2.5">
              <span className="font-mono text-[14px] font-bold text-amber bg-ink2 px-2 py-0.5 rounded-md border border-line shrink-0 mt-px select-none">
                {(list.start ?? 1) + iIdx}.
              </span>
              <ItemBody item={item} />
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ul key={key} className="space-y-3 mb-5 text-[17px] text-txt font-sans">
      {list.items.map((item, iIdx) => (
        <li key={iIdx} className="leading-relaxed">
          <div className="flex items-start gap-2.5">
            <span className="inline-block w-2 h-2 rounded-full bg-amber/90 mt-[7.5px] shrink-0 shadow-sm shadow-amber/30" />
            <ItemBody item={item} />
          </div>
        </li>
      ))}
    </ul>
  );
}
