// 熱端動畫的時間模型：連續、不越界、層數正確
const src=require('fs').readFileSync(__dirname+'/app.js','utf8'),a=require('assert');
const HOT=eval('('+src.match(/const HOT=(\{[\s\S]*?\}\});\n\/\/ 共用/)[1]+')');
for(const h of[.08,.12,.2,.28,.4]){const T=HOT.at(0,h).total;let p=HOT.at(0,h);a.equal(p.n,Math.ceil(1.6/h-1e-9));
 for(let t=.01;t<T;t+=.01){const s=HOT.at(t,h);a(Math.abs(s.x)<=57.001&&s.z>=s.H-1e-6&&s.z<=s.n*s.H+1e-6,'範圍 '+t);a(Math.abs(s.x-p.x)<2&&Math.abs(s.z-p.z)<1,'跳動 '+h+' '+t);a(s.fed>=p.fed-1e-9,'倒退');p=s}
 const e=HOT.at(T-1e-4,h),b=HOT.at(0,h);a(Math.abs(e.x-b.x)<.1&&Math.abs(e.z-b.z)<.1&&e.fade<.01,'接回起點')}
// 雷切：路徑不跳、走完會回原點、順序正確
const LAS=eval(src.match(/const LAS=([\s\S]*?return\{P,upto,at,loose,V\}\}\)\(\))/)[1]);
for(const o of[0,1]){const T=LAS.at(0,o).total;let p=LAS.at(0,o);for(let t=.01;t<T;t+=.01){const s=LAS.at(t,o);a(Math.hypot(s.head[0]-p.head[0],s.head[1]-p.head[1])<5,'跳動 '+o+' '+t);if(s.done.length&&!s.cut)a(s.on===0,'移動時雷射要關');p=s}
 const w=LAS.at(LAS.at(0,o).work+.01,o);a.deepEqual(w.done,o?[3,0,1,2]:[0,1,2,3]);a.equal(w.slip,o);a(LAS.at(T-1e-4,o).fade<.01)}
// 光固化：平台不撞離型膜、不跳動，層的實心範圍在外徑內
const SLA=eval('('+src.match(/const SLA=(\{[\s\S]*?\}\});\nfunction slaView/)[1]+')');
{const T=SLA.total();for(const q of[0,1,2]){let p=SLA.at(0,q);for(let t=.01;t<T;t+=.01){const s=SLA.at(t,q);a(Math.abs(s.z-p.z)<2,'跳動 '+t);if(!s.back)a(s.z-(s.k+1)*SLA.h>=SLA.film-1e-6,'撞膜 '+t);if(s.light)a(Math.abs(s.z-(s.k+1)*SLA.h-SLA.film)<1e-6,'曝光時要貼膜');p=s}
 a(Math.abs(SLA.at(T-1e-4,q).z-SLA.at(0,q).z)<.1);a.equal(SLA.at(SLA.n*1.5+SLA.rise+SLA.drain-.01,q).flow>.8,q>0)}
 for(const ri of[0,18,33])for(let j=0;j<SLA.n;j++)for(const[x,y]of SLA.solid(j,ri,2))a(x<y&&Math.abs(x)<=36&&y<=36,'層 '+j)}
// CNC：刀具不出口袋、不跳動；手臂：腕部距離在臂展內、關節連續、正反運動學一致
const [MILL,ARM]=eval('(()=>{'+src.slice(src.indexOf('const cumul='),src.indexOf('function cncView'))+src.slice(src.indexOf('const ARM='),src.indexOf('function armView'))+';return[MILL,ARM]})()');
for(const d of[2,6,16]){const m=MILL.plan(d),[x,y,w,g]=MILL.pk;let p=MILL.at(0,d);for(let t=.01;t<m.total;t+=.01){const s=MILL.at(t,d),q=s.q;a(Math.hypot(...q.map((v,i)=>v-p.q[i]))<(d<4?9:4),'CNC 跳動 '+d+' '+t);if(q[2]<MILL.top)a(q[0]>=x+m.r-1e-6&&q[0]<=x+w-m.r+1e-6&&q[1]>=y+m.r-1e-6&&q[1]<=y+g-m.r+1e-6,'出界');p=s}}
{let p=ARM.at(0);for(let t=.01;t<ARM.total;t+=.01){const s=ARM.at(t);a(s.D<(ARM.L2+ARM.L3)*.97&&s.D>20,'臂展 '+t+' '+s.D);for(const j of['j1','j2','j3'])a(Math.abs(s[j]-p[j])<.06,'關節跳動 '+j+t);const u=s.E[0]+ARM.L3*Math.cos(s.j3),z=s.E[1]+ARM.L3*Math.sin(s.j3);a(Math.abs(u-s.u)<1e-6&&Math.abs(z-s.W[2])<1e-6);a(s.W.every((v,i)=>Math.abs(v-s.tip[i]-s.N[i]*ARM.tl)<1e-6));p=s}}
console.log('animation ok');
