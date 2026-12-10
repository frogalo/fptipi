import React, { useEffect, useRef } from 'react';
import Blok0 from './sciaga/Blok0';
import Blok1 from './sciaga/Blok1';
import Blok2 from './sciaga/Blok2';
import Blok3 from './sciaga/Blok3';
import Blok5 from './sciaga/Blok5';
import Blok6 from './sciaga/Blok6';
import Footer from '../../components/Footer';
import TheoryNavigation from '../../components/TheoryNavigation';
import { typesetMathJax } from '@/utils/mathjax';

export default function TeoriaSciaga() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    typesetMathJax(rootRef.current);
  }, []);

  return (
    <>
      
<div ref={rootRef} className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">

<header className="page-header">
  <h1 className="page-title">Ściąga egzaminacyjna</h1>
  <p className="page-lede">Powtórka błyskawiczna – 28 pytań w skrócie: wzorcowe odpowiedzi z części 1–5, wg podręcznika A.&nbsp;Szymańskiej.</p>
  <div className="flex gap-[14px] flex-wrap mt-2 font-mono text-[13px] text-muted">
    <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block w-3.5 h-3.5 bg-green rounded-[3px]" /> zielone tło = pewniak (pada niemal na każdym egzaminie)</span>
    <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block w-3.5 h-3.5 bg-amber rounded-[3px]" /> żółte tło = pozostałe pytania</span>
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
