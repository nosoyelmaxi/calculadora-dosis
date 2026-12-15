import { useEffect, useRef, useState } from 'react';
import { Menu, X, Droplet, Weight, Activity, Flame, Scale, Pill, Calculator, MessageSquare, Coffee, Sun, Moon } from 'lucide-react';
import Dosis from './advanced/Dosis.jsx';
import Peso from './advanced/Peso.jsx';
import Gammas from './advanced/Gammas.jsx';
import Quemado from './advanced/Quemado.jsx';
import Balance from './advanced/Balance.jsx';
import Interacciones from './advanced/Interacciones.jsx';
import './advanced/advanced.css';

const MODULES = [
  {id:'dosis', title:'Dosis y goteo', description:'Volumen a administrar · gotas por tiempo',Icon:Droplet,Component:Dosis},
  {id:'peso', title:'Dosis por peso', description:'mg/kg · mcg/kg · dosis máxima',Icon:Weight,Component:Peso},
  {id:'gammas', title:'Gammas y vasoactivas', description:'mcg/kg/min ↔ mL/h · tabla de titulación',Icon:Activity,Component:Gammas},
  {id:'quemado', title:'Gran quemado', description:'Índice de Garcés · Parkland',Icon:Flame,Component:Quemado},
  {id:'balance', title:'Balance hídrico', description:'Ingresos · egresos · pérdidas insensibles',Icon:Scale,Component:Balance},
  {id:'inter', title:'Interacciones y efectos adversos', description:'825 principios activos · fichas CIMA',Icon:Pill,Component:Interacciones},
];
const firstModule = () => MODULES.some(m=>m.id===location.hash.substring(1)) ? location.hash.substring(1) : 'dosis';

function Logo(){return <svg className="logo" viewBox="0 0 40 40" aria-hidden="true"><rect className="lg-bg" width="40" height="40" rx="11"/><path className="lg-drop" d="M20 7c5.4 6.5 9.2 11.8 9.2 16.6a9.2 9.2 0 0 1-18.4 0C10.8 18.8 14.6 13.5 20 7z"/><path className="lg-plus" d="M20 19.6v8.2M15.9 23.7h8.2"/></svg>}

export default function AdvancedApp({onClassic}) {
 const [current,setCurrent]=useState(firstModule);
 const [interVisited,setInterVisited]=useState(()=>firstModule()==='inter');
 const [drawerOpen,setDrawerOpen]=useState(false);
 const [weight,setWeight]=useState('');
 const [resets,setResets]=useState({});
 const [dark,setDark]=useState(()=>{let saved=null;try{saved=localStorage.getItem('tema-oscuro');}catch{ /* almacenamiento no disponible */ }return saved==='true' || (saved===null && window.matchMedia?.('(prefers-color-scheme: dark)').matches);});
 const menuRef=useRef(null),firstNavRef=useRef(null);
 const active=MODULES.find(x=>x.id===current)||MODULES[0];
 useEffect(()=>{try{localStorage.setItem('tema-oscuro',String(dark));}catch{ /* almacenamiento no disponible */ }},[dark]);
 useEffect(()=>{const fn=()=>{const next=firstModule();setCurrent(next);if(next==='inter')setInterVisited(true);};window.addEventListener('hashchange',fn);return ()=>window.removeEventListener('hashchange',fn);},[]);
 useEffect(()=>{
   if(!drawerOpen)return;
   firstNavRef.current?.focus();
   const handle=e=>{if(e.key==='Escape'){setDrawerOpen(false);menuRef.current?.focus();}};
   window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle);
 },[drawerOpen]);
 function go(id){setCurrent(id);if(id==='inter')setInterVisited(true);setDrawerOpen(false);if(window.location.hash!=='#'+id)history.replaceState(null,'','#'+id);window.scrollTo({top:0,behavior:'instant'});}
 function reset(){setResets(prev=>({...prev,[current]:(prev[current]??0)+1}));window.scrollTo({top:0,behavior:'instant'});}
 return <div className="newapp" data-theme={dark?'dark':'light'}>
   <header className="top"><div className="top-in">
     <button className="icon-btn" ref={menuRef} type="button" onClick={()=>setDrawerOpen(true)} aria-label="Abrir menú" aria-expanded={drawerOpen} aria-controls="module-drawer"><Menu size={27} strokeWidth={2.4}/></button>
     <div className="brand"><Logo/><h1>Calculadora de Dosis</h1></div>
   </div></header>
   {drawerOpen && <div className="scrim" onClick={()=>setDrawerOpen(false)} aria-hidden="true"/>}
   <aside id="module-drawer" className={'drawer'+(drawerOpen?' open':'')} aria-label="Módulos y opciones" aria-hidden={!drawerOpen} inert={!drawerOpen}>
     <div className="drawer-head"><Logo/><div><b>Calculadora de Dosis</b><small>Aplicación React · prototipo</small></div><button className="icon-btn" style={{marginLeft:'auto'}} aria-label="Cerrar menú" onClick={()=>setDrawerOpen(false)}><X/></button></div>
     <nav className="drawer-nav" aria-label="Calculadoras">
       {MODULES.map((m,i)=><button key={m.id} type="button" ref={i===0?firstNavRef:null} className={'nav-item'+(current===m.id?' on':'')} aria-current={current===m.id?'page':undefined} onClick={()=>go(m.id)}>
         <m.Icon size={25} strokeWidth={1.9}/><span><b>{m.title}</b><small>{m.description}</small></span></button>)}
     </nav>
     <hr className="menu-divider"/>
     <div className="menu-extra">
       <button type="button" onClick={onClassic}><Calculator/><span>Calculadora clásica (insulina y heparina)</span></button>
       <a href="https://forms.gle/i1VG8Jax1vGDnn786" target="_blank" rel="noopener noreferrer"><MessageSquare/><span>Enviar reseña</span></a>
       <a href="https://link.mercadopago.cl/calculadoradosis" target="_blank" rel="noopener noreferrer"><Coffee/><span>Apoyar el desarrollo</span></a>
     </div>
     <div className="quick-theme"><span>Tema oscuro</span><button type="button" onClick={()=>setDark(x=>!x)} aria-label={dark?'Desactivar tema oscuro':'Activar tema oscuro'} aria-pressed={dark}>{dark?<><Sun size={16} style={{verticalAlign:'middle'}}/> Desactivar</>:<><Moon size={16} style={{verticalAlign:'middle'}}/> Activar</>}</button></div>
     <p className="drawer-foot">Herramienta de estudio y prototipo. Los datos introducidos solo se mantienen durante esta sesión. No registra pacientes.</p>
   </aside>

   <main className="wrap">
     <section className={'patient'+(current!=='dosis' && current!=='inter' && !(Number(weight.replace(',','.'))>0)?' need':'')} aria-label="Datos del paciente">
       <div className="patient-row"><label htmlFor="peso">Peso del paciente <small>Compartido entre módulos</small></label>
         <span className="sfx"><input className="inp" id="peso" type="text" inputMode="decimal" autoComplete="off" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="Ej: 70"/><span>kg</span></span>
         <button className="linkbtn" type="button" onClick={()=>setWeight('')}>Borrar</button>
       </div>
     </section>
     <div className="mod-head"><h2>{active.title}</h2><button className="linkbtn" type="button" onClick={()=>setDrawerOpen(true)}>Ver módulos</button></div>
     {MODULES.map(m=>m.id==='inter'&&current!=='inter'&&!interVisited?null:<div key={m.id} hidden={current!==m.id}><m.Component key={resets[m.id]??0} weight={weight} onWeight={setWeight}/></div>)}
     <p className="disc">Esta aplicación es una herramienta de estudio y apoyo para cálculos clínicos, no validada como dispositivo médico. No reemplaza el juicio profesional, protocolos institucionales ni la verificación independiente de dosis, unidad, presentación, vía y factores de goteo antes de administrar medicamentos.</p>
   </main>
   <div className="bottombar"><button className="reset" type="button" onClick={reset}>Reiniciar módulo</button></div>
 </div>;
}
