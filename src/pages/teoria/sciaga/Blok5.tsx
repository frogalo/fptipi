import { Formula, Symbol, Concept } from '@/components/MathBlocks';
import { BlockHeader, Card, Notes, Note, Key, Table, m } from './ui';

/** Blok 5 · Fizyka półprzewodników (rozdz. 6) */
export default function Blok5() {
  return (
    <>
      <BlockHeader>Blok 5 · Fizyka półprzewodników (rozdz. 6)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="16" title="Półprzewodniki samoistne i domieszkowane">
          <Notes>
            <Note term="Cechy">przewodnictwo {m`10^{-9}\text{–}10^{3}\ \Omega^{-1}\mathrm{cm}^{-1}`}, silnie zależne od domieszkowania, temperatury i napromieniowania; przerwa energetyczna umownie 0–3 eV; przewodnictwo elektronowe &gt; jonowe.</Note>
            <Note term="Samoistny">doskonała struktura (bez domieszek i defektów); {m`n = p = n_i`}; pary elektron–dziura generowane termicznie; duża rezystywność; {m`n_i`} rośnie z {m`T`}, maleje z {m`E_g`}.</Note>
            <Note term="Typ n">domieszka donorowa (oddaje elektron), V grupa (dla Si: fosfor); poziom donorowy tuż pod dnem pasma przewodnictwa.</Note>
            <Note term="Typ p">domieszka akceptorowa (przyjmuje elektron), III grupa (dla Si: bor); poziom akceptorowy tuż nad pasmem walencyjnym; dziury = swobodne nośniki dodatnie.</Note>
            <Note term="Poziomy głębokie">Cu w Ge, Au w Si — środek przerwy → centra generacyjno-rekombinacyjne.</Note>
            <Note>{m`m_h^* > m_e^*`} → rezystywność typu p większa niż typu n.</Note>
          </Notes>
        </Card>

        <Card id="17" tier1 title="Koncentracja — równowaga termodynamiczna">
          <Concept title="Rozkład Fermiego–Diraca">
            <Formula tex={String.raw`f_n(E)=\frac{1}{1+e^{(E-E_F)/kT}}`} />
            <Symbol symbol={String.raw`f_n(E)`} desc="prawdopodobieństwo obsadzenia stanu o energii E" />
            <Symbol symbol={String.raw`E_F`} desc="poziom Fermiego" />
            <Symbol symbol={String.raw`k`} desc={<>stała Boltzmanna ({m`\approx 1{,}38\cdot 10^{-23}\,\mathrm{J/K}`})</>} />
            <Notes><Note>Dla stanów odległych o {m`\ge 2kT`} od {m`E_F`} przechodzi w klasyczny rozkład Maxwella–Boltzmanna.</Note></Notes>
          </Concept>
          <Concept title="Koncentracja nośników">
            <Formula tex={String.raw`n=N_c e^{(E_F-E_c)/kT}\qquad p=N_v e^{(E_v-E_F)/kT}`} />
            <Symbol symbol={String.raw`N_c, N_v`} desc="efektywna gęstość stanów w paśmie przewodnictwa / walencyjnym" />
            <Symbol symbol={String.raw`E_c, E_v`} desc="dno pasma przewodnictwa / strop pasma walencyjnego" />
          </Concept>
          <Key>W równowadze iloczyn {m`n\cdot p = n_i^2`} jest stały (w danej temperaturze) i nie zależy od domieszkowania.</Key>
          <Notes>
            <Note term="Poziom Fermiego">prawdopodobieństwo obsadzenia = 0,5. Samoistny — środek przerwy; typ n — bliżej pasma przewodnictwa; typ p — bliżej pasma walencyjnego.</Note>
            <Note term="Wykres n(T), Si typu n">0–150 K wzrost (jonizacja domieszek) → 150–450 K plateau (wszystkie zjonizowane) → &gt;450 K wzrost (generacja samoistna).</Note>
          </Notes>
        </Card>

        <Card id="18" tier1 title="Koncentracja — nierównowaga">
          <Notes>
            <Note term="Zakłócenie równowagi">pole zewnętrzne (światło, RTG) lub przepływ prądu → {m`np \ne n_i^2`}: {m`np > n_i^2`} iniekcja (wstrzykiwanie), {m`np < n_i^2`} ekstrakcja (wyciąganie).</Note>
            <Note term="Generacja/rekombinacja bezpośrednia">wymaga energii {m`> E_g`} (cieplna — mało prawdopodobna, świetlna — praktycznie zawsze); energia rekombinacji: Si, Ge → ciepło; GaAs → światło. Szybkość rekombinacji {m`\sim n\cdot p`}.</Note>
            <Note term="Pośrednia">dwa etapy przez centrum g-r → większe prawdopodobieństwo, szybsza generacja/rekombinacja, krótszy czas życia.</Note>
            <Note term="Pułapkowanie">przetrzymanie nośnika w centrum bez rekombinacji.</Note>
            <Note term="Czas życia nośników mniejszościowych">czas, po którym koncentracja nadmiarowa spada e-krotnie (o ~63%).</Note>
            <Note term="Droga dyfuzyjna">odległość, na której koncentracja spada e-krotnie.</Note>
          </Notes>
        </Card>

        <Card id="19" title="Transport nośników">
          <Concept title="Przewodnictwo właściwe półprzewodnika">
            <Formula tex={String.raw`\sigma=|e|\,(n\mu_e+p\mu_h)`} />
            <Symbol symbol={String.raw`e`} desc={<>ładunek elementarny ({m`\approx 1{,}6\cdot 10^{-19}\,\mathrm{C}`})</>} />
            <Symbol symbol={String.raw`\mu_e, \mu_h`} desc="ruchliwość elektronów i dziur" />
            <Notes><Note>Zależy od koncentracji i ruchliwości obu rodzajów nośników.</Note></Notes>
          </Concept>
          <Notes>
            <Note term="Ruchliwość">{m`\sim`} czas między zderzeniami; zależy od koncentracji domieszek, temperatury i natężenia pola.</Note>
            <Note term="Rozpraszanie na jonach domieszek">dominuje poniżej 150 K; więcej domieszek = mniejsza ruchliwość.</Note>
            <Note term="Rozpraszanie na fononach">dominuje w wyższych T, czyli w zakresie pracy przyrządów.</Note>
            <Note term="Silne pole">powyżej {m`5\cdot10^4\ \mathrm{V/cm}`} (Si) ruchliwość spada, prędkość dryfu się nasyca.</Note>
            <Note term="σ(T)">zmienia się szybko z T (jak koncentracja); dla samoistnego {m`\log\sigma(1/T)`} jest liniowy; szersza przerwa → mniejsze σ.</Note>
          </Notes>
        </Card>

        <Card id="20" title="Złącze p–n · polaryzacja zaporowa i przewodzenia">
          <Notes>
            <Note term="Po zetknięciu">dyfuzja elektronów n→p i dziur p→n → warstwa zaporowa (dipolowa, ładunku przestrzennego, zubożona) → pole hamujące dyfuzję → napięcie dyfuzyjne (bariera potencjału).</Note>
            <Note term="Równowaga">prąd unoszenia mniejszościowych równoważy prąd dyfuzji większościowych — suma prądów = 0 (osobno dla elektronów i dziur).</Note>
          </Notes>
          <Table
            head={['', 'Zaporowa (zgodna z nap. dyfuzyjnym)', 'Przewodzenia (przeciwna)']}
            rows={[
              ['Bariera / ładunek / szerokość warstwy', 'rosną', 'maleją'],
              ['Prąd dyfuzji (większościowe)', 'maleje do zera', 'wzrasta'],
              ['Prąd unoszenia (mniejszościowe)', 'bez zmian'],
              ['Prąd wypadkowy', 'słaby, stały', 'duży, od p do n'],
            ]}
          />
        </Card>

      </div>
    </>
  );
}
