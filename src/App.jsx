import { lazy, Suspense, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
const AdvancedApp = lazy(()=>import('./AdvancedApp.jsx'));
const ClassicApp = lazy(()=>import('./ClassicApp.jsx'));
function isClassic(){return new URLSearchParams(window.location.search).get('vista')==='clasica';}
export default function App(){
  const [classic,setClassic]=useState(isClassic);
  useEffect(()=>{const onPop=()=>setClassic(isClassic());window.addEventListener('popstate',onPop);return()=>window.removeEventListener('popstate',onPop);},[]);
  function showClassic(){history.pushState(null,'','/?vista=clasica');setClassic(true);window.scrollTo(0,0);}
  return <Suspense fallback={<p style={{padding:24,fontFamily:'system-ui'}}>Cargando calculadora…</p>}>
    {classic?<ClassicApp/>:<AdvancedApp onClassic={showClassic}/>}
    {!classic&&<Analytics/>}
  </Suspense>;
}
