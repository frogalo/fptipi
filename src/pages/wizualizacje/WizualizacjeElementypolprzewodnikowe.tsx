import React, { useEffect, useRef } from 'react';
import { typesetMathJax } from '@/utils/mathjax';
import Footer from '../../components/Footer';
import { VizPageHeader, VizToc } from '../../features/wizualizacje/ui';
import BandModel from '../../features/wizualizacje/polprzewodniki/BandModel';
import FermiDirac from '../../features/wizualizacje/polprzewodniki/FermiDirac';
import CarrierConcentration from '../../features/wizualizacje/polprzewodniki/CarrierConcentration';
import ExcessCarriers from '../../features/wizualizacje/polprzewodniki/ExcessCarriers';
import PnJunction from '../../features/wizualizacje/polprzewodniki/PnJunction';
import BjtCharacteristics from '../../features/wizualizacje/polprzewodniki/BjtCharacteristics';
import MosfetViz from '../../features/wizualizacje/polprzewodniki/MosfetViz';
import FlashCell from '../../features/wizualizacje/polprzewodniki/FlashCell';

const TOC = [
  { id: 'pasma', label: 'Model pasmowy' },
  { id: 'fermi', label: 'Fermi–Dirac' },
  { id: 'koncentracja', label: 'n(T)' },
  { id: 'nadmiarowe', label: 'Generacja i rekombinacja' },
  { id: 'zlacze', label: 'Złącze p–n' },
  { id: 'bjt', label: 'Tranzystor bipolarny' },
  { id: 'mosfet', label: 'MOSFET' },
  { id: 'flash', label: 'Flash EEPROM' },
];

export default function WizualizacjeElementypolprzewodnikowe() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    typesetMathJax(rootRef.current);
  }, []);

  return (
    <div ref={rootRef} className="max-w-[960px] mx-auto px-4 pt-6">
      <VizPageHeader
        title="Półprzewodniki i tranzystory"
        lede="Od modelu pasmowego i statystyki Fermiego–Diraca, przez złącze p–n, po tranzystory bipolarne, MOSFET i komórkę pamięci Flash. Każdy wykres liczy wzory z podręcznika (rozdz. 6–7) — zmieniaj parametry i najeżdżaj na krzywe."
      />
      <VizToc items={TOC} />

      <BandModel />
      <FermiDirac />
      <CarrierConcentration />
      <ExcessCarriers />
      <PnJunction />
      <BjtCharacteristics />
      <MosfetViz />
      <FlashCell />

      <Footer>FPTiTI · Wizualizacje interaktywne · Półprzewodniki i tranzystory (rozdz. 6–7)</Footer>
    </div>
  );
}
