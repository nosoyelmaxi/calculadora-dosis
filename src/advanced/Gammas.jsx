import {useFields} from './useFields.js';
import {useState} from 'react';
import {VASO} from './demoData.js';
import {fmt,fmtDose,parseNum,positive,concentration,vasoRate,vasoDose ,alert} from './logic.js';
import {NumberField,SelectField,Seg,Result,Alerts,ExampleFoot} from './ui.jsx';
const presets=Object.entries(VASO).map(([id])=>[id,id==='otra'?'Otra (personalizada)':id.charAt(0).toUpperCase()+id.slice(1)]);
export default function Gammas({weight,onWeight}){
 const [mode,setMode]=useState('dose');
 const [f,change,patch]=useFields({drug:'noradrenalina',unit:'mcg/kg/min',cant:'4',dil:'250',dose:'',rate:''});
 const p=VASO[f.drug], unit=f.unit;
 const kg=parseNum(weight), amount=parseNum(f.cant), volume=parseNum(f.dil);
 const conc=concentration({amount,volume,unit});
 const doseInput=parseNum(f.dose), rateInput=parseNum(f.rate);
 const needsKg=unit==='mcg/kg/min';
 const dose=mode==='dose'?doseInput:vasoDose({rate:rateInput,concentration:conc,unit,weight:kg});
 const rate=mode==='dose'?vasoRate({dose:doseInput,concentration:conc,unit,weight:kg}):rateInput;
 const concUnit=unit==='U/min'?'U/mL':'mcg/mL';
 const alerts=[];
 if(needsKg && !positive(kg))alerts.push(alert('info','Ingresa el peso del paciente para calcular dosis en mcg/kg/min.'));
 if(p && positive(dose) && (dose<p.min-1e-9 || dose>p.max+1e-9))alerts.push(alert('warn',`La dosis está fuera del rango ilustrativo (${fmt(p.min,3)} a ${fmt(p.max,3)} ${unit}). Revisa un protocolo vigente.`));
 const rows=p?.steps && positive(conc) && (!needsKg || positive(kg))?p.steps.map(s=>({dose:s,rate:vasoRate({dose:s,concentration:conc,unit,weight:kg})})):[];
 function handleDrug(next){const preset=VASO[next];patch({drug:next, ...(preset?{unit:preset.u,cant:preset.cant,dil:preset.dil}:{})});}
 return <section className="mod">
   <Seg value={mode} onChange={setMode} options={[["dose","Dosis → mL/h"],["rate","mL/h → Dosis"]]}/>
   <div className="card">
    <SelectField label="Droga" id="v_droga" value={f.drug} onChange={handleDrug} options={presets}/>
    {f.drug==='otra' && <SelectField label="Unidad de dosis" id="v_u" value={unit} onChange={v=>change('unit',v)} options={['mcg/kg/min','mcg/min','mg/h','U/min']}/>}
    <p className="sub-h">Preparación</p>
    <NumberField id="v_cant" label="Cantidad de droga en la mezcla" value={f.cant} onChange={v=>change('cant',v)} unit={unit==='U/min'?'U':'mg'} placeholder="Ej: 4" wide />
    <NumberField id="v_dil" label="Volumen total de la mezcla" value={f.dil} onChange={v=>change('dil',v)} placeholder="Ej: 250" wide/>
    <div className="conc-line"><span>Concentración</span><b>{positive(conc)?`${fmt(conc,conc<1?3:1)} ${concUnit}`:'--'}</b></div>
    {mode==='dose'?<NumberField id="v_dosis" label="Dosis indicada" value={f.dose} onChange={v=>change('dose',v)} unit={unit} placeholder="Ej: 0,1" wide/>:
      <NumberField id="v_ml" label="Velocidad de la bomba" value={f.rate} onChange={v=>change('rate',v)} placeholder="Ej: 15" wide/>}
    <Result label={mode==='dose'?'Programar bomba a:':'Dosis que recibe:'} value={positive(dose,rate)?mode==='dose'?`${fmt(rate,1)} mL/h`:`${fmtDose(dose)} ${unit}`:'--'}
      sub={positive(dose,rate)?mode==='dose'?unit==='mcg/kg/min'?`${fmt(dose,3)} mcg/kg/min × ${fmt(kg,1)} kg × 60 ÷ ${fmt(conc,2)} ${concUnit}`:unit==='mg/h'?`${fmt(dose,3)} mg/h × 1.000 ÷ ${fmt(conc,2)} ${concUnit}`:`${fmt(dose,3)} ${unit} × 60 ÷ ${fmt(conc,2)} ${concUnit}`:`${fmt(rate,2)} mL/h × ${fmt(conc,2)} ${concUnit} ${unit==='mcg/kg/min'?`÷ (${fmt(kg,1)} kg × 60)`:unit==='mg/h'?'÷ 1.000':'÷ 60'}`:''}/>
    {p && <p className="note">Rango de la demo para adultos: {fmt(p.min,3)} a {fmt(p.max,3)} {unit}. Orientativo, no validado para indicar dosis.</p>}
    <Alerts items={alerts}/>
    {rows.length>0 && <div><p className="sub-h" style={{marginBottom:6}}>Tabla rápida para esta mezcla</p>
      <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Dosis</th><th>Bomba</th></tr></thead><tbody>{rows.map(row=><tr className={positive(dose)&&Math.abs(row.dose-dose)<1e-9?'hit':''} key={row.dose}><td>{fmt(row.dose,3)} {unit}</td><td>{fmt(row.rate,1)} mL/h</td></tr>)}</tbody></table></div>
    </div>}
    <ExampleFoot note="Mezclas y rangos precargados son ejemplos de la demo. Comprueba concentraciones, unidades y protocolo institucional." onExample={()=>{if(!positive(parseNum(weight)))onWeight('70');patch({drug:'noradrenalina',unit:'mcg/kg/min',cant:'4',dil:'250',dose:'0,1'});setMode('dose');}}/>
   </div>
 </section>;
}
