// Datos extraídos de la demo del compañero; no son una base de datos clínica verificada.

export const VASO = {
  noradrenalina: { u: 'mcg/kg/min', cant: '4',   dil: '250', min: 0.01, max: 3,    steps: [0.05, 0.1, 0.2, 0.3, 0.5, 1] },
  adrenalina:    { u: 'mcg/kg/min', cant: '4',   dil: '250', min: 0.01, max: 1,    steps: [0.02, 0.05, 0.1, 0.2, 0.3, 0.5] },
  dopamina:      { u: 'mcg/kg/min', cant: '200', dil: '250', min: 2,    max: 20,   steps: [2, 5, 10, 15, 20] },
  dobutamina:    { u: 'mcg/kg/min', cant: '250', dil: '250', min: 2,    max: 20,   steps: [2.5, 5, 7.5, 10, 15, 20] },
  nitroglicerina:{ u: 'mcg/min',    cant: '50',  dil: '250', min: 5,    max: 200,  steps: [5, 10, 20, 50, 100, 200] },
  vasopresina:   { u: 'U/min',      cant: '20',  dil: '100', min: 0.01, max: 0.04, steps: [0.01, 0.02, 0.03, 0.04] },
  otra:          null
};

export const DRUGS = {
  noradrenalina: { n: 'Noradrenalina', ae: ['Hipertensión y arritmias', 'Isquemia periférica o digital', 'Necrosis si se extravasa (preferir vía venosa central)', 'Bradicardia refleja'] },
  adrenalina: { n: 'Adrenalina', ae: ['Taquicardia y arritmias', 'Hipertensión', 'Hiperglicemia', 'Aumento del lactato', 'Isquemia miocárdica'] },
  dopamina: { n: 'Dopamina', ae: ['Taquicardia y arritmias', 'Náuseas y vómitos', 'Isquemia periférica', 'Necrosis si se extravasa'] },
  dobutamina: { n: 'Dobutamina', ae: ['Taquicardia y arritmias', 'Hipotensión por vasodilatación', 'Dolor torácico', 'Cefalea'] },
  amiodarona: { n: 'Amiodarona', ae: ['Bradicardia e hipotensión (vía EV)', 'Flebitis en vía periférica', 'Prolongación del QT', 'Toxicidad tiroidea, pulmonar y hepática en uso prolongado'] },
  digoxina: { n: 'Digoxina', ae: ['Náuseas, vómitos y anorexia', 'Bradicardia y bloqueos AV', 'Arritmias', 'Visión borrosa o amarillenta (signo de toxicidad)'] },
  warfarina: { n: 'Warfarina', ae: ['Sangrado (encías, orina, digestivo)', 'Hematomas', 'Necrosis cutánea (rara)'] },
  heparina: { n: 'Heparina', ae: ['Sangrado', 'Trombocitopenia inducida por heparina', 'Hiperkalemia en uso prolongado'] },
  ketorolaco: { n: 'Ketorolaco', ae: ['Dolor y sangrado gastrointestinal', 'Daño renal agudo', 'Menor función plaquetaria'] },
  enalapril: { n: 'Enalapril', ae: ['Tos seca', 'Hipotensión, sobre todo con la primera dosis', 'Hiperkalemia', 'Angioedema (raro, grave)'] },
  espironolactona: { n: 'Espironolactona', ae: ['Hiperkalemia', 'Ginecomastia', 'Alteraciones menstruales'] },
  tramadol: { n: 'Tramadol', ae: ['Náuseas y mareo', 'Somnolencia', 'Convulsiones', 'Síndrome serotoninérgico'] },
  sertralina: { n: 'Sertralina', ae: ['Náuseas y diarrea', 'Insomnio o somnolencia', 'Disfunción sexual', 'Hiponatremia en adultos mayores'] },
  claritromicina: { n: 'Claritromicina', ae: ['Náuseas, diarrea y dolor abdominal', 'Alteración del gusto', 'Prolongación del QT'] },
  simvastatina: { n: 'Simvastatina', ae: ['Mialgias', 'Miopatía y rabdomiólisis (rara)', 'Elevación de transaminasas'] },
  fentanilo: { n: 'Fentanilo', ae: ['Depresión respiratoria', 'Sedación', 'Rigidez torácica con bolos rápidos', 'Constipación y náuseas'] },
  midazolam: { n: 'Midazolam', ae: ['Sedación excesiva', 'Depresión respiratoria', 'Hipotensión', 'Agitación paradójica'] },
  metoclopramida: { n: 'Metoclopramida', ae: ['Síntomas extrapiramidales (distonía, acatisia)', 'Somnolencia', 'Diarrea'] }
};

export const INTER = [
  { a: 'claritromicina', b: 'simvastatina', s: 'ci', t: 'La claritromicina inhibe el CYP3A4 y eleva mucho los niveles de simvastatina. Riesgo de miopatía y rabdomiólisis.', x: 'Suspender la estatina mientras dure el antibiótico o elegir otro antibiótico.' },
  { a: 'warfarina', b: 'ketorolaco', s: 'nr', t: 'Se suman el efecto anticoagulante, la menor función plaquetaria y el daño de la mucosa gástrica. Mayor riesgo de sangrado digestivo.', x: 'Evitar. Si es imprescindible, controlar INR y signos de sangrado.' },
  { a: 'heparina', b: 'ketorolaco', s: 'nr', t: 'El ketorolaco altera la función plaquetaria y, junto a la heparina, aumenta el riesgo de hemorragia.', x: 'Evitar con anticoagulación a dosis plenas. Vigilar sangrado.' },
  { a: 'claritromicina', b: 'amiodarona', s: 'nr', t: 'Ambos prolongan el QT. Riesgo de arritmias ventriculares (torsade de pointes).', x: 'Evitar. Si no hay alternativa, ECG seriado y control de potasio y magnesio.' },
  { a: 'warfarina', b: 'amiodarona', s: 'pr', t: 'La amiodarona disminuye el metabolismo de la warfarina y sube el INR. El efecto puede tardar semanas y persistir al suspenderla.', x: 'Ajustar dosis de warfarina según protocolo y controlar INR seguido.' },
  { a: 'amiodarona', b: 'digoxina', s: 'pr', t: 'La amiodarona aumenta la concentración de digoxina. Riesgo de toxicidad digitálica y bradicardia.', x: 'Ajustar la dosis de digoxina y monitorizar niveles, frecuencia cardíaca y ECG.' },
  { a: 'enalapril', b: 'espironolactona', s: 'pr', t: 'Ambos elevan el potasio. Riesgo de hiperkalemia, mayor si hay falla renal.', x: 'Controlar potasio y función renal.' },
  { a: 'tramadol', b: 'sertralina', s: 'pr', t: 'Riesgo de síndrome serotoninérgico y de convulsiones.', x: 'Vigilar agitación, temblor, hipertermia y clonus. Usar la menor dosis eficaz.' },
  { a: 'fentanilo', b: 'midazolam', s: 'pr', t: 'Depresión del sistema nervioso central y respiratoria aditiva.', x: 'Monitorizar saturación, frecuencia respiratoria y nivel de sedación. Tener naloxona y flumazenil disponibles.' },
  { a: 'fentanilo', b: 'claritromicina', s: 'pr', t: 'La claritromicina inhibe el CYP3A4 y aumenta los niveles de fentanilo.', x: 'Vigilar depresión respiratoria y considerar reducir la dosis.' },
  { a: 'midazolam', b: 'claritromicina', s: 'pr', t: 'Aumento marcado de los niveles de midazolam por inhibición del CYP3A4. Sedación prolongada.', x: 'Reducir dosis y monitorizar sedación.' },
  { a: 'amiodarona', b: 'simvastatina', s: 'pr', t: 'La amiodarona aumenta los niveles de simvastatina. Riesgo de miopatía.', x: 'Limitar la dosis de simvastatina según ficha técnica.' },
  { a: 'ketorolaco', b: 'espironolactona', s: 'pr', t: 'AINE con diurético ahorrador de potasio: riesgo de hiperkalemia y de daño renal.', x: 'Controlar potasio y creatinina.' },
  { a: 'sertralina', b: 'ketorolaco', s: 'pr', t: 'Los ISRS alteran la función plaquetaria. Con un AINE aumenta el riesgo de sangrado digestivo.', x: 'Considerar protección gástrica y vigilar sangrado.' },
  { a: 'ketorolaco', b: 'enalapril', s: 'tc', t: 'Los AINE reducen el efecto antihipertensivo y pueden deteriorar la función renal, sobre todo en deshidratados o adultos mayores.', x: 'Controlar presión arterial y función renal.' },
  { a: 'heparina', b: 'warfarina', s: 'tc', t: 'Efecto anticoagulante sumado. Es habitual durante la transición de un anticoagulante a otro.', x: 'Controlar TTPa e INR según protocolo.' }
];

export const SEV = { ci: { l: 'Contraindicación', o: 0 }, nr: { l: 'No recomendado', o: 1 }, pr: { l: 'Precaución', o: 2 }, tc: { l: 'A tener en cuenta', o: 3 } };
