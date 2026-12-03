import { Formula, Symbol, Concept } from '@/components/MathBlocks';
import { BlockHeader, Card, Notes, Note, Key, Table, m } from './ui';

/** Blok 6 · Pamięci i nośniki (rozdz. 7–9) + wzory ratunkowe */
export default function Blok6() {
  return (
    <>
      <BlockHeader>Blok 6 · Pamięci i nośniki (rozdz. 7–9)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="21" title="Parametry pamięci półprzewodnikowych">
          <Notes>
            <Note term="Parametry podstawowe">pojemność (liczba jednostek pamięci), organizacja pamięci, czas dostępu (lokalizacja bajtu).</Note>
            <Note term="Parametry technologiczne">czas odczytu i zapisu, szybkość transmisji danych.</Note>
            <Note term="Cechy">technologia układów scalonych, krótki czas dostępu, duża pojemność, znikomy pobór mocy, brak elementów mechanicznych (jednorodny dostęp); SSD skraca czas dostępu nawet 1000×.</Note>
            <Note term="Podział">ROM (stałe) / RAM (ulotne): SRAM — najszybsze, komórka 4–6 tranzystorów MOS; DRAM — tańsze, komórka = 1 kondensator + 1 tranzystor.</Note>
          </Notes>
        </Card>

        <Card id="22" tier1 title="Tranzystory bipolarne">
          <Concept title="Zależności prądowe w BJT">
            <Formula tex={String.raw`I_E=I_C+I_B\qquad \beta=\frac{I_C}{I_B}\approx 100`} />
            <Symbol symbol={String.raw`I_E, I_C, I_B`} desc="prąd emitera, kolektora, bazy" />
            <Symbol symbol={String.raw`\beta`} desc="wzmocnienie prądowe (wspólny emiter), od kilkunastu do kilkuset" />
          </Concept>
          <Notes>
            <Note term="Budowa">dwa przeciwnie połączone złącza ze wspólną warstwą; elektrody: baza B, emiter E, kolektor C; E i C tego samego typu, baza przeciwnego (n–p–n lub p–n–p).</Note>
            <Note term="Działanie">emiter dostarcza nośniki do bazy, kolektor je zbiera. Bez napięcia na bazie prąd nie płynie (bariera potencjału); {m`U_{BE}`} obniża barierę i kontroluje ilość nośników.</Note>
            <Note term="Prądy">{m`I_C`} zależy od {m`I_B`}, słabo od {m`U_{CE}`}; {m`I_C`} rośnie z {m`U_{BE}`} β razy szybciej niż {m`I_B`}; warunek pracy: {m`U_{BE}`} &gt; napięcie przewodzenia złącza.</Note>
            <Note term="Baza musi być cienka">czas rekombinacji ≫ czas dyfuzji przez bazę.</Note>
          </Notes>
          <Key>BJT: sterowanie prądowe, ciągły pobór prądu.</Key>
        </Card>

        <Card id="23" tier1 title="Tranzystory polowe">
          <Notes>
            <Note term="FET">JFET (złączowe) + IGFET (izolowana bramka, np. MOSFET); elektrody: źródło S, bramka G, dren D (odpowiedniki E, B, C); sterowanie polem elektrycznym bramki.</Note>
            <Note term="JFET">3 warstwy, 2 złącza p–n; napięcie zaporowe poszerza obszar zubożony → rośnie opór kanału.</Note>
            <Note term="MOSFET">bramka na izolatorze (tlenek, nawet 5 atomów grubości) → przez bramkę nie płynie prąd.</Note>
            <Note term="4 stany polaryzacji MOSFET">
              <ol className="list-decimal pl-6 mt-1 space-y-1">
                <li>{m`U_{GS}=0,\ U_{DS}=0`} → zatkany (brak nośników między S i D).</li>
                <li>{m`U_{GS}>0,\ U_{DS}=0`} → pole bramki indukuje warstwę inwersyjną (kanał n).</li>
                <li>{m`U_{GS}>0,\ U_{DS}>0`} → płynie {m`I_D`} (obszar nienasycenia, kanał zwęża się ku drenowi).</li>
                <li>{m`U_{DS} \ge U_{GS}-U_{th}`} → odcięcie kanału przy drenie (pinch-off), nasycenie: {m`I_D=\text{const}`}.</li>
              </ol>
            </Note>
          </Notes>
          <Table
            head={['Parametr', 'Bipolarny (BJT)', 'Polowy (FET / MOS)']}
            rows={[
              ['Sterowanie', <>prądowe ({m`I_B`})</>, <>napięciowe ({m`U_{GS}`})</>],
              ['Transkonduktancja', 'bardzo wysoka (~1000 mA/V, stała)', 'niska (~5 mA/V, zależy od geometrii)'],
              ['Impedancja wejściowa', 'niska / średnia', <>bardzo duża ({m`10^{12}\text{–}10^{14}\,\Omega`})</>],
              ['Pobór prądu wejścia', 'ciągły prąd bazy', 'tylko przy przełączaniu'],
            ]}
          />
          <Key>FET: sterowanie napięciowe, pobór prądu tylko przy przełączaniu.</Key>
          <Notes><Note term="Ciekawostka">3D Tri-gate (Intel 2012) — bramka z 3 stron kanału, kontynuacja prawa Moore'a.</Note></Notes>
        </Card>

        <Card id="24" title="Pamięć Flash">
          <Notes>
            <Note term="EEPROM">kasowalna i programowalna elektrycznie; komórka = 1 tranzystor MNOS; 20–40 V na bramce → ładunek w warstwie azotku krzemu = logiczne 0; odwrotna polaryzacja = kasowanie = logiczna 1.</Note>
            <Note term="Flash EEPROM (błyskowa)">kasowanie/zapis wielu komórek naraz, bez UV; 10 000–100 000 cykli; elektrony na bramce pływającej trzymają stan latami; prąd tylko przy przełączaniu.</Note>
            <Note term="NOR">dostęp bezpośredni do każdej komórki, ale wolny zapis i kasowanie.</Note>
            <Note term="NAND">szybszy zapis, większa gęstość, 10× trwalszy, tańszy na GB, ale dostęp sekwencyjny (karty SD/MMC/MS/xD, pendrive’y).</Note>
            <Note term="Wady">zapis tylko po skasowaniu; kasowanie tylko całych bloków; kasowanie dużo wolniejsze niż zapis/odczyt.</Note>
          </Notes>
        </Card>

        <Card id="25" title="Dyski optyczne — zapis i odczyt">
          <Notes>
            <Note term="Budowa CD-R">poliwęglan (n = 1,55; 1,2 mm) → warstwa odbijająca (Al/Au/Ag) → lakier ochronny 30 μm; pity (wgłębienia) i landy na spiralnej ścieżce (szer. 0,6 μm, odstęp 1,6 μm; odchylenie 0,3 μm / 22,05 kHz steruje obrotami).</Note>
            <Note term="Zapis CD-RW (zmiana fazy)">stop Ag–In–Sb–Te; laser topi (500–700°C) → struktura amorficzna (zapis, słabo odbija); wyżarzanie &gt;200°C → krystaliczna (kasowanie, mocno odbija); 15 mW zapis / ≤3 mW odczyt; ~1000 cykli; warstwy dielektryczne odprowadzają ciepło.</Note>
            <Note term="Odczyt">laser GaAlAs 780 nm (w poliwęglanie ~500 nm); pit głęboki na λ/4 ≈ 125 nm → fale od pitu i landu w przeciwfazie → wygaszenie; wiązka 800 μm skupiona do 1,7 μm (kurz niewidoczny); stała prędkość liniowa 1,25 m/s → obroty 500–200 obr/min.</Note>
            <Note term="DVD">pit 0,4 μm, ścieżki 0,74 μm, laser 635–650 nm, 2 warstwy × 2 strony, 4,7–17 GB.</Note>
            <Note term="Blu-ray">405 nm, do 16 warstw, do 400 GB.</Note>
          </Notes>
          <Key>Zmiana poziomu odbicia = „1”, brak zmiany = „0”.</Key>
        </Card>

        <Card id="26" title="Dyski magneto-optyczne">
          <Notes>
            <Note term="Budowa">jak CD-RW, ale warstwa nagrywana jest magnetyczna (100 nm): krystality jednodomenowe, domeny prostopadłe do powierzchni.</Note>
            <Note term="Warunek zapisu">jednocześnie podgrzanie do temperatury Curie (150–180°C, zanik uporządkowania dipoli) i pole magnetyczne głowicy.</Note>
            <Note term="OMM">stałe pole, laser moduluje temperaturę — przemagnesowują się tylko oświetlone cząstki i po ostygnięciu zachowują zwrot.</Note>
            <Note term="MFMM">stała moc lasera, modulowane pole — pole decyduje, które domeny się przeorientują.</Note>
            <Note term="Odczyt — efekt Kerra">polaryzacja odbitego światła zależy od kierunku namagnesowania → analizator + detektor.</Note>
            <Note>Stany namagnesowania = 0/1 (odpowiednik pitów i landów); nadpisywanie bez wcześniejszego kasowania.</Note>
          </Notes>
        </Card>

        <Card id="27" title="Dyski magnetyczne — zapis/odczyt">
          <Notes>
            <Note term="Materiały">dia-, para- i ferromagnetyki — w nośnikach tylko ferromagnetyki (namagnesowanie spontaniczne, duża przenikalność: stopy, ferryty, tlenki Fe/Cr); domeny = obszary podlegające przemagnesowaniu.</Note>
            <Note term="Pętla histerezy B(H)">do zapisu cyfrowego materiał magnetycznie twardy; temperatura Curie = utrata magnetyzmu; samorozmagnesowanie → okresowe przegrywanie danych.</Note>
            <Note term="HDD">talerze Al + nośnik grubości kilku μm; głowice unoszą się na poduszce powietrznej; pozycjonowanie cewką (&lt;1 ms między ścieżkami); dane w sektorach na ścieżkach; parametry: pojemność, transfer, czas dostępu, obroty, MTBF.</Note>
            <Note term="Taśmy">zapis równoległy lub skośny (helikalny); wada — dostęp sekwencyjny; dziś archiwizacja (streamery, LTO 2,5 TB).</Note>
          </Notes>
          <Key>
            Zapis: prąd w głowicy → pole zmienia kierunek namagnesowania. Odczyt: zmienne pole indukuje prąd w cewce głowicy. Logiczna „1” = przejście do przeciwnego namagnesowania.
          </Key>
        </Card>

        <Card id="28" title="Magnetorezystancja">
          <Notes>
            <Note term="Zjawisko Gaussa (magnetoopór)">zmiana rezystywności metali i półprzewodników w zewnętrznym polu magnetycznym; tor nośnika się zakrzywia → dłuższa droga → większy opór.</Note>
            <Note term="GMR (gigantyczna)">układ wielowarstwowy — warstwy ferromagnetyczne przedzielone przewodzącymi nieferromagnetycznymi; pole zmienia względną orientację momentów warstw → zmiana oporu o kilkadziesiąt % już przy słabych polach; czuły na temperaturę.</Note>
            <Note term="Głowica (zawór spinowy)">ferromagnetyk miękki (magnetyzacja równoległa do nośnika) + twardy (prostopadła); nad ścianką N–N magnetyzacja miękkiego staje się prostopadła → opór rośnie, prąd maleje; nad S–S odwrotnie → prąd rośnie.</Note>
            <Note term="Granica">gęstość zapisu do ~100 GB/cm² (domeny porównywalne ze ściankami).</Note>
          </Notes>
        </Card>

      </div>

      <BlockHeader>Wzory ratunkowe + projekt</BlockHeader>
      <div className="sciaga-cols">

        <Card id="Σ" tier1 title="Wzory, które muszą siedzieć (zadanie!)">
          <Concept title="Strefy Fresnela">
            <Formula tex={String.raw`R_n=\sqrt{\frac{n\lambda d_1 d_2}{d_1+d_2}}\qquad R_1=\tfrac12\sqrt{\lambda D}`} />
            <Symbol symbol={String.raw`d_1, d_2`} desc="odległości przeszkody od anten" />
            <Symbol symbol={String.raw`D`} desc="całkowita odległość między antenami" />
          </Concept>

          <Concept title="Modowość światłowodu">
            <Formula tex={String.raw`V=\frac{2\pi a}{\lambda_0}\sqrt{n_1^2-n_2^2}`} />
            <Formula tex={String.raw`M\approx\frac{V^2}{2}\ \text{(skokowy)}\qquad M\approx\frac{V^2}{4}\ \text{(gradientowy)}`} />
            <Formula tex={String.raw`V < 2{,}405\ \Rightarrow\ \text{jednomodowy } (HE_{11})`} />
            <Symbol symbol={String.raw`a`} desc="promień rdzenia" />
            <Symbol symbol={String.raw`M`} desc="liczba modów" />
          </Concept>

          <Concept title="Dyspersja modowa">
            <Formula tex={String.raw`\Delta=\frac{n_1-n_2}{n_1}`} />
            <Formula tex={String.raw`\sigma_\tau\approx\frac{L}{c_1}\Delta\ \text{(skokowy)}\qquad \sigma_\tau\approx\frac{L}{2c_1}\Delta^2\ \text{(gradientowy)}`} />
            <Symbol symbol={String.raw`c_1`} desc="prędkość światła w rdzeniu" />
          </Concept>

          <Concept title="Budżet mocy i kompensacja dyspersji">
            <Formula tex={String.raw`P_S-P_C-\alpha_{SMF}L_{SMF}-\alpha_{DCF}L_{DCF}\geq P_R+P_m`} />
            <Formula tex={String.raw`L_{DCF}=-\frac{L_{SMF}D_{SMF}}{D_{DCF}}`} />
            <Symbol symbol={String.raw`P_S, P_R`} desc="moc nadajnika, czułość odbiornika" />
            <Symbol symbol={String.raw`D_{SMF}, D_{DCF}`} desc="dyspersja chromatyczna SMF i DCF" />
          </Concept>

          <Concept title="Kąt graniczny, efektywność widmowa, częstotliwość">
            <Formula tex={String.raw`\theta_c = \arcsin\frac{n_2}{n_1}\qquad \Gamma=\frac{R_b}{B}\qquad f=\frac{c}{\lambda}`} />
            <Symbol symbol={String.raw`R_b`} desc="przepływność binarna" />
            <Symbol symbol={String.raw`B`} desc="pasmo kanału" />
          </Concept>
        </Card>

        <Card id="P" title="Projekt — szybkie fakty (pyt. 30)">
          <Notes>
            <Note term="Łącze">Tarnów–Nowy Sącz, 89 km, λ = 1550 nm (3. okno), włókno SMF TeraLight + kompensacja DCF38 vs FDCF-050; budżety mocy dla 1/5/10 Gbit/s.</Note>
            <Note term="Margines projektowy">3–6 dB.</Note>
            <Note term="SMF vs DCF">SMF: niskie α, dodatnie D; DCF: wysokie α, ujemne D; DCF jako „puszka” — nie wlicza się do długości łącza.</Note>
            <Note term="Moc lasera">standardowo 10–20 mW (do 100 mW); większa moc → dłuższe łącze, ale silniejsze zjawiska nieliniowe (FWM).</Note>
          </Notes>
          <Key label="Umieć policzyć przy tablicy">
            {m`f = c/\lambda = 3\cdot10^8 / 1{,}55\cdot10^{-6} \approx 1{,}94\cdot10^{14}\,\mathrm{Hz}`} (≈ 194 THz)
          </Key>
        </Card>

      </div>
    </>
  );
}
