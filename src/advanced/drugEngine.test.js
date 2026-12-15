import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildDrugIndex, searchDrugIndex, compareDrugSelection, evidenceStatus, normalizeDrug, safeSourceUrl } from './drugEngine.js';
import crypto from 'node:crypto';
const dataDir=new URL('../../public/data/',import.meta.url);
const manifest=JSON.parse(fs.readFileSync(new URL('manifest.json',dataDir),'utf8'));
function readDataset(name){
  const definition=manifest.datasets[name];
  assert.ok(definition?.parts?.length,'Debe existir la lista de fragmentos');
  const text=definition.parts.map(part=>fs.readFileSync(new URL(part,dataDir),'utf8')).join('');
  assert.equal(crypto.createHash('sha256').update(text).digest('hex'),definition.sha256,'La base no coincide con el JSON original');
  return JSON.parse(text);
}
const base=readDataset('base_datos_app');
const raw=readDataset('interacciones');
const index=buildDrugIndex(base,raw.interacciones);
test('Carga las dos bases completas y respeta los recuentos',()=>{
 assert.equal(index.presentationCount,1373);
 assert.equal(index.catalogDrugCount,825);
 assert.equal(index.referenceOnlyCount,30);
 assert.equal(index.drugs.length,855);
 assert.equal(index.pairCount,4385);
});
test('Búsqueda por nombre sin tildes y presentación en Chile',()=>{
 assert.equal(normalizeDrug('Ácido VALPRÓICO'),'acido valproico');
 assert.ok(searchDrugIndex(index,'Acido acetilsalicilico').length>0);
 assert.ok(searchDrugIndex(index,'300 MG CM REC').length>0);
});
test('Encuentra pares sin importar el orden y muestra sus fuentes',()=>{
 const a=normalizeDrug('Acenocumarol'), b=normalizeDrug('Acido acetilsalicilico');
 const x=compareDrugSelection(index,[a,b]);
 assert.equal(x.checkedPairs,1);
 assert.equal(x.matches.length,1);
 assert.ok(x.matches[0].menciones[0].url_ficha_tecnica.includes('cima.aemps.es'));
 assert.equal(compareDrugSelection(index,[b,a]).matches.length,1);
});
test('No inventa una interacción cuando falta en el índice',()=>{
 const x=compareDrugSelection(index,[normalizeDrug('Agua esteril'),normalizeDrug('Paracetamol')]);
 assert.equal(x.checkedPairs,1);
 assert.equal(x.matches.length,0);
 assert.equal(x.unmatched.length,1);
});
test('El estado de evidencia no asigna gravedad y conserva indicadores del extractor',()=>{
 assert.equal(evidenceStatus([{posible_sin_interaccion:true}]),'posible-ausencia');
 assert.equal(evidenceStatus([{posible_sin_interaccion:false}]),'mencion');
 assert.equal(evidenceStatus([{posible_sin_interaccion:true},{posible_sin_interaccion:false}]),'mixto');
});
test('Solo permite enlaces a las fichas CIMA HTTPS',()=>{
 assert.ok(safeSourceUrl('https://cima.aemps.es/cima/dochtml/ft/123/FT_123.html'));
 assert.equal(safeSourceUrl('javascript:alert(1)'),null);
 assert.equal(safeSourceUrl('https://evil.example/foo'),null);
});
test('No extrae efectos adversos que los JSON no contienen',()=>{
 assert.equal(base[0].datos_clinicos.efectos_adversos,undefined);
 assert.equal(index.catalog.get('acido acetilsalicilico').presentations[0].datos_clinicos.fuente,'CIMA (AEMPS, España)');
});

test('Permite consultar nombres que solo aparecen en el índice de interacciones',()=>{
 const x=compareDrugSelection(index,[normalizeDrug('Acenocumarol'),normalizeDrug('Glucosamina')]);
 assert.ok(index.catalog.get('glucosamina').onlyInPairs);
 assert.equal(x.matches.length,1);
});
