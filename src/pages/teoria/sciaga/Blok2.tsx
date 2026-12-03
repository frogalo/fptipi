import { Formula, Symbol, Concept } from '@/components/MathBlocks';
import { BlockHeader, Card, Notes, Note, Key, m } from './ui';

/** Blok 2 · Propagacja w wolnej przestrzeni (rozdz. 3) */
export default function Blok2() {
  return (
    <>
      <BlockHeader>Blok 2 · Propagacja w wolnej przestrzeni (rozdz. 3)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="3" title="Zjawiska falowe">
          <Notes>
            <Note term="Odbicie">zmiana kierunku fali na granicy ośrodków; fala pozostaje w ośrodku wyjściowym.</Note>
            <Note term="Załamanie (refrakcja)">zmiana kierunku przy przejściu do innego ośrodka (zmienia się prędkość); zmienia się długość fali {m`\lambda`}, częstotliwość — nie.</Note>
            <Note term="Dyfrakcja (ugięcie)">zmiana kierunku fali na szczelinach i przeszkodach porównywalnych z długością fali; wyjaśnia ją zasada Huygensa (każdy punkt czoła fali jest źródłem nowej fali kulistej).</Note>
          </Notes>

          <Concept title="Prawo Snelliusa">
            <Formula tex={String.raw`n_1\sin\theta_1=n_2\sin\theta_2`} />
            <Symbol symbol={String.raw`n_1, n_2`} desc="współczynniki załamania ośrodków" />
            <Symbol symbol={String.raw`\theta_1, \theta_2`} desc="kąt padania i kąt załamania" />
          </Concept>

          <Concept title="Doświadczenie Younga (interferencja)">
            <Formula tex={String.raw`\text{wzmocnienie: } d\sin\theta=n\lambda`} />
            <Formula tex={String.raw`\text{wygaszenie: } d\sin\theta=\left(n+\tfrac{1}{2}\right)\lambda`} />
            <Symbol symbol={String.raw`d`} desc="odległość między szczelinami" />
            <Symbol symbol={String.raw`\theta`} desc="kąt obserwacji prążka" />
            <Symbol symbol={String.raw`n`} desc="rząd prążka" />
            <Notes><Note>Wzmocnienie lub wygaszenie zależy od różnicy dróg fal z dwóch szczelin.</Note></Notes>
          </Concept>

          <Concept title="Kąt graniczny (całkowite wewnętrzne odbicie)">
            <Formula tex={String.raw`\theta_c = \arcsin\frac{n_2}{n_1}`} />
            <Symbol symbol={String.raw`n_1`} desc="ośrodek gęstszy (rdzeń)" />
            <Symbol symbol={String.raw`n_2`} desc="ośrodek rzadszy (płaszcz)" />
            <Notes><Note>Minimalny kąt padania, przy którym fala biegnąca z ośrodka gęstszego do rzadszego ulega całkowitemu wewnętrznemu odbiciu.</Note></Notes>
            <Key label="Uwaga">W opracowaniu Poganina jest odwrotnie — to błąd.</Key>
          </Concept>
        </Card>

        <Card id="4" title="Fale powierzchniowe / troposferyczne / jonosferyczne">
          <Notes>
            <Note term="Powierzchniowe">rozchodzą się wzdłuż powierzchni Ziemi (ugięcie wzdłuż jej krzywizny); dobry zasięg tam, gdzie Ziemię można uznać za płaską; tłumienie rośnie, a zasięg maleje ze wzrostem częstotliwości.</Note>
            <Note term="Troposferyczne">fale ultrakrótkie załamujące się w troposferze (grubość ok. 10–13 km w strefie umiarkowanej, 15–18 km na równiku) — docierają daleko za horyzont geometryczny.</Note>
            <Note term="Jonosferyczne">fale długie, średnie i krótkie odbijają się od jonosfery → wielokrotne odbicia Ziemia–jonosfera, bardzo duży zasięg; fale ultrakrótkie przenikają jonosferę (łączność satelitarna i kosmiczna).</Note>
          </Notes>
        </Card>

        <Card id="5" title="Czynniki atmosferyczne a propagacja">
          <Notes>
            <Note term="Tłumienie w troposferze">opady (deszcz, śnieg — największe straty), mgła, absorpcja molekularna (rezonanse H₂O i O₂), rozproszenie na pyłach i dymach.</Note>
            <Note term="Częstotliwość">poniżej 2 GHz tłumienie pomijalne; powyżej gwałtownie rośnie z maksimami rezonansowymi. Maleje ze wzrostem wysokości n.p.m.</Note>
            <Note term="Zjawiska pasożytnicze">dominuje refrakcja; ponadto dyfrakcja na przeszkodach, interferencja wielodrogowa, rozproszenie.</Note>
            <Note term="Zmiany dobowe">stan jonosfery zależy od nasłonecznienia i zmienia się cyklicznie (dzień/noc) → zmienia się zasięg fal jonosferycznych.</Note>
          </Notes>
        </Card>

        <Card id="6" title="Zasięg anteny nadawczej">
          <Concept title="Horyzont radiowy">
            <Formula tex={String.raw`d_0=\sqrt{2R_Z}\,(\sqrt{H_N}+\sqrt{H_O})`} />
            <Symbol symbol={String.raw`d_0`} desc="zasięg bezpośredniej widoczności" />
            <Symbol symbol={String.raw`R_Z`} desc={<>promień Ziemi ({m`\approx 6400\,\mathrm{km}`})</>} />
            <Symbol symbol={String.raw`H_N, H_O`} desc="wysokość anteny nadawczej i odbiorczej" />
          </Concept>

          <Concept title="Model Friisa">
            <Formula tex={String.raw`S=\frac{P_S G_S}{4\pi R^2}\qquad E=\frac{\sqrt{60P_S G_S}}{R}`} />
            <Formula tex={String.raw`P_O=P_S\frac{G_S G_O\lambda^2}{(4\pi R)^2}`} />
            <Symbol symbol={String.raw`S`} desc="gęstość powierzchniowa mocy" />
            <Symbol symbol={String.raw`E`} desc="natężenie pola elektrycznego" />
            <Symbol symbol={String.raw`P_S, P_O`} desc="moc nadawana, moc odbierana" />
            <Symbol symbol={String.raw`G_S, G_O`} desc="zysk anteny nadawczej, odbiorczej" />
            <Symbol symbol={String.raw`R`} desc="odległość od nadajnika" />
            <Notes><Note>Gęstość mocy maleje jak {m`1/R^2`}, natężenie pola jak {m`1/R`}; moc odbierana zależy od zysków anten i {m`\lambda^2`}.</Note></Notes>
          </Concept>

          <Concept title="Bilans łącza w decybelach">
            <Formula tex={String.raw`P_O[\mathrm{dBm}]=P_S+G_S+G_O-20\log_{10}(f_{\mathrm{MHz}}R_{\mathrm{km}})-32{,}44`} />
            <Symbol symbol={String.raw`f_{\mathrm{MHz}}, R_{\mathrm{km}}`} desc="częstotliwość w MHz, odległość w km" />
            <Notes><Note>Logarytmiczna postać tłumienia wolnej przestrzeni (FSL) — szybkie liczenie mocy na odbiorniku.</Note></Notes>
          </Concept>

          <Concept title="Strefy Fresnela">
            <Formula tex={String.raw`R_n=\sqrt{\frac{n\lambda d_1 d_2}{d_1+d_2}}\qquad R_1=\tfrac12\sqrt{\lambda D}\ \ (d_1=d_2)`} />
            <Symbol symbol={String.raw`R_n`} desc="promień n-tej strefy Fresnela" />
            <Symbol symbol={String.raw`d_1, d_2`} desc="odległość nadajnika / odbiornika od przeszkody" />
            <Symbol symbol={String.raw`D`} desc={<>całkowita odległość między antenami ({m`D=d_1+d_2`})</>} />
            <Notes><Note>Elipsoidy wokół linii widoczności; przeszkoda w 1. strefie powoduje ugięcie fali i dodatkowe straty.</Note></Notes>
            <Key>
              {m`E \sim 1/R`}, gęstość mocy {m`\sim 1/R^2`}. Pierwsza strefa Fresnela musi być wolna od przeszkód. Przed projektem radiolinii wymagany jest projekt hipsometryczny terenu.
            </Key>
          </Concept>
        </Card>

      </div>
    </>
  );
}
