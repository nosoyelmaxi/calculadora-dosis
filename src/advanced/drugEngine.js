/* Motor de consulta local. No interpreta la gravedad ni infiere seguridad clínica. */
export const normalizeDrug = (value) => String(value ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
  .replace(/\s+/g, ' ').trim();

const pairKey = (a, b) => [normalizeDrug(a), normalizeDrug(b)].sort().join('||');

export function buildDrugIndex(presentations, pairs) {
  if (!Array.isArray(presentations) || !Array.isArray(pairs)) throw new Error('Formato de datos incompatible');
  const catalog = new Map();
  for (const item of presentations) {
    if (typeof item?.principio_activo !== 'string' || typeof item?.id !== 'string') continue;
    const key = normalizeDrug(item.principio_activo);
    if (!key) continue;
    if (!catalog.has(key)) catalog.set(key, { key, name: item.principio_activo, presentations: [] });
    catalog.get(key).presentations.push(item);
  }
  const catalogDrugCount = catalog.size;
  const interactionIndex = new Map();
  for (const pair of pairs) {
    if (!pair?.farmaco_a || !pair?.farmaco_b || !Array.isArray(pair.menciones)) continue;
    for (const name of [pair.farmaco_a, pair.farmaco_b]) {
      const k = normalizeDrug(name);
      if (!catalog.has(k)) catalog.set(k, {key:k, name, presentations:[], onlyInPairs:true});
    }
    const key = pairKey(pair.farmaco_a, pair.farmaco_b);
    if (interactionIndex.has(key)) {
      interactionIndex.get(key).menciones.push(...pair.menciones);
    } else {
      interactionIndex.set(key, {...pair, menciones:[...pair.menciones]});
    }
  }
  const drugs = [...catalog.values()].sort((a,b) => a.name.localeCompare(b.name, 'es'));
  return { catalog, drugs, interactionIndex, catalogDrugCount, referenceOnlyCount:catalog.size-catalogDrugCount, presentationCount: presentations.length, pairCount: pairs.length };
}

export function searchDrugIndex(index, query, limit = 15) {
  const q = normalizeDrug(query);
  if (!q) return [];
  const chunks = q.split(/\s+/);
  return index.drugs
    .filter(d => chunks.every(word => normalizeDrug(d.name).includes(word) || d.presentations.some(p => normalizeDrug(p.presentacion_chile).includes(word))))
    .sort((a,b) => {
      const an = normalizeDrug(a.name), bn = normalizeDrug(b.name);
      const ar = an === q ? 0 : an.startsWith(q) ? 1 : an.includes(q) ? 2 : 3;
      const br = bn === q ? 0 : bn.startsWith(q) ? 1 : bn.includes(q) ? 2 : 3;
      return ar - br || a.name.localeCompare(b.name, 'es');
    }).slice(0, limit);
}

function expansion(drug, index) {
  const keys = [drug.key];
  // Solo expandir combinaciones cuyos principios individuales consten en el catálogo.
  // Otros nombres con '/' se dejan sin interpretar para evitar emparejamientos espurios.
  if (drug.name.includes(' / ')) {
    const parts = drug.name.split(/\s+\/\s+/).map(normalizeDrug);
    if (parts.length > 1 && parts.every(x => index.catalog.has(x))) keys.push(...parts);
  }
  return [...new Set(keys)];
}

export function compareDrugSelection(index, selectedKeys) {
  const selected = [...new Set(selectedKeys)].map(key => index.catalog.get(key)).filter(Boolean);
  const matches = [];
  const unmatched = [];
  for (let i = 0; i < selected.length; i++) {
    for (let j = i+1; j < selected.length; j++) {
      const a = selected[i], b = selected[j];
      const matchKeys = new Set();
      for (const k1 of expansion(a, index)) for (const k2 of expansion(b,index)) {
        if (k1 === k2) continue;
        const key = pairKey(k1, k2);
        const pair = index.interactionIndex.get(key);
        if (!pair || matchKeys.has(key)) continue;
        matchKeys.add(key);
        matches.push({
          ...pair, selectedA:a.name, selectedB:b.name,
          isComponent: k1 !== a.key || k2 !== b.key,
          key: `${a.key}|${b.key}|${key}`
        });
      }
      if (!matchKeys.size) unmatched.push([a.name,b.name]);
    }
  }
  return { matches, unmatched, checkedPairs: selected.length * (selected.length-1)/2 };
}

export function evidenceStatus(menciones) {
  if (!menciones?.length) return 'sin-extractos';
  const probablyAbsent = menciones.filter(m => m.posible_sin_interaccion === true).length;
  if (probablyAbsent === menciones.length) return 'posible-ausencia';
  if (probablyAbsent > 0) return 'mixto';
  return 'mencion';
}

export function safeSourceUrl(url) {
  if (typeof url !== 'string') return null;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname === 'cima.aemps.es' ? u.href : null;
  } catch { return null; }
}
