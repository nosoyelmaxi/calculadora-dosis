import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Check, ChevronRight, ExternalLink, Info, LoaderCircle, Pill, Search, ShieldAlert, X } from 'lucide-react';
import { buildDrugIndex, compareDrugSelection, evidenceStatus, normalizeDrug, safeSourceUrl, searchDrugIndex } from './drugEngine.js';

let cached = null;
let pending = null;
// Las bases se publican en fragmentos de texto para facilitar su versionado en GitHub.
// Cada fragmento se recupera completo y se concatena en el orden del manifiesto.
async function fetchDataset(definition, label) {
  if (!Array.isArray(definition?.parts) || definition.parts.length === 0) {
    throw new Error(`Manifiesto incompleto: ${label}`);
  }
  const parts = await Promise.all(definition.parts.map(async name => {
    if (!/^[a-z0-9_.-]+\.txt$/i.test(name)) throw new Error(`Nombre de fragmento no válido: ${name}`);
    const response = await fetch(`${import.meta.env.BASE_URL}data/${name}`);
    if (!response.ok) throw new Error(`${label}: error HTTP ${response.status}`);
    return response.text();
  }));
  try { return JSON.parse(parts.join('')); }
  catch { throw new Error(`Los datos de ${label} están incompletos o alterados`); }
}

async function loadCatalog(){
  if (cached) return cached;
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}data/manifest.json`)
      .then(r => { if (!r.ok) throw new Error(`Manifiesto HTTP ${r.status}`); return r.json(); })
      .then(manifest => Promise.all([
        fetchDataset(manifest.datasets?.base_datos_app, 'catálogo'),
        fetchDataset(manifest.datasets?.interacciones, 'interacciones')
      ]))
      .then(([presentations, interactions]) => {
        if (typeof interactions?.aviso !== 'string') throw new Error('Aviso de la base no encontrado');
        const index = buildDrugIndex(presentations, interactions.interacciones);
        cached = {...index, aviso:interactions.aviso};
        return cached;
      }).catch(err => { pending = null; throw err; });
  }
  return pending;
}

function SourceLink({url,children='Consultar ficha técnica'}){
  const href=safeSourceUrl(url);
  return href?<a className="source-link" href={href} target="_blank" rel="noopener noreferrer">{children} <ExternalLink size={14} aria-hidden="true"/></a>:<span className="no-data">No hay enlace a ficha técnica en esta presentación.</span>;
}

function EvidenceCard({pair}) {
  const category=evidenceStatus(pair.menciones);
  const labels={ 'mencion':'Mención automática', 'posible-ausencia':'Podría indicar ausencia de interacción', 'mixto':'Menciones de interpretación mixta', 'sin-extractos':'Sin extractos' };
  return <article className="drug-evidence">
    <div className="drug-evidence-head"><strong>{pair.selectedA} + {pair.selectedB}</strong><span className={`evidence-pill ${category}`}>{labels[category]}</span></div>
    {pair.isComponent && <p className="drug-subtle">Coincidencia encontrada a través de un principio activo de una formulación combinada. Verifica la presentación completa.</p>}
    <p className="drug-subtle">Par citado: {pair.farmaco_a} + {pair.farmaco_b} · {pair.menciones.length} mención(es) en fichas técnicas.</p>
    <div className="drug-source-list">{pair.menciones.map((m,i) => <details key={`${pair.key}-${i}`} className="drug-evidence-detail" open={pair.menciones.length===1}>
      <summary>Ficha de {m.segun_ficha_de || 'origen no especificado'} <ChevronRight size={15}/></summary>
      <p className="drug-extract">{m.extracto || 'Sin extracto disponible.'}</p>
      <p className="drug-subtle">Marcador del extractor: {m.posible_sin_interaccion ? 'posible ausencia de interacción' : 'mención sin clasificar'}. Este indicador no es una evaluación clínica.</p>
      <SourceLink url={m.url_ficha_tecnica} />
    </details>)}</div>
  </article>;
}

function PresentationInfo({drug, presentationId, setPresentationId}) {
  const p=drug.presentations.find(x=>x.id===presentationId)||drug.presentations[0];
  const clinical=p?.datos_clinicos||{};
  if (!p) return <div className="drug-no-evidence"><Info size={20}/><p><strong>{drug.name}</strong> aparece en el índice automático de pares, pero no tiene una presentación ni ficha propia en el catálogo proporcionado. No es posible mostrar contraindicaciones ni efectos adversos documentados de este fármaco desde estos archivos.</p></div>;
  return <div className="drug-sheet">
    <div className="field"><label htmlFor="drug-presentation">Presentación disponible en el catálogo</label>
      <select id="drug-presentation" className="inp" value={p.id} onChange={e=>setPresentationId(e.target.value)}>
        {drug.presentations.map(item=><option key={item.id} value={item.id}>{item.presentacion_chile||item.id}</option>)}
      </select></div>
    <dl className="drug-meta">
      <div><dt>Principio activo</dt><dd>{p.principio_activo}</dd></div>
      <div><dt>Forma farmacéutica</dt><dd>{p.forma_farmaceutica||'No informada'}</dd></div>
      <div><dt>Valor de masa del registro (puede ser parcial)</dt><dd>{p.masa_valor == null?'No informado':`${p.masa_valor} ${p.masa_unidad||''}${p.volumen_ml?` / ${p.volumen_ml} mL`:''}`}</dd></div>
      <div><dt>Vía documentada</dt><dd>{clinical.via_administracion||'No informada'}</dd></div>
      <div><dt>Fuente</dt><dd>{clinical.fuente||'No indicada'}</dd></div>
    </dl>
    <p className="drug-subtle">La presentación descrita para Chile y la ficha técnica española pueden corresponder a productos distintos. Comprueba composición, vía y concentración con el envase y la ficha local.</p>
    <SourceLink url={clinical.url_ficha_tecnica} />
    <div className="drug-sections">
      <details className="drug-section" open><summary>Contraindicaciones <ChevronRight size={16}/></summary>
        <p className="drug-body">{clinical.contraindicaciones||'Sin datos de contraindicaciones en esta base para esta presentación.'}</p>
      </details>
      <details className="drug-section"><summary>Interacciones descritas en la ficha <ChevronRight size={16}/></summary>
        <p className="drug-body">{clinical.interacciones||'Sin texto de interacciones en esta base para esta presentación.'}</p>
      </details>
      <div className="drug-adverse"><h4>Efectos adversos</h4><p>El JSON recibido no contiene el apartado de reacciones adversas (sección 4.8). Por eso no se muestra una lista inventada ni los efectos de demostración de Claude. Revisa la ficha técnica completa del medicamento.</p><SourceLink url={clinical.url_ficha_tecnica}>Abrir ficha y consultar sección 4.8</SourceLink></div>
    </div>
  </div>;
}

export default function Interacciones(){
  const [index,setIndex]=useState(null);
  const [loadError,setLoadError]=useState('');
  const [retry,setRetry]=useState(0);
  const [mode,setMode]=useState('compare');
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState([]);
  const [infoDrug,setInfoDrug]=useState('');
  const [presentationId,setPresentationId]=useState('');
  const [limitWarning,setLimitWarning]=useState('');
  useEffect(()=>{
    let active=true;
    loadCatalog().then(data=>{if(active){setIndex(data);setLoadError('');}}).catch(err=>{if(active)setLoadError(String(err.message||err));});
    return ()=>{active=false;};
  },[retry]);
  const results=useMemo(()=>index?searchDrugIndex(index,query,18):[],[index,query]);
  const comparison=useMemo(()=>index?compareDrugSelection(index,selected):null,[index,selected]);
  const drug=index?.catalog.get(infoDrug)||null;
  function addDrug(key){
    if (mode==='sheet') {setInfoDrug(key);setPresentationId(index.catalog.get(key)?.presentations[0]?.id||'');setQuery('');return;}
    if (selected.includes(key)) {setQuery('');return;}
    if (selected.length>=12) {setLimitWarning('El comparador admite hasta 12 medicamentos por consulta.');return;}
    setSelected(prev=>[...prev,key]);
    setLimitWarning('');
    setQuery('');
  }
  function removeDrug(key){setSelected(old=>old.filter(x=>x!==key));setLimitWarning('');}
  return <section className="mod drug-module">
    <div className="card">
      <div className="drug-warning" role="note"><ShieldAlert size={22}/><div><strong>Consulta documental, no verificador de seguridad clínica.</strong><p>Las coincidencias se detectaron automáticamente en fichas CIMA (AEMPS, España). No se clasifican por gravedad ni detectan duplicidad terapéutica. La ausencia de resultados NO implica compatibilidad ni seguridad.</p></div></div>
      {!index && !loadError && <div className="drug-loading" role="status"><LoaderCircle className="drug-spin" size={24}/> Cargando las bases farmacológicas…</div>}
      {loadError && <div className="alert bad" role="alert">No se pudieron cargar las bases: {loadError}. <button type="button" className="linkbtn" onClick={()=>{setRetry(v=>v+1);setLoadError('');}}>Reintentar</button></div>}
      {index && <>
        <p className="drug-count">{index.presentationCount.toLocaleString('es-CL')} presentaciones · {index.catalogDrugCount.toLocaleString('es-CL')} principios activos ({index.referenceOnlyCount} nombres adicionales del índice) · {index.pairCount.toLocaleString('es-CL')} pares documentales</p>
        <div className="drug-tabs" role="tablist" aria-label="Modo de consulta">
          <button type="button" role="tab" aria-selected={mode==='compare'} className={mode==='compare'?'active':''} onClick={()=>{setMode('compare');setQuery('');}}>Comparar medicamentos</button>
          <button type="button" role="tab" aria-selected={mode==='sheet'} className={mode==='sheet'?'active':''} onClick={()=>{setMode('sheet');setQuery('');}}>Fichas y efectos</button>
        </div>
        <div className="field"><label htmlFor="drug-search">{mode==='compare'?'Agregar medicamento a la comparación':'Buscar ficha de un medicamento'}</label>
          <div className="drug-searchbox"><Search size={19} aria-hidden="true"/><input id="drug-search" className="inp" type="search" autoComplete="off" placeholder="Nombre del fármaco o presentación…" value={query} onChange={e=>setQuery(e.target.value)} /></div>
          <small className="hint">Búsqueda por principio activo o presentación, con o sin tildes.</small></div>
        {query && <div className="drug-results" aria-label="Resultados de la búsqueda">
          {!results.length?<p className="empty-msg">Sin coincidencias en las presentaciones disponibles.</p>:
          results.map(item=><button className="drug-choice" key={item.key} type="button" disabled={mode==='compare'&&selected.includes(item.key)} onClick={()=>addDrug(item.key)}>
            <Pill size={19}/><span><strong>{item.name}</strong><small>{item.onlyInPairs?'Solo índice de menciones · sin ficha propia':`${item.presentations.length} presentación(es) en el catálogo`}</small></span>{mode==='compare'&&selected.includes(item.key)?<Check size={18}/>:<ChevronRight size={18}/>}</button>)}
          {results.length===18 && <p className="drug-subtle">Mostrando las primeras 18 coincidencias. Escribe más para filtrar.</p>}
        </div>}
        {mode==='compare'?<>
          <div className="drug-selected-head"><h3>Medicamentos seleccionados <span>({selected.length}/12)</span></h3>{selected.length>0&&<button type="button" className="linkbtn" onClick={()=>{setSelected([]);setLimitWarning('');}}>Limpiar selección</button>}</div>
          <div className="drug-selected" aria-live="polite">{selected.length?selected.map(key=><span className="drug-selected-pill" key={key}>{index.catalog.get(key)?.name}<button type="button" aria-label={`Quitar ${index.catalog.get(key)?.name}`} onClick={()=>removeDrug(key)}><X size={15}/></button></span>):<p className="empty-msg">Busca y agrega dos o más medicamentos para comprobar si hay menciones entre ellos.</p>}</div>
          {limitWarning&&<p className="hint bad" role="alert">{limitWarning}</p>}
          {selected.length>=2 && comparison && <>
            <hr className="div"/>
            <h3 className="drug-results-head">Resultados documentales</h3>
            <p className="drug-subtle">{comparison.checkedPairs} combinaciones consultadas · {comparison.matches.length} pares con menciones · {comparison.unmatched.length} combinaciones sin par detectado</p>
            {comparison.matches.length?<div className="drug-interactions-list">{comparison.matches.map(p=><EvidenceCard pair={p} key={p.key}/>)}</div>:<div className="drug-no-evidence"><Info size={21}/><p>No se encontró ningún par en el índice automático para estos medicamentos. <strong>Esto no demuestra que su uso conjunto sea seguro.</strong> Revisa las fichas técnicas completas, especialmente las interacciones por grupos terapéuticos.</p></div>}
            {comparison.unmatched.length>0 && <details className="drug-section drug-unknown"><summary>Combinaciones sin par detectado ({comparison.unmatched.length}) <ChevronRight size={16}/></summary>
              <ul>{comparison.unmatched.map(([a,b])=><li key={normalizeDrug(a)+'|'+normalizeDrug(b)}>{a} + {b}</li>)}</ul>
              <p className="drug-subtle">Sin par en esta base no equivale a ausencia de interacción; pueden existir interacciones por clase farmacológica o menciones omitidas por la extracción.</p>
            </details>}
          </>}
        </>:<>
          {drug?<PresentationInfo key={drug.key} drug={drug} presentationId={presentationId} setPresentationId={setPresentationId}/>:<div className="drug-no-evidence"><BookOpen size={21}/><p>Selecciona un medicamento para consultar sus presentaciones, contraindicaciones, texto de interacciones y la ficha técnica original.</p></div>}
        </>}
        <div className="drug-legal"><AlertTriangle size={18}/><p>{index.aviso} Los datos no han sido auditados para uso asistencial; las fichas CIMA de España pueden no coincidir con las autorizadas en Chile.</p></div>
      </>}
    </div>
  </section>;
}
