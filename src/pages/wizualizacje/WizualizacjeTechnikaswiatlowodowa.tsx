import React from 'react';
import Footer from '../../components/Footer';
import ReachVsBitrate from '../../features/wizualizacje/ReachVsBitrate';
import { VizPageHeader, VizToc } from '../../features/wizualizacje/ui';
import TotalInternalReflection from '../../features/wizualizacje/swiatlowody/TotalInternalReflection';
import ModeCount from '../../features/wizualizacje/swiatlowody/ModeCount';
import ModalDispersion from '../../features/wizualizacje/swiatlowody/ModalDispersion';
import ChromaticDispersion from '../../features/wizualizacje/swiatlowody/ChromaticDispersion';
import DispersionCompensation from '../../features/wizualizacje/swiatlowody/DispersionCompensation';
import PowerBudget from '../../features/wizualizacje/swiatlowody/PowerBudget';
import Modulation from '../../features/wizualizacje/swiatlowody/Modulation';
import EyeDiagram from '../../features/wizualizacje/swiatlowody/EyeDiagram';
import FourWaveMixing from '../../features/wizualizacje/swiatlowody/FourWaveMixing';

const TOC = [
  { id: 'odbicie', label: 'Kąt graniczny' },
  { id: 'mody', label: 'Parametr V i mody' },
  { id: 'dyspersja-modowa', label: 'Dyspersja modowa' },
  { id: 'dyspersja-chromatyczna', label: 'Dyspersja chromatyczna' },
  { id: 'kompensacja', label: 'Kompensacja DCF' },
  { id: 'budzet', label: 'Budżet mocy' },
  { id: 'zasieg', label: 'Zasięg a przepływność' },
  { id: 'modulacja', label: 'Modulacje' },
  { id: 'oko', label: 'Wykres oczkowy' },
  { id: 'fwm', label: 'DWDM i FWM' },
];

export default function WizualizacjeTechnikaswiatlowodowa() {
  return (
    <div className="max-w-[960px] mx-auto px-4 pt-6">
      <VizPageHeader
        title="Technika światłowodowa"
        lede={
          <>
            Interaktywne modele z rozdziałów 4–5 podręcznika: prowadzenie światła i mody, tłumienie, dyspersja i jej kompensacja, budżet mocy łącza oraz
            modulacja, wykres oczkowy i multipleksacja DWDM z mieszaniem czterofalowym.
          </>
        }
      />
      <VizToc items={TOC} />

      <TotalInternalReflection />
      <ModeCount />
      <ModalDispersion />
      <ChromaticDispersion />
      <DispersionCompensation />
      <PowerBudget />
      <ReachVsBitrate />
      <Modulation />
      <EyeDiagram />
      <FourWaveMixing />

      <Footer>FPTiTI · Wizualizacje interaktywne · Technika światłowodowa (rozdz. 4–5)</Footer>
    </div>
  );
}
