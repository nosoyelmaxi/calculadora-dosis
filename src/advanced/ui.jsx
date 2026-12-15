import { fmt, hasValue, parseNum } from './logic.js';

function Numeric({id, value='', onChange, placeholder='0', unit}) {
  const bad = hasValue(value) && !Number.isFinite(parseNum(value));
  const dot = hasValue(value) && value.includes('.') && !bad;
  return <>
    <span className={unit ? 'sfx' : ''}>
      <input className={`inp${bad?' invalid':''}`} id={id} type="text" inputMode="decimal" autoComplete="off" spellCheck={false}
        placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)} aria-invalid={bad} />
      {unit && <span>{unit}</span>}
    </span>
    {bad && <small className="hint bad" role="alert">Número no válido. Usa dígitos y coma para decimales.</small>}
    {dot && <small className="hint">Leído como {fmt(parseNum(value),6)}</small>}
  </>;
}

export function NumberField({id, label, value, onChange, placeholder='Ej: 20', unit='mL', options=null, wide=false, hint=null}) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className={'row'+(wide?' wide':'')}>
      <div className="num-cell"><Numeric id={id} value={value} onChange={onChange} placeholder={placeholder}/></div>
      {options ? <Select value={unit} onChange={options.onChange} options={options.items} /> : <span className="unit">{unit}</span>}
    </div>
    {hint && <small className="hint">{hint}</small>}
  </div>;
}
export function LRow({id,label,unit='mL',value,onChange}) {
  const bad = hasValue(value)&&!Number.isFinite(parseNum(value));
  return <div className="lrow-wrap">
    <div className="lrow"><label htmlFor={id}>{label}</label><span className="sfx">
      <input className={`inp${bad?' invalid':''}`} id={id} type="text" inputMode="decimal" value={value} autoComplete="off" placeholder="0" onChange={e=>onChange(e.target.value)} aria-invalid={bad}/>
      <span>{unit}</span></span></div>
    {bad && <small className="hint bad" role="alert">Número no válido.</small>}
  </div>;
}
export function Select({id,value,onChange, options}) {
  return <span className="selwrap">
    <select id={id} className="sel" value={value} onChange={e=>onChange(e.target.value)}>
      {options.map((o,i)=>{const v=Array.isArray(o)?o[0]:o, text=Array.isArray(o)?o[1]:o;return <option key={i} value={v}>{text}</option>;})}
    </select><svg className="chev" viewBox="0 0 12 18" aria-hidden="true"><path d="M2 7 6 3l4 4M2 11l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
  </span>;
}
export function SelectField({id,label,value,onChange,options}) { return <div className="field"><label htmlFor={id}>{label}</label><Select id={id} value={value} onChange={onChange} options={options}/></div>; }
export function Choice({label, value, onChange, items, compact=false}) {
 return <div className={'choice'+(compact?' compact':'')} role="radiogroup" aria-label={label}>{items.map(([v,name])=><button role="radio" aria-checked={value===v} key={v} type="button" className={value===v?'on':''} onClick={()=>onChange(v)}>{name}</button>)}</div>;
}
export function Seg({value, onChange, options}) {return <div className="seg" role="tablist">{options.map(([v,t])=><button key={v} type="button" role="tab" aria-selected={value===v} className={'seg-btn'+(value===v?' on':'')} onClick={()=>onChange(v)}>{t}</button>)}</div>}
export function Result({label, value='--', sub='', small=false, tone='',children}) {return <div className={`res${value==='--'?' empty':''}${small?' sm':''}${tone?' '+tone:''}`} aria-live="polite"><span className="res-label">{label}</span><span className="res-val">{value}</span>{children}<span className="res-sub">{sub}</span></div>}
export function Alerts({items=[]}) {return <div className="alerts" role="status">{items.map((a,i)=><div key={i} className={'alert '+(a.type??'info')}>{a.text}</div>)}</div>}
export function ExampleFoot({note,onExample}){return <div className="card-foot"><p className="note">{note}</p><button className="linkbtn" type="button" onClick={onExample}>Probar con ejemplo</button></div>}
