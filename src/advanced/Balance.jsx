import {useFields} from './useFields.js';
import {useState} from 'react';
import {fmt,parseNum,n0,validOptional,positive,hasValue,fluidBalance ,alert} from './logic.js';
import {LRow,SelectField,Choice,Result,Alerts,ExampleFoot} from './ui.jsx';
const IN=[['oral','Vía oral'],['ev','Sueros endovenosos'],['med','Medicamentos y diluciones'],['nut','Nutrición enteral / parenteral'],['hemo','Hemoderivados'],['otro','Otros']];
const OUT=[['diu','Diuresis'],['dep','Deposiciones'],['vom','Vómitos'],['dren','Drenajes'],['sng','SNG / aspirado'],['otro','Otros']];
const init=Object.fromEntries([...IN.map(([k])=>['i_'+k,'']),...OUT.map(([k])=>['e_'+k,''])]);
export default function Balance({weight,onWeight}){
 const [period,setPeriod]=useState('24');
 const [f,change,patch]=useFields({...init,endo:false,endoFactor:'0,2',temp:'0,5',pi:'0,5'});
 const kg=parseNum(weight),h=Number(period),pi=parseNum(f.pi),endoFactor=parseNum(f.endoFactor);
 const ins=IN.map(([k])=>n0(f['i_'+k]));const outs=OUT.map(([k])=>n0(f['e_'+k]));
 const any=[...IN.map(([k])=>'i_'+k),...OUT.map(([k])=>'e_'+k)].some(k=>hasValue(f[k]));
 const invalid=[...IN.map(([k])=>'i_'+k),...OUT.map(([k])=>'e_'+k),'pi','endoFactor'].some(k=>!validOptional(f[k]));
 const res=any&&!invalid?fluidBalance({period:h,weight:kg,incomes:ins,outcomes:outs,insensibleFactor:pi,endogenous:f.endo,endogenousFactor:endoFactor}):null;
 const alerts=[];
 if(invalid)alerts.push(alert('bad','Corrige los números inválidos antes de calcular el balance.'));
 if(any&&!positive(kg))alerts.push(alert('info','Ingresa el peso para calcular pérdidas insensibles y agua endógena (si corresponde). El balance mostrado no las incluye.'));
 if(res&&positive(kg)&&hasValue(f.e_diu)&&res.urinePerKgH<0.5)alerts.push(alert('warn','Diuresis menor a 0,5 mL/kg/h. Este umbral ilustrativo se refiere a adultos; verifica el contexto.'));
 const sign=res?.balance>0.5?'+':res?.balance<-.5?'−':'';
 return <section className="mod"><div className="card">
   <div className="field"><span className="lbl">Período del balance</span><Choice label="Período del balance" compact value={period} onChange={setPeriod} items={[["6","6 h"],["8","8 h"],["12","12 h"],["24","24 h"]]}/></div>
   <p className="sub-h">Ingresos</p>
   <div className="list">{IN.map(([k,t])=><LRow id={'b_i_'+k} label={t} key={k} value={f['i_'+k]} onChange={v=>change('i_'+k,v)}/>)}
    <label className="check"><input type="checkbox" checked={f.endo} onChange={e=>change('endo',e.target.checked)}/> Sumar agua endógena</label>
    <div className="lrow"><label htmlFor="b_endo_f">Factor agua endógena</label><span className="sfx"><input id="b_endo_f" className="inp" inputMode="decimal" type="text" value={f.endoFactor} disabled={!f.endo} onChange={e=>change('endoFactor',e.target.value)}/><span style={{fontSize:11}}>mL/kg/h</span></span></div>
   </div><hr className="div"/>
   <p className="sub-h">Egresos</p>
   <div className="list">{OUT.map(([k,t])=><LRow id={'b_e_'+k} label={t} key={k} value={f['e_'+k]} onChange={v=>change('e_'+k,v)}/>)}</div><hr className="div"/>
   <p className="sub-h">Pérdidas insensibles</p>
   <SelectField id="b_temp" label="Temperatura máxima" value={f.temp} onChange={v=>patch({temp:v,...(v?{pi:v}:{})})} options={[["0,5","Afebril (hasta 37,5 °C)"],["1","37,6 a 38,5 °C"],["1,5","38,6 a 39,5 °C"],["2","39,6 °C o más"],["","Factor personalizado"]]}/>
   <LRow id="b_pi" label={<>Factor <small>{positive(kg,pi)?`= ${fmt(pi*kg*h,0)} mL en ${h} h`:''}</small></>} value={f.pi} unit="mL/kg/h" onChange={v=>{const n=parseNum(v);const t=['0,5','1','1,5','2'].find(x=>parseNum(x)===n);patch({pi:v,temp:t??''});}}/>
   <p className="note">Factores ilustrativos editables; en pediatría pueden usarse otros métodos. Adaptar al protocolo del servicio.</p>
   <div className="res-grid"><Result small label="Ingresos" value={res?`${fmt(res.income,0)} mL`:'--'} sub={res?.endogenousMl?`incl. endógena ${fmt(res.endogenousMl,0)}`:`en ${h} h`}/>
   <Result small label="Egresos" value={res?`${fmt(res.outcome,0)} mL`:'--'} sub={res?.insensible?`incl. insensibles ${fmt(res.insensible,0)}`:`en ${h} h`}/></div>
   <Result label="Balance:" tone={res?(res.balance>0.5?'pos':res.balance<-.5?'neg':''):''} value={res?`${sign}${fmt(Math.abs(res.balance),0)} mL`:'--'} sub={res?`${fmt(res.income,0)} − ${fmt(res.outcome,0)} mL (${res.balance>0.5?'positivo':res.balance<-.5?'negativo':'neutro'})`:''}/>
   <Result small label="Diuresis horaria" value={res&&positive(kg)&&hasValue(f.e_diu)?`${fmt(res.urinePerKgH,2)} mL/kg/h`:'--'} sub={res&&positive(kg)&&hasValue(f.e_diu)?`${fmt(outs[0],0)} mL ÷ ${fmt(kg,1)} kg ÷ ${h} h`:''}/>
   <Alerts items={alerts}/>
   <ExampleFoot note="Balance = ingresos − egresos. No interpretar el total sin evaluar estado clínico." onExample={()=>{if(!positive(parseNum(weight)))onWeight('70');patch({...Object.fromEntries(Object.keys(init).map(k=>[k,''])),i_oral:'800',i_ev:'1.500',i_med:'200',e_diu:'1.600',e_dren:'150'});setPeriod('24');}}/>
  </div></section>;
}
