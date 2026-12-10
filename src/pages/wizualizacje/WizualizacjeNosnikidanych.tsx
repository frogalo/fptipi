import React from 'react';
import Footer from '../../components/Footer';
import { VizPageHeader, VizToc } from '../../features/wizualizacje/ui';
import PitsAndLands from '../../features/wizualizacje/nosniki/PitsAndLands';
import SpotAndDensity from '../../features/wizualizacje/nosniki/SpotAndDensity';
import PhaseChange from '../../features/wizualizacje/nosniki/PhaseChange';
import MagnetoOptic from '../../features/wizualizacje/nosniki/MagnetoOptic';
import Hysteresis from '../../features/wizualizacje/nosniki/Hysteresis';
import MagneticRecording from '../../features/wizualizacje/nosniki/MagneticRecording';

const TOC = [
  { id: 'pity', label: 'Pity i landy' },
  { id: 'cd-dvd', label: 'CD / DVD / Blu-ray' },
  { id: 'cd-rw', label: 'CD-RW' },
  { id: 'cd-mo', label: 'CD-MO' },
  { id: 'histereza', label: 'Pętla histerezy' },
  { id: 'glowica-gmr', label: 'Zapis i głowica GMR' },
];

export default function WizualizacjeNosnikidanych() {
  return (
    <div className="max-w-[960px] mx-auto px-4 pt-6">
      <VizPageHeader
        title="Nośniki danych — pamięć optyczna i magnetyczna"
        lede="Interaktywne modele zapisu i odczytu: interferencja na pitach, plamka lasera CD/DVD, przemiana fazowa CD-RW, zapis magnetooptyczny, histereza i głowica GMR (podręcznik, rozdz. 8–9)."
      />
      <VizToc items={TOC} />

      <PitsAndLands />
      <SpotAndDensity />
      <PhaseChange />
      <MagnetoOptic />
      <Hysteresis />
      <MagneticRecording />

      <Footer>FPTiTI · Wizualizacje interaktywne · Nośniki danych (rozdz. 8–9)</Footer>
    </div>
  );
}
