import {useFields} from './useFields.js';
import {useState,useEffect} from 'react';
import {fmt,fmtH,parseNum,n0,hasValue,validOptional,positive,garces,parkland ,alert} from './logic.js';
import {NumberField,LRow,SelectField,Result,Alerts,ExampleFoot} from './ui.jsx';
const parts=[['Cabeza y cuello','9 %'],['Cada extremidad superior','9 %'],['Tronco anterior','18 %'],['Tronco posterior','18 %'],['Cada extremidad inferior','18 %'],['Genitales y periné','1 %'],['Palma de la mano del paciente','≈ 1 %']];
export default function Quemado({weight,onWeight}){
 const [f,change,patch]=useFields({age:'',a:'',ab:'',b:'',factor:'4',hour:'',admin:''});
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{ const id=setInterval(()=>setNow(Date.now()),30_000); return()=>clearInterval(id); },[]);
 const a=n0(f.a),ab=n0(f.ab),b=n0(f.b),age=parseNum(f.age),kg=parseNum(weight),scq=a+ab+b;
 const anyArea=['a','ab','b'].some(k=>hasValue(f[k]));
 const badNumbers=['a','ab','b','admin'].some(k=>!validOptional(f[k]));
 const badArea=anyArea && !badNumbers && scq>100;
 const gar=anyArea && !badNumbers?garces({age,a,ab,b}):null;
 const alertsGar=[];
 if(badArea) alertsGar.push(alert('bad','La superficie total supera el 100 %. Revisa los valores.'));
 if(badNumbers) alertsGar.push(alert('bad','Hay un número inválido. Corrige la entrada antes de calcular.'));
 if(anyArea && !hasValue(f.age))alertsGar.push(alert('info','Ingresa la edad para calcular el índice de Garcés.'));
 if(gar)alertsGar.push(gar.severe?alert('bad','La fórmula de la demo cumple criterio de gran quemado por índice o extensión de AB/B. Requiere evaluación especializada.'):alert('info','La fórmula no indica criterio por índice/extensión. Evalúa vía aérea, ubicación, comorbilidades y protocolo.'));
 let elapsed=NaN;
 if(f.hour){ const [hh,mm]=f.hour.split(':').map(Number); const burn=new Date(now);burn.setHours(hh,mm,0,0); if(burn.getTime()>now+60_000)burn.setDate(burn.getDate()-1); elapsed=(now-burn.getTime())/3600000; }
 const admin=n0(f.admin);
 const p=anyArea&&!badNumbers?parkland({weight:kg,area:scq,factor:Number(f.factor),administered:admin,elapsed}):null;
 const alertsPark=[];
 if(anyArea&&scq>0&&!positive(kg))alertsPark.push(alert('info','Ingresa el peso del paciente para calcular Parkland.'));
 if(p&&!f.hour)alertsPark.push(alert('info','Ingresa la hora de la quemadura para ajustar la primera fase según tiempo transcurrido.'));
 if(p&&Number.isFinite(elapsed)&&elapsed<8&&admin>p.half)alertsPark.push(alert('warn','Lo administrado supera el volumen calculado de fase 1. Revalorar con equipo clínico.'));
 if(p&&Number.isFinite(elapsed)&&elapsed>=8&&hasValue(f.admin)&&admin<p.half)alertsPark.push(alert('warn','La fase 1 habría concluido por tiempo con un volumen menor al previsto. Reevaluar con el equipo clínico.'));
 const formula=age>20?`Edad ${fmt(age,1)} + A×1 + AB×2 + B×3`:`(40 − ${fmt(age,1)}) + A×2 + AB×2 + B×3 (Artigas)${age<2?' + 20 (<2 años)':''}`;
 const timeHint=f.hour ? `Han pasado ${fmtH(elapsed)} desde la hora introducida (se asume hoy o ayer).`:'El tiempo se cuenta desde la quemadura, no desde el ingreso.';
 return <section className="mod">
  <div className="card">
    <h3 className="card-title">Gravedad: Índice de Garcés</h3>
    <NumberField id="q_edad" label="Edad" value={f.age} onChange={v=>change('age',v)} unit="años" placeholder="Ej: 35"/>
    <p className="sub-h">Superficie quemada por profundidad</p>
    <div className="list"><LRow id="q_a" label={<>Tipo A <small>(superficial)</small></>} value={f.a} onChange={v=>change('a',v)} unit="%"/>
      <LRow id="q_ab" label={<>Tipo AB <small>(intermedia)</small></>} value={f.ab} onChange={v=>change('ab',v)} unit="%"/>
      <LRow id="q_b" label={<>Tipo B <small>(profunda)</small></>} value={f.b} onChange={v=>change('b',v)} unit="%"/></div>
    <div className="conc-line"><span>Superficie corporal quemada total</span><b>{anyArea&&!badNumbers?`${fmt(scq,1)} %`:'--'}</b></div>
    <Result label="Índice de Garcés:" value={gar?`${fmt(gar.score,0)} puntos`:'--'} sub={gar?formula:''}>{gar&&<span className={`chip-sev tone-${gar.band[1]}`}>{gar.band[0]}</span>}</Result>
    <Alerts items={alertsGar}/>
    <details className="ref"><summary>Regla de los 9 (adulto)</summary><table className="tbl"><tbody>{parts.map(([label,percent])=><tr key={label}><td>{label}</td><td>{percent}</td></tr>)}</tbody></table><p className="note" style={{marginBottom:12}}>En niños usa la tabla de Lund y Browder: las proporciones varían con la edad.</p></details>
  </div>
  <div className="card">
    <h3 className="card-title">Reanimación: Parkland</h3>
    <SelectField label="Fórmula" id="q_factor" value={f.factor} onChange={v=>change('factor',v)} options={[["4","4 mL × kg × % SCQ (Parkland)"],["3","3 mL × kg × % SCQ"],["2","2 mL × kg × % SCQ"]]}/>
    <div className="field"><label htmlFor="q_hora">Hora de la quemadura</label><input className="inp" id="q_hora" type="time" value={f.hour} onChange={e=>change('hour',e.target.value)}/><small className="hint">{timeHint}</small></div>
    <NumberField id="q_admin" label={<>Volumen ya administrado <small>(opcional)</small></>} value={f.admin} onChange={v=>change('admin',v)} placeholder="Ej: 500"/>
    <Result label="Total primeras 24 h:" value={p?`${fmt(p.total,0)} mL`:'--'} sub={p?`${f.factor} mL × ${fmt(kg,1)} kg × ${fmt(scq,1)} %`:''}/>
    <div className="res-grid"><Result small label="Fase 1 (hasta hora 8)" value={p?(p.firstRate==null?'Terminada':`${fmt(p.firstRate,1)} mL/h`):'--'} sub={p?`${fmt(Number.isFinite(elapsed)&&elapsed<8?Math.max(0,p.half-admin):p.half,0)} mL${Number.isFinite(elapsed)&&elapsed<8?` en ${fmtH(8-elapsed)}`:' calculados para 8 h'}`:''}/>
      <Result small label="Fase 2 (hora 8 a 24)" value={p?(p.secondRate==null?'Terminada':`${fmt(p.secondRate,1)} mL/h`):'--'} sub={p?`${fmt(p.half,0)} mL en 16 h`:''}/></div>
    <Result small label="Diuresis objetivo" value={p?`${fmt(p.urineGoal,0)} mL/h`:'--'} sub={p?`${kg<30?'1':'0,5'} mL/kg/h × ${fmt(kg,1)} kg`:''}/>
    <Alerts items={alertsPark}/>
    <ExampleFoot note="Herramienta de estudio. Fórmula inicial orientativa; ajustar según diuresis, hemodinamia y protocolo. No incluir eritema aislado." onExample={()=>{if(!positive(parseNum(weight)))onWeight('70');const d=new Date(Date.now()-2*3600000);patch({age:'35',a:'10',ab:'15',b:'5',factor:'4',hour:`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,admin:'500'});}}/>
  </div>
 </section>;
}
