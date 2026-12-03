import React, { useEffect } from 'react';
import Blok0 from './sciaga/Blok0';
import Blok1 from './sciaga/Blok1';
import Blok2 from './sciaga/Blok2';
import Blok3 from './sciaga/Blok3';
import Blok5 from './sciaga/Blok5';
import Blok6 from './sciaga/Blok6';
import Footer from '../../components/Footer';
import TheoryNavigation from '../../components/TheoryNavigation';

export default function TeoriaSciaga() {

  useEffect(() => {
    let timeoutId: any;
    const checkMathJax = () => {
      const w = window as any;
      if (w.MathJax && w.MathJax.typesetPromise) {
        w.MathJax.typesetPromise();
      } else {
        timeoutId = setTimeout(checkMathJax, 100);
      }
    };
    checkMathJax();
    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <>
      
<div className="max-w-[960px] xl:max-w-[1440px] mx-auto px-4 sm:px-6 pt-6">

<header className="page-header">
  <h1 className="page-title">Powtórka błyskawiczna przed egzaminem</h1>
  <p className="page-lede">Skondensowane wzorcowe odpowiedzi z części 1–5, wg podręcznika A.&nbsp;Szymańskiej.</p>
  <div className="flex gap-[14px] flex-wrap mt-2 font-mono text-[13px] text-muted">
    <span><span className="inline-block w-[18px] text-center font-bold text-ink bg-green rounded-[4px] mr-1 text-[13px] px-1 py-0.5">N</span> tło zielone = TIER 1 (pewniak — musi siedzieć na 100%)</span>
    <span><span className="inline-block w-[18px] text-center font-bold text-ink bg-amber rounded-[4px] mr-1 text-[13px] px-1 py-0.5">N</span> tło żółte = pozostałe pytania</span>
  </div>
</header>


<Blok0 />
<Blok1 />
<Blok2 />
<Blok3 />
<Blok5 />
<Blok6 />

<TheoryNavigation />

<Footer>Ściąga egzaminacyjna · 28 pytań w pigułce (wzory, prawa i wykresy)</Footer>
</div>
    


    </>
  );
}
