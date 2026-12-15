import {useFields} from './useFields.js';
import {NumberField,Choice,Result,Alerts,ExampleFoot,SelectField} from './ui.jsx';
import {fmt,parseNum,positive,weightDose,hasValue ,alert} from './logic.js';
export default function Peso({weight,onWeight}){
 const [f,change,patch]=useFields({dosis:'',unit:'mg/kg',freq:'dose',div:'3',max:'',conc:'',cvol:''});
 const kg=parseNum(weight), d=parseNum(f.dosis), max=parseNum(f.max), strength=parseNum(f.conc), pv=parseNum(f.cvol), base=f.unit.split('/')[0];
 const r=weightDose({weight:kg,dose:d,perDay:f.freq==='day',portions:Number(f.div),maximum:max,strength,preparationVolume:pv});
 const alerts=[];
 if(positive(d) && !positive(kg)) alerts.push(alert('info','Ingresa el peso del paciente arriba.'));
 if(r?.maxExceeded)alerts.push(alert('warn',`La dosis calculada (${fmt(r.per,1)} ${base}) supera la dosis máxima introducida (${fmt(max,1)} ${base}). Verifica la indicación.`));
 if(hasValue(f.max)&&!Number.isFinite(max)) alerts.push(alert('bad','La dosis máxima ingresada no es válida.'));
 if((hasValue(f.conc) && !positive(strength)) || (hasValue(f.cvol) && !positive(pv))) alerts.push(alert('bad','Completa la presentación con cantidad y volumen positivos o deja ambos vacíos.'));
 return <section className="mod"><div className="card">
   <NumberField id="p_dosis" label="Dosis indicada por kilo" value={f.dosis} onChange={v=>change('dosis',v)} unit={f.unit} options={{items:['mg/kg','mcg/kg','g/kg','UI/kg'],onChange:v=>change('unit',v)}} placeholder="Ej: 15"/>
   <div className="field"><span className="lbl">La dosis indicada es</span><Choice label="Frecuencia de la dosis" compact value={f.freq} onChange={v=>change('freq',v)} items={[["dose","Por dosis"],["day","Por día"]]}/></div>
   {f.freq==='day' && <SelectField id="p_div" label="Dividir en" value={f.div} onChange={v=>change('div',v)} options={[["1","1 toma (cada 24 h)"],["2","2 tomas (cada 12 h)"],["3","3 tomas (cada 8 h)"],["4","4 tomas (cada 6 h)"],["6","6 tomas (cada 4 h)"]]}/>}
   <NumberField id="p_max" label={<>Dosis máxima por toma <small>(opcional)</small></>} value={f.max} onChange={v=>change('max',v)} unit={base} placeholder="Ej: 1.000"/>
   <p className="sub-h">Presentación (opcional)</p>
   <NumberField id="p_conc" label="Cantidad de fármaco" value={f.conc} onChange={v=>change('conc',v)} unit={base} placeholder="Ej: 500"/>
   <NumberField id="p_cvol" label="En un volumen de" value={f.cvol} onChange={v=>change('cvol',v)} placeholder="Ej: 5"/>
   <Result label="Dosis por toma:" value={r?`${fmt(r.per,r.per<10?2:1)} ${base}`:'--'} sub={r?f.freq==='day'?`${fmt(d,3)} ${f.unit}/día × ${fmt(kg,2)} kg = ${fmt(r.daily,1)} ${base}/día ÷ ${f.div}`:`${fmt(d,3)} ${f.unit} × ${fmt(kg,2)} kg`:''}/>
   <Result label="Volumen por toma:" value={r?.ml!=null?`${fmt(r.ml,r.ml<1?3:2)} mL`:'--'} sub={r?.ml!=null?`${fmt(r.per,2)} ${base} ÷ ${fmt(strength,2)} ${base} × ${fmt(pv,2)} mL`:''}/>
   <Alerts items={alerts}/>
   <ExampleFoot note="Fórmula: dosis/kg × peso. Si es por día, se divide por el número de tomas. La dosis máxima debe provenir de una fuente verificada." onExample={()=>{if(!positive(parseNum(weight)))onWeight('70');patch({dosis:'15',unit:'mg/kg',freq:'dose',max:'1.000',conc:'1.000',cvol:'100'});}}/>
  </div></section>;
}
