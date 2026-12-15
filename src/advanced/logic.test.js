import test from 'node:test';
import assert from 'node:assert/strict';
import {parseNum, dosageVolume, drip, weightDose, concentration, vasoRate, vasoDose, garces, parkland, fluidBalance} from './logic.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('parseo números chilenos, no trata inválidos como 0',()=>{
 near(parseNum('1.234,5'),1234.5); near(parseNum('0,1'),0.1); near(parseNum('1.000'),1000);
 assert.ok(Number.isNaN(parseNum('1,2,3'))); assert.ok(Number.isNaN(parseNum('abc')));
});
test('conversión de dosis, incluidas unidades',()=>{
 near(dosageVolume({dose:20,doseUnit:'mg',strength:50,strengthUnit:'mg',volume:5}).ml,2);
 near(dosageVolume({dose:1000,doseUnit:'mcg',strength:1,strengthUnit:'mg',volume:1}).ml,1);
 assert.ok(dosageVolume({dose:10,doseUnit:'UI',strength:10,strengthUnit:'mg',volume:1}).error);
});
test('goteo macro y micro, infusión',()=>{
 const a=drip({volume:3000,duration:24});near(a.mlh,125); near(a.gpm,41.66666666666);
 const b=drip({volume:500,duration:60,durationUnit:'min',factor:60});near(b.gpm,500);
});
test('peso y frecuencia',()=>{
 const a=weightDose({weight:70,dose:15,perDay:true,portions:3,maximum:300}); near(a.per,350);assert.ok(a.maxExceeded);
});
test('gammas y vasoactivos, incluida vasopresina',()=>{
 const conc=concentration({amount:4,volume:250,unit:'mcg/kg/min'});
 near(conc,16);const rate=vasoRate({dose:0.1,weight:70,concentration:conc,unit:'mcg/kg/min'}); near(rate,26.25);
 near(vasoDose({rate,weight:70,concentration:conc,unit:'mcg/kg/min'}),0.1);
 near(vasoRate({dose:0.03,concentration:concentration({amount:20,volume:100,unit:'U/min'}),unit:'U/min'}),9);
});
test('Garcés, Parkland y validación de área',()=>{
 const g=garces({age:35,a:10,ab:15,b:5}); near(g.score,90); assert.equal(g.band[0],'Grave');
 assert.equal(garces({age:35,a:75,ab:26,b:0}),null);
 const p=parkland({weight:70,area:30,administered:500,elapsed:2}); near(p.total,8400);near(p.firstRate,3700/6);near(p.secondRate,262.5);
});
test('balance con insensibles y agua endógena',()=>{
 const a=fluidBalance({period:24,weight:70,incomes:[800,1500,200,0,0,0],outcomes:[1600,0,0,150,0,0]});
 near(a.income,2500);near(a.insensible,840);near(a.outcome,2590);near(a.balance,-90);
});
