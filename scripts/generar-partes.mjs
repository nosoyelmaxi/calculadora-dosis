// npm: node scripts/generar-partes.mjs ruta/base_datos_app.json ruta/interacciones.json
// Reconstruye el manifiesto y fragmentos usados por el módulo de interacciones.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const outDir = new URL('../public/data/', import.meta.url);
const inputs = process.argv.slice(2);
if (inputs.length !== 2) {
  console.error('Uso: node scripts/generar-partes.mjs <base_datos_app.json> <interacciones.json>');
  process.exit(1);
}
const datasets = {};
for (const [index, name] of ['base_datos_app','interacciones'].entries()) {
  const fullText = fs.readFileSync(inputs[index], 'utf8');
  JSON.parse(fullText); // Confirmar que el origen es JSON válido.
  for (const filename of fs.readdirSync(outDir)) {
    if (filename.startsWith(`${name}.part`) && filename.endsWith('.txt')) {
      fs.unlinkSync(new URL(filename, outDir));
    }
  }
  const parts = [];
  for (let start=0;start<fullText.length;start+=220000) {
    // Evitar partir un par sustituto UTF-16 en la frontera entre fragmentos.
    let end=Math.min(start+220000,fullText.length);
    if (end<fullText.length && /[\uD800-\uDBFF]/.test(fullText[end-1])) end--;
    const namePart=`${name}.part${String(parts.length+1).padStart(3,'0')}.txt`;
    fs.writeFileSync(new URL(namePart,outDir),fullText.slice(start,end),'utf8');
    parts.push(namePart);
    start=end-220000;
  }
  datasets[name]={parts,length:fullText.length,sha256:crypto.createHash('sha256').update(fullText).digest('hex')};
}
const manifest={version:1,tipo:'fragmentos-texto-json',fuente:'bases de datos entregadas por el usuario',datasets};
fs.writeFileSync(new URL('manifest.json',outDir),JSON.stringify(manifest,null,2)+'\n');
console.log('Fragmentos generados:',Object.values(datasets).map(d=>d.parts.length).join(' + '));
