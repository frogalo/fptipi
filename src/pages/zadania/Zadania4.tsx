import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../../components/Footer';
import { BlockFormula, TaskSection } from '../../components/TheoryComponents';
import { New2027Tag } from '../../components/New2027';
import { Solution, SolutionsProvider, SolutionsToolbar } from '../../components/Solution';
import { typesetMathJax } from '@/utils/mathjax';

/** Inline TeX → MathJax delimiters. */
const m = (tex: string) => `\\(${tex}\\)`;

function Statement({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 font-semibold text-txt border-b border-line pb-3"><b>Zadanie:</b> {children}</p>;
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">{children}</h3>;
}

function Answer({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim">
      <span className="font-mono text-[14px] font-bold block mb-2">Odpowiedź</span>
      {children}
    </div>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]">
      <span className="font-mono text-[14px] font-bold block mb-2">{title}</span>
      {children}
    </div>
  );
}

const ul = 'mb-3 ml-5 list-disc';
const ol = 'mb-3 ml-5 list-decimal';
const li = 'mb-1.5';
const p = 'mb-[11px]';
const th = 'border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider';
const td = 'border border-line px-2.5 py-1.5 text-left';

const NAV: { id: string; label: string }[] = [
  { id: 't1', label: 'M1·P1 · Mody a okno' },
  { id: 't2', label: 'M1·Z1 · Liczba modów 50/62,5 µm' },
  { id: 't3', label: 'M1·Z2 · Poszerzenie 50→100 km' },
  { id: 't4', label: 'M1·P2/Z4 · Krzywa dyspersji LEAF' },
  { id: 't5', label: 'M1·P3 · Długość DCF38' },
  { id: 't6', label: 'M1·Z5 · Dobór modułu DCM' },
  { id: 't7', label: 'M2 · Iloczyn B₀L' },
  { id: 't8', label: 'M2·Z1 · B₀L dla małego Δ' },
  { id: 't9', label: 'M2 · Szerokość widmowa σλ' },
  { id: 't10', label: 'M2·P1/P2 · Odległość między EDFA' },
  { id: 't11', label: 'M2·Z · Wzmocnienie na 150 km' },
];

export default function Zadania4() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    typesetMathJax(rootRef.current);
  }, []);

  return (
    <SolutionsProvider>
    <div ref={rootRef} className="max-w-[880px] mx-auto px-4 pt-6">
      <header className="page-header">
        <h1 className="page-title">Moduły uzupełniające: tłumienie, dyspersja i budżet mocy <New2027Tag className="ml-1" /></h1>
        <p className="page-lede">
          Zadania z modułów „Łącza światłowodowe – tłumienie i dyspersja” (M1) oraz „Łącza światłowodowe – budżet mocy” (M2)
          dr inż. A. Szymańskiej · w modułach podane bez rozwiązań, tutaj rozwiązane krok po kroku
        </p>
      </header>

      <Note title="Co jest na tej stronie">
        <p className={p}>
          Od semestru 2027 do materiałów dołączono dwa moduły uzupełniające. Podręcznik (luty 2026) się nie zmienił, więc numeracja
          28 pytań zostaje bez zmian. Pkt 29 listy pytań mówi, że na egzaminie może być zadanie <b>podobne</b> do zadań z rozdz. 3–5,
          a moduły to dodatkowa pula właśnie takich zadań (rozdz. 4: światłowody).
        </p>
        <p className="mb-1">Część zadań z modułów jest identyczna z zadaniami z podręcznika i ma już rozwiązania:</p>
        <ul className={ul}>
          <li className={li}>M1 Zadanie 3 (szerokość impulsu po 10 km) → <Link to="/zadania/2#t2" className="text-amber">zad. 4.6.2</Link></li>
          <li className={li}>M2 Przykład 1 (czułość odbiornika dla 10/100/1000 fotonów/bit) → <Link to="/zadania/2#t6" className="text-amber">zad. 4.6.6</Link></li>
          <li className={li}>M2 Zadania 1–3 z rozdz. 3 (wykres oczkowy, efektywność widmowa) → <Link to="/zadania/3#t1" className="text-amber">zad. 5.5.1–5.5.3</Link></li>
        </ul>
      </Note>

      <nav className="toc-chips navdesk:hidden my-[18px] mb-[30px]" aria-label="Spis treści strony">
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">
            {n.label}
          </a>
        ))}
      </nav>

      <SolutionsToolbar />

      {/* ───────────────────────── MODUŁ 1 ───────────────────────── */}

      <TaskSection id="t1" number="M1 · P1" title="Liczba modów a okno telekomunikacyjne (1300 nm vs 1550 nm)" badge="Przykład">
        <Statement>Wykaż, że wraz ze zmianą okna telekomunikacyjnego zmienia się liczba modów propagujących się w tym samym włóknie o profilu skokowym. Porównaj II okno ({m(String.raw`\lambda_1 = 1300\ \mathrm{nm}`)}) i III okno ({m(String.raw`\lambda_2 = 1550\ \mathrm{nm}`)}).</Statement>
        <Solution>
        <H3>Wzory:</H3>
        <BlockFormula tag="(M1 2.17–2.18)" tex={String.raw`V=\frac{2\pi a}{\lambda}\sqrt{n_1^2-n_2^2},\qquad M\approx\frac{V^2}{2}=\frac{1}{2}\left(\frac{2\pi a}{\lambda}\right)^2\left(n_1^2-n_2^2\right)`} />
        <H3>Obliczenia:</H3>
        <p className={p}>Włókno to samo (te same {m('a')}, {m('n_1')}, {m('n_2')}), zmienia się tylko {m(String.raw`\lambda`)}, więc w stosunku wszystko się skraca:</p>
        <BlockFormula tex={String.raw`\frac{M_1}{M_2}=\left(\frac{\lambda_2}{\lambda_1}\right)^2=\left(\frac{1550}{1300}\right)^2\approx 1{,}19^2\approx 1{,}42`} />
        <Answer>
          <p className={p}>W II oknie propaguje się <b>ok. 1,42 razy więcej modów</b> niż w III oknie. Liczba modów <b>maleje z długością fali</b> ({m(String.raw`M\propto 1/\lambda^2`)}).</p>
          <p className="mb-0"><b>Wniosek z modułu:</b> jeżeli do włókna SMF przeznaczonego dla III okna wprowadzimy falę 1300 nm, to światłowód <b>może przestać być jednomodowy</b> (V rośnie i może przekroczyć 2,405).</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t2" number="M1 · Z1" title="Liczba modów: profil skokowy vs gradientowy, rdzeń 50 µm i 62,5 µm" badge="Zadanie">
        <Statement>Wyznacz i porównaj liczbę modów propagujących się w światłowodzie o profilu skokowym i o profilu gradientowym, znając współczynniki załamania rdzenia {m(String.raw`n_1 = 1{,}46`)} i płaszcza {m(String.raw`n_2 = 1{,}45`)}. Rozważ dwie średnice rdzenia: 50 µm i 62,5 µm.</Statement>
        <Note title="Uwaga do treści">
          <p className="mb-0">W module nie podano długości fali. Przyjmujemy <b>{m(String.raw`\lambda = 1300\ \mathrm{nm}`)}</b> (II okno, typowe dla włókien wielomodowych 50/62,5 µm); dla 1550 nm wyniki są w tabeli niżej. Na egzaminie zawsze napisz, jaką długość fali przyjąłeś.</p>
        </Note>
        <Solution>
        <H3>Wzory:</H3>
        <BlockFormula tag="(M1 2.18) skokowy" tex={String.raw`M_{skok}\approx\frac{V^2}{2}`} />
        <BlockFormula tag="(M1 2.19) gradientowy" tex={String.raw`M_{grad}\approx\frac{V^2}{4}`} />
        <H3>Obliczenia:</H3>
        <ol className={ol}>
          <li className={li}>Apertura numeryczna: {m(String.raw`NA=\sqrt{1{,}46^2-1{,}45^2}=\sqrt{2{,}1316-2{,}1025}=\sqrt{0{,}0291}\approx 0{,}171`)}</li>
          <li className={li}>Rdzeń 50 µm ({m(String.raw`a = 25\ \mu\mathrm{m}`)}): {m(String.raw`V=\frac{2\pi\cdot 25}{1{,}3}\cdot 0{,}171\approx 120{,}8\cdot 0{,}171\approx 20{,}6`)}, więc {m(String.raw`V^2\approx 425`)}.</li>
          <li className={li}>Rdzeń 62,5 µm ({m(String.raw`a = 31{,}25\ \mu\mathrm{m}`)}): {m(String.raw`V=\frac{2\pi\cdot 31{,}25}{1{,}3}\cdot 0{,}171\approx 151{,}0\cdot 0{,}171\approx 25{,}8`)}, więc {m(String.raw`V^2\approx 664`)}.</li>
        </ol>
        <div className="table-scroll my-3"><table className="w-full border-collapse text-[16px]">
          <tbody>
            <tr><th className={th}>Rdzeń</th><th className={th}>V (1300 nm)</th><th className={th}>Skokowy V²/2</th><th className={th}>Gradientowy V²/4</th><th className={th}>Skok./grad. przy 1550 nm</th></tr>
            <tr><td className={td}>50 µm</td><td className={td}>≈ 20,6</td><td className={td}><b>≈ 212</b></td><td className={td}><b>≈ 106</b></td><td className={td}>≈ 149 / 75</td></tr>
            <tr><td className={td}>62,5 µm</td><td className={td}>≈ 25,8</td><td className={td}><b>≈ 332</b></td><td className={td}><b>≈ 166</b></td><td className={td}>≈ 234 / 117</td></tr>
          </tbody>
        </table></div>
        <Answer>
          <ul className={ul}>
            <li className={li}>Profil gradientowy (paraboliczny) prowadzi <b>dwa razy mniej modów</b> niż skokowy przy tej samej średnicy rdzenia.</li>
            <li className={li}>Większy rdzeń daje więcej modów: {m(String.raw`M\propto a^2`)}, więc {m(String.raw`(62{,}5/50)^2 = 1{,}5625`)}, czyli ok. 56% więcej modów.</li>
          </ul>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t3" number="M1 · Z2" title="O ile poszerzy się impuls pomiędzy 50 km a 100 km?" badge="Zadanie">
        <Statement>Oblicz, o ile poszerzy się impuls pomiędzy 50 km a 100 km, propagując się w światłowodzie, którego współczynniki załamania rdzenia i płaszcza wynoszą {m(String.raw`n_1 = 1{,}46`)} i {m(String.raw`n_2 = 1{,}44`)}.</Statement>
        <Solution>
        <H3>Wzory (dyspersja modowa, jak w zad. 4.6.2):</H3>
        <BlockFormula tag="profil skokowy" tex={String.raw`\sigma_\tau\approx\frac{L}{c_1}\Delta,\qquad c_1=\frac{c}{n_1},\quad \Delta=\frac{n_1-n_2}{n_1}\;\Rightarrow\;\sigma_\tau\approx\frac{L\,(n_1-n_2)}{c}`} />
        <BlockFormula tag="profil gradientowy" tex={String.raw`\sigma_\tau\approx\frac{L}{2c_1}\Delta^2`} />
        <H3>Obliczenia:</H3>
        <p className={p}>Poszerzenie rośnie liniowo z {m('L')}, więc szukana różnica to poszerzenie na odcinku {m(String.raw`\Delta L = 100-50 = 50\ \mathrm{km}`)}:</p>
        <BlockFormula tex={String.raw`\Delta\sigma_\tau^{skok}=\frac{5\cdot10^{4}\cdot 0{,}02}{3\cdot10^{8}}\approx 3{,}33\cdot10^{-6}\ \mathrm{s}=3{,}33\ \mu\mathrm{s}`} />
        <BlockFormula tex={String.raw`\Delta\sigma_\tau^{grad}=\frac{5\cdot10^{4}\cdot 1{,}46\cdot 0{,}0137^2}{2\cdot 3\cdot10^{8}}\approx 2{,}28\cdot10^{-8}\ \mathrm{s}\approx 22{,}8\ \mathrm{ns}`} />
        <Answer>
          <ul className={ul}>
            <li className={li}>Profil skokowy: {m(String.raw`\sigma_\tau(50\,\mathrm{km})\approx 3{,}33\ \mu\mathrm{s}`)}, {m(String.raw`\sigma_\tau(100\,\mathrm{km})\approx 6{,}67\ \mu\mathrm{s}`)}, więc impuls poszerzy się o <b>ok. 3,33 µs</b>.</li>
            <li className={li}>Gdyby włókno było gradientowe: o <b>ok. 22,8 ns</b>, czyli ok. 146 razy mniej ({m(String.raw`=2/\Delta`)}).</li>
          </ul>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t4" number="M1 · P2 + Z4" title="Współczynnik dyspersji LEAF dla dowolnej długości fali (1550–1625 nm)" badge="Przykład + zadanie">
        <Statement>Wyznacz współczynnik dyspersji włókna LEAF® dla {m(String.raw`\lambda = 1565\ \mathrm{nm}`)} (Przykład 2), a następnie krzywą dyspersji w całym zakresie 1550–1625 nm (Zadanie 4). Z karty katalogowej: {m(String.raw`D(1550\ \mathrm{nm}) = 4\ \mathrm{ps/(km\cdot nm)}`)}, {m(String.raw`D(1625\ \mathrm{nm}) = 10\ \mathrm{ps/(km\cdot nm)}`)}.</Statement>
        <Solution>
        <H3>Wzór (interpolacja liniowa między dwoma punktami katalogowymi):</H3>
        <BlockFormula tag="(M1 5.1)" tex={String.raw`D(\lambda)=\frac{D(1625\ \mathrm{nm})-D(1550\ \mathrm{nm})}{75\ \mathrm{nm}}\,(\lambda-1625\ \mathrm{nm})+D(1625\ \mathrm{nm})`} />
        <H3>Obliczenia:</H3>
        <p className={p}>Nachylenie: {m(String.raw`\frac{10-4}{75}=0{,}08\ \mathrm{ps/(km\cdot nm^2)}`)}. Dla 1565 nm: {m(String.raw`D=0{,}08\cdot(1565-1625)+10=-4{,}8+10=5{,}2\ \mathrm{ps/(km\cdot nm)}`)}.</p>
        <div className="table-scroll my-3"><table className="w-full border-collapse text-[16px]">
          <tbody>
            <tr><th className={th}>λ [nm]</th>{[1550, 1565, 1580, 1595, 1610, 1625].map((l) => <th key={l} className={th}>{l}</th>)}</tr>
            <tr><td className={td}>D [ps/(km·nm)]</td>{['4,0', '5,2', '6,4', '7,6', '8,8', '10,0'].map((d) => <td key={d} className={td}>{d}</td>)}</tr>
          </tbody>
        </table></div>
        <Answer>
          <p className="mb-0">{m(String.raw`D(1565\ \mathrm{nm}) = 5{,}2\ \mathrm{ps/(km\cdot nm)}`)}. Krzywa dyspersji w tym zakresie to <b>prosta</b> rosnąca o 1,2 ps/(km·nm) co 15 nm (tabela wyżej).</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t5" number="M1 · P3" title="Długość światłowodu DCF38 kompensującego 100 km włókna LEAF" badge="Przykład">
        <Statement>Światłowód transmisyjny LEAF® ma długość 100 km. Jak długi powinien być światłowód DCF38, aby całkowicie skompensować dyspersję? Obliczenia wykonaj dla {m(String.raw`\lambda = 1550\ \mathrm{nm}`)}.</Statement>
        <H3>Dane:</H3>
        <ul className={ul}>
          <li className={li}>{m(String.raw`L_{SMF} = 100\ \mathrm{km}`)}, {m(String.raw`D_{SMF} = 4\ \mathrm{ps/(km\cdot nm)}`)} (LEAF, 1550 nm)</li>
          <li className={li}>{m(String.raw`D_{DCF} = -38\ \mathrm{ps/(km\cdot nm)}`)} (DCF38, odczyt z charakterystyki dla 1550 nm)</li>
        </ul>
        
        <Solution><H3>Wzór i obliczenia:</H3>
        <BlockFormula tag="(M1 5.2–5.3)" tex={String.raw`L_{SMF}D_{SMF}+L_{DCF}D_{DCF}=0\;\Rightarrow\;L_{DCF}=-\frac{L_{SMF}D_{SMF}}{D_{DCF}}=-\frac{100\cdot 4}{-38}\approx 10{,}5\ \mathrm{km}`} />
        <Answer>
          <p className="mb-0">Potrzeba <b>ok. 10,5 km</b> włókna DCF38. Przy tłumieniu DCF38 ok. 0,265 dB/km dokłada to ok. <b>2,8 dB</b> strat do budżetu łącza.</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t6" number="M1 · Z5" title="Dobór gotowego modułu kompensującego DCM" badge="Zadanie">
        <Statement>Światłowód transmisyjny LEAF® ma długość 100 km. Jaki moduł kompensujący dyspersję wybrać, aby jak najlepiej skompensować dyspersję w łączu ({m(String.raw`\lambda = 1550\ \mathrm{nm}`)})?</Statement>
        <Solution>
        <H3>Moduły dostępne w tabeli (pasmo 1525–1565 nm):</H3>
        <div className="overflow-x-auto">
          <div className="table-scroll my-3"><table className="w-full border-collapse text-[15px]">
            <tbody>
              <tr><th className={th}>Kompensowana długość [km]</th>{[20, 40, 60, 80, 100, 120, 140, 160].map((k) => <th key={k} className={th}>{k}</th>)}</tr>
              <tr><td className={td}>Dyspersja [ps/nm]</td>{[-340, -680, -1020, -1360, -1700, -2040, -2380, -2720].map((d) => <td key={d} className={td}>{d}</td>)}</tr>
              <tr><td className={td}>Straty [dB]</td>{['2,9', '4,8', '6,8', '8,7', '10,7', '12,9', '14,8', '16,8'].map((s) => <td key={s} className={td}>≤ {s}</td>)}</tr>
            </tbody>
          </table></div>
        </div>
        <H3>Obliczenia:</H3>
        <ol className={ol}>
          <li className={li}>Dyspersja do skompensowania (parametr {m('D')} w ps/nm): {m(String.raw`D=-L_{SMF}D_{SMF}=-100\cdot 4=-400\ \mathrm{ps/nm}`)}</li>
          <li className={li}>Uwaga: moduły są „skalowane” dla standardowego SMF (ok. 17 ps/(km·nm)), więc przy LEAF nie wybieramy modułu „100 km”, tylko liczymy ps/nm.</li>
          <li className={li}>Kandydaci: {m(String.raw`-340\ \mathrm{ps/nm}`)} (reszta {m(String.raw`+60\ \mathrm{ps/nm}`)}, niedokompensowanie) albo {m(String.raw`-680\ \mathrm{ps/nm}`)} (reszta {m(String.raw`-280\ \mathrm{ps/nm}`)}, przekompensowanie).</li>
        </ol>
        <Answer>
          <p className="mb-0">Wybieramy moduł <b>−340 ps/nm (oznaczony „20 km”, straty ≤ 2,9 dB)</b>. Daje najmniejszą resztkową dyspersję (+60 ps/nm) i jednocześnie najmniejsze tłumienie. Zgodnie z regułą z podręcznika: niedokompensowanie ma być jak najmniejsze, a przy wyniku „w połowie” wybiera się moduł o mniejszym tłumieniu.</p>
        </Answer>
        </Solution>
      </TaskSection>

      {/* ───────────────────────── MODUŁ 2 ───────────────────────── */}

      <TaskSection id="t7" number="M2 · 4.2" title="Iloczyn przepływności i długości B₀L dla różnych włókien" badge="Przykłady">
        <Statement>Wyznacz iloczyn {m(String.raw`B_0L`)} dla: a) włókna wielomodowego skokowego, b) wielomodowego gradientowego ({m(String.raw`n_1 = 1{,}46`)}, {m(String.raw`n_2 = 1{,}44`)}), c) jednomodowego dla {m(String.raw`\sigma_\lambda = 1\ \mathrm{nm}`)}: SMF-28e+ w II oknie ({m('D = 1')}) i w III oknie ({m('D = 18')}) oraz LEAF w III oknie ({m('D = 4')} ps/(km·nm)).</Statement>
        <Solution>
        <H3>Kryterium dyspersyjne (M2 4.6):</H3>
        <p className={p}>Szerokość odbieranego impulsu nie może przekroczyć ćwiartki okresu bitu (wartość 1/4 przyjęta umownie, do porównań):</p>
        <BlockFormula tag="(M2 4.6)" tex={String.raw`\sigma_\tau\le\frac{T}{4}=\frac{1}{4B_0}`} />
        <BlockFormula tag="(M2 4.10) skokowy" tex={String.raw`B_0L=\frac{c_1}{2\Delta}=\frac{c}{2(n_1-n_2)}`} />
        <BlockFormula tag="(M2 4.11) gradientowy" tex={String.raw`B_0L=\frac{c_1}{\Delta^2}=\frac{c\,n_1}{(n_1-n_2)^2}`} />
        <BlockFormula tag="(M2 4.12) jednomodowy" tex={String.raw`B_0L=\frac{1}{4|D|\sigma_\lambda}`} />
        <Note title="Uwaga: inna konwencja niż w podręczniku">
          <p className="mb-0">Wynik modułu {m(String.raw`7{,}5\ \mathrm{Mb/s\cdot km}`)} odpowiada szerokości impulsu {m(String.raw`\sigma_\tau\approx\frac{L\Delta}{2c_1}`)}, czyli o połowę mniejszej niż we wzorze podręcznika (4.3.1: {m(String.raw`\sigma_\tau\approx\frac{L\Delta}{c_1}`)}). Przy zadaniu „jak w module” licz wzorami modułu. Przy pytaniu o szerokość impulsu licz jak w podręczniku (zad. 4.6.2).</p>
        </Note>
        <H3>Obliczenia:</H3>
        <ol className={ol}>
          <li className={li}>a) {m(String.raw`B_0L=\frac{3\cdot10^8}{2\cdot 0{,}02}=7{,}5\cdot10^{9}\ \mathrm{b/s\cdot m}=7{,}5\ \mathrm{Mb/s\cdot km}`)}</li>
          <li className={li}>b) {m(String.raw`B_0L=\frac{3\cdot10^8\cdot 1{,}46}{0{,}02^2}\approx 1{,}1\cdot10^{12}\ \mathrm{b/s\cdot m}=1{,}1\ \mathrm{Gb/s\cdot km}`)}</li>
          <li className={li}>c) SMF-28e+, 1300 nm: {m(String.raw`\frac{1}{4\cdot 1\ \mathrm{ps/(km\,nm)}\cdot 1\ \mathrm{nm}}=\frac{1}{4\cdot10^{-12}\ \mathrm{s/km}}=250\ \mathrm{Gb/s\cdot km}`)}</li>
          <li className={li}>c) SMF-28e+, 1550 nm: {m(String.raw`\frac{1}{4\cdot 18\cdot10^{-12}}\approx 14\ \mathrm{Gb/s\cdot km}`)}; LEAF, 1550 nm: {m(String.raw`\frac{1}{4\cdot 4\cdot10^{-12}}\approx 63\ \mathrm{Gb/s\cdot km}`)}</li>
        </ol>
        <Answer>
          <div className="table-scroll my-1"><table className="w-full border-collapse text-[16px]">
            <tbody>
              <tr><th className={th}>Włókno</th><th className={th}>B₀L</th></tr>
              <tr><td className={td}>Wielomodowe skokowe</td><td className={td}><b>7,5 Mb/s·km</b></td></tr>
              <tr><td className={td}>Wielomodowe gradientowe</td><td className={td}><b>1,1 Gb/s·km</b> (≈146× lepiej)</td></tr>
              <tr><td className={td}>SMF-28e+ @1300 nm (D ≈ 1)</td><td className={td}><b>250 Gb/s·km</b></td></tr>
              <tr><td className={td}>SMF-28e+ @1550 nm (D = 18)</td><td className={td}><b>14 Gb/s·km</b></td></tr>
              <tr><td className={td}>LEAF (NZDSF) @1550 nm (D = 4)</td><td className={td}><b>63 Gb/s·km</b></td></tr>
            </tbody>
          </table></div>
          <p className="mt-2 mb-0">Np. przy 10 Gb/s włókno SMF-28e+ w III oknie bez kompensacji „wytrzyma” tylko ok. 1,4 km (dla {m(String.raw`\sigma_\lambda = 1\ \mathrm{nm}`)}). Stąd lasery DFB o wąskim widmie, włókna NZDSF i kompensacja dyspersji.</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t8" number="M2 · Z1" title="B₀L dla włókna skokowego o małej różnicy współczynników" badge="Zadanie">
        <Statement>Wyznacz {m(String.raw`B_0L`)} dla światłowodu wielomodowego o profilu skokowym, gdy {m(String.raw`n_1 = 1{,}4585`)}, {m(String.raw`n_2 = 1{,}45`)}. Jak zmienia się {m(String.raw`B_0L`)} w zależności od różnicy współczynników rdzenia i płaszcza?</Statement>
        <Solution>
        <H3>Obliczenia:</H3>
        <BlockFormula tex={String.raw`B_0L=\frac{c}{2(n_1-n_2)}=\frac{3\cdot10^8}{2\cdot 0{,}0085}\approx 1{,}76\cdot10^{10}\ \mathrm{b/s\cdot m}\approx 17{,}6\ \mathrm{Mb/s\cdot km}`} />
        <Answer>
          <ul className={ul}>
            <li className={li}>{m(String.raw`B_0L\approx 17{,}6\ \mathrm{Mb/s\cdot km}`)}, czyli ok. 2,35 razy więcej niż dla {m(String.raw`n_1-n_2 = 0{,}02`)} (7,5 Mb/s·km).</li>
            <li className={li}>{m(String.raw`B_0L`)} jest <b>odwrotnie proporcjonalne do różnicy</b> {m(String.raw`n_1-n_2`)}: im mniejszy kontrast rdzeń–płaszcz, tym mniejsza różnica prędkości modów, mniejsza dyspersja modowa i większy iloczyn {m(String.raw`B_0L`)} (dla gradientowego zależność jest nawet kwadratowa).</li>
          </ul>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t9" number="M2 · 4.2" title="Szerokość widmowa impulsu przy 10 Gb/s (III okno)" badge="Przykład">
        <Statement>Wyznacz szerokość widmową impulsu dla III okna ({m(String.raw`\lambda_0 = 1550\ \mathrm{nm}`)}) przy prędkości transmisji {m(String.raw`B_0 = 10\ \mathrm{Gb/s}`)}.</Statement>
        <Solution>
        <H3>Wzór (z transformaty Fouriera: im szybciej, tym szersze widmo):</H3>
        <BlockFormula tag="(M2 4.13)" tex={String.raw`\sigma_\lambda=\frac{\lambda_0^2}{2c_0}B_0`} />
        <H3>Obliczenia:</H3>
        <BlockFormula tex={String.raw`\sigma_\lambda=\frac{(1{,}55\cdot10^{-6})^2}{2\cdot 3\cdot10^8}\cdot10^{10}=\frac{2{,}4\cdot10^{-12}\cdot10^{10}}{6\cdot10^{8}}=4\cdot10^{-11}\ \mathrm{m}=0{,}04\ \mathrm{nm}`} />
        <Note title="Uwaga: wynik w module">
          <p className="mb-0">W module jako wynik wydrukowano „5,8 nm”. Podstawienie danych do wzoru (4.13) daje jednak <b>0,04 nm (40 pm)</b>, a 5,8 nm nie da się z tych danych uzyskać. Na egzaminie pokaż podstawienie i jednostki, a sam wynik zapisz jako 0,04 nm.</p>
        </Note>
        <Answer>
          <p className="mb-0">{m(String.raw`\sigma_\lambda\approx 0{,}04\ \mathrm{nm}`)}. To widmo samej modulacji, a rzeczywiste widmo lasera jest szersze przez <b>chirp</b> („migotanie” częstotliwości przy zmianach prądu diody). Dla SMF-28e+ ({m('D = 18')}) po 100 km daje to {m(String.raw`\sigma_\tau=18\cdot 0{,}04\cdot 100\approx 72\ \mathrm{ps}`)}, czyli więcej niż {m(String.raw`T/4 = 25\ \mathrm{ps}`)}. Potrzebna jest więc kompensacja.</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t10" number="M2 · P1/P2" title="Maksymalna odległość między wzmacniaczami EDFA (DCF vs siatka Bragga)" badge="Przykłady">
        <Statement>Wyznacz maksymalną odległość pomiędzy wzmacniaczami w łączu pracującym w III oknie (włókno LEAF), gdy dyspersję kompensuje: a) światłowód DCF ({m(String.raw`D = -38\ \mathrm{ps/(km\cdot nm)}`)}, {m(String.raw`\alpha = 0{,}235\ \mathrm{dB/km}`)}), b) siatka Bragga (siatka + cyrkulator: 1 dB). Dane: {m(String.raw`G = 30\ \mathrm{dB}`)}, złącza {m(String.raw`A_{zl} = 0{,}5\ \mathrm{dB}`)}, spawy {m(String.raw`A_s = 0{,}1\ \mathrm{dB}`)} co {m(String.raw`L_s = 10\ \mathrm{km}`)}.</Statement>
        <Solution>
        <H3>Wzory (segment: EDFA → złącze → SMF ze spawami → złącze → DCF/BG → złącze → EDFA, czyli m = 3 złącza):</H3>
        <BlockFormula tag="warunek" tex={String.raw`G\ge P_C+\alpha_{SMF}L_{SMF}+\alpha_{DCF}L_{DCF}+P_m`} />
        <BlockFormula tag="straty połączeń" tex={String.raw`P_C=nA_s+mA_{zl}=\left(\frac{L_{SMF}}{L_s}-1\right)A_s+mA_{zl}`} />
        <BlockFormula tag="DCF" tex={String.raw`L_{DCF}=-\frac{L_{SMF}D_{SMF}}{D_{DCF}}\;\Rightarrow\;L_{SMF}\le\frac{G-P_m-mA_{zl}+A_s}{\alpha_{SMF}+\frac{A_s}{L_s}+\alpha_{DCF}\frac{D_{SMF}}{|D_{DCF}|}}`} />
        <BlockFormula tag="siatka Bragga" tex={String.raw`L_{SMF}\le\frac{G-P_m-A_{BG}-mA_{zl}+A_s}{\alpha_{SMF}+\frac{A_s}{L_s}}`} />
        <H3>Obliczenia (LEAF: {m(String.raw`\alpha_{SMF} = 0{,}2\ \mathrm{dB/km}`)}, {m(String.raw`D_{SMF} = 4`)}; przyjęty margines {m(String.raw`P_m = 3\ \mathrm{dB}`)}):</H3>
        <ol className={ol}>
          <li className={li}>a) DCF: licznik {m(String.raw`30-3-1{,}5+0{,}1=25{,}6\ \mathrm{dB}`)}; mianownik {m(String.raw`0{,}2+0{,}01+0{,}235\cdot\frac{4}{38}=0{,}2+0{,}01+0{,}0247=0{,}2347\ \mathrm{dB/km}`)}, więc {m(String.raw`L_{SMF}\le 109\ \mathrm{km}`)}.</li>
          <li className={li}>b) Siatka Bragga: {m(String.raw`L_{SMF}\le\frac{30-3-1-1{,}5+0{,}1}{0{,}21}=\frac{24{,}6}{0{,}21}\approx 117\ \mathrm{km}`)}.</li>
        </ol>
        <Note title="Skąd margines 3 dB">
          <p className="mb-0">Moduł nie podaje {m('P_m')} wprost. Przyjęcie dolnej granicy typowego marginesu (3 dB) odtwarza wynik modułu dla siatki Bragga (117 km). Dla DCF moduł podaje ≈ 111 km. Różnica ok. 2 km wynika z zaokrągleń i przyjętych danych katalogowych, a wniosek się nie zmienia.</p>
        </Note>
        <Answer>
          <p className="mb-0">DCF: <b>ok. 109–111 km</b>, siatka Bragga: <b>ok. 117 km</b>. Siatka pozwala na dłuższy odcinek, bo wnosi stałe, małe straty (≤ 1,5 dB z cyrkulatorem). Tłumienie DCF rośnie natomiast razem z długością kompensowanego odcinka.</p>
        </Answer>
        </Solution>
      </TaskSection>

      <TaskSection id="t11" number="M2 · Z" title="Minimalne wzmocnienie wzmacniacza dla odcinka 150 km" badge="Zadanie">
        <Statement>Wyznacz minimalne wzmocnienie wzmacniacza, które pozwoli przesłać sygnał na odległość 150 km (III okno). Do kompensacji dyspersji użyj: a) siatki Bragga (1 dB), b) światłowodu DCF ({m(String.raw`D = -38\ \mathrm{ps/(km\cdot nm)}`)}, {m(String.raw`\alpha = 0{,}235\ \mathrm{dB/km}`)}). Złącza 0,5 dB, spawy 0,1 dB co 10 km.</Statement>
        <H3>Założenia (jak w przykładach):</H3>
        <p className={p}>Włókno LEAF ({m(String.raw`\alpha = 0{,}2\ \mathrm{dB/km}`)}, {m('D = 4')}), 3 złącza, margines {m(String.raw`P_m = 3\ \mathrm{dB}`)}, liczba spawów {m(String.raw`n = 150/10 - 1 = 14`)}.</p>
        
        <Solution><H3>Obliczenia:</H3>
        <div className="table-scroll my-3"><table className="w-full border-collapse text-[16px]">
          <tbody>
            <tr><th className={th}>Składnik</th><th className={th}>a) siatka Bragga</th><th className={th}>b) DCF</th></tr>
            <tr><td className={td}>Tłumienie włókna {m(String.raw`0{,}2\cdot 150`)}</td><td className={td}>30,0 dB</td><td className={td}>30,0 dB</td></tr>
            <tr><td className={td}>Spawy {m(String.raw`14\cdot 0{,}1`)}</td><td className={td}>1,4 dB</td><td className={td}>1,4 dB</td></tr>
            <tr><td className={td}>Złącza {m(String.raw`3\cdot 0{,}5`)}</td><td className={td}>1,5 dB</td><td className={td}>1,5 dB</td></tr>
            <tr><td className={td}>Kompensator</td><td className={td}>1,0 dB</td><td className={td}>{m(String.raw`L_{DCF}=\frac{150\cdot4}{38}\approx 15{,}8\ \mathrm{km}`)}, {m(String.raw`0{,}235\cdot 15{,}8\approx 3{,}7`)} dB</td></tr>
            <tr><td className={td}>Margines</td><td className={td}>3,0 dB</td><td className={td}>3,0 dB</td></tr>
            <tr><td className={td}><b>Suma = G<sub>min</sub></b></td><td className={td}><b>≈ 36,9 dB</b></td><td className={td}><b>≈ 39,6 dB</b></td></tr>
          </tbody>
        </table></div>
        <Answer>
          <p className="mb-0">a) {m(String.raw`G_{min}\approx 37\ \mathrm{dB}`)}, b) {m(String.raw`G_{min}\approx 40\ \mathrm{dB}`)}. Oba wyniki przekraczają typowe 30 dB z przykładów, więc w praktyce odcinek 150 km dzieli się na dwa segmenty z dodatkowym EDFA. Moduł zaznacza, że obliczenia nie uwzględniają przepływności, liczby kanałów ani zjawisk nieliniowych.</p>
        </Answer>
        </Solution>
      </TaskSection>

      <Footer>FPTiTI · Zadania obliczeniowe cz. 4 · moduły uzupełniające (od 2027)</Footer>
    </div>
    </SolutionsProvider>
  );
}
