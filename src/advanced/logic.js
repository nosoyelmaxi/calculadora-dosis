/** Funciones matemáticas para el prototipo. No sustituyen protocolos clínicos. */
export const TO_MG = { mcg: 0.001, mg: 1, g: 1000, UI: 1 };

export function parseNum(raw) {
  let s = String(raw ?? '').trim().replace(/\s+/g, '');
  if (!s || !/^[\d.,]+$/.test(s)) return NaN;
  const comma = s.lastIndexOf(','), dot = s.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) {
    if (comma > dot) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
  } else if (comma >= 0) {
    if (comma !== s.indexOf(',')) return NaN;
    s = s.replace(',', '.');
  } else if (dot >= 0) {
    if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (dot !== s.indexOf('.')) return NaN;
  }
  if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}
export const hasValue = (raw) => String(raw ?? '').trim() !== '';
export const validOptional = (raw) => !hasValue(raw) || Number.isFinite(parseNum(raw));
export const n0 = (raw) => hasValue(raw) ? parseNum(raw) : 0;
export const positive = (...numbers) => numbers.every(n => Number.isFinite(n) && n > 0);
export const fmt = (n, d = 2) => Number.isFinite(n) ? new Intl.NumberFormat('es-CL', {maximumFractionDigits: d}).format(n) : '--';
export const fmtDose = n => fmt(n, n < 0.1 ? 3 : n < 10 ? 2 : 1);
export const fmtH = h => { const t = Math.max(0, Math.round(h * 60)); return `${Math.floor(t/60)} h ${String(t%60).padStart(2,'0')} min`; };

export function dosageVolume({dose, doseUnit, strength, strengthUnit, volume}) {
  if (!positive(dose, strength, volume)) return null;
  if ((doseUnit === 'UI') !== (strengthUnit === 'UI')) return { error: 'La dosis y la concentración deben usar unidades compatibles. UI solo se convierte con UI.' };
  const ratio = dose * TO_MG[doseUnit] / (strength * TO_MG[strengthUnit]);
  const ml = ratio * volume;
  return Number.isFinite(ml) ? { ml, ratio } : {error:'El resultado está fuera del rango numérico.'};
}
export function drip({volume, volumeUnit='mL', duration, durationUnit='hrs', factor=20}) {
  if (!positive(volume, duration) || ![20, 60].includes(Number(factor))) return null;
  const ml = volume * (volumeUnit === 'L' ? 1000 : 1);
  const minutes = duration * (durationUnit === 'hrs' ? 60 : 1);
  return { ml, minutes, gpm: ml * factor / minutes, mlh: ml * 60 / minutes };
}
export function weightDose({weight, dose, perDay=false, portions=3, maximum, strength, preparationVolume}) {
  if (!positive(weight, dose)) return null;
  const daily = dose * weight;
  const per = daily / (perDay ? portions : 1);
  const ml = positive(strength, preparationVolume) ? per / strength * preparationVolume : null;
  return { daily, per, ml, maxExceeded: positive(maximum) && per > maximum };
}
export function concentration({amount, volume, unit}) {
  if (!positive(amount, volume)) return NaN;
  return unit === 'U/min' ? amount / volume : amount * 1000 / volume;
}
export function vasoRate({dose, concentration:conc, unit, weight}) {
  if (!positive(dose, conc) || (unit === 'mcg/kg/min' && !positive(weight))) return NaN;
  switch(unit) {
    case 'mcg/kg/min': return dose * weight * 60 / conc;
    case 'mcg/min': return dose * 60 / conc;
    case 'mg/h': return dose * 1000 / conc;
    case 'U/min': return dose * 60 / conc;
    default: return NaN;
  }
}
export function vasoDose({rate, concentration:conc, unit, weight}) {
  if (!positive(rate, conc) || (unit === 'mcg/kg/min' && !positive(weight))) return NaN;
  switch(unit) {
    case 'mcg/kg/min': return rate * conc / (weight * 60);
    case 'mcg/min': return rate * conc / 60;
    case 'mg/h': return rate * conc / 1000;
    case 'U/min': return rate * conc / 60;
    default: return NaN;
  }
}
export function garces({age,a=0,ab=0,b=0}) {
  if (!Number.isFinite(age) || age < 0 || ![a,ab,b].every(x=>Number.isFinite(x)&&x>=0) || a+ab+b>100) return null;
  const score = age > 20 ? age+a+2*ab+3*b : 40-age+2*a+2*ab+3*b+(age<2?20:0);
  const band = score<=40?['Leve','ok']:score<=70?['Moderado','info']:score<=100?['Grave','warn']:score<=150?['Crítico','bad']:['Sobrevida excepcional','bad'];
  return { score, band, severe: score>70 || ab+b>20, scq:a+ab+b };
}
export function parkland({weight, area, factor=4, administered=0, elapsed=NaN}) {
  if (!positive(weight,area,factor) || area>100 || !Number.isFinite(administered) || administered < 0) return null;
  const total = weight * area * factor, half=total/2;
  const firstRate = Number.isFinite(elapsed) ? (elapsed < 8 ? Math.max(0,half-administered)/(8-elapsed) : null) : half/8;
  const secondRate = Number.isFinite(elapsed) && elapsed >= 24 ? null : half/16;
  return {total,half,firstRate,secondRate,elapsed,urineGoal:(weight<30?1:0.5)*weight};
}
export function fluidBalance({period,weight,incomes,outcomes,insensibleFactor=0.5,endogenous=false,endogenousFactor=0.2}) {
  if (![...incomes,...outcomes].every(x=>Number.isFinite(x)&&x>=0) || !positive(period)) return null;
  const w=positive(weight)?weight:0;
  const insensible=positive(insensibleFactor)?insensibleFactor*w*period:0;
  const endogenousMl=endogenous&&positive(endogenousFactor)?endogenousFactor*w*period:0;
  const income=incomes.reduce((a,b)=>a+b,0)+endogenousMl;
  const outcome=outcomes.reduce((a,b)=>a+b,0)+insensible;
  return { income, outcome, insensible, endogenousMl, balance:income-outcome, urinePerKgH:positive(weight)?outcomes[0]/weight/period:NaN};
}

export const alert=(type,text)=>({type,text});
