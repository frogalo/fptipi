import { Formula, Symbol, Concept } from '@/components/MathBlocks';
import { BlockHeader, Card, Notes, Note, Key, m } from './ui';

/** Blok 1 · Fala elektromagnetyczna (rozdz. 2) */
export default function Blok1() {
  return (
    <>
      <BlockHeader>Blok 1 · Fala elektromagnetyczna (rozdz. 2)</BlockHeader>
      <div className="sciaga-cols">

        <Card id="1" tier1 title="Równania Maxwella + wnioski">
          <Concept title="I · Prawo indukcji Faradaya">
            <Formula tex={String.raw`\nabla\times\vec E=-\frac{\partial\vec B}{\partial t}`} />
            <Symbol symbol={String.raw`\vec E`} desc="wektor natężenia pola elektrycznego" />
            <Symbol symbol={String.raw`\vec B`} desc="wektor indukcji magnetycznej" />
            <Symbol symbol={String.raw`\nabla\times`} desc="operator rotacji (wirowości pola)" />
            <Notes><Note>Zmienne pole B wytwarza wirowe pole E.</Note></Notes>
          </Concept>

          <Concept title="II · Prawo Ampère'a–Maxwella">
            <Formula tex={String.raw`\nabla\times\vec B=\mu_0\!\left(\vec j+\varepsilon_0\frac{\partial\vec E}{\partial t}\right)`} />
            <Symbol symbol={String.raw`\mu_0`} desc="przenikalność magnetyczna próżni" />
            <Symbol symbol={String.raw`\vec j`} desc="gęstość prądu przewodzenia" />
            <Symbol symbol={String.raw`\varepsilon_0`} desc="przenikalność elektryczna próżni" />
            <Symbol symbol={String.raw`\varepsilon_0\frac{\partial\vec E}{\partial t}`} desc="gęstość prądu przesunięcia Maxwella" />
            <Notes><Note>Prąd przewodzenia + prąd przesunięcia wytwarzają wirowe pole B.</Note></Notes>
          </Concept>

          <Concept title="III · Prawo Gaussa dla elektryczności">
            <Formula tex={String.raw`\nabla\cdot\vec E=\frac{\rho}{\varepsilon_0}`} />
            <Symbol symbol={String.raw`\rho`} desc="objętościowa gęstość ładunku" />
            <Symbol symbol={String.raw`\nabla\cdot`} desc="operator dywergencji (źródłowości pola)" />
            <Notes><Note>Źródłem pola E są ładunki.</Note></Notes>
          </Concept>

          <Concept title="IV · Prawo Gaussa dla magnetyzmu">
            <Formula tex={String.raw`\nabla\cdot\vec B=0`} />
            <Notes><Note>Pole B jest bezźródłowe: linie zamknięte, brak ładunków magnetycznych.</Note></Notes>
          </Concept>

          <Key label="Wnioski z równań Maxwella">
            Pól elektrycznego i magnetycznego nie da się rozdzielić — tworzą jedno pole EM. Zmiany tych wzajemnie prostopadłych i zgodnych w fazie pól rozchodzą się jako fala EM z prędkością światła.
          </Key>

          <Concept title="Równanie ciągłości (zasada zachowania ładunku)">
            <Formula tex={String.raw`\nabla\cdot\vec{j}=-\frac{\partial\rho}{\partial t}`} />
            <Notes><Note>Ładunek nie powstaje ani nie znika: ubytek ładunku w objętości w jednostce czasu = prąd wypływający przez jej powierzchnię.</Note></Notes>
          </Concept>
        </Card>

        <Card id="+" tier1 title="Warunki brzegowe na granicy ośrodków">
          <Concept title="Granica dielektryków — pole elektryczne">
            <Formula tex={String.raw`E_{t1}=E_{t2}\qquad D_{n2}-D_{n1}=\rho_s`} />
            <Symbol symbol={String.raw`E_{t}`} desc="składowa styczna natężenia pola elektrycznego" />
            <Symbol symbol={String.raw`D_{n}`} desc="składowa normalna indukcji elektrycznej" />
            <Symbol symbol={String.raw`\rho_s`} desc="powierzchniowa gęstość ładunku swobodnego" />
            <Notes>
              <Note term="Styczna E">zawsze ciągła (pole zachowawcze).</Note>
              <Note term="Normalna D">skok o gęstość ładunku powierzchniowego {m`\rho_s`}.</Note>
            </Notes>
          </Concept>

          <Concept title="Granica dielektryków — pole magnetyczne">
            <Formula tex={String.raw`|H_{t2}-H_{t1}|=|J_s|\qquad B_{n1}=B_{n2}`} />
            <Symbol symbol={String.raw`H_{t}`} desc="składowa styczna natężenia pola magnetycznego" />
            <Symbol symbol={String.raw`B_{n}`} desc="składowa normalna indukcji magnetycznej" />
            <Symbol symbol={String.raw`J_s`} desc="liniowa gęstość prądu powierzchniowego" />
            <Notes>
              <Note term="Styczna H">skok o gęstość prądu powierzchniowego; ciągła tylko gdy {m`J_s=0`}.</Note>
              <Note term="Normalna B">zawsze ciągła (pole bezźródłowe).</Note>
            </Notes>
          </Concept>

          <Concept title="Granica przewodnik idealny – dielektryk">
            <Formula tex={String.raw`E_t=0\qquad D_n=\rho_s\qquad B_n=0\qquad H_t=J_s`} />
            <Notes>
              <Note>Wewnątrz idealnego przewodnika pole EM nie istnieje.</Note>
              <Note>Na powierzchni E ma tylko składową normalną, a H tylko składową styczną.</Note>
            </Notes>
          </Concept>
        </Card>

        <Card id="2" title="Równania materiałowe i rodzaje ośrodków">
          <Concept title="Równania materiałowe">
            <Formula tex={String.raw`\vec D=\varepsilon_0\varepsilon_r\vec E\qquad \vec B=\mu_0\mu_r\vec H\qquad \vec j=\sigma\vec E`} />
            <Symbol symbol={String.raw`\varepsilon_r`} desc="względna przenikalność elektryczna ośrodka" />
            <Symbol symbol={String.raw`\mu_r`} desc="względna przenikalność magnetyczna ośrodka" />
            <Symbol symbol={String.raw`\sigma`} desc="przewodnictwo właściwe (konduktywność)" />
            <Notes><Note>Opisują wpływ właściwości ośrodka (dielektrycznych, magnetycznych, przewodzących) na indukcję i prądy.</Note></Notes>
          </Concept>

          <Concept title="Współczynnik załamania i prędkość fazowa">
            <Formula tex={String.raw`n=\sqrt{\varepsilon_r\mu_r}\qquad v_p=\frac{c}{n}`} />
            <Symbol symbol={String.raw`n`} desc="współczynnik załamania ośrodka" />
            <Symbol symbol={String.raw`v_p`} desc="prędkość fazowa fali w ośrodku" />
            <Symbol symbol={String.raw`c`} desc={<>prędkość światła w próżni ({m`\approx 3\cdot 10^8\,\mathrm{m/s}`})</>} />
            <Notes><Note>W ośrodku materialnym prędkość fazowa jest zawsze mniejsza niż {m`c`}.</Note></Notes>
          </Concept>

          <Concept title="Impedancja falowa próżni">
            <Formula tex={String.raw`Z_0=\sqrt{\frac{\mu_0}{\varepsilon_0}}\approx 377\,\Omega`} />
            <Notes><Note>Stosunek E/H fali w próżni — „opór”, jaki próżnia stawia fali EM.</Note></Notes>
          </Concept>

          <Concept title="Rodzaje ośrodków">
            <Notes>
              <Note term="Parametry materiałowe">{m`\varepsilon`} (dielektryki), {m`\mu`} (magnetyki), {m`\sigma`} (konduktywność).</Note>
              <Note term="Liniowy">parametry nie zależą od natężeń pól.</Note>
              <Note term="Bezstratny">{m`\sigma = 0`} (tylko próżnia).</Note>
              <Note term="Jednorodny">parametry nie zależą od współrzędnych.</Note>
              <Note term="Dyspersyjny">parametry zależą od częstotliwości.</Note>
              <Note term="Izotropowy">parametry nie zależą od kierunku pól (anizotropowy — zależą).</Note>
            </Notes>
          </Concept>

          <Concept title="Parametry fali płaskiej (TEM)">
            <Formula tex={String.raw`E_z=0\qquad H_z=0\qquad \gamma=\alpha+j\beta\qquad v_f=\frac{\omega}{\beta}\qquad v_g=\frac{\partial\omega}{\partial\beta}`} />
            <Symbol symbol={String.raw`E_z, H_z`} desc="podłużne składowe pól (zero dla fali TEM)" />
            <Symbol symbol={String.raw`\gamma`} desc="zespolony współczynnik propagacji" />
            <Symbol symbol={String.raw`\alpha, \beta`} desc="współczynnik tłumienia, współczynnik fazowy" />
            <Symbol symbol={String.raw`\omega`} desc="pulsacja" />
            <Symbol symbol={String.raw`v_f, v_g`} desc="prędkość fazowa, prędkość grupowa" />
            <Notes><Note term="Inne typy fal">TM ({m`E_z\neq0`}), TE ({m`H_z\neq0`}), EH (obie ≠ 0).</Note></Notes>
          </Concept>
        </Card>

      </div>
    </>
  );
}
