import type { ReactNode } from 'react';
import BjtCharacteristicsVisualizer from '../visuals/BjtCharacteristicsVisualizer';
import EyeDiagramVisualizer from '../visuals/EyeDiagramVisualizer';
import InteractiveVisualizerWrapper from '../visuals/InteractiveVisualizerWrapper';
import MosfetVisualizer from '../visuals/MosfetVisualizer';
import OpticalPowerBudgetVisualizer from '../visuals/OpticalPowerBudgetVisualizer';
import VisualPipelineDiagram from '../visuals/VisualPipelineDiagram';

type Icon = 'chart' | 'circuit' | 'eye' | 'pipeline';

interface VizDef {
  keyPrefix: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: Icon;
  Component: () => ReactNode;
}

const OPTICAL: VizDef = {
  keyPrefix: 'viz-opt',
  title: 'Rysunek 4.10. Moc w łączu w funkcji odległości',
  subtitle: 'Wizualizacja budżetu mocy łącza optycznego ze schematem z podręcznika',
  badge: 'BUDŻET MOCY P(z)',
  icon: 'chart',
  Component: OpticalPowerBudgetVisualizer,
};

const BJT: VizDef = {
  keyPrefix: 'viz-bjt',
  title: 'Tranzystor Bipolarny (BJT): Rysunki 7.2 i 7.3 z podręcznika',
  subtitle: 'Interaktywna charakterystyka wyjściowa I-V oraz rozkład barier potencjału (wanna)',
  badge: 'TRANZYSTOR BJT',
  icon: 'circuit',
  Component: BjtCharacteristicsVisualizer,
};

const MOSFET: VizDef = {
  keyPrefix: 'viz-mosfet',
  title: 'Tranzystor Polowy MOSFET: Rysunki 7.4 – 7.8 z podręcznika',
  subtitle: 'Interaktywny przekrój podłoża, indukcja kanału inwersyjnego oraz charakterystyka Id(Uds)',
  badge: 'TRANZYSTOR MOSFET',
  icon: 'circuit',
  Component: MosfetVisualizer,
};

const EYE: VizDef = {
  keyPrefix: 'viz-eye',
  title: 'Rysunek 5.4. Wykres oczkowy (Eye Diagram)',
  subtitle: 'Interaktywna analiza parametrów jakości sygnału cyfrowego i zniekształceń',
  badge: 'WYKRES OCZKOWY',
  icon: 'eye',
  Component: EyeDiagramVisualizer,
};

/** Dyrektywy `:::viz-...:::` w treści rozwiązań → interaktywne wizualizacje. */
export const VISUALIZER_DIRECTIVES: Record<string, VizDef> = {
  'viz-optical-budget': OPTICAL,
  'viz-bjt-characteristics': BJT,
  'viz-bjt': BJT,
  'viz-mosfet': MOSFET,
  'viz-eye-diagram': EYE,
  'viz-eye': EYE,
};

export function parseDirective(trimmed: string): string {
  return trimmed.replace(/^:::\s*/, '').replace(/\s*:::$/, '').trim();
}

export function renderDirective(tag: string, lineIdx: number): ReactNode | null {
  const def = VISUALIZER_DIRECTIVES[tag];
  if (!def) return null;
  const { Component } = def;
  return (
    <InteractiveVisualizerWrapper
      key={`${def.keyPrefix}-${lineIdx}`}
      title={def.title}
      subtitle={def.subtitle}
      badge={def.badge}
      icon={def.icon}
      defaultOpen={false}
    >
      <Component />
    </InteractiveVisualizerWrapper>
  );
}

export function renderStandalonePipeline(pipe: { pipeline: string; title?: string }, lineIdx: number): ReactNode {
  return (
    <InteractiveVisualizerWrapper
      key={`pipeline-${lineIdx}`}
      title={pipe.title || 'Schemat blokowy toru transmisyjnego'}
      subtitle="Wizualizacja sekwencji elementów toru optycznego"
      badge="SCHEMAT TORU"
      icon="pipeline"
      defaultOpen={false}
    >
      <VisualPipelineDiagram raw={pipe.pipeline} />
    </InteractiveVisualizerWrapper>
  );
}
