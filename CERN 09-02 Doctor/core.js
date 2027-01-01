(function(root){
'use strict';
const DRUGS=[
{id:'carboplatin',name:'Carboplatin',rate:5,rateUnit:'AUC',vial:450,price:6000,unit:'vial',days:1,dayList:[1],dayLabel:'Day 1',diluent:'PNSS',volume:500},
{id:'bevacizumab',name:'Bevacizumab',rate:10,rateUnit:'mg/kg',vial:400,price:24000,vial2:100,price2:7000,unit:'vial',days:2,dayList:[1,15],dayLabel:'Days 1 and 15',diluent:'PNSS',volume:100}
];
const fmt=n=>new Intl.NumberFormat('en-PH',{maximumFractionDigits:4}).format(n);
const money=n=>'Php '+new Intl.NumberFormat('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
function date(s){const d=new Date(s+'T12:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s)throw Error('Enter a valid date.');return d;}
function dateText(s){return new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date(s));}
function plus(s,n){const d=date(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function vialMix(dose,a,pa,b,pb){
 // Enumerate the larger preparation; price ties favor less excess medicine, then fewer vials.
 let swap=false;if(a<b){[a,b,pa,pb]=[b,a,pb,pa];swap=true;}
 const limit=Math.ceil(dose/a);if(limit>100000)throw Error('Check dose and preparation settings.');
 let best=null;
 for(let x=0;x<=limit;x++){const y=Math.max(0,Math.ceil((dose-x*a)/b-1e-10));const cost=Math.round((x*pa+y*pb)*100)/100,excess=x*a+y*b-dose;
 if(!best||cost<best.cost||(cost===best.cost&&(excess<best.excess||(excess===best.excess&&x+y<best.x+best.y))))best={x,y,cost,excess};}
 return {count:swap?best.y:best.x,count2:swap?best.x:best.y,cost:best.cost};
}
function calculate(v){
 if(!Number.isInteger(+v.cycles)||+v.cycles<1||+v.cycles>100)throw Error('Enter a whole-number cycle count from 1 to 100.');
 if(!Number.isInteger(+v.interval)||+v.interval<1||+v.interval>365)throw Error('Enter a whole-number cycle length from 1 to 365 days.');
 let height;if(v.heightUnit==='ftin'){const ft=Number(v.heightFt),inch=Number(v.heightIn);if(v.heightFt===''||v.heightIn===''||!Number.isInteger(ft)||ft<0||!Number.isFinite(inch)||inch<0||inch>=12)throw Error('Enter whole feet and inches from 0 to less than 12.');height=(ft*12+inch)*2.54;}else height=Number(v.height);
 const weight=Number(v.weight)*(v.weightUnit==='lb'?0.45359237:1);
 if(!Number.isFinite(height)||height<=0||!Number.isFinite(weight)||weight<=0)throw Error('Enter valid positive height and weight.');
 const bsa=Math.round(.007184*Math.pow(height,.725)*Math.pow(weight,.425)*100)/100;
 
 const age=Number(v.age);if(!Number.isFinite(age)||age<18||age>130)throw Error('CKD-EPI 2021 requires an adult age of 18 or older.');if(!['F','M'].includes(v.sex))throw Error('Select a valid sex for the kidney-function equation.');
 const creatinine=Number(v.creatinine)/(v.creatinineUnit==='umol'?88.4:1);if(!Number.isFinite(creatinine)||creatinine<=0)throw Error('Enter a positive creatinine value.');
 const female=v.sex==='F',k=female?.7:.9,alpha=female?-.241:-.302;
 const egfr=142*Math.pow(Math.min(creatinine/k,1),alpha)*Math.pow(Math.max(creatinine/k,1),-1.2)*Math.pow(.9938,age)*(female?1.012:1);
 const adjustedGfr=egfr*bsa/1.73;
 const drugs=DRUGS.filter(d=>d.id!=='bevacizumab'||v.includeBevacizumab).map(d=>{const c=v.drugs[d.id];const keys=d.id==='bevacizumab'?['rate','vial','price','vial2','price2']:['rate','vial','price'];
 if(!c||!keys.every(k=>Number.isFinite(c[k]))||c.rate<=0||c.vial<=0||c.price<0||(d.id==='bevacizumab'&&(c.vial2<=0||c.price2<0)))throw Error('Dose and preparation strength must be positive; prices cannot be negative.');
 const raw=d.id==='carboplatin'?c.rate*(adjustedGfr+25):weight*c.rate;
 const dose=d.id==='carboplatin'?Math.floor(raw/10+1e-10)*10:Math.round(raw/100)*100;
 if(!Number.isFinite(dose)||dose<=0)throw Error('Calculated dose must be greater than zero.');
 const mix=d.id==='bevacizumab'?vialMix(dose,c.vial,c.price,c.vial2,c.price2):{count:Math.ceil(dose/c.vial-1e-10),count2:0};
 const count=mix.count,count2=mix.count2,cycleCount=count*d.days,cycles=+v.cycles;
 const cost=Math.round((mix.cost??count*c.price)*d.days*100)/100;
 const preparation=d.id==='bevacizumab'?`${fmt(c.vial)} mg/vial\n${fmt(c.vial2)} mg/vial`:`${fmt(c.vial)} mg/${d.unit}`;
 const countText=d.id==='bevacizumab'?`${count*d.days} × ${fmt(c.vial)} mg + ${count2*d.days} × ${fmt(c.vial2)} mg`:`${cycleCount} ${d.unit==='tab'?'tabs':'vials'}`;
 const totalCountText=d.id==='bevacizumab'?`${count*cycles*d.days} × ${fmt(c.vial)} mg\n${count2*cycles*d.days} × ${fmt(c.vial2)} mg`:String(cycleCount*cycles);
 return {...d,...c,raw,dose,count,count2,cycleCount,cost,cycles,total:Math.round(cost*cycles*100)/100,adminCount:cycles*d.days,preparation,countText,totalCountText};});
 const schedule=Array.from({length:+v.cycles},(_,i)=>{const start=plus(v.start,i*Number(v.interval));return {cycle:i+1,date:start};});
 const percycle=drugs.reduce((a,d)=>a+d.cost,0),total=drugs.reduce((a,d)=>a+d.total,0);
 return {...v,height,weight,bsa,creatinine,egfr,adjustedGfr,drugs,schedule,percycle,total};
}
root.CERN={DRUGS,fmt,money,dateText,plus,calculate,vialMix};if(typeof module!=='undefined')module.exports=root.CERN;
})(typeof window==='undefined'?globalThis:window);
