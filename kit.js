// 共用繪圖工具。所有函式回傳 SVG 字串；圖面座標為 420 × 330。
const $=i=>document.getElementById(i),P=a=>a.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
const INK='stroke="var(--edge)"',Y='var(--sheet)',RED='var(--red)',BLU='var(--blue)',PLT='var(--plate)',SOFT='var(--soft)';
const txt=(x,y,s,a='middle',e='')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="14" ${e}>${s}</text>`;
// onY：淺灰底上的深色字；halo：壓在線或色塊邊緣上的字
const onY='style="fill:#15171a"',halo='style="paint-order:stroke;stroke:var(--bg);stroke-width:5px;stroke-linejoin:round"',bold='font-weight="700"';
const mix=(t,sh=1)=>{t=Math.max(-1,Math.min(1,t));const c=t>0?[229,72,77]:[62,99,180],k=Math.abs(t);return`rgb(${c.map(v=>Math.round((250+(v-250)*k)*sh))})`};
const cam=(yaw,el,s,cx,cy)=>{const c=Math.cos(yaw),n=Math.sin(yaw),ce=Math.cos(el),se=Math.sin(el);return([x,y,z])=>{const X=x*c-y*n,Y=x*n+y*c;return[cx+X*s,cy-(Y*se+z*ce)*s,Y*ce-z*se]}};
const quad=(q,pr,t,col)=>{const u=q[1].map((v,i)=>v-q[3][i]),w=q[2].map((v,i)=>v-q[0][i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1,sg=n[2]<0?-1:1,sh=.72+.28*Math.max(0,sg*(-.45*n[0]+.2*n[1]+.87*n[2])/l),p=q.map(pr),f=col?`rgb(${col.map(v=>Math.round(v*sh))})`:mix(t,sh);return{d:p.reduce((s,v)=>s+v[2],0),h:`<polygon points="${P(p)}" fill="${f}" stroke="${f}" stroke-width=".6"/>`}};
const paint=a=>a.sort((p,q)=>q.d-p.d).map(o=>o.h).join('');
const YEL=[238,238,234];
const box=(x,y,w,h,f=Y,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${f}" ${e}/>`;
const poly=(p,f=Y,e=INK+' stroke-width="1.5"')=>`<polygon points="${P(p)}" fill="${f}" stroke-linejoin="round" ${e}/>`;
const line=(p,c='var(--ink)',w=2,e='')=>`<polyline points="${P(p)}" fill="none" stroke="${c}" stroke-width="${w}" ${e}/>`;
const circ=(x,y,r,f='none',e=INK+' stroke-width="1.5"')=>`<circle cx="${x}" cy="${y}" r="${Math.max(0,r)}" fill="${f}" ${e}/>`;
const dash='stroke-dasharray="5 4"';
const arrow=(x1,y1,x2,y2,c='var(--ink)',w=2.5)=>{const a=Math.atan2(y2-y1,x2-x1),k=9,q=(d,o)=>[x2-k*Math.cos(a+o)*d,y2-k*Math.sin(a+o)*d];return line([[x1,y1],[x2-k*.8*Math.cos(a),y2-k*.8*Math.sin(a)]],c,w)+poly([[x2,y2],q(1.2,.45),q(1.2,-.45)],c,'')};
const dim=(x1,x2,y,s,dy=-8)=>line([[x1,y],[x2,y]],'var(--ink)',1.5)+line([[x1,y-6],[x1,y+6]],'var(--ink)',1.5)+line([[x2,y-6],[x2,y+6]],'var(--ink)',1.5)+txt((x1+x2)/2,y+dy,s);
const vdim=(x,y1,y2,s,a='start')=>line([[x,y1],[x,y2]],'var(--ink)',1.5)+line([[x-6,y1],[x+6,y1]],'var(--ink)',1.5)+line([[x-6,y2],[x+6,y2]],'var(--ink)',1.5)+txt(x+(a=='start'?10:-10),(y1+y2)/2+5,s,a);
// 橫條：每列 [名稱, 數值, 顯示文字, 顏色]
const bars=(rows,max,x=150,w=190,y0=60,gap=70,h=26)=>rows.map(([n,v,s,c],i)=>txt(x-10,y0+i*gap+18,n,'end')+box(x,y0+i*gap,Math.min(1,v/max)*w,h,c||Y,INK+' stroke-width="1"')+txt(x+Math.min(1,v/max)*w+8,y0+i*gap+18,s,'start',bold)).join('')+line([[x,y0-14],[x,y0+(rows.length-1)*gap+h+14]],'var(--ink)',1.5);
// 參數曲面 f(u,v)，u,v∈[0,1]
const grid=(f,nu,nv,pr,col=YEL,ei=0,ej=0)=>{const o=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=[f(i/nu,j/nv),f((i+1)/nu,j/nv),f((i+1)/nu,(j+1)/nv),f(i/nu,(j+1)/nv)],r=quad(q,pr,0,col),e=(a,b)=>`<path d="M${P([pr(q[a])])}L${P([pr(q[b])])}" ${INK} stroke-width="1.1"/>`;
 if(ei&&i%ei==0)r.h+=e(0,3);if(ei&&i==nu-1)r.h+=e(1,2);if(ej&&j%ej==0)r.h+=e(0,1);if(ej&&j==nv-1)r.h+=e(2,3);o.push(r)}return o};
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const mm=(v,d=2)=>(Math.abs(v)<5*10**-(d+1)?0:v).toFixed(d).replace('-','−')+' mm';
// 等角機台圖：每次插入都換一組 id，避免同頁重複
let mseq=0;const machine=n=>{const x='_'+(++mseq);return MACHINES[n].replace(/(id="|url\(#)(\w+)/g,'$1$2'+x)};
