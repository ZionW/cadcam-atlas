// 每條在預設值與所有控制項的極端組合下，都不能出現 NaN / undefined，且版型欄位齊全
const fs=require('fs'),vm=require('vm'),A=require('assert');
const files=['geometry.js','machines.js','kit.js','entries-1.js','entries-2.js'].filter(f=>fs.existsSync(f));
const ctx=vm.createContext({console});
const E=vm.runInContext(files.map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;[...E1,...(typeof E2=="undefined"?[]:E2)]',ctx);
let n=0;
for(const e of E){
  const def={},opt=e.ctl.map(c=>{const r=Array.isArray(c[2]);def[c[0]]=r?c[3]:c[5];return r?c[2].map((_,i)=>i):[c[2],c[3],c[5]]});
  const all=opt.reduce((a,o)=>a.flatMap(x=>o.map(v=>[...x,v])),[[]]);
  const run=v=>{const o=e.draw(v),s=JSON.stringify(o);A(!/NaN|undefined|Infinity|null/.test(s),e.id+' '+JSON.stringify(v)+' '+(s.match(/.{60}(NaN|undefined|Infinity|null).{20}/)||[''])[0]);A(o.r.length==4&&o.s&&o.a&&o.b,e.id);n++};
  run(def);all.forEach(a=>run(Object.fromEntries(e.ctl.map((c,i)=>[c[0],a[i]]))));
  e.trio.forEach(t=>{if(t[0]){run({...def,...t[0]});for(const k in t[0])A(k in def,e.id+k)}else A(t[3],e.id)});
  A(e.trio.length==3&&e.rl.length==4&&e.key.length==4&&e.err.length==3&&e.use.length==3&&e.cap.length==2&&e.tool&&e.link&&e.q&&e.a&&e.def&&e.qs&&e.kh,e.id+' 欄位');
}
console.log('ok',E.length,'條,',n,'組');
