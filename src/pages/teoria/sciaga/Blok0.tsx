import { BlockHeader, Card, Notes, Note, Table, m } from './ui';

const VALUES: [string, string][] = [
  ['+3 dB → ×2', 'moc rośnie dwukrotnie'],
  ['−3 dB → ÷2', 'moc spada o połowę'],
  ['0 dBm = 1 mW', 'poziom odniesienia mocy'],
  ['10 dBm = 10 mW', '+10 dB to 10× wzrost mocy'],
  ['c = 3·10⁸ m/s', 'prędkość światła w próżni'],
  ['R_Z = 6400 km', 'promień Ziemi = 6,4·10⁶ m'],
  ['π ≈ 3,14', 'stała koła'],
  ['e ≈ 2,72', 'podstawa logarytmu naturalnego'],
];

const PREFIXES: [string, string, string][] = [
  ['10⁻¹⁵', 'femto', 'f'], ['10¹', 'deka', 'da'],
  ['10⁻¹²', 'piko', 'p'], ['10²', 'hekto', 'h'],
  ['10⁻⁹', 'nano', 'n'], ['10³', 'kilo', 'k'],
  ['10⁻⁶', 'mikro', 'μ'], ['10⁶', 'mega', 'M'],
  ['10⁻³', 'mili', 'm'], ['10⁹', 'giga', 'G'],
  ['10⁻²', 'centy', 'c'], ['10¹²', 'tera', 'T'],
  ['10⁻¹', 'decy', 'd'], ['10¹⁵', 'peta', 'P'],
];

/** Blok 0 · Wstęp: wielkości, jednostki i reguły kciuka (str. 1–3) */
export default function Blok0() {
  const unit = (u: string) => <span className="font-mono text-amber-soft">[{u}]</span>;
  return (
    <>
      <BlockHeader>Blok 0 · Wstęp: wielkości, jednostki i reguły kciuka (str. 1–3)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="0" tier1 title="Fundamentalna intuicja fizyczna i operatory">
          <Notes>
            <Note term="Złota zasada polowa">natężenie pola ({m`\vec{E}, \vec{H}`}) to ŹRÓDŁO, a indukcja pola ({m`\vec{D}, \vec{B}`}) to EFEKT — reakcja danego ośrodka na pole.</Note>
            <Note term="Brak monopoli magnetycznych">magnes zawsze ma parę biegunów N i S; pole {m`\vec{B}`} jest bezźródłowe ({m`\nabla\cdot\vec{B}=0`}), jego linie są zawsze zamknięte.</Note>
            <Note term="Sprzężenie falowe EM">zmienne pole elektryczne tworzy wirowe pole magnetyczne, a zmienne pole magnetyczne — wirowe pole elektryczne.</Note>
            <Note term={<>Rotacja {m`\nabla\times`}</>}>opisuje, jak bardzo pole wiruje wokół danego punktu.</Note>
            <Note term={<>Dywergencja {m`\nabla\cdot`}</>}>opisuje, jak bardzo pole rozbiega się z punktu: {m`>0`} źródło (wypływa), {m`<0`} ujście (wpływa), {m`=0`} pole bezźródłowe.</Note>
            <Note term="Tłumienie fali">absorpcja (ośrodek pochłania energię fali) + rozproszenie (fala rozpraszana w innych kierunkach).</Note>
            <Note term="Antena izotropowa">hipotetyczne źródło punktowe promieniujące jednakowo we wszystkich kierunkach ({m`G=1,\ 0\,\mathrm{dBi}`}).</Note>
          </Notes>
        </Card>

        <Card id="★" tier1 title="Wartości do zapamiętania przed wejściem na salę">
          <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2">
            {VALUES.map(([v, d]) => (
              <div key={v} className="p-2.5 rounded-lg bg-ink2 border border-line">
                <div className="font-mono font-bold text-[16px] text-amber">{v}</div>
                <div className="text-[14px] text-muted-more mt-0.5">{d}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card id="SI" title="Tabela oznaczeń i jednostek pól EM">
          <Table
            head={['Wielkość', 'Elektryczne', 'Magnetyczne']}
            rows={[
              ['Natężenie pola', <>{m`\vec{E}`} {unit('V/m')}</>, <>{m`\vec{H}`} {unit('A/m')}</>],
              ['Indukcja pola', <>{m`\vec{D}`} {unit('As/m²')}</>, <>{m`\vec{B}`} {unit('Vs/m²')}</>],
              ['Gęstość prądu', <>{m`\vec{j}`} {unit('A/m²')}</>],
              ['Konduktywność', <>{m`\sigma`} {unit('1/(Ω·m) = S/m')}</>],
              ['Gęstość ładunku', <>{m`\rho`} {unit('C/m³')}</>],
              ['Przenikalność próżni', <>{m`\varepsilon_0`} {unit('F/m')}</>, <>{m`\mu_0`} {unit('H/m')}</>],
              ['Względna przenikalność', <>{m`\varepsilon_r`} — osłabia pole E</>, <>{m`\mu_r`} — wzmacnia pole B</>],
            ]}
          />
        </Card>

        <Card id="10ⁿ" title="Przedrostki wielokrotności i podwielokrotności SI">
          <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 font-mono text-[15px]">
            {PREFIXES.map(([p, name, sym]) => (
              <div key={p} className="flex justify-between border-b border-line/60 py-1">
                <span>{p} = {name}</span>
                <span className="font-bold text-amber">{sym}</span>
              </div>
            ))}
          </div>
        </Card>

      </div>
    </>
  );
}
