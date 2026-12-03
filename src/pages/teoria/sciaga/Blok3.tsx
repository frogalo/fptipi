import { Formula, Symbol, Concept } from '@/components/MathBlocks';
import { BlockHeader, Card, Notes, Note, Key, m } from './ui';

/** Blok 3 · Światłowody cz. 1 (rozdz. 4.1–4.3) */
export default function Blok3() {
  return (
    <>
      <BlockHeader>Blok 3 · Światłowody cz. 1 (rozdz. 4.1–4.3)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="7" title="Warunki propagacji we włóknie">
          <Notes>
            <Note term="Zasada działania">cylindryczny falowód dielektryczny ze szkła kwarcowego. Warunki prowadzenia światła: {m`n_1 > n_2`} (rdzeń &gt; płaszcz) oraz całkowite wewnętrzne odbicie (kąt padania większy od granicznego).</Note>
            <Note term="Domieszkowanie">typowo {m`n = 1{,}44\text{–}1{,}48`}; {m`\mathrm{GeO_2}`}, fosfor, glin, chlor zwiększają {m`n`}; bor i fluor zmniejszają {m`n`}.</Note>
            <Note term="Profil współczynnika załamania">skokowy lub gradientowy (płynny) — decyduje o właściwościach transmisyjnych i liczbie modów.</Note>
          </Notes>
          <Concept title="Kąt graniczny w światłowodzie">
            <Formula tex={String.raw`\theta_C=\arcsin\frac{n_2}{n_1}`} />
            <Symbol symbol={String.raw`n_1, n_2`} desc="współczynniki załamania rdzenia i płaszcza" />
            <Notes><Note>Najmniejszy kąt padania na granicę rdzeń–płaszcz, przy którym zachodzi całkowite wewnętrzne odbicie.</Note></Notes>
          </Concept>
        </Card>

        <Card id="8" title="Światłowody jedno-/wielomodowe, mody">
          <Concept title="Częstotliwość znormalizowana i liczba modów">
            <Formula tex={String.raw`V=\frac{2\pi a}{\lambda_0}\sqrt{n_1^2-n_2^2}`} />
            <Formula tex={String.raw`M\approx\frac{V^2}{2}\ \text{(skokowy)}\qquad M\approx\frac{V^2}{4}\ \text{(gradientowy)}`} />
            <Symbol symbol={String.raw`a`} desc="promień rdzenia" />
            <Symbol symbol={String.raw`\lambda_0`} desc="długość fali w próżni" />
            <Symbol symbol={String.raw`M`} desc="liczba prowadzonych modów" />
            <Notes>
              <Note term="Jednomodowy">{m`V < 2{,}405`} — tylko mod podstawowy {m`HE_{11}`}; rdzeń ok. 9 μm.</Note>
              <Note term="Wielomodowy">{m`V \ge 2{,}405`}; rdzeń 50 lub 62,5 μm.</Note>
              <Note term="Mody">TE, TM, HE, EH — różne rozkłady pola i prędkości grupowe; profil gradientowy prowadzi ok. 2× mniej modów niż skokowy.</Note>
            </Notes>
          </Concept>
        </Card>

        <Card id="9" tier1 title="Tłumienie we włóknach">
          <Concept title="Tłumienie jednostkowe">
            <Formula tex={String.raw`\alpha_{\text{dB/km}}=\frac{A_{\text{dB}}}{L}\qquad A_{\text{dB}}=10\log_{10}\frac{P(0)}{P(L)}`} />
            <Symbol symbol={String.raw`A_{\text{dB}}`} desc="tłumienie całej trasy" />
            <Symbol symbol={String.raw`L`} desc="długość światłowodu [km]" />
            <Symbol symbol={String.raw`P(0), P(L)`} desc="moc na wejściu i na wyjściu" />
          </Concept>
          <Notes>
            <Note term="Skutek">tłumienie zmniejsza moc sygnału, ale nie zmienia kształtu impulsów; kompensowane wzmacniaczami EDFA lub Ramana.</Note>
            <Note term="Przyczyny">absorpcja (rezonanse UV/IR, jony {m`OH^-`} i metali), rozproszenie Rayleigha (fluktuacje gęstości szkła, {m`\sim 1/\lambda^4`}), rozproszenie Mie (niedoskonałości struktury), zjawiska nieliniowe (Ramana, Brillouina).</Note>
            <Note term="Okna transmisyjne">I — 850 nm (wysokie tłumienie, wielomodowe, tanie); II — 1300 nm (zerowa dyspersja chromatyczna); III — 1550 nm (najniższe tłumienie, {m`< 0{,}2\ \mathrm{dB/km}`}).</Note>
          </Notes>
        </Card>

        <Card id="10" tier1 title="Dyspersja we włóknach">
          <Key>
            Dyspersja = zależność parametrów ośrodka od częstotliwości → rozmycie czasowe impulsów → ogranicza szybkość transmisji („0” może zostać odczytane jako „1”).
          </Key>
          <Concept title="Dyspersja modowa — tylko wielomodowe">
            <Formula tex={String.raw`\sigma_\tau\approx\frac{L}{c_1}\Delta\ \text{(skokowy)}\qquad \sigma_\tau\approx\frac{L}{2c_1}\Delta^2\ \text{(gradientowy)}`} />
            <Formula tex={String.raw`\Delta=\frac{n_1-n_2}{n_1}`} />
            <Symbol symbol={String.raw`\sigma_\tau`} desc="poszerzenie impulsu" />
            <Symbol symbol={String.raw`c_1`} desc="prędkość światła w rdzeniu" />
            <Symbol symbol={String.raw`\Delta`} desc="względna różnica współczynników załamania" />
            <Notes><Note>Mody mają różne prędkości grupowe.</Note></Notes>
          </Concept>
          <Concept title="Dyspersja chromatyczna — dominuje w jednomodowych">
            <Formula tex={String.raw`\sigma_\tau=|D_C|\,\sigma_\lambda L`} />
            <Symbol symbol={String.raw`D_C`} desc="współczynnik dyspersji chromatycznej [ps/(nm·km)]" />
            <Symbol symbol={String.raw`\sigma_\lambda`} desc="szerokość widmowa źródła [nm]" />
            <Notes><Note>Suma dyspersji materiałowej ({m`n`} zależy od {m`\lambda`}) i falowodowej ({m`v_g`} zależy od {m`\lambda`}); mają przeciwne znaki i częściowo się kompensują.</Note></Notes>
          </Concept>
          <Concept title="Dyspersja polaryzacyjna PMD">
            <Notes><Note>Dwa mody o prostopadłych polaryzacjach mają różne prędkości (niedoskonała geometria włókna); istotna tylko w łączach dalekosiężnych (transoceanicznych).</Note></Notes>
          </Concept>
        </Card>

        <Card id="11" title="Kompensacja dyspersji">
          <Concept title="Warunek kompensacji dyspersji chromatycznej">
            <Formula tex={String.raw`L_{DCF}=-\frac{L_{SMF}\cdot D_{SMF}}{D_{DCF}}\qquad D=-L_{SMF}\cdot D_{SMF}\ \text{(moduł DCM)}`} />
            <Symbol symbol={String.raw`L_{SMF}, L_{DCF}`} desc="długość włókna SMF i kompensującego DCF" />
            <Symbol symbol={String.raw`D_{SMF}, D_{DCF}`} desc="dyspersja SMF (dodatnia) i DCF (silnie ujemna)" />
          </Concept>
          <Notes>
            <Note term="Elementy kompensujące">mają ujemny współczynnik dyspersji: włókno DCF, gotowe moduły DCM, światłowodowe siatki Bragga.</Note>
            <Note term="Zalety DCF">kompensuje wiele długości fal naraz (łatwa rozbudowa o kanały), proste podłączenie; umieszczany w „puszkach”, nierozwijany.</Note>
            <Note term="Wada DCF">duże tłumienie.</Note>
            <Note term="Dobór DCM">jak najmniejsze niedokompensowanie; przy wartości „w połowie” — moduł o mniejszym tłumieniu.</Note>
          </Notes>
        </Card>

        <Card id="12" title="Budżet łącza telekomunikacyjnego">
          <Concept title="Bilans mocy optycznej">
            <Formula tex={String.raw`P_S-P_C-\alpha_{SMF}L_{SMF}-\alpha_{DCF}L_{DCF}\ \geq\ P_R+P_m`} />
            <Symbol symbol={String.raw`P_S`} desc="moc nadajnika" />
            <Symbol symbol={String.raw`P_C`} desc="straty stałe na spawach i złączach" />
            <Symbol symbol={String.raw`\alpha_{SMF}, \alpha_{DCF}`} desc="tłumienie jednostkowe SMF i DCF" />
            <Symbol symbol={String.raw`P_R`} desc="czułość odbiornika" />
            <Symbol symbol={String.raw`P_m`} desc="margines systemowy, 3–6 dB" />
            <Notes><Note>Moc po wszystkich stratach musi wystarczyć do poprawnego zdekodowania sygnału przez odbiornik.</Note></Notes>
          </Concept>
          <Concept title="Czułość odbiornika (limit kwantowy)">
            <Formula tex={String.raw`P_R[\mathrm{dBm}]=10\log\frac{n_0 h f B_0}{10^{-3}}`} />
            <Symbol symbol={String.raw`n_0`} desc="minimalna liczba fotonów na bit" />
            <Symbol symbol={String.raw`h`} desc={<>stała Plancka ({m`\approx 6{,}62\cdot 10^{-34}\,\mathrm{J\cdot s}`})</>} />
            <Symbol symbol={String.raw`f`} desc="częstotliwość fali świetlnej" />
            <Symbol symbol={String.raw`B_0`} desc="przepływność bitowa" />
            <Notes>
              <Note>Najniższa moc wejściowa dająca wymagany BER.</Note>
              <Note>Idealnie wystarcza ok. 10 fotonów/bit, realnie 200–1000 fotonów/bit (szumy).</Note>
              <Note>Przy tej samej czułości więcej bitów = mniej fotonów w impulsie → wyższa przepływność skraca odległość między stacjami regeneracji.</Note>
            </Notes>
          </Concept>
        </Card>

        <Card id="13" title="Mierzenie jakości modulacji">
          <Notes>
            <Note term="Wykres oczkowy">nałożone wszystkie kombinacje bitów.</Note>
            <Note term="Parametry oka">amplituda {m`V_{max}-V_{min}`} (odporność na zakłócenia), wysokość oka {m`V'_{max}-V'_{min}`} (szumy), szerokość oka (czas bezpiecznego próbkowania), przecięcie (próg decyzyjny), czas narastania {m`C_{NS}=1{,}25\cdot T_{20-80}`}, zniekształcenie czasowe {m`\Delta T`} (jitter), współczynnik ekstynkcji.</Note>
          </Notes>
          <Concept title="Rozwartość oka (Eye Opening Ratio)">
            <Formula tex={String.raw`R_0=\frac{V'_{max}-V'_{min}}{V_{max}-V_{min}}`} />
            <Symbol symbol={String.raw`V'_{max}, V'_{min}`} desc="wewnętrzne krawędzie oka (góra, dół)" />
            <Notes><Note>Im bliżej 1, tym mniej szumów i interferencji międzysymbolowej (ISI).</Note></Notes>
          </Concept>
          <Concept title="Margines szumowy (Noise Margin)">
            <Formula tex={String.raw`M_S=\frac{V_1}{V'_{max}}`} />
            <Symbol symbol={String.raw`V_1`} desc="poziom napięcia bitu „1”" />
            <Notes><Note>Odporność odbiornika na zakłócenia.</Note></Notes>
          </Concept>
          <Notes>
            <Note term="BER">bitowa stopa błędu — udział błędnie zdekodowanych bitów.</Note>
            <Note term="Efektywność widmowa">{m`\Gamma=R_b/B`} [bit/s/Hz].</Note>
          </Notes>
        </Card>

        <Card id="14" title="Multipleksacja i zastosowania">
          <Key>Multipleksacja (zwielokrotnienie) = równoczesne przesyłanie wielu sygnałów jednym kanałem transmisyjnym.</Key>
          <Notes>
            <Note term="TDM / OTDM">podział czasowy (sygnały cyfrowe).</Note>
            <Note term="FDM">podział częstotliwości (różne nośne).</Note>
            <Note term="SCM">podnośne mikrofalowe (analogowe sieci CATV).</Note>
            <Note term="CDMA">kodowanie sygnałów.</Note>
            <Note term="WDM">podział długości fali (duży odstęp nośnych).</Note>
            <Note term="DWDM">gęsty WDM: 3. okno podzielone na nośne od 193,1 THz co 200/100/50/25 GHz; dalej DFDM.</Note>
            <Note>Mniejszy odstęp = więcej kanałów, ale silniejsze FWM i przesłuchy.</Note>
          </Notes>
        </Card>

        <Card id="15" title="Mieszanie czterofalowe (FWM)">
          <Concept title="Częstotliwości fal wtórnych">
            <Formula tex={String.raw`f_{ijk}=f_i+f_j-f_k\quad (i,j\neq k)`} />
            <Formula tex={String.raw`\text{dla 2 fal:}\quad 2f_1 - f_2\quad\text{oraz}\quad 2f_2 - f_1`} />
            <Symbol symbol={String.raw`f_i, f_j, f_k`} desc="częstotliwości kanałów WDM" />
            <Notes><Note>Nowe fale mogą trafić w częstotliwości sąsiednich kanałów i je zakłócać.</Note></Notes>
          </Concept>
          <Concept title="Liczba produktów nieliniowych">
            <Formula tex={String.raw`L=\frac{N^2(N-1)}{2}`} />
            <Symbol symbol={String.raw`N`} desc="liczba nośnych (kanałów)" />
            <Notes><Note>Liczba fal pasożytniczych rośnie lawinowo z liczbą kanałów DWDM.</Note></Notes>
          </Concept>
          <Notes>
            <Note term="Mechanizm">zjawisko nieliniowe 3. rzędu: interferencja fal o różnych długościach generuje nowe fale; ich moc rośnie kosztem podstawowych → tłumienie, przesłuchy, wzrost BER.</Note>
            <Note term="Nasilają je">mały odstęp między kanałami i duża moc (większa moc zmniejsza przesłuchy liniowe, ale zwiększa nieliniowe).</Note>
            <Note term="Eliminacja">włókna o niezerowej dyspersji (G.655) — im większa dyspersja, tym słabsze FWM (SMF-28, D = 16 ps/nm/km → odstęp ~20 GHz; włókna niskodyspersyjne → &gt;50 GHz).</Note>
          </Notes>
        </Card>

      </div>
    </>
  );
}
