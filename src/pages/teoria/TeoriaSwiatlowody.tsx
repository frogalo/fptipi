import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BlockFormula, QuestionSection } from '../../components/TheoryComponents';
import { Symbol } from '../../components/MathBlocks';
import Footer from '../../components/Footer';
import TheoryNavigation from '../../components/TheoryNavigation';
import { New2027Box } from '../../components/New2027';
import swiatlowody_bilans_mocy_w_laczu_funkcja_odleglosci from '@/assets/swiatlowody_bilans_mocy_w_laczu_funkcja_odleglosci.webp';
import swiatlowody_dyspersja_materialowa_wspolczynnik_d from '@/assets/swiatlowody_dyspersja_materialowa_wspolczynnik_d.webp';
import swiatlowody_dyspersja_polaryzacyjna_pmd from '@/assets/swiatlowody_dyspersja_polaryzacyjna_pmd.webp';
import swiatlowody_dyspersja_poszerzanie_impulsu from '@/assets/swiatlowody_dyspersja_poszerzanie_impulsu.webp';
import swiatlowody_moc_funkcja_predkosci_transmisji_bitrate from '@/assets/swiatlowody_moc_funkcja_predkosci_transmisji_bitrate.webp';
import swiatlowody_promien_granica_osrodkow_kat_graniczny from '@/assets/swiatlowody_promien_granica_osrodkow_kat_graniczny.webp';
import swiatlowody_rodzaje_wielomodowy_gradientowy_jednomodowy from '@/assets/swiatlowody_rodzaje_wielomodowy_gradientowy_jednomodowy.webp';
import swiatlowody_tlumienie_funkcja_dlugosci_fali_okna from '@/assets/swiatlowody_tlumienie_funkcja_dlugosci_fali_okna.webp';
import swiatlowody_wspolczynniki_zalamania_n_grupy_N_sio2 from '@/assets/swiatlowody_wspolczynniki_zalamania_n_grupy_N_sio2.webp';
import swiatlowody_wzbudzanie_modow_stala_fazowa_parametr_v from '@/assets/swiatlowody_wzbudzanie_modow_stala_fazowa_parametr_v.webp';
import swiatlowody_zjawiska_tlumienie_krzywa_rayleigh_oh from '@/assets/swiatlowody_zjawiska_tlumienie_krzywa_rayleigh_oh.webp';
import { typesetMathJax } from '@/utils/mathjax';

export default function Teoria7() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    typesetMathJax(rootRef.current);
  }, []);





  return (
    <>
      
<div ref={rootRef} className="max-w-[880px] mx-auto px-4 pt-6">

<header className="page-header">
  <h1 className="page-title">Pytania 7–12: Transmisja światłowodowa (+ warunki brzegowe)</h1>
  <p className="page-lede">Część 2 z 5 · Treść wiernie wg podręcznika A. Szymańskiej (luty 2026), rozdz. 4 · rysunki oryginalne z podręcznika · numeracja pytań wg rozdz. 10 · <span className="text-violet">fioletowe ramki „od 2027” — uzupełnienia z modułów 1–2</span></p>
</header>

<nav className="toc-chips navdesk:hidden my-[18px] mb-[30px]" aria-label="Spis treści strony">
  <a href="#q7" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">7 · Warunki propagacji</a>
  <a href="#q8" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">8 · Mody, włókna jedno/wielomodowe</a>
  <a href="#q9" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">9 · Tłumienie</a>
  <a href="#q10" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">10 · Dyspersja</a>
  <a href="#q11" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">11 · Kompensacja dyspersji</a>
  <a href="#q12" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">12 · Budżet łącza</a>
  <a href="#qwb" className="font-mono text-[15px] text-txt no-underline border border-line bg-panel px-3 py-2 rounded-full hover:border-amber hover:text-amber transition-colors">★ · Warunki brzegowe</a>
</nav>


<section className="border border-line bg-panel rounded-2xl px-5 sm:px-[26px] py-6 mb-[26px]" id="q7">
<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3 mb-4"><span className="font-mono font-bold text-muted text-[17px] whitespace-nowrap">7</span><h2 className="text-[20px] font-semibold leading-snug">Omów warunki propagacji we włóknach światłowodowych.</h2><span className="font-mono text-[13px] text-muted ml-auto whitespace-nowrap">str. 23–26</span></div>

<p className="mb-[11px]">Proces transmisji sygnału optycznego opisują <b>równania Maxwella</b> — rozwiązania uzyskuje się numerycznie. <b>Światłowód włóknisty to cylindryczny falowód dielektryczny, wykonany z niskostratnego materiału, zwykle ze szkła kwarcowego.</b></p>
<p className="mb-[11px]">Żeby zrozumieć, w jaki sposób prowadzona jest fala w światłowodach, należy przypomnieć sobie <b>prawo załamania</b>. Opisuje ono zachowanie się promieniowania optycznego przy przechodzeniu przez granicę pomiędzy dwoma ośrodkami o różnych współczynnikach załamania ({String.raw`\(n_1\)`} i {String.raw`\(n_2\)`}):</p>
<BlockFormula tag="(4.1.1)" tex={String.raw`n_1\sin\theta_1=n_2\sin\theta_2`} />
<Symbol symbol={String.raw`n_1, n_2`} desc="współczynniki załamania ośrodków 1 i 2" />
<Symbol symbol={String.raw`\theta_1, \theta_2`} desc="kąty padania i załamania fali na granicy ośrodków" />
<p className="mb-[11px]">Ponadto między współczynnikami załamania zachodzi relacja <b>{String.raw`\(n_1>n_2\)`}</b> (rdzeń ma wyższy współczynnik załamania niż płaszcz).</p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_promien_granica_osrodkow_kat_graniczny} width={335} height={170} alt="Zachowanie promienia na granicy ośrodków"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.1. Zachowanie promienia świetlnego na granicy dwóch ośrodków.</figcaption></figure>
<p className="mb-[11px]">W zależności od kąta padania {String.raw`\(\theta_1\)`} fala świetlna może zostać <b>załamana</b> (pierwszy przypadek), lub część wiązki może zostać załamana, a pozostała część odbita, lub wiązka może zostać <b>całkowicie odbita</b> i propagować się wzdłuż falowodu. <b>Tylko dla promieni padających pod kątem większym niż kąt graniczny {String.raw`\(\theta_c\)`}</b> (trzecia sytuacja na Rys. 4.1) <b>światło zostaje całkowicie odbite, co zapewnia mało stratną propagację wzdłuż osi rdzenia światłowodu.</b> Po przekształceniu wzoru (4.1.1):</p>
<BlockFormula tag="(4.1.2)" tex={String.raw`\theta_c=\arcsin\frac{n_2}{n_1}`} />
<Symbol symbol={String.raw`\theta_c`} desc="kąt graniczny w rdzeniu" />
<p className="mb-[11px]"><b>I tylko dla takiego przypadku dochodzi do transmisji sygnału we włóknach światłowodowych.</b></p>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim"><span className="font-mono text-[14px] font-bold block mb-2">Warunki propagacji — esencja odpowiedzi</span>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>Budowa:</b> światłowód składa się z <b>rdzenia i płaszcza</b>; rdzeń musi mieć wyższy współczynnik załamania niż płaszcz: <b>{String.raw`\(n_1>n_2\)`}</b>.</li>
<li className="mb-1.5"><b>Współczynniki załamania szkła kwarcowego:</b> wynoszą typowo <b>od 1,44 do 1,48</b>, a różnica między rdzeniem a płaszczem jest niewielka i wynosi typowo <b>do 1%</b> (od 0,001 do 0,01).</li>
<li className="mb-1.5"><b>Domieszkowanie kwarcu:</b>
  <br />• Aby <b>zwiększyć</b> współczynnik załamania (rdzeń), stosuje się domieszkę <b>ditlenku germanu ({String.raw`\(\mathrm{GeO}_2\)`})</b> lub <b>chloru ({String.raw`\(\mathrm{Cl}\)`})</b>.
  <br />• Aby <b>zmniejszyć</b> współczynnik załamania (płaszcz), stosuje się domieszkę <b>boru ({String.raw`\(\mathrm{B}\)`})</b> lub <b>fluoru ({String.raw`\(\mathrm{F}\)`})</b>.
</li>
<li className="mb-1.5"><b>Warunek kątowy:</b> promień musi padać na granicę rdzeń–płaszcz pod kątem <b>większym niż kąt graniczny</b> {String.raw`\(\theta_c=\arcsin\frac{n_2}{n_1}\)`} — zachodzi wtedy <b>całkowite wewnętrzne odbicie</b>, promieniowanie nie ucieka do płaszcza i propaguje się wzdłuż osi rdzenia.</li>
<li className="mb-1.5"><b>Warunek falowy (mody):</b> fala propaguje się wzdłuż światłowodu <b>w formie modów</b>; dla częstotliwości znormalizowanej {String.raw`\(V<2{,}405\)`} propaguje się wyłącznie mod podstawowy {String.raw`\(HE_{11}\)`} (światłowód jednomodowy).</li>
</ul>
</div>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]"><span className="font-mono text-[14px] font-bold block mb-2">Kontekst (str. 23) — dlaczego światłowody</span>
<p className="mb-[11px]">80% transmisji danych odbywa się przy wykorzystaniu sieci światłowodowych. Światłowody krzemowe charakteryzują się ogromną przepustowością, bardzo małym tłumieniem, małymi wymiarami i niewielką wagą, dobrą elastycznością oraz odpornością na korozję.</p>
</div>
</section>


<QuestionSection
  id="q8"
  number="8"
  title="Światłowody jedno- i wielomodowe, od czego zależy liczba modów, rodzaje modów i ich wzbudzanie."
  source="str. 24–26"
  examBadges={[
    { label: '2025 Zima 1 A (Zad. 3)', route: '/egzaminy?year=2025&term=Z1&group=A#task-3' },
    { label: '2018 Zima 1 A (Zad. 2)', route: '/egzaminy?year=2018&term=Z1&group=A#task-2' }
  ]}
>

<p className="mb-[11px]">Światłowody ze względu na ilość prowadzonych modów dzielimy na <b>jednomodowe i wielomodowe</b>. Poniżej struktura i przekrój poprzeczny typowego światłowodu wielomodowego (o profilu skokowym), wielomodowego gradientowego i jednomodowego oraz droga promieni wewnątrz rdzenia:</p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_rodzaje_wielomodowy_gradientowy_jednomodowy} width={700} height={315} alt="Rodzaje światłowodów"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.2. Światłowód a) wielomodowy, b) wielomodowy – gradientowy i c) jednomodowy – przekrój poprzeczny i droga rozchodzenia się światła.</figcaption></figure>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Budowa i profil współczynnika załamania</h3>
<p className="mb-[11px]"><b>Rdzeń</b> (charakteryzuje się wyższym współczynnikiem załamania niż płaszcz) <b>i płaszcz wykonane są z kwarcu</b>. Wartości współczynników załamania standardowo wynoszą <b>od 1,44 do 1,48</b>. Różnica pomiędzy ich wartościami jest niewielka i wynosi <b>około 1% (od 0,001 do 0,01)</b>, a uzyskuje się ją przez <b>domieszkowanie</b>. Domieszki powodujące <b>wzrost</b> współczynnika załamania: <b>ditlenek germanu, fosfor, glin, chlor</b>; domieszkowanie <b>borem czy fluorem</b> powoduje jego <b>zmniejszenie</b>.</p>
<p className="mb-[11px]">Właściwości transmisyjne światłowodu określa jego <b>profil współczynnika załamania</b>. Najczęściej spotykane profile to: <b>profil skokowy</b> i <b>profil gradientowy</b> dla światłowodów wielomodowych (zastosowanie światłowodu o takim profilu powoduje znaczną poprawę transmisji sygnałów). W światłowodzie o profilu skokowym wartość współczynnika załamania rdzenia {String.raw`\(n_1\)`} maleje skokowo do wartości {String.raw`\(n_2\)`} w płaszczu.</p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Rodzaje modów</h3>
<p className="mb-[11px]">Fala propaguje się wzdłuż światłowodu <b>w formie modów</b>. Każdy mod charakteryzuje się innym przestrzennym rozkładem pola elektromagnetycznego, innymi wartościami: stałej propagacji, prędkości grupowej i fazowej oraz różną polaryzacją i tłumieniem. W światłowodzie propagują się <b>cztery rodzaje modów: TM, TE, HE i EH (hybrydowe)</b>.</p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Częstotliwość znormalizowana V i wzbudzanie modów</h3>
<p className="mb-[11px]">Bardzo użytecznym jest wprowadzenie parametru {String.raw`\(V\)`}, zwanego <b>częstotliwością znormalizowaną</b>:</p>
<BlockFormula tag="(4.1.3)" tex={String.raw`V=\frac{2\pi a}{\lambda_0}\sqrt{n_1^2-n_2^2}\cong\frac{2\pi a}{\lambda_0}n_1\sqrt{2\Delta}`} />
<Symbol symbol={String.raw`V`} desc="częstotliwość znormalizowana rdzenia" />
<Symbol symbol={String.raw`a`} desc="promień rdzenia światłowodu" />
<Symbol symbol={String.raw`\lambda_0`} desc="długość fali światła w próżni" />
<Symbol symbol={String.raw`n_1, n_2`} desc="współczynniki załamania rdzenia i płaszcza" />
<Symbol symbol={String.raw`\Delta`} desc={String.raw`\(\Delta=\frac{n_1-n_2}{n_1}\) — względna różnica współczynników załamania`} />
<p className="mb-[11px]">Na wykresie pokazano, jak <b>ze wzrostem częstotliwości znormalizowanej wzbudzają się kolejne mody</b> w światłowodzie:</p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_wzbudzanie_modow_stala_fazowa_parametr_v} width={435} height={260} alt="Wzbudzanie modów vs parametr V"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.3. Charakterystyka znormalizowanej stałej fazowej w funkcji częstotliwości znormalizowanej dla modów niższego rzędu.</figcaption></figure>
<p className="mb-[11px]">Dla {String.raw`\(V\gg 1\)`} liczba modów {String.raw`\(M\)`} jest duża; dla <b>profilu skokowego</b> w przybliżeniu wynosi:</p>
<BlockFormula tag="(4.1.4)" tex={String.raw`M\cong\frac{V^2}{2}`} />
<Symbol symbol={String.raw`V`} desc="częstotliwość znormalizowana światłowodu" />
<Symbol symbol={String.raw`a`} desc="promień rdzenia światłowodu" />
<Symbol symbol={String.raw`\lambda_0`} desc="długość fali światła w próżni" />
<Symbol symbol={String.raw`M`} desc="liczba prowadzonych modów we włóknie" />
<p className="mb-[11px]"><b>Dla {String.raw`\(V<2{,}405\)`} w światłowodzie wzbudza się tylko jeden mod podstawowy {String.raw`\(HE_{11}\)`} o częstotliwości granicznej równej 0.</b></p>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim"><span className="font-mono text-[14px] font-bold block mb-2">Od czego zależy liczba modów</span>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">wartości <b>promienia rdzenia</b>;</li>
<li className="mb-1.5">wartości <b>współczynników załamania płaszcza i rdzenia</b> oraz od <b>różnicy pomiędzy nimi</b> {String.raw`\((n_1-n_2)\)`};</li>
<li className="mb-1.5"><b>długości propagowanej fali świetlnej</b>.</li>
</ul>
</div>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Jak ograniczyć liczbę modów — światłowód gradientowy i jednomodowy</h3>
<p className="mb-[11px]">Każdy z modów ma inną prędkość fazową i grupową, co prowadzi do <b>rozmywania się impulsów</b>. W układach transmisyjnych odpowiedzią na ten problem jest stosowanie światłowodów wielomodowych o profilu gradientowym czy najlepiej światłowodów jednomodowych. <b>Zmniejszenie średnicy rdzenia prowadzi prosto do redukcji liczby modów.</b> Obecnie w telekomunikacji stosuje się włókna jednomodowe o średnicy rdzenia równej <b>około 9&nbsp;μm</b>.</p>
<p className="mb-[11px]">Żeby zmniejszyć liczbę modów przy zachowaniu średnicy rdzenia, opracowano <b>światłowód gradientowy</b>, w którym współczynnik załamania zmienia się stopniowo od wartości {String.raw`\(n_1\)`} maksymalnej na osi do wartości {String.raw`\(n_2\)`} na granicy płaszcza i rdzenia; współczynnik {String.raw`\(\Delta\)`} jest zwykle mały ({String.raw`\(\Delta\ll 1\)`}). Najlepsze rezultaty uzyskuje się, gdy profil zmian współczynnika załamania jest <b>w przybliżeniu paraboliczny</b>. W tym przypadku liczba modów jest <b>dwukrotnie mniejsza</b> niż dla profilu skokowego:</p>
<BlockFormula tag="(4.1.5)" tex={String.raw`M\cong\frac{V^2}{4}`} />
<Symbol symbol={String.raw`V`} desc="częstotliwość znormalizowana światłowodu" />
<Symbol symbol={String.raw`a`} desc="promień rdzenia światłowodu" />
<Symbol symbol={String.raw`\lambda_0`} desc="długość fali światła w próżni" />
<Symbol symbol={String.raw`M`} desc="liczba prowadzonych modów we włóknie" />

<New2027Box source="Moduł 1, rozdz. 2" title="Prędkość fazowa, grupowa i wpływ okna na liczbę modów">
<p className="mb-[11px]">Mod opisuje fala {String.raw`\(E(z,t)=E_0\cos(\omega t-\beta z)\)`}. Płaszczyzna stałej fazy porusza się z <b>prędkością fazową</b>, a informacja i energia (obwiednia sumy dwóch bliskich fal) z <b>prędkością grupową</b>:</p>
<BlockFormula tag="(M1 2.5, 2.14)" tex={String.raw`v_f=\frac{\omega}{\beta},\qquad v_g=\frac{d\omega}{d\beta},\qquad n=\frac{c}{v_f}`} />
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">Prędkość fazowa <b>nie</b> określa szybkości przenoszenia informacji i może być nawet większa od {String.raw`\(c\)`}. Szybkość przenoszenia informacji opisuje {String.raw`\(v_g\)`}. Zależność {String.raw`\(\omega(\beta)\)`} jest inna dla każdego modu, stąd rozmycie impulsu.</li>
<li className="mb-1.5"><b>Liczba modów maleje z długością fali:</b> {String.raw`\(M\propto V^2\propto 1/\lambda^2\)`}. To samo włókno prowadzi w II oknie {String.raw`\((1550/1300)^2\approx 1{,}42\)`} razy więcej modów niż w III oknie. Wniosek: jeśli do SMF przeznaczonego dla 1550&nbsp;nm wprowadzimy falę 1300&nbsp;nm, włókno może przestać być jednomodowe.</li>
<li className="mb-1.5"><b>Domieszki w liczbach:</b> 2&nbsp;mol% {String.raw`\(\mathrm{GeO_2}\)`} podnosi {String.raw`\(n\)`} kwarcu do 1,461, 2&nbsp;mol% {String.raw`\(\mathrm{P_2O_5}\)`} do 1,460, a 8&nbsp;mol% {String.raw`\(\mathrm{B_2O_3}\)`} obniża go do 1,458. W górę działają też fosfor, glin i chlor, w dół bor i fluor.</li>
<li className="mb-1.5"><b>Wymiary:</b> SMF ma rdzeń 8,6–9,5&nbsp;µm, MMF 50 lub 62,5&nbsp;µm. Płaszcz w obu przypadkach ma 125&nbsp;µm.</li>
</ul>
<p className="mb-0 text-[15px]">Zadania: <Link to="/zadania/4#t1" className="text-amber">M1·P1 (mody a okno)</Link> · <Link to="/zadania/4#t2" className="text-amber">M1·Z1 (50 vs 62,5 µm, skok vs gradient)</Link></p>
</New2027Box>
<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]"><span className="font-mono text-[14px] font-bold block mb-2">Ze słowniczka (str. 34) — definicje do wykucia</span>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>światłowód jednomodowy</b> — propagowany jest tylko jeden mod; różnica współczynników załamania rdzenia i płaszcza jest niewielka i wynosi zazwyczaj zaledwie 0,005; średnica rdzenia dla typowego włókna wynosi 9&nbsp;μm.</li>
<li className="mb-1.5"><b>światłowód wielomodowy</b> — propagowanych jest wiele modów; różnica współczynników załamania rdzenia i płaszcza wynosi więcej niż 0,005; średnica rdzenia wynosi około 50&nbsp;μm.</li>
<li className="mb-1.5"><b>mod</b> — charakterystyczny rozkład pola elektromagnetycznego; liczba propagowanych modów zależy od ilorazu promienia rdzenia przez długość fali oraz wartości współczynnika załamania rdzenia i płaszcza.</li>
<li className="mb-1.5"><b>apertura numeryczna</b> — kąt graniczny określający największą wartość kąta padania, dla którego promieniowanie trafi do rdzenia.</li>
</ul>
</div>
</QuestionSection>


<QuestionSection
  id="q9"
  number="9"
  title="Tłumienie we włóknach światłowodowych."
  source="str. 25–27"
  examBadge={{ label: '2025 Zima 1 A (Zad. 3)', route: '/egzaminy?year=2025&term=Z1&group=A#task-3' }}
>

<p className="mb-[11px]">Fala rozchodząc się w światłowodzie <b>traci energię głównie wskutek absorbcji i rozpraszania</b>. Występują również <b>straty wynikające ze struktury światłowodów</b> (np. niekontrolowane zmiany współczynnika załamania, będące wynikiem niedoskonałej technologii wyciągania włókna). <b>Tłumienie powoduje zmniejszenie mocy sygnału, natomiast nie wpływa na kształt impulsów.</b> Tłumienie światłowodów w głównej mierze zależy od <b>długości fali świetlnej</b>, jak i od <b>rodzaju oraz czystości szkła</b>.</p>
<p className="mb-[11px]">Tłumienność światłowodów wyraża się w <b>dB/km</b>, a współczynnik tłumienia określa się wzorem:</p>
<BlockFormula tag="(4.2.1)" tex={String.raw`\alpha_{dB/km}=\frac{A_{dB}}{L}`} />
<Symbol symbol={String.raw`\alpha_{dB/km}`} desc="tłumienie jednostkowe światłowodu w dB/km" />
<Symbol symbol={String.raw`A_{dB}`} desc="tłumienie światłowodu na całej długości trasy w dB" />
<Symbol symbol={String.raw`L`} desc="długość światłowodu w kilometrach" />
<BlockFormula tag="(4.2.2)" tex={String.raw`A_{dB}=10\log_{10}\frac{P(0)}{P(L)}`} />
<Symbol symbol={String.raw`A_{dB}`} desc="tłumienie światłowodu wyrażone w decybelach" />
<Symbol symbol={String.raw`P(0)`} desc="moc optyczna wprowadzona na wejściu" />
<Symbol symbol={String.raw`P(L)`} desc="moc optyczna na wyjściu światłowodu o długości L" />

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Okna transmisyjne</h3>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_tlumienie_funkcja_dlugosci_fali_okna} width={580} height={303} alt="Tłumienie vs długość fali"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.4. Zależność tłumienia od długości fali dla światłowodu kwarcowego.</figcaption></figure>
<p className="mb-[11px]">W paśmie <b>900–1700&nbsp;nm</b> tłumienie osiąga wartości minimalne. W tym obszarze wyróżnia się <b>trzy użyteczne pasma światłowodu</b>:</p>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>okno 1</b>, w bliskiej podczerwieni, wokół <b>850&nbsp;nm</b> — wykorzystywane jedynie w łączach o bardzo krótkim zasięgu; sieci budowane w oparciu o światłowody wielomodowe; zaletą tanie nadajniki i odbiorniki;</li>
<li className="mb-1.5"><b>okno 2</b> wokół <b>1300&nbsp;nm</b> — zasięg transmisji od około 75 do 100&nbsp;km; włókna jednomodowe i wielomodowe; pracują tu systemy telekomunikacyjne i zaawansowane sieci komputerowe;</li>
<li className="mb-1.5"><b>okno 3</b> o <b>najmniejszym tłumieniu</b> wokół <b>1550&nbsp;nm</b> — włókna jednomodowe; telekomunikacja dalekiego zasięgu.</li>
</ul>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Przyczyny pochłaniania promieniowania</h3>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">w zakresie <b>podczerwieni</b> pochłanianie powoduje <b>drganie molekuł</b>;</li>
<li className="mb-1.5">w zakresie <b>krótkofalowym</b> pochłanianie związane jest z <b>pobudzaniem molekuł i atomów</b>;</li>
<li className="mb-1.5"><b>obecność zanieczyszczeń</b> (w szczególności jonów metali i OH⁻) powoduje zwiększenie stałej tłumienia.</li>
</ul>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_zjawiska_tlumienie_krzywa_rayleigh_oh} width={525} height={333} alt="Zjawiska wpływające na krzywą tłumienia"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.5. Wpływ zjawisk fizycznych na charakterystykę tłumienia dla światłowodu kwarcowego.</figcaption></figure>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Zjawiska kształtujące krzywą tłumienia</h3>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>Rozproszenie Rayleigh'a</b> — wywołane lokalnymi niejednorodnościami (o rozmiarach mniejszych od długości fali), które rozpraszają część mocy, powodując odbicia i rozproszenie promieniowania poza światłowód. Moc rozproszona rośnie proporcjonalnie do {String.raw`\(f\approx\frac{1}{\lambda^4}\)`}, zatem znaczenie rozproszenia Rayleigh'a jest dominującym w paśmie ultrafioletu, czyli <b>jego wpływ maleje wraz ze wzrostem długości fali</b>.</li>
<li className="mb-1.5"><b>Rozpraszanie Mie</b> — powstaje wskutek niedoskonałej struktury światłowodu (np. zmiany współczynnika załamania wzdłuż osi światłowodu, zmiany średnicy rdzenia).</li>
<li className="mb-1.5">Przy dużych gęstościach energii należy uwzględnić straty wprowadzane przez <b>wymuszone rozproszenie Ramana czy Brillouina</b> (powodujące powstawanie zjawisk nieliniowych).</li>
</ul>
<p className="mb-[11px]">Obecnie w telekomunikacji dalekosiężnej istnieją dwa zalecane zakresy długości fal: <b>okno 2 i okno 3</b>. Dla długości fali <b>1550&nbsp;nm</b> światłowody kwarcowe mają najmniejszą tłumienność, która wynosi <b>poniżej 0,2&nbsp;dB/km</b>. Do kompensacji tłumienia używa się <b>wzmacniaczy światłowodowych EDFA</b> (ang. Erbium-Doped Fibre Amplifier) <b>lub wzmacniaczy Ramana</b>.</p>
</QuestionSection>


<QuestionSection
  id="q10"
  number="10"
  title="Dyspersja we włóknach światłowodowych."
  source="str. 27–30"
  examBadges={[
    { label: '2026 Lato 2 B (Zad. 2)', route: '/egzaminy?year=2026&term=L2&group=B#task-2' },
    { label: '2025 Zima 1 A (Zad. 3)', route: '/egzaminy?year=2025&term=Z1&group=A#task-3' },
    { label: '2018 Lato 1 B (Zad. 2)', route: '/egzaminy?year=2018&term=L1&group=B#task-2' }
  ]}
>

<p className="mb-[11px]">Poza tłumieniem bardzo ważnym zjawiskiem występującym w światłowodach jest zjawisko <b>dyspersji, czyli zależność parametrów ośrodka od częstotliwości</b>. Efektem dyspersji jest <b>rozmycie czasowe impulsów</b>, co w rezultacie <b>ogranicza szybkość transmisji oraz wpływa na poprawność przesyłania danych</b>.</p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">① Dyspersja modowa (tylko włókna wielomodowe)</h3>
<p className="mb-[11px]">W światłowodach wielomodowych efektem <b>dyspersji modowej</b> jest to, że mody lub sygnały o różnych częstotliwościach propagują się światłowodem z różnymi prędkościami. Gdy sygnał jest kompozycją modów/częstotliwości, dyspersja powoduje powstanie zniekształceń. W miarę transmisji poza tłumieniem impulsy poszerzają się („rozmywają się"). Po pewnym czasie impulsy stają się <b>nierozróżnialne</b>, ponieważ łączą się w miarę poszerzania. Ponadto w miejscu, gdzie było „0", pojawia się sygnał, który może być odczytany jako „1":</p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_dyspersja_poszerzanie_impulsu} width={825} height={150} alt="Poszerzanie impulsu"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.6. Poszerzanie impulsu jako efekt dyspersji.</figcaption></figure>
<p className="mb-[11px]">W światłowodach wielomodowych pobudzane jest wiele modów i każdy z nich propaguje się samodzielnie z różną prędkością — <b>w tym typie włókien mechanizm dyspersji modowej jest dominujący</b>. Impulsy światła wzbudzone w światłowodach mają kształt <b>krzywej Gaussa</b>. W miarę propagacji na długości {String.raw`\(L\)`} impuls rozszczepia się zachowując „gaussowski" kształt, a jego szerokość w sekundach:</p>
<BlockFormula tag="(4.3.1) profil skokowy" tex={String.raw`\sigma_\tau\approx\frac{L}{c_1}\Delta`} />
<Symbol symbol={String.raw`\sigma_\tau`} desc="szerokość impulsowa (rozmycie czasowe)" />
<Symbol symbol={String.raw`c_1`} desc="prędkość światła w rdzeniu światłowodu" />
<Symbol symbol={String.raw`\Delta`} desc="względny profil współczynnika załamania" />
<BlockFormula tag="(4.3.2) profil gradientowy" tex={String.raw`\sigma_\tau\approx\frac{L}{2c_1}\Delta^2`} />
<Symbol symbol={String.raw`\sigma_\tau`} desc="szerokość impulsowa (rozmycie czasowe)" />
<Symbol symbol={String.raw`c_1`} desc="prędkość światła w rdzeniu światłowodu" />
<Symbol symbol={String.raw`\Delta`} desc="względny profil współczynnika załamania" />
<p className="mb-[11px]"><b>Należy pamiętać, że zjawisko dyspersji modalnej występuje jedynie we włóknach wielomodowych.</b></p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">② Dyspersja chromatyczna</h3>
<p className="mb-[11px]">Zjawisko to polega na <b>zależności prędkości grupowej od częstotliwości</b> (czyli czas propagacji zależy od długości fali). Współczynnik dyspersji chromatycznej {String.raw`\(D_C\)`} związany jest z czasem propagacji:</p>
<BlockFormula tag="(4.3.3)" tex={String.raw`D_C=\frac{d\tau(\lambda)}{d\lambda}`} />
<Symbol symbol={String.raw`D_C`} desc="współczynnik dyspersji chromatycznej" />
<Symbol symbol={String.raw`\tau(\lambda)`} desc="opóźnienie grupowe fali świetlnej o długości \lambda" />
<Symbol symbol={String.raw`\lambda`} desc="długość fali świetlnej" />
<p className="mb-[11px]"><b>Współczynnik dyspersji mówi o tym, o ile pikosekund poszerzy się impuls o szerokości widmowej 1&nbsp;nanometra po transmisji na odległość 1&nbsp;kilometra.</b> Dwa identyczne impulsy o dwóch różnych długościach fali różniących się o {String.raw`\(\delta\lambda\)`} po propagacji na odległość {String.raw`\(L\)`} będą względem siebie opóźnione, a impuls o szerokości {String.raw`\(\sigma_\lambda\)`} poszerza się do szerokości {String.raw`\(\sigma_\tau\)`}:</p>
<BlockFormula tag="(4.3.4)" tex={String.raw`\sigma_\tau=|D_C|\sigma_\lambda L`} />
<Symbol symbol={String.raw`\sigma_\tau`} desc="poszerzenie impulsu (rozmycie czasowe)" />
<Symbol symbol={String.raw`D_C`} desc="współczynnik dyspersji chromatycznej" />
<Symbol symbol={String.raw`\sigma_\lambda`} desc="szerokość widmowa źródła światła" />
<Symbol symbol={String.raw`L`} desc="długość światłowodu" />
<p className="mb-[11px]">Efekt dyspersji będzie objawiał się rozmywaniem i zachodzeniem na siebie impulsów. Wyróżnia się <b>dwa składniki dyspersji chromatycznej</b>:</p>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>dyspersję materiałową</b> ({String.raw`\(D_\lambda\)`}) związaną z zależnością współczynnika załamania od długości fali;</li>
<li className="mb-1.5"><b>dyspersję falowodową</b> ({String.raw`\(D_W\)`}) związaną z zależnością prędkości grupowej od długości fali.</li>
</ul>
<p className="mb-[11px]"><b>Dyspersja chromatyczna jest zatem sumą dyspersji materiałowej i dyspersji falowodowej.</b></p>
<p className="mb-[11px]">Szkło, z którego wykonywane są światłowody, jest <b>materiałem dyspersyjnym</b> — jego własności optyczne zależą od długości fali. Koniecznym jest zdefiniowanie obok współczynnika załamania {String.raw`\(n\)`} także <b>grupowego współczynnika załamania</b> {String.raw`\(N\)`}; oba są funkcją częstotliwości. <b>Dyspersja materiałowa to zależność grupowych współczynników załamania materiałów (z których wykonano światłowód) od częstotliwości.</b></p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_wspolczynniki_zalamania_n_grupy_N_sio2} width={325} height={210} alt="n i N vs długość fali"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.7. Zależność współczynników załamania n i N od długości fali dla SiO₂.</figcaption></figure>
<BlockFormula tag="(4.3.5) dyspersja materiałowa" tex={String.raw`D_\lambda=-\frac{\lambda}{c}\frac{d^2 n}{d\lambda^2}`} />
<Symbol symbol={String.raw`D_\lambda`} desc="współczynnik dyspersji materiałowej" />
<Symbol symbol={String.raw`\lambda`} desc="długość fali świetlnej" />
<Symbol symbol={String.raw`c`} desc="prędkość światła w próżni" />
<Symbol symbol={String.raw`n`} desc="współczynnik załamania rdzenia światłowodu" />
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_dyspersja_materialowa_wspolczynnik_d} width={425} height={215} alt="Współczynnik dyspersji materiałowej"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.8. Charakterystyka współczynnika dyspersji materiałowej w funkcji długości fali.</figcaption></figure>
<p className="mb-[11px]"><b>Dyspersja falowodowa</b> związana jest z zależnością efektywnego współczynnika załamania od częstotliwości. Liczona jest zwykle dla modu podstawowego, którego prędkość grupowa wynosi {String.raw`\(v_g(\lambda)\)`}:</p>
<BlockFormula tag="(4.3.6) dyspersja falowodowa" tex={String.raw`D_W=\frac{d}{d\lambda}\left(\frac{1}{v_g}\right)=\frac{V^2}{2\pi c}\frac{d^2\beta}{dV^2}`} />
<Symbol symbol={String.raw`D_W`} desc="współczynnik dyspersji falowodowej" />
<Symbol symbol={String.raw`\lambda`} desc="długość fali świetlnej" />
<Symbol symbol={String.raw`v_g`} desc="prędkość grupowa fali" />
<Symbol symbol={String.raw`V`} desc="częstotliwość znormalizowana światłowodu (wzór 4.1.3)" />
<Symbol symbol={String.raw`\beta`} desc="stała propagacji" />
<p className="mb-[11px]"><b>Dyspersja falowodowa ma przeciwny znak i częściowo kompensuje dyspersję materiałową. W światłowodach jednomodowych dominuje dyspersja chromatyczna.</b> W rezultacie impuls światła o szerokości spektralnej {String.raw`\(\sigma_\lambda\)`} poszerza się w miarę propagacji do szerokości {String.raw`\(\sigma_\tau\)`}:</p>
<BlockFormula tag="(4.3.7)" tex={String.raw`\sigma_\tau=|D_C|\sigma_\lambda L=|D_\lambda+D_w|\sigma_\lambda L`} />
<Symbol symbol={String.raw`\sigma_\tau`} desc="poszerzenie impulsu (rozmycie czasowe)" />
<Symbol symbol={String.raw`D_C`} desc="całkowity współczynnik dyspersji chromatycznej" />
<Symbol symbol={String.raw`D_\lambda`} desc="współczynnik dyspersji materiałowej" />
<Symbol symbol={String.raw`D_w`} desc="współczynnik dyspersji falowodowej" />
<Symbol symbol={String.raw`\sigma_\lambda`} desc="szerokość widmowa źródła światła" />
<Symbol symbol={String.raw`L`} desc="długość światłowodu" />

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">③ Dyspersja polaryzacyjna (PMD)</h3>
<p className="mb-[11px]">Poza dyspersją modową (występującą jedynie w światłowodach wielomodowych) i dyspersją chromatyczną istnieje jeszcze trzeci typ — <b>dyspersja polaryzacyjna PMD</b> (ang. Polarization Mode Dispersion). W światłowodzie jednomodowym rozchodzą się <b>dwa mody o odmiennych polaryzacjach</b>. Zmiany geometrii światłowodu powodują, że rozchodzą się one z różnymi prędkościami i po transmisji na pewną odległość obserwuje się różnice czasowe pomiędzy modami. W efekcie kształt impulsu po przejściu przez światłowód zostaje zmieniony (impuls zostaje rozmyty). <b>Zjawisko to występuje jedynie w łączach o dużym zasięgu, np. w łączach transoceanicznych.</b></p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_dyspersja_polaryzacyjna_pmd} width={390} height={222} alt="Dyspersja polaryzacyjna"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.9. Dyspersja polaryzacyjna.</figcaption></figure>

<New2027Box source="Moduł 1, rozdz. 4.3" title="PMD ilościowo">
<p className="mb-[11px]">W SMF propagują się dwa ortogonalne mody {String.raw`\(HE_{11}^x\)`} i {String.raw`\(HE_{11}^y\)`}. W idealnie izotropowym włóknie {String.raw`\(\beta_x=\beta_y\)`} i opóźnienie wynosi 0. Anizotropia daje {String.raw`\(\beta_x\neq\beta_y\)`} i różnicę czasów:</p>
<BlockFormula tag="(M1 4.11)" tex={String.raw`\Delta\tau=D_P\sqrt{L},\qquad D_P=0{,}1\ldots1\ \mathrm{ps/\sqrt{km}}`} />
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">Rośnie jak <b>pierwiastek z długości</b>, a nie liniowo jak dyspersja chromatyczna. Ma <b>charakter statystyczny</b>, bo raz się sumuje, a raz niweluje, więc na wyjściu zmienia się losowo.</li>
<li className="mb-1.5"><b>Przyczyny:</b> asymetria włókna z błędów produkcji, naprężenia mechaniczne, warunki atmosferyczne i wibracje.</li>
<li className="mb-1.5"><b>Ograniczanie:</b> skrócenie odcinka i wstawienie regeneratora elektrycznego lub optycznego albo włókna podtrzymujące polaryzację.</li>
</ul>
</New2027Box>

<New2027Box source="Moduł 1, rozdz. 5" title="Kontrolowanie dyspersji: włókna NZDSF i krzywa D(λ)">
<p className="mb-[11px]">Odpowiedni <b>profil współczynnika załamania rdzenia</b> pozwala przesunąć zero dyspersji do pasma 1550&nbsp;nm (<b>DSF</b>, rdzeń np. 5&nbsp;µm) albo spłaszczyć przebieg {String.raw`\(D_C(\lambda)\)`} (<b>dispersion flattened</b>). Najlepsze są włókna <b>NZDSF</b> (ITU-T G.655):</p>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">zero dyspersji przesunięte poza III okno, ale dyspersja w III oknie mała i <b>niezerowa</b> (np. {String.raw`\(D = 4{,}5\ \mathrm{ps/(nm\cdot km)}\)`} przy 1550&nbsp;nm, PMD ok. {String.raw`\(0{,}1\ \mathrm{ps/\sqrt{km}}\)`});</li>
<li className="mb-1.5">mniejsze zniekształcenia nieliniowe, czyli mniej FWM w DWDM (niezerowe D rozsynchronizowuje kanały);</li>
<li className="mb-1.5">dwie grupy: <b>NZD+</b> i <b>NZD−</b> (dodatni i ujemny współczynnik dyspersji).</li>
</ul>
<div className="table-scroll my-3"><table className="w-full border-collapse text-[15px]">
<tbody>
<tr><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">Włókno</th><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">α [dB/km]</th><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">D [ps/(km·nm)]</th></tr>
<tr><td className="border border-line px-2.5 py-1.5">SMF-28e+ (1310 / 1550 nm)</td><td className="border border-line px-2.5 py-1.5">0,35 / 0,2</td><td className="border border-line px-2.5 py-1.5">≈ 0 / 18</td></tr>
<tr><td className="border border-line px-2.5 py-1.5">LEAF® NZDSF (1530 / 1550 / 1565 / 1625 nm)</td><td className="border border-line px-2.5 py-1.5">0,2 / 0,19 / 0,21 / 0,21</td><td className="border border-line px-2.5 py-1.5">2–5,5 / 4 / 4,5–6 / 10</td></tr>
<tr><td className="border border-line px-2.5 py-1.5">Włókna oceaniczne Vascade® (1550 nm)</td><td className="border border-line px-2.5 py-1.5">0,154–0,231</td><td className="border border-line px-2.5 py-1.5">od −38 do 20,9</td></tr>
</tbody></table></div>
<p className="mb-[11px]">Współczynnik dyspersji dla długości fali spoza karty katalogowej liczy się interpolacją liniową między dwoma podanymi punktami (np. dla LEAF):</p>
<BlockFormula tag="(M1 5.1)" tex={String.raw`D(\lambda)=\frac{D(1625)-D(1550)}{75}\,(\lambda-1625)+D(1625)\;\Rightarrow\;D(1565)=5{,}2\ \mathrm{ps/(km\cdot nm)}`} />
<p className="mb-0 text-[15px]">Zadanie: <Link to="/zadania/4#t4" className="text-amber">M1·P2/Z4 (krzywa dyspersji LEAF)</Link></p>
</New2027Box>
</QuestionSection>


<section className="border border-line bg-panel rounded-2xl px-5 sm:px-[26px] py-6 mb-[26px]" id="q11">
<div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line pb-3 mb-4"><span className="font-mono font-bold text-muted text-[17px] whitespace-nowrap">11</span><h2 className="text-[20px] font-semibold leading-snug">Kompensacja dyspersji w łączach światłowodowych.</h2><span className="font-mono text-[13px] text-muted ml-auto whitespace-nowrap">str. 30–31</span></div>

<p className="mb-[11px]">Istnieją różne sposoby kompensacji dyspersji. Najczęściej stosowanym sposobem jest dołączenie do toru <b>światłowodu kompensującego DCF</b> (ang. Dispersion Compensation Fiber) — obecnie kupić go można w postaci <b>gotowych modułów kompensujących DCM</b> (ang. Dispersion Compensation Module). Poza tym stosuje się również <b>światłowodowe siatki Bragga</b> (ang. Fiber Bragg Grating). <b>Elementy kompensujące dyspersję charakteryzują się ujemnym współczynnikiem dyspersji.</b></p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Długość światłowodu kompensującego</h3>
<BlockFormula tag="(4.4.1)" tex={String.raw`L_{DCF}=-\frac{L_{SMF}\cdot D_{SMF}}{D_{DCF}}`} />
<Symbol symbol={String.raw`L_{SMF}, L_{DCF}`} desc="długości światłowodu jednomodowego (SMF) i kompensującego (DCF)" />
<Symbol symbol={String.raw`D_{SMF}, D_{DCF}`} desc="współczynniki dyspersji odpowiednio SMF (dodatni) i DCF (silnie ujemny)" />
<Symbol symbol={String.raw`D`} desc="całkowita dyspersja chromatyczna łącza" />
<p className="mb-[11px]">W przypadku gdy będziemy chcieli podłączyć do układu <b>gotowy moduł kompensujący dyspersję</b>, należy wyliczyć wartość współczynnika dyspersji chromatycznej podanej w jednostkach <b>[ps/nm]</b>; podobnie postępujemy w przypadku użycia <b>światłowodowej siatki Bragga</b>. Należy wyznaczyć parametr {String.raw`\(D\)`}:</p>
<BlockFormula tag="(4.4.2)" tex={String.raw`D=-L_{SMF}\cdot D_{SMF}`} />
<Symbol symbol={String.raw`L_{SMF}, L_{DCF}`} desc="długości światłowodu jednomodowego (SMF) i kompensującego (DCF)" />
<Symbol symbol={String.raw`D_{SMF}, D_{DCF}`} desc="współczynniki dyspersji odpowiednio SMF (dodatni) i DCF (silnie ujemny)" />
<Symbol symbol={String.raw`D`} desc="całkowita dyspersja chromatyczna łącza" />
<p className="mb-[11px]">Obecnie najczęściej stosuje się gotowe moduły DCM, które mają określoną wartość dyspersji podaną w ps/nm. W ofercie firm są elementy o różnych współczynnikach. <b>Należy je tak dobrać, aby niedokompensowanie dyspersji było jak najmniejsze. Jeżeli wyliczone wartości współczynnika {String.raw`\(D\)`} znajdują się w połowie, należy wybrać moduł o mniejszym tłumieniu.</b></p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Zalety i wady metody DCF/DCM</h3>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>Zaleta:</b> światłowód zawsze kompensuje sygnał <b>dla wielu długości fali świetlnej</b> — jeżeli początkowo łącze obsługuje np. cztery kanały, a po jakimś czasie dołączymy kolejne, nie będzie problemu z kompensacją.</li>
<li className="mb-1.5">Światłowody kompensujące umieszcza się w łączach lądowych zwykle w <b>„puszkach"</b> i nie są one rozwijane — rozwiązanie umożliwia łatwą rozbudowę i modernizację łącza. Można je kupić na metry lub w postaci gotowego modułu. Moduły są wykonywane dla standardowej długości włókna SMF, a głównym ich parametrem jest <b>długość odcinka kompensowanego, dyspersja oraz tłumienność</b>.</li>
<li className="mb-1.5">Na rynku istnieje wiele światłowodów kompensujących — jednym z bardziej popularnych jest włókno <b>DCF38</b> dedykowane do kompensacji dyspersji pochodzącej z włókna <b>Corning SMF-28+</b>.</li>
<li className="mb-1.5"><b>Zaleta:</b> prostota podłączenia — elementy transmisyjne wyposażone w złączki <b>LC/PC, SC/PC lub FC/PC</b>.</li>
<li className="mb-1.5"><b>Jedyna wada: duże tłumienie.</b> Można ograniczyć długość medium kompensującego stosując włókna o niskim współczynniku dyspersji — wielu producentów oferuje światłowody o współczynniku dyspersji w zakresie <b>2,5–6 ps/km/nm</b>.</li>
<li className="mb-1.5">Elementy nadają się zarówno do łącz <b>DWDM</b>, jak i <b>CATV</b>.</li>
</ul>

<New2027Box source="Moduł 1, rozdz. 5.1–5.3 · Moduł 2, rozdz. 4.4" title="Siatki Bragga, moduły DCM i porównanie metod">
<p className="mb-[11px]">Metody kompensacji dyspersji to: <b>światłowód o ujemnym D (DCF/DCM)</b>, <b>światłowodowa siatka Bragga (FBG)</b> oraz kompensator na bazie <b>etalonu Fabry–Perot</b>.</p>
<p className="mb-[11px]"><b>Siatka Bragga</b> to kawałek SMF o długości od kilku milimetrów do centymetra, naświetlony promieniowaniem UV, przez co w rdzeniu powstaje okresowe zaburzenie współczynnika załamania. Siatka <b>odbija zadaną częstotliwość</b>, a resztę przepuszcza. Jest elementem <b>odbiciowym</b>, więc potrzebny jest <b>cyrkulator trzyportowy</b> (1→2→3, tłumienie ≤ 1&nbsp;dB), który nie pozwala wiązce wrócić do toru.</p>
<div className="table-scroll my-3"><table className="w-full border-collapse text-[15px]">
<tbody>
<tr><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">Cecha</th><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">DCF / DCM</th><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">Siatka Bragga + cyrkulator</th></tr>
<tr><td className="border border-line px-2.5 py-1.5">Kanały</td><td className="border border-line px-2.5 py-1.5">wiele długości fali naraz; dołożenie kanałów nie wymaga zmian</td><td className="border border-line px-2.5 py-1.5"><b>jedna siatka = jeden laser</b>; nowy kanał wymaga nowej siatki</td></tr>
<tr><td className="border border-line px-2.5 py-1.5">Tłumienie</td><td className="border border-line px-2.5 py-1.5"><b>duże</b>, rośnie z długością (np. DCF38 ok. 0,265&nbsp;dB/km)</td><td className="border border-line px-2.5 py-1.5"><b>małe</b>, razem z cyrkulatorem ≤ 1,5&nbsp;dB</td></tr>
<tr><td className="border border-line px-2.5 py-1.5">Zmiana długości łącza</td><td className="border border-line px-2.5 py-1.5">dobiera się inny moduł lub odcinek</td><td className="border border-line px-2.5 py-1.5">nastaw nie da się zmienić, trzeba wymienić siatkę</td></tr>
<tr><td className="border border-line px-2.5 py-1.5">Parametr do policzenia</td><td className="border border-line px-2.5 py-1.5">{String.raw`\(L_{DCF}=-L_{SMF}D_{SMF}/D_{DCF}\)`}</td><td className="border border-line px-2.5 py-1.5">TCD: {String.raw`\(D=-L_{SMF}D_{SMF}\)`} [ps/nm]</td></tr>
</tbody></table></div>
<p className="mb-[11px]"><b>Włókna DCF:</b> DCF38 (pasmo 1520–1625&nbsp;nm, α ≤ 0,265&nbsp;dB/km, D od −49 do −30, n = 1,474, do Corning SMF-28+) oraz DCF C-Band (1545&nbsp;nm, α ≤ 0,6, D &lt; −90, typowo −130, do NZDSF). <b>Moduły DCM</b> (1525–1565&nbsp;nm) mają skok co 20&nbsp;km kompensowanej długości SMF, czyli co −340&nbsp;ps/nm. Straty wynoszą od ≤ 2,9&nbsp;dB (20&nbsp;km) do ≤ 16,8&nbsp;dB (160&nbsp;km).</p>
<p className="mb-[11px]"><b>Symulacja (OptSim):</b> 100&nbsp;km włókna standardowego (D = 16, α = 0,2&nbsp;dB/km) przy 10&nbsp;Gb/s wyraźnie rozmywa impulsy. Po dołączeniu 20&nbsp;km DCF (D = −80, α = 0,55&nbsp;dB/km) sygnał odzyskuje początkowy kształt, bo {String.raw`\(100\cdot16 = 20\cdot80\)`}.</p>
<p className="mb-0 text-[15px]">Zadania: <Link to="/zadania/4#t5" className="text-amber">M1·P3 (długość DCF38)</Link> · <Link to="/zadania/4#t6" className="text-amber">M1·Z5 (dobór modułu DCM)</Link></p>
</New2027Box>
<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]"><span className="font-mono text-[14px] font-bold block mb-2">Kontekst z projektu (Tarnów–Nowy Sącz)</span>
<p className="mb-[11px]">W projekcie kompensowane było włókno TeraLight na trasie 89&nbsp;km przy 1550&nbsp;nm — porównanie DCF38 z FDCF-050 to dokładnie zastosowanie wzorów (4.4.1)–(4.4.2). Warto umieć policzyć {String.raw`\(L_{DCF}\)`} dla danych z projektu, bo pytania mogą się odwoływać do projektu (pkt 30 listy pytań).</p>
</div>
</section>


<QuestionSection
  id="q12"
  number="12"
  title="Budżet łącza telekomunikacyjnego. Omówić wszystkie zmienne i ich wartości."
  source="str. 31–33"
  examBadges={[
    { label: '2026 Lato 2 A (Zad. 2)', route: '/egzaminy?year=2026&term=L2&group=A#task-2' },
    { label: '2026 Lato 1 A (Zad. 3)', route: '/egzaminy?year=2026&term=L1&group=A#task-3' },
    { label: '2026 Lato 1 B (Zad. 3)', route: '/egzaminy?year=2026&term=L1&group=B#task-3' },
    { label: '2025 Lato 1 B (Zad. 2)', route: '/egzaminy?year=2025&term=L1&group=B#task-2' },
    { label: '2025 Lato 1 B (Zad. 3)', route: '/egzaminy?year=2025&term=L1&group=B#task-3' },
    { label: '2025 Wrzesień A (Zad. 1)', route: '/egzaminy?year=2025&term=Wrzesien&group=A#task-1' }
  ]}
>

<p className="mb-[11px]">Przy budowie łącz najważniejszymi parametrami są ich <b>przepustowość i długość</b> — te dwa parametry determinują zastosowanie odpowiednich elementów toru transmisyjnego. <b>Podstawowe kryterium pozwalające obliczyć zasięg łącza światłowodowego mówi, że moc odbierana musi być większa od mocy określającej czułość odbiornika, zwykle z marginesem {String.raw`\(P_m\)`} w zakresie od 3 do 6&nbsp;dB.</b></p>
<BlockFormula tag="(4.5.1) budżet łącza" tex={String.raw`P_S-P_C-\alpha_{SMF}L_{SMF}-\alpha_{DCF}L_{DCF}\geq P_R+P_m`} />
<Symbol symbol={String.raw`P_S, P_R`} desc="moc nadajnika i czułość odbiornika optycznego" />
<Symbol symbol={String.raw`L_{SMF}, L_{DCF}`} desc="długości światłowodu SMF i kompensującego DCF" />

<p className="mb-[11px]"><b>Jeżeli dyspersję kompensuje się przy użyciu siatki Bragga lub modułu DCM, należy zamiast 4. członu wpisać wartość tłumienia podaną przez producenta w karcie katalogowej</b> — dodatkowo należy zwrócić uwagę, czy podana wartość zawiera wartość tłumienia złączek.</p>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_bilans_mocy_w_laczu_funkcja_odleglosci} width={480} height={298} alt="Moc w łączu w funkcji odległości"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.10. Moc w łączu w funkcji odległości.</figcaption></figure>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Czułość odbiornika</h3>
<p className="mb-[11px]">W idealnym przypadku <b>10 fotonów wystarcza do identyfikacji jedynki</b>, ale realnie potrzeba na to średnio <b>od 200 do 1000 fotonów/bit</b>. Odpowiadająca temu czułość odbiornika:</p>
<BlockFormula tag="(4.5.2)" tex={String.raw`P_R[dBm]=10\log\frac{n_0 h f B_0}{10^{-3}}`} />
<Symbol symbol={String.raw`P_R[dBm]`} desc="czułość odbiornika wyrażona w dBm" />
<Symbol symbol={String.raw`n_0`} desc="minimalna liczba fotonów przypadających na jeden bit" />
<Symbol symbol={String.raw`h`} desc={String.raw`stała Plancka (\(6{,}626\cdot 10^{-34}\ \mathrm{J\cdot s} = 4{,}136\cdot 10^{-15}\ \mathrm{eV\cdot s}\))`} />
<Symbol symbol={String.raw`f`} desc="częstotliwość fali świetlnej" />
<Symbol symbol={String.raw`B_0`} desc="przepływność bitowa sygnału (pasmo odbiornika)" />
<p className="mb-[11px]">Wartość progowa prądu jest dobierana po analizie warunków pracy. <b>Przy obecności szumów fotodiody i wzmacniaczy 10 fotonów nie wystarcza do uzyskania stopy błędu 10⁻⁹.</b></p>
<div className="table-scroll my-3"><table className="w-full border-collapse text-[16px]">
<tbody><tr><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">Odbiornik</th><th className="border border-line px-2.5 py-1.5 text-left font-mono text-[13px] text-amber-soft bg-ink2 tracking-wider">Czułość odbiornika [fotony/bit]</th></tr>
<tr><td className="border border-line px-2.5 py-1.5 text-left">Idealny detektor</td><td className="border border-line px-2.5 py-1.5 text-left">10</td></tr>
<tr><td className="border border-line px-2.5 py-1.5 text-left">Fotodioda lawinowa – Si</td><td className="border border-line px-2.5 py-1.5 text-left">125</td></tr>
<tr><td className="border border-line px-2.5 py-1.5 text-left">Fotodioda lawinowa InGaAs</td><td className="border border-line px-2.5 py-1.5 text-left">500</td></tr>
<tr><td className="border border-line px-2.5 py-1.5 text-left">Fotodioda PIN</td><td className="border border-line px-2.5 py-1.5 text-left">6000</td></tr>
<tr><td className="border border-line px-2.5 py-1.5 text-left">Fotodioda PIN z InGaAs poprzedzona wzmacniaczem światłowodowym EDFA</td><td className="border border-line px-2.5 py-1.5 text-left">215</td></tr>
</tbody></table></div>
<p style={{ "color": "var(--muted)", "fontSize": "13px" }} className="mb-[11px]">Tabela 4.1. Typowe wartości czułości dla kilku typów odbiorników optycznych pracujących przy prędkościach od 1 Mb/s do 2,5 Gb/s.</p>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim"><span className="font-mono text-[14px] font-bold block mb-2">Wnioski</span>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">Z zależności (4.5.2) wynika, że <b>przy tej samej czułości odbiornika im więcej bitów, tym mniej jest fotonów w impulsie</b>.</li>
<li className="mb-1.5"><b>Wartość {String.raw`\(\alpha L\)`} zmienia się wraz z prędkością transmisji</b> — czyli przy takich samych parametrach łącza wraz ze wzrostem przepływności <b>będzie malała odległość pomiędzy stacjami regeneracji impulsu</b>.</li>
</ul>
</div>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-amber/10 border-amber/30">
<span className="font-mono text-[14px] font-bold block mb-2 text-amber-soft font-bold">Wskazówka egzaminacyjna · Przeliczanie decybeli bez kalkulatora (Zasada potęg 2 i 10)</span>
<p className="mb-2 text-[16px]">Na egzaminie nie liczy się logarytmów dziesiętnych ani ułamków. Krotności mocy w skali liniowej przeliczamy w pamięci według uniwersalnej reguły potęg dwójki i dziesiątki:</p>
<div className="overflow-x-auto my-3">
<table className="w-full border-collapse text-[16px]">
<thead>
<tr className="border-b border-line bg-ink2/90">
<th className="py-2 px-3 text-left font-mono text-[14px] text-amber">Krotność mocy (skala liniowa)</th>
<th className="py-2 px-3 text-left font-mono text-[14px] text-amber">Zmiana w decybelach [dB]</th>
<th className="py-2 px-3 text-left font-mono text-[14px] text-amber">Uzasadnienie (logarytmy)</th>
</tr>
</thead>
<tbody className="divide-y divide-line/30">
<tr><td className="py-1.5 px-3 font-semibold">2× (podwojenie / spadek o 50%)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±3 dB</td><td className="py-1.5 px-3 text-muted">{String.raw`\(10 \cdot \log_{10}(2) \approx 3\ \mathrm{dB}\)`}</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">4× (2²)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±6 dB</td><td className="py-1.5 px-3 text-muted">2 × 3 dB = 6 dB</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">8× (2³)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±9 dB</td><td className="py-1.5 px-3 text-muted">3 × 3 dB = 9 dB</td></tr>
<tr><td className="py-1.5 px-3 font-semibold text-amber-soft">16× (2⁴)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±12 dB</td><td className="py-1.5 px-3 text-amber-soft font-medium">4 × 3 dB = 12 dB (np. {String.raw`\(P_R = 7\ \mathrm{dBm} - 12\ \mathrm{dB} = -5\ \mathrm{dBm}\)`}!)</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">32× (2⁵)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±15 dB</td><td className="py-1.5 px-3 text-muted">5 × 3 dB = 15 dB</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">64× (2⁶)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±18 dB</td><td className="py-1.5 px-3 text-muted">6 × 3 dB = 18 dB</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">10× (10¹)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±10 dB</td><td className="py-1.5 px-3 text-muted">{String.raw`\(10 \cdot \log_{10}(10) = 10\ \mathrm{dB}\)`}</td></tr>
<tr><td className="py-1.5 px-3 font-semibold">100× (10²)</td><td className="py-1.5 px-3 text-amber font-mono font-bold">±20 dB</td><td className="py-1.5 px-3 text-muted">2 × 10 dB = 20 dB</td></tr>
</tbody>
</table>
</div>
<p className="text-[15px] text-muted mb-0"><b>Praktyka egzaminacyjna:</b> Jeżeli laser ma moc {String.raw`\(P_T = +7\ \mathrm{dBm}\)`}, a odbiornik czułość 16 razy mniejszą, nie liczymy miliwatów ({String.raw`\(10^{0,7} \approx 5\ \mathrm{mW}\)`}) ani ułamków ({String.raw`\(5/16\)`}), tylko od razu odejmujemy 12 dB: <b>{String.raw`\(P_R = 7\ \mathrm{dBm} - 12\ \mathrm{dB} = -5\ \mathrm{dBm}\)`}</b>.</p>
</div>
<figure className="my-4 mx-auto text-center bg-white rounded-[10px] p-[14px] border border-line max-w-[680px]"><img loading="lazy" decoding="async" src={swiatlowody_moc_funkcja_predkosci_transmisji_bitrate} width={405} height={305} alt="Moc w funkcji prędkości transmisji"/><figcaption className="font-mono text-[13px] text-[#555] mt-2 ">Rysunek 4.11. Moc w funkcji prędkości transmisji.</figcaption></figure>

<New2027Box source="Moduł 2, rozdz. 3.2" title="Skąd 10 fotonów na bit (odbiornik idealny)">
<p className="mb-[11px]">W systemie on-off (IM-DD) dla „1” dociera średnio {String.raw`\(n_a\)`} fotonów, a dla „0” nie dociera nic. Odbiornik idealny rozpoznaje „1”, gdy dotrze <b>choć jeden foton</b>. Liczba fotonów ma <b>rozkład Poissona</b>:</p>
<BlockFormula tag="(M2 3.6–3.7)" tex={String.raw`P(n)=\frac{n_a^n e^{-n_a}}{n!},\qquad P_1(0)=e^{-n_a},\quad P_0=0\;\Rightarrow\;BER=\frac{P_1(0)+P_0}{2}=\frac{e^{-2\bar n}}{2}`} />
<p className="mb-[11px]">gdzie {String.raw`\(\bar n=n_a/2\)`} to średnia liczba fotonów na bit (połowa bitów to „0”). Warunek {String.raw`\(BER<10^{-9}\)`} daje {String.raw`\(2\bar n\approx 20\)`}, czyli <b>{String.raw`\(\bar n\approx 10\)`} fotonów/bit</b>, a czułość wynosi {String.raw`\(P_R=\bar n\,hf\,B_0\)`}.</p>
<p className="mb-0">W <b>odbiorniku z szumami</b> (szum śrutowy i termiczny) decyzję „0/1” podejmuje się względem <b>prądu progowego</b> {String.raw`\(I_D\)`}, a rozkłady prądu dla „0” i „1” zachodzą na siebie. Dlatego rzeczywiste odbiorniki potrzebują 125–6000 fotonów/bit (tabela 4.1).</p>
</New2027Box>

<New2027Box source="Moduł 2, rozdz. 4.1–4.3" title="Zasięg łącza a przepływność: tłumienie kontra dyspersja">
<p className="mb-[11px]"><b>Kryterium mocy.</b> Z bilansu i wzoru (4.5.2) zasięg maleje <b>logarytmicznie</b> z przepływnością:</p>
<BlockFormula tag="(M2 4.4–4.5)" tex={String.raw`L=L_0-\frac{10}{\alpha}\log B_0,\qquad L_0=\frac{1}{\alpha}\Big(P_S-P_C-P_m-30-10\log(\bar n_0 hf)\Big)`} />
<p className="mb-[11px]">Dziesięciokrotny wzrost {String.raw`\(B_0\)`} skraca łącze o {String.raw`\(10/\alpha\)`}: w I oknie (2,5&nbsp;dB/km) o <b>4&nbsp;km</b>, w II oknie (0,35&nbsp;dB/km) o <b>28,6&nbsp;km</b>, w III oknie (0,2&nbsp;dB/km) o <b>50&nbsp;km</b>. Moduł podaje dla III okna 62,5&nbsp;km, co odpowiada α = 0,16&nbsp;dB/km.</p>
<p className="mb-[11px]"><b>Kryterium dyspersji.</b> Szerokość odbieranego impulsu nie może przekroczyć ćwiartki okresu bitu, co daje stały iloczyn {String.raw`\(B_0L\)`}:</p>
<BlockFormula tag="(M2 4.6–4.12)" tex={String.raw`\sigma_\tau\le\frac{1}{4B_0}\;\Rightarrow\;B_0L=\frac{c_1}{2\Delta}\ \text{(skok.)},\quad \frac{c_1}{\Delta^2}\ \text{(grad.)},\quad \frac{1}{4|D|\sigma_\lambda}\ \text{(SMF)}`} />
<p className="mb-[11px]">Typowe wartości: 7,5&nbsp;Mb/s·km (MMF skokowy), 1,1&nbsp;Gb/s·km (MMF gradientowy), 250&nbsp;Gb/s·km (SMF, 1300&nbsp;nm), 14&nbsp;Gb/s·km (SMF, 1550&nbsp;nm, D = 18) i 63&nbsp;Gb/s·km (LEAF). Szerokość widma rośnie z przepływnością: {String.raw`\(\sigma_\lambda=\lambda_0^2B_0/(2c)\)`}. Poszerza ją też <b>chirp</b> lasera, dlatego przełomem były <b>lasery DFB</b> o wąskim widmie i włókna NZDSF z 10 razy mniejszym |D|.</p>
<div className="rounded-lg bg-ink2/60 px-4 py-2.5 my-2 text-[16px]"><b>Wniosek (rys. 11 w M2):</b> dla małych {String.raw`\(B_0\)`} zasięg ogranicza <b>tłumienie</b> i maleje logarytmicznie. Dla dużych {String.raw`\(B_0\)`} dominuje <b>dyspersja</b> i {String.raw`\(L\propto 1/B_0\)`}. Interaktywny wykres: <Link to="/wizualizacje/technika_swiatlowodowa#zasieg" className="text-amber">Symulacja zasięgu łącza</Link>.</div>
<p className="mb-0 text-[15px]">Zadania: <Link to="/zadania/4#t7" className="text-amber">M2 (iloczyn B₀L)</Link> · <Link to="/zadania/4#t8" className="text-amber">M2·Z1</Link> · <Link to="/zadania/4#t9" className="text-amber">M2 (σλ przy 10 Gb/s)</Link></p>
</New2027Box>

<New2027Box source="Moduł 2, rozdz. 2–3, 5" title="Projekt łącza jednokanałowego: odległość między wzmacniaczami">
<p className="mb-[11px]">Łącze dalekiego zasięgu to <b>łańcuch segmentów</b>: EDFA, złącze, SMF ze spawami co {String.raw`\(L_s\)`}, złącze, kompensator (DCF lub siatka Bragga), złącze i kolejny EDFA. Każdy segment musi spełnić warunek:</p>
<BlockFormula tag="(M2 5.1)" tex={String.raw`G\ge P_C+\alpha_{SMF}L_{SMF}+\alpha_{DCF}L_{DCF}+P_m,\qquad P_C=\Big(\frac{L_{SMF}}{L_s}-1\Big)A_s+mA_{zl}`} />
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5">Przy {String.raw`\(G = 30\ \mathrm{dB}\)`}, złączach 0,5&nbsp;dB, spawach 0,1&nbsp;dB co 10&nbsp;km i LEAF wychodzi <b>ok. 109–111&nbsp;km z DCF</b> i <b>ok. 117&nbsp;km z siatką Bragga</b>.</li>
<li className="mb-1.5">Orientacyjnie <b>EDFA stawia się co 30–120&nbsp;km</b>, a <b>regeneratory 3R</b> (retiming, reshaping, regenerating: odbiornik, elektronika i nadajnik) co 50–600&nbsp;km. Do 600&nbsp;km między terminalami regenerator nie jest potrzebny, a systemy do 10&nbsp;000&nbsp;km wymagają wielu regeneratorów.</li>
<li className="mb-1.5">Wzmacniacze o stałej mocy wyjściowej <b>kumulują szum</b>, więc w łańcuchu spada SNR i rośnie BER. Wynik z bilansu sprawdza się symulacją (OptSim), a ta zwykle wymusza krótsze odcinki. Wymóg: <b>BER ≤ 10⁻⁹ w zakresie 3&nbsp;dB mocy wzmacniacza</b>.</li>
</ul>
<p className="mb-[11px]"><b>Topologie sieci:</b> gwiazda (awaria węzła centralnego wyłącza całą sieć), pierścień (odporny na jedno uszkodzenie, a podwójny lub poczwórny daje protekcję) oraz siatka pełna lub niepełna (mesh: najbardziej niezawodna i najdroższa, typowa dla WAN). <b>Kable:</b> podziemne są drogie w budowie, ale trwałe (ok. 25&nbsp;lat). Napowietrzne na słupach 15/110&nbsp;kV są tanie i szybkie w montażu, ale żyją 7–15&nbsp;lat i są bardziej awaryjne.</p>
<p className="mb-0 text-[15px]">Zadania: <Link to="/zadania/4#t10" className="text-amber">M2·P1/P2 (odległość między EDFA)</Link> · <Link to="/zadania/4#t11" className="text-amber">M2·Z (wzmocnienie dla 150 km)</Link></p>
</New2027Box>
</QuestionSection>


<QuestionSection
  id="qwb"
  number="★"
  title="Podaj warunki brzegowe dla pól elektrycznego i magnetycznego na granicy ośrodków. W szczególności omów przypadek na granicy przewodnik–dielektryk."
  source="spis pytań + zad. 3, str. 13"
  examBadge={{ label: '2018 Lato 1 B (Zad. 1)', route: '/egzaminy?year=2018&term=L1&group=B#task-1' }}
>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-red/10 border-[#7d3a3a]"><span className="font-mono text-[14px] font-bold block mb-2">Dlaczego to pytanie jest tu, mimo że nie ma go w liście 1–28</span>
<p className="mb-[11px]">To pytanie pojawiało się na egzaminach <b>2015 T2, 2016 T1, 2017 T2 (obie grupy!), 2018 T2 i 2018 poprawkowym</b> — statystycznie najczęściej powtarzane pytanie w historii. W podręczniku występuje jako Zadanie 3 (str. 13). Odpowiedź poniżej pochodzi ze spisu pytań egzaminacyjnych.</p>
</div>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Warunki brzegowe dla pola elektrycznego</h3>
<BlockFormula tex={String.raw`E_{t2}=E_{t1}`} />
<Symbol symbol={String.raw`E_{t1}, E_{t2}`} desc="składowe styczne natężenia pola elektrycznego w ośrodkach 1 i 2" />
<p className="mb-[11px]"><b>Składowa styczna wektora natężenia pola elektrycznego jest ciągła</b> na granicy dwóch ośrodków.</p>
<BlockFormula tex={String.raw`D_{n2}-D_{n1}=\rho_S`} />
<Symbol symbol={String.raw`D_{n1}, D_{n2}`} desc="składowe normalne indukcji elektrycznej w ośrodkach 1 i 2" />
<Symbol symbol={String.raw`\rho_S`} desc="gęstość powierzchniowa ładunku na granicy ośrodków" />
<p className="mb-[11px]"><b>Składowa normalna wektora indukcji elektrycznej jest ciągła</b> na granicy dwóch ośrodków, <b>z wyjątkiem przypadku, gdy na granicy istnieje ładunek powierzchniowy</b> — wtedy doznaje ona <b>skokowej zmiany o wartość gęstości powierzchniowej ładunku</b>.</p>

<h3 className="text-base text-amber-soft font-semibold mt-5 mb-2 font-mono tracking-wide">Warunki brzegowe dla pola magnetycznego</h3>
<BlockFormula tex={String.raw`|H_{t2}-H_{t1}|=|J_S|`} />
<Symbol symbol={String.raw`H_{t1}, H_{t2}`} desc="składowe styczne natężenia pola magnetycznego w ośrodkach 1 i 2" />
<Symbol symbol={String.raw`J_S`} desc="gęstość prądu powierzchniowego na granicy ośrodków" />
<p className="mb-[11px]"><b>Składowa styczna wektora natężenia pola magnetycznego jest ciągła, z wyjątkiem przypadku, gdy na powierzchni granicznej występuje prąd.</b> W tym ostatnim przypadku składowa styczna natężenia pola magnetycznego zmienia skokowo wartość na granicy ośrodków o wartość gęstości prądu powierzchniowego.</p>
<BlockFormula tex={String.raw`B_{n2}=B_{n1}`} />
<Symbol symbol={String.raw`B_{n1}, B_{n2}`} desc="składowe normalne indukcji magnetycznej w ośrodkach 1 i 2" />
<p className="mb-[11px]"><b>Składowa normalna wektora indukcji magnetycznej jest na granicy dwóch ośrodków ciągła, bo nie występują odosobnione ładunki magnetyczne.</b></p>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-green-dim/10 border-green-dim"><span className="font-mono text-[14px] font-bold block mb-2">Mnemotechnika</span>
<ul className="mb-3 ml-5 list-disc">
<li className="mb-1.5"><b>Ciągłe zawsze:</b> {String.raw`\(E_t\)`} (styczna E) i {String.raw`\(B_n\)`} (normalna B).</li>
<li className="mb-1.5"><b>Skaczą, gdy coś jest na granicy:</b> {String.raw`\(D_n\)`} — skok o ładunek powierzchniowy {String.raw`\(\rho_S\)`}; {String.raw`\(H_t\)`} — skok o prąd powierzchniowy {String.raw`\(J_S\)`}.</li>
<li className="mb-1.5">Uzasadnienie ciągłości {String.raw`\(B_n\)`}: IV równanie Maxwella ({String.raw`\(\nabla\cdot\vec{B}=0\)`}) — brak swobodnych ładunków magnetycznych (spójność z pytaniem 1).</li>
</ul>
</div>

<div className="rounded-[10px] px-4 py-[14px] my-[14px] border bg-blue/10 border-[#34465f]"><span className="font-mono text-[14px] font-bold block mb-2">Przypadek przewodnik–dielektryk</span>
<p className="mb-[11px]">Uwaga: ani podręcznik, ani spis pytań <b>nie rozwijają wprost</b> tego przypadku — spis podaje tylko ogólne warunki brzegowe (powyżej). Logika odpowiedzi na bazie powyższych warunków: w przewodniku idealnym pole nie wnika do wnętrza, na powierzchni przewodnika mogą istnieć ładunek powierzchniowy {String.raw`\(\rho_S\)`} i prąd powierzchniowy {String.raw`\(J_S\)`} — czyli to właśnie przypadek, w którym {String.raw`\(D_n\)`} i {String.raw`\(H_t\)`} doznają skoku opisanego wzorami powyżej, a {String.raw`\(E_t\)`} i {String.raw`\(B_n\)`} pozostają ciągłe. Na egzaminie najbezpieczniej wypisać cztery warunki ogólne z pełnymi komentarzami.</p>
</div>
</QuestionSection>

<TheoryNavigation />

<Footer>Odpowiedzi cz. 2/5 (pytania 7–12 + warunki brzegowe) · Światłowody i bilans łącza</Footer>
</div>
    


</>
);
}
