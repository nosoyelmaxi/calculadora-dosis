import {useFields} from './useFields.js';
import {useState} from 'react';
import {dosageVolume,drip,fmt,parseNum ,alert} from './logic.js';
import {NumberField,Result,Alerts,Seg,Choice,ExampleFoot} from './ui.jsx';
const mass=['mcg','mg','g','UI'];
export default function Dosis(){
 const [mode,setMode]=useState('vol');
 const [f,change,patch]=useFields({d_dosis:'',d_dosis_u:'mg',d_conc:'',d_conc_u:'mg',d_vol:'',g_vol:'',g_vol_u:'mL',g_t:'',g_t_u:'hrs',g_factor:'20'});
 const d=parseNum(f.d_dosis), c=parseNum(f.d_conc), vol=parseNum(f.d_vol);
 const r=dosageVolume({dose:d,doseUnit:f.d_dosis_u,strength:c,strengthUnit:f.d_conc_u,volume:vol});
 const volumeAlerts=[];
 if(r?.error) volumeAlerts.push(alert('bad',r.error));
 if(r?.ratio>10) volumeAlerts.push(alert('warn',`La dosis es ${fmt(r.ratio,1)} veces la cantidad disponible. Revisa unidades y presentación.`));
 else if(r?.ratio>1.0001) volumeAlerts.push(alert('info',`Equivale a ${fmt(r.ratio,2)} presentaciones de ${fmt(c,2)} ${f.d_conc_u} en ${fmt(vol,2)} mL.`));
 const g=drip({volume:parseNum(f.g_vol),volumeUnit:f.g_vol_u,duration:parseNum(f.g_t),durationUnit:f.g_t_u,factor:Number(f.g_factor)});
 const gAlerts=[];
 if(g?.gpm<7 && f.g_factor==='20')gAlerts.push(alert('info','Goteo muy lento para contar con macrogoteo; considera una bomba según protocolo.'));
 if(g?.gpm>120)gAlerts.push(alert('warn','Goteo muy rápido para regular a mano; considera bomba de infusión.'));
 return <section className="mod">
   <Seg value={mode} onChange={setMode} options={[["vol","Volumen a Administrar"],["got","Gotas por Tiempo"]]}/>
   <div className="card" hidden={mode!=='vol'}>
    <NumberField id="d_dosis" label="Dosis indicada" value={f.d_dosis} onChange={v=>change('d_dosis',v)} unit={f.d_dosis_u} options={{items:mass,onChange:v=>change('d_dosis_u',v)}}/>
    <NumberField id="d_conc" label="Concentración del medicamento" value={f.d_conc} onChange={v=>change('d_conc',v)} unit={f.d_conc_u} options={{items:mass,onChange:v=>change('d_conc_u',v)}} placeholder="Ej: 50"/>
    <NumberField id="d_vol" label="Volumen del medicamento" value={f.d_vol} onChange={v=>change('d_vol',v)} placeholder="Ej: 5" />
    <Result label="Debes administrar:" value={r?.ml!=null?`${fmt(r.ml,r.ml<1?3:2)} mL`:'--'} sub={r?.ml!=null?`${fmt(d,3)} ${f.d_dosis_u} ÷ ${fmt(c,3)} ${f.d_conc_u} × ${fmt(vol,2)} mL${f.d_dosis_u!==f.d_conc_u?' (unidades convertidas)':''}`:''}/>
    <Alerts items={volumeAlerts}/>
    <ExampleFoot note="Fórmula: dosis ÷ concentración × volumen. No confundir UI con unidades de masa." onExample={()=>patch({d_dosis:'20',d_dosis_u:'mg',d_conc:'50',d_conc_u:'mg',d_vol:'5'})}/>
   </div>
   <div className="card" hidden={mode!=='got'}>
    <NumberField id="g_vol" label="Volumen total" value={f.g_vol} onChange={v=>change('g_vol',v)} unit={f.g_vol_u} options={{items:['mL','L'],onChange:v=>change('g_vol_u',v)}} placeholder="Ej: 3.000" />
    <NumberField id="g_t" label="Tiempo" value={f.g_t} onChange={v=>change('g_t',v)} unit={f.g_t_u} options={{items:[['hrs','hrs'],['min','min']],onChange:v=>change('g_t_u',v)}} placeholder="Ej: 24"/>
    <Choice label="Tipo de equipo" value={f.g_factor} onChange={v=>change('g_factor',v)} items={[["20","Macrogoteo (20 gotas/mL)"],["60","Microgoteo (60 gotas/mL)"]]}/>
    <Result label="Ritmo de goteo:" value={g?`${fmt(Math.round(g.gpm),0)} ${f.g_factor==='60'?'microgotas':'gotas'}/min`:'--'} sub={g?`${fmt(g.ml,2)} mL × ${f.g_factor} ÷ ${fmt(g.minutes,1)} min = ${fmt(g.gpm,2)}`:''}/>
    <Result label="Ritmo de infusión:" value={g?`${fmt(g.mlh,1)} mL/h`:'--'} sub={g?`${fmt(g.ml,2)} mL ÷ ${fmt(g.minutes/60,2)} h`:''}/>
    <Alerts items={gAlerts}/>
    <ExampleFoot note="Con microgoteo de 60 microgotas/mL, microgotas/min = mL/h. Verifica el factor del equipo." onExample={()=>patch({g_vol:'3.000',g_vol_u:'mL',g_t:'24',g_t_u:'hrs',g_factor:'20'})}/>
   </div>
 </section>;
}
