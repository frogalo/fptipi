import React from 'react';
import Footer from '../../components/Footer';
import { VizPageHeader, VizToc } from '../../features/wizualizacje/ui';
import PlaneWave from '../../features/wizualizacje/fale_em/PlaneWave';
import Refraction from '../../features/wizualizacje/fale_em/Refraction';
import Young from '../../features/wizualizacje/fale_em/Young';
import LineOfSight from '../../features/wizualizacje/fale_em/LineOfSight';
import LinkBudget from '../../features/wizualizacje/fale_em/LinkBudget';
import FresnelZone from '../../features/wizualizacje/fale_em/FresnelZone';

const TOC = [
  { id: 'fala-tem', label: '1 · Fala płaska TEM' },
  { id: 'snell', label: '2 · Odbicie i załamanie' },
  { id: 'young', label: '3 · Interferencja Younga' },
  { id: 'zasieg-los', label: '4 · Zasięg widoczności' },
  { id: 'bilans', label: '5 · Równanie transmisji' },
  { id: 'fresnel', label: '6 · Strefy Fresnela' },
];

export default function WizualizacjeFaleem() {
  return (
    <div className="max-w-[960px] mx-auto px-4 pt-6">
      <VizPageHeader
        title="Fale elektromagnetyczne i propagacja"
        lede="Interaktywne modele do rozdziałów 2–3 podręcznika: fala płaska TEM, zjawiska falowe na granicy ośrodków, interferencja oraz zasięg łącza radiowego w wolnej przestrzeni. Wzory i oznaczenia jak w podręczniku."
      />
      <VizToc items={TOC} />
      <PlaneWave />
      <Refraction />
      <Young />
      <LineOfSight />
      <LinkBudget />
      <FresnelZone />
      <Footer>FPTiTI · Wizualizacje interaktywne · Fale EM i propagacja (rozdz. 2–3)</Footer>
    </div>
  );
}
