// 產生 machines.js：等角機台圖。執行 node machines.mjs（需要 anatomy skill）
import{writeFileSync}from'node:fs';import{homedir}from'node:os';
const k=await import(homedir()+'/.claude/skills/anatomy'+'/kit/iso-kit.mjs');
const W=640,H=430;let P,o;
const S=(p,s={})=>o.push(k.solidSvg(p,{tone:'mid',...s})),L=(d,t='lo')=>o.push(k.lineSvg(d,{tone:t})),D=(p,t='mid',size=.7)=>o.push(k.dotsSvg(p.map(q=>k.iso(q,P)),{size,tone:t}));
const xy=q=>k.iso(q,P),pp=a=>a.map(q=>xy(q).map(v=>v.toFixed(1)).join(',')).join(' ');
const slab=(x,y,w,d,z,h,r=2,s={},b=.6)=>S(k.slabOf({x,y,w,d,r},z,h,P,r>4?8:4,b),s);
const cyl=(x,y,r,z,h,s={},n=36)=>S(k.cylinder(x,y,r,z,h,P,n,0),s);
const poly=(a,c,e='')=>o.push(`<polygon points="${pp(a)}" class="${c}" ${e}/>`);
const seg=(a,b,t='lo')=>L(k.segment(a,b,P),t);
const screws=(x,y,w,d,z,i=6,r=1.8)=>{const c=k.corners({x,y,w,d,r:0},i);L(c.map(([a,b])=>k.ring(a,b,r,z,P,16)).join(''));D(c.map(([a,b])=>[a,b,z]))};
const halo=(x,y,w,d,z)=>o.push(`<path class="iso-halo" d="${k.haloOf({x,y,w,d,r:8},z,4,P)}"/>`);
// 沿 x 或 y 軸水平放置的圓柱
const hull=a=>{a=[...a].sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=l=>{const r=[];for(const p of l){while(r.length>1&&c(r.at(-2),r.at(-1),p)<=0)r.pop();r.push(p)}r.pop();return r};return[...h(a),...h([...a].reverse())]};
const ps=a=>a.map(v=>v.map(t=>t.toFixed(1)).join(',')).join(' ');
const drum=(ax,a,b,u,z,r,{lines=0,t='mid',face='iso-top',side=1}={})=>{const c=q=>Array.from({length:40},(_,i)=>{const w=i/40*2*Math.PI,m=u+r*Math.cos(w),n=z+r*Math.sin(w);return ax=='x'?[q,m,n]:[m,q,n]});const h=hull([...c(a),...c(b)].map(xy));o.push(`<polygon points="${ps(h)}" class="iso-shade" data-shade="${side}"/>`);for(let i=1;i<=lines;i++)o.push(`<polyline points="${pp(c(a+(b-a)*i/(lines+1)).filter((_,j)=>j<18||j>36))}" class="iso-line" data-tone="lo"/>`);o.push(`<polygon points="${ps(h)}" class="iso-line" data-tone="${t}"/>`);poly(c(b),face);poly(c(b),'iso-line',`data-tone="${t}"`)};
// 剖切柱：xz 平面多邊形（凸），由 y0 拉到 y1，y1 為剖面
const wall=(pts,y0,y1,cls='iso-top',t='mid',sh=1)=>{const f=pts.map(([x,z])=>[x,y1,z]),h=hull([...f,...pts.map(([x,z])=>[x,y0,z])].map(xy));o.push(`<polygon points="${ps(h)}" class="iso-shade" data-shade="${sh}"/><polygon points="${ps(h)}" class="iso-line" data-tone="${t}"/>`);poly(f,cls);poly(f,'iso-line',`data-tone="${t}"`)};
const rect=(x,z,w,h)=>[[x,z],[x+w,z],[x+w,z+h],[x,z+h]];
const face=(ax,u,a,b,z0,z1)=>ax=='y'?[[a,u,z0],[b,u,z0],[b,u,z1],[a,u,z1]]:[[u,a,z0],[u,b,z0],[u,b,z1],[u,a,z1]];
let cid=0;const recess=(x,y,w,d,z,dep,floor='iso-top',inner=()=>{},id='rc'+ ++cid)=>{const t=[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]];o.push(`<clipPath id="${id}"><polygon points="${pp(t)}"/></clipPath><g clip-path="url(#${id})">`);poly(t,'iso-shade','data-shade="0"');poly([[x,y,z],[x,y+d,z],[x,y+d,z-dep],[x,y,z-dep]],'iso-shade','data-shade="1"');poly([[x,y,z],[x+w,y,z],[x+w,y,z-dep],[x,y,z-dep]],'iso-shade','data-shade="0"');poly([[x,y,z-dep],[x+w,y,z-dep],[x+w,y+d,z-dep],[x,y+d,z-dep]],floor);seg([x,y,z],[x,y,z-dep]);seg([x,y,z-dep],[x+w,y,z-dep]);seg([x,y,z-dep],[x,y+d,z-dep]);inner();o.push('</g>');poly(t,'iso-line','data-tone="mid"')};
const red=(a,w=2)=>o.push(`<polyline points="${pp(a)}" class="mr" stroke-width="${w}"/>`);
const label=(q,x,y,t,a='start')=>{const p=xy(q),ex=a=='start'?x-6:x+6;o.push(`<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${ex} ${y-5}" class="ml"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.4" class="md"/><text x="${x}" y="${y}" text-anchor="${a}" font-size="15">${t}</text>`)};
const lab=(q,x,y,t,mv='',a='start')=>{const p=xy(q);o.push(`<g class="hl" data-mv="${mv}" data-q="${p.map(c=>c.toFixed(2))}"><path class="ml" d="M${p}L${a=='start'?x-6:x+6} ${y-5}"/><circle class="md" r="2.4" cx="${p[0]}" cy="${p[1]}"/><text x="${x}" y="${y}" text-anchor="${a}" font-size="15">${t}</text></g>`)};
// 世界座標換算給瀏覽器用：原點與三軸向量
const axes=()=>{const a=xy([0,0,0]);return[a,...[[1,0,0],[0,1,0],[0,0,1]].map(q=>xy(q).map((c,i)=>c-a[i]))].flat().map(t=>t.toFixed(4))};
const fig=(name,fit,alt,f,opt={})=>{P=k.fitProjection(fit,W,H,{pad:opt.pad??34,azimuth:opt.az??45,elevation:opt.el??30});o=[];f();const body=o.join('');out[name]=`<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${alt}">${body}</svg>`};
const out={};
const rnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const feet=(x,y,w,d,z=-8)=>k.corners({x,y,w,d,r:0},18).sort((a,b)=>a[0]+a[1]-b[0]-b[1]).forEach(([a,b])=>{cyl(a,b,9,z,3,{tone:'lo'});cyl(a,b,7,z+3,-z-3)});
const vents=(ax,u,a,b,z0,n,gap=5)=>{for(let i=0;i<n;i++)poly(face(ax,u,a+i*gap,a+i*gap+2.4,z0,z0+b),'iso-shade','data-shade="0"'),poly(face(ax,u,a+i*gap,a+i*gap+2.4,z0,z0+b),'iso-line','data-tone="lo"')};

// ── FDM：單臂式 ──
fig('fdm',[...k.boxCorners({x:0,y:0,w:244,d:210,r:0},-8,60),[20,20,262],[75,-20,268]],'單臂式 FDM 列印機，正在列印燈罩；線材由料盤經擠出機進入熱端',()=>{
 const zA=138;halo(0,0,244,210,-8);feet(0,0,244,210);slab(0,0,244,210,0,28,10,{},1.4);L(k.planOutline({x:6,y:6,w:232,d:198,r:7},28,P),'faint');screws(0,0,244,210,28,12);
 L(k.sideSeam({x:0,y:0,w:244,d:210,r:10},7,P,8),'faint');
 poly(face('y',210,30,96,6,23),'iso-shade','data-shade="0"');poly(face('y',210,30,96,6,23),'iso-line','data-tone="mid"');poly(face('y',210,34,82,9,20),'iso-top');poly(face('y',210,34,82,9,20),'iso-line','data-tone="lo"');[0,1,2].forEach(i=>seg([38,210,17-i*3],[70-i*8,210,17-i*3]));drum('y',210,214,89,14.5,4);
 vents('x',244,120,14,7,12);
 // 立柱、導螺桿與馬達
 slab(40,18,24,24,28,24,3);screws(40,18,24,24,52,4,1.2);cyl(52,30,5,52,5,{},20);cyl(52,30,2.8,57,zA-57,{crease:'none'},18);for(let z=60;z<zA;z+=3)L(k.sideArc(52,30,2.8,z,P,8));
 slab(6,14,28,32,28,zA-28,3);seg([34,24,30],[34,24,zA]);seg([34,36,30],[34,36,zA]);
 slab(0,6,68,48,zA,34,5,{},.9);screws(0,6,68,48,zA+34,6);D([[68,14,zA+6],[68,46,zA+6],[68,14,zA+28],[68,46,zA+28]]);
 cyl(52,30,6,zA+34,4,{},24);cyl(52,30,2.8,zA+38,64,{crease:'none'},18);for(let z=zA+40;z<zA+100;z+=3)L(k.sideArc(52,30,2.8,z,P,8));
 slab(6,14,28,32,zA+34,66,3);seg([34,24,zA+36],[34,24,zA+98]);seg([34,36,zA+36],[34,36,zA+98]);slab(2,10,62,40,zA+100,8,4,{},.8);screws(2,10,62,40,zA+108,6);
 // 軌道與列印平台（沿 y 移動）
 for(const x of[104,186]){slab(x,16,9,184,28,5,1.5);seg([x+4.5,18,33],[x+4.5,198,33]);slab(x-3,8,15,8,28,12,1.5);slab(x-3,196,15,8,28,12,1.5)}
 slab(144,14,12,14,28,14,2);cyl(150,21,4,42,3,{},20);
 slab(94,62,112,86,34,5,3);for(const[x,y]of[[82,34],[218,34],[82,176],[218,176]]){cyl(x,y,2,39,5,{},14);cyl(x,y,6,37,4,{},24);L(k.knurl(x,y,6,37,41,24,P))}
 slab(68,20,164,170,44,5,5,{},1);slab(71,23,158,164,49,2,4,{tone:'hi'},.5);
 for(let i=1;i<5;i++){L(k.lineOnTop([71+i*31.6,23],[71+i*31.6,187],51,P),'faint');L(k.lineOnTop([71,23+i*32.8],[229,23+i*32.8],51,P),'faint')}screws(71,23,158,164,51,6,1.5);
 // 燈罩：逐層堆疊
 const cx=150,cy=112,n=24;o.push(`<path class="iso-halo" d="${k.haloOf({x:cx-54,y:cy-54,w:108,d:108,r:54},51,.1,P)}" style="filter:blur(5px)"/>`);
 for(let i=0;i<n;i++){const r=54-i*.72;cyl(cx,cy,r,51+i*2,2,{tone:'lo',crease:'none'},64)}const rt=54-(n-1)*.72,zt=51+n*2;
 L(k.ring(cx,cy,rt,zt,P,64),'mid');o.push(`<clipPath id="shade"><path d="${k.ring(cx,cy,rt-4,zt,P,64)}"/></clipPath><path d="${k.ring(cx,cy,rt-4,zt,P,64)}" class="iso-shade" data-shade="0"/><g clip-path="url(#shade)">${Array.from({length:22},(_,i)=>`<path class="iso-line" data-tone="lo" d="${k.ring(cx,cy,rt-4+i*.6,zt-i*2,P,64)}"/>`).join('')}</g>`);L(k.ring(cx,cy,rt-4,zt,P,64),'mid');
 // 懸臂與滑軌
 slab(68,22,168,18,zA+7,20,2);seg([70,40,zA+13],[236,40,zA+13]);seg([70,40,zA+21],[236,40,zA+21]);slab(232,18,10,26,zA+4,26,3);D([[242,24,zA+10],[242,38,zA+10],[242,24,zA+24],[242,38,zA+24]]);for(let x=78;x<228;x+=5)L(k.segment([x,30,zA+27],[x,x%25==3?35:33,zA+27],P));
 // 工具頭；噴嘴尖端在燈罩後緣
 const nx=150,ny=cy-rt+2;slab(nx-24,40,48,10,zA-6,42,3);slab(nx-20,50,40,34,zA+2,34,4,{tone:'hi'},.9);screws(nx-20,50,40,34,zA+36,5,1.3);
 drum('y',84,87,nx,zA+19,13);for(let i=0;i<7;i++){const a=i/7*6.283;seg([nx+3*Math.cos(a),87,zA+19+3*Math.sin(a)],[nx+11*Math.cos(a+.5),87,zA+19+11*Math.sin(a+.5)])}
 for(let i=0;i<4;i++)cyl(nx,ny,9,zA-3.6-i*4.4+2,2.4,{tone:'lo'},28);cyl(nx,ny,3,zA-17,3.5,{},16);slab(nx-11,ny-8,22,17,zA-27,10,1.5,{tone:'hi'});cyl(nx,ny,4.5,zA-31,4,{},6);cyl(nx,ny,2,zA-36,5,{},12);
 red([[nx,ny,zt+1],[nx,ny,zt]],4);
 // 線材與料盤
 const sx=74;drum('x',30,sx,30,zA+128,4);drum('x',sx,sx+4,30,zA+128,42);drum('x',sx+4,sx+30,30,zA+128,33,{lines:12,t:'lo'});drum('x',sx+30,sx+34,30,zA+128,42);{const c=(r)=>Array.from({length:36},(_,i)=>[sx+34,30+r*Math.cos(i/36*6.283),zA+128+r*Math.sin(i/36*6.283)]);poly(c(13),'iso-shade','data-shade="0"');poly(c(13),'iso-line','data-tone="mid"');poly(c(38),'iso-line','data-tone="faint"');D([0,1,2,3,4,5].map(i=>[sx+34,30+25*Math.cos(i*1.047),zA+128+25*Math.sin(i*1.047)]))}
 cyl(nx,62,4,zA+36,5,{},18);const a=xy([sx+20,62,zA+122]),b=xy([nx,62,zA+41]);o.push(`<path d="M${a}C${a[0]+20} ${a[1]+40} ${b[0]+6} ${b[1]-46} ${b}" class="mk"/>`);
 label([sx+34,50,zA+150],560,60,'料盤');label([55,30,zA-36],110,170,'導螺桿','end');label([nx+20,70,zA+24],520,150,'擠出機');label([nx+11,ny,zA-22],520,190,'加熱塊與噴嘴');label([222,150,51],560,300,'列印平台');
});

// ── 熱端剖面 ──（牆與噴頭的位置由 app.js 的 hotend() 驅動；1 mm = 15 單位）
fig('hotend',[[-101,0,0],[101,0,0],[-90,-62,0],[60,0,204],[-101,-34,204]],'FDM 熱端剖面動畫：齒輪推送線材，在加熱塊熔化後由噴嘴擠出，一層一層堆成薄牆',()=>{
 P.origin[0]-=62;
 slab(-90,-62,180,76,-10,10,4,{},1);for(let i=1;i<6;i++)L(k.lineOnTop([-90+i*30,-62],[-90+i*30,14],0,P),'faint');
 const a=xy([0,0,0]),v=[[1,0,0],[0,1,0],[0,0,1]].map(q=>xy(q).map((c,i)=>c-a[i])),n=t=>t.toFixed(4);
 o.push(`<g class="hw"></g><g class="hh" data-v="${[...a,...v.flat()].map(n)}">`);
 const plane=(x,z,body)=>{const c=xy([x,0,z]);return`<g transform="matrix(${[...v[0],...v[2],...c].map(n)})">${body}</g>`};
 const cir=(x,z,r,c,e='')=>poly(Array.from({length:32},(_,i)=>[x+r*Math.cos(i/32*6.283),0,z+r*Math.sin(i/32*6.283)]),c,e);
 wall([[-6,0],[6,0],[12,11],[-12,11]],-10,0);wall(rect(-14,11,28,7),-13,0);wall(rect(-30,18,58,26),-30,0);
 cir(18,31,6.5,'mf');cir(18,31,6.5,'mr');cir(18,31,2.5,'mr');cir(-20,31,3,'iso-shade','data-shade="0"');cir(-20,31,3,'iso-line','data-tone="mid"');
 wall(rect(-8,44,16,8),-7,0);for(let i=0;i<8;i++){wall(rect(-11,52+i*6.6,22,3.4),-12,0,'iso-top','lo');wall(rect(-26,55.4+i*6.6,52,3.2),-26,0)}
 wall(rect(-46,106,92,62),-34,0);for(const[x,z]of[[-40,112],[40,112],[-40,162],[40,162]])cir(x,z,1.6,'iso-line','data-tone="mid"');
 for(const s of[-1,1]){const t=24,d='M'+Array.from({length:t*4},(_,i)=>{const r=[16,16,13,13][i%4],w=(i/(t*4)+(s>0?.0208:0))*2*Math.PI;return`${(r*Math.cos(w)).toFixed(2)} ${(r*Math.sin(w)).toFixed(2)}`}).join('L')+'Z';
  o.push(plane(s*20.5,137,`<g class="hg" data-s="${s}"><path d="${d}" class="iso-shade" data-shade="1"/><path d="${d}M9 0A9 9 0 0 1 0 9M-9 0A9 9 0 0 1 0 -9" class="iso-line" data-tone="mid" vector-effect="non-scaling-stroke"/></g><circle r="5" class="iso-top"/><circle r="5" class="iso-line" data-tone="mid" vector-effect="non-scaling-stroke"/>`))}
 const g0=xy([0,0,62]),g1=xy([0,0,20]);o.push(`<linearGradient id="heat" gradientUnits="userSpaceOnUse" x1="${g0[0]}" y1="${g0[1]}" x2="${g1[0]}" y2="${g1[1]}"><stop offset="0" stop-color="#8b8b91"/><stop offset=".45" stop-color="#e39a4a"/><stop offset="1" stop-color="#e5484d"/></linearGradient>`);
 o.push(`<polygon points="${pp([[-5,0,182],[5,0,182],[5,0,13],[3,0,5],[3,0,0],[-3,0,0],[-3,0,5],[-5,0,13]])}" fill="url(#heat)"/>`);
 // 齒輪壓痕：讓線材的移動看得見
 o.push(plane(0,0,'<path class="hf" d="M0 137V66" fill="none" stroke="#3c3c42" stroke-opacity=".55" stroke-width="10" stroke-dasharray="1 6"/>')+'</g>');
 lab([36,0,140],480,70,'齒輪推送線材','h');lab([26,0,83],480,150,'散熱片：保持冷硬','h');lab([18,0,31],480,220,'加熱塊：熔化線材','h');lab([7,0,2],480,280,'噴嘴','h');lab([52,0,1.5],480,345,'已凝固的層');
},{az:62,el:24,pad:22});

// ── 雷切機 ──
fig('laser',[...k.boxCorners({x:0,y:0,w:290,d:210,r:0},-8,70)],'雷射切割機內部：光束由雷射管出發，經三面反射鏡到達雷射頭，向下切割板材',()=>{
 halo(0,0,290,210,-8);feet(0,0,290,210);slab(0,0,290,210,0,46,8,{},1.4);L(k.sideSeam({x:0,y:0,w:290,d:210,r:8},9,P,8),'faint');vents('x',290,130,22,14,11);
 poly(face('y',210,214,270,16,38),'iso-shade','data-shade="0"');poly(face('y',210,214,270,16,38),'iso-line','data-tone="mid"');poly(face('y',210,218,250,20,34),'iso-top');drum('y',210,215,261,27,5,{});
 recess(24,40,242,152,46,20,'iso-shade" data-shade="2',()=>{for(let i=0;i<=30;i++)seg([24+i*8,40,26],[24+i*8,192,26],'faint');for(let i=0;i<=19;i++)seg([24,40+i*8,26],[266,40+i*8,26],'faint')});
 // 板材；切線、橫樑與雷射頭的位置由 app.js 的 laser() 驅動。橫樑以 hx、hy 為靜止位置
 slab(52,62,186,112,32,4,1,{tone:'hi'},0);const hx=196,hy=112;
 o.push(`<g class="lc" data-v="${axes()}"></g>`);
 drum('x',40,44,18,62,8);drum('x',44,236,18,62,6.5,{lines:0});for(const x of[70,140,210])slab(x,9,8,18,46,9,1.5);drum('x',236,240,18,62,8);
 for(const x of[10,268]){slab(x,34,10,166,46,5,1.5);D([[x+5,42,51],[x+5,192,51]])}
 o.push('<g class="lon">');red([[240,18,62],[270,18,62]],1.8);o.push('</g>');slab(268,8,16,18,46,24,2);
 o.push('<path class="mr lon lb2" stroke-width="1.8"/><g class="lg">');
 slab(6,hy-26,20,28,51,8,2);slab(26,hy-24,238,14,52,8,1.5);seg([26,hy-10,56],[264,hy-10,56]);
 o.push('</g><path class="mr lon lb4" stroke-width="2.6"/><g class="lh">');
 slab(hx-14,hy-26,28,20,60,6,2);screws(hx-14,hy-26,28,20,66,4,1.2);
 cyl(hx,hy,2.4,41,5,{},12);cyl(hx,hy,5,45,5,{},20);cyl(hx,hy,7,49,6,{},24);slab(hx-9,hy-9,18,18,54,18,2,{tone:'hi'});screws(hx-9,hy-9,18,18,72,3.5,1);
 o.push('</g><path class="mr lon lb3" stroke-width="1.8"/><g class="lg">');slab(264,hy-26,22,36,51,20,2);screws(264,hy-26,22,36,71,4,1.2);
 o.push('</g><g class="lp"></g>');
 lab([140,18,69],170,70,'雷射管','','end');lab([276,18,70],520,110,'反射鏡 1');lab([276,hy,71],575,175,'反射鏡 2','g');lab([hx,hy,72],400,60,'反射鏡 3 與聚焦鏡','h');lab([60,168,36],80,300,'板材','','end');lab([40,186,26],150,372,'蜂巢平台','','end');
},{el:36,az:50});

// ── 光固化剖面 ──（沿 y=90 剖開；平台、零件、光與樹脂由 app.js 的 slaView() 驅動，平台底面靜止高度 100）
fig('sla',[...k.boxCorners({x:0,y:0,w:150,d:90,r:0},-8,62),[52,2,254],[98,18,254]],'光固化列印機剖面：下方螢幕透光，樹脂在離型膜上逐層固化，零件倒掛在平台下',()=>{
 const Y=90,R=(x,z,w,h)=>face('y',Y,x,x+w,z,z+h),sec=(x,z,w,h,t='mid')=>{poly(R(x,z,w,h),'iso-top');poly(R(x,z,w,h),'iso-line',`data-tone="${t}"`)};
 halo(0,0,150,90,-8);feet(0,0,150,90);slab(0,0,150,90,0,62,1,{},0);vents('x',150,46,22,16,7);
 poly(face('x',150,12,36,20,40),'iso-top');poly(face('x',150,12,36,20,40),'iso-line','data-tone="mid"');[0,1,2].forEach(i=>seg([150,33,35-i*5],[150,18+i*4,35-i*5]));
 sec(0,0,150,62);poly(R(7,7,136,47),'iso-shade','data-shade="0"');poly(R(7,7,136,47),'iso-line','data-tone="mid"');
 // 光源板、燈珠與散熱鰭片
 for(let i=0;i<15;i++)sec(33+i*6,7,2.4,6,'lo');sec(28,13,94,4);for(let i=0;i<10;i++)sec(32+i*9.3,17,3.6,2.6,'lo');sec(12,7,10,16,'lo');sec(128,7,10,22,'lo');
 // Z 軸
 slab(52,2,46,16,62,186,3);seg([62,18,66],[62,18,246]);seg([88,18,66],[88,18,246]);cyl(75,22,2.6,62,184,{crease:'none'},16);for(let z=66;z<244;z+=3)L(k.sideArc(75,22,2.6,z,P,8));slab(48,0,54,28,248,6,3,{},.8);screws(48,0,54,28,254,5);
 // 樹脂槽：左壁、後壁、右壁，底部是繃緊的離型膜
 slab(20,44,10,46,62,34,1,{},0);slab(30,44,90,6,62,34,1,{},0);slab(120,44,10,46,62,34,1,{},0);
 poly([[30,50,68],[30,50,96],[120,50,96],[120,50,68]],'iso-shade','data-shade="1"');poly([[30,50,68],[30,90,68],[30,90,96],[30,50,96]],'iso-shade','data-shade="0"');poly([[30,50,68],[120,50,68],[120,90,68],[30,90,68]],'iso-shade','data-shade="2"');seg([30,50,68],[30,50,96]);seg([30,50,96],[120,50,96],'mid');seg([30,50,96],[30,90,96],'mid');
 sec(20,62,10,34);sec(120,62,10,34);
 o.push(`<g class="sv" data-v="${axes()}"></g><g class="sp"></g><g class="sg">`);
 slab(46,20,58,22,126,30,3);screws(46,20,58,22,156,5,1.3);D([[104,24,132],[104,38,132],[104,24,150],[104,38,150]]);
 slab(38,52,74,38,100,9,1,{},0);sec(38,100,74,9,'hi');cyl(75,72,5,109,21,{},18);slab(62,30,26,54,130,12,3);screws(62,30,26,54,142,4,1.2);cyl(75,72,9,142,8,{tone:'hi'},28);L(k.knurl(75,72,9,142,150,30,P));
 o.push('</g>');
 lab([98,18,226],478,60,'Z 軸');lab([112,90,104],478,130,'成形平台','p');lab([97,90,60],478,185,'倒掛的零件','p');lab([116,90,80],478,245,'液態樹脂');lab([112,90,68],478,292,'離型膜');lab([106,90,64],478,339,'螢幕：決定哪裡透光');lab([33,90,18],150,392,'固化光源','','end');
},{az:60,el:24,pad:24});

// ── SLS ──
fig('sls',[...k.boxCorners({x:0,y:0,w:290,d:170,r:0},-8,60),[95,20,214]],'粉末燒結機內部：雷射掃描粉末表面，滾輪鋪上新的一層',()=>{
 halo(0,0,290,170,-8);feet(0,0,290,170);slab(0,0,290,170,0,60,8,{},1.4);L(k.sideSeam({x:0,y:0,w:290,d:170,r:8},9,P,8),'faint');vents('x',290,60,26,18,11);screws(0,0,290,170,60,10);
 const pow=(x,y,w,d,n)=>{const p=[];for(let i=0;i<n;i++)p.push([x+w*rnd(i*2+n),y+d*rnd(i*2+n+1),54]);D(p,'mid',.8)};
 slab(20,10,34,24,60,150,3);seg([54,18,62],[54,18,208]);seg([54,28,62],[54,28,208]);
 recess(26,38,130,112,60,6,'iso-top',()=>{pow(28,42,126,106,260);const s=[[58,64],[122,64],[122,84],[82,84],[82,124],[58,124]].map(([x,y])=>[x,y,54]);poly(s,'mf');red([...s,s[0]],1.6)});
 recess(182,38,86,112,60,6,'iso-top',()=>pow(184,42,82,106,190));
 for(const y of[32,152])slab(14,y,262,5,60,4,1);
 slab(162,28,18,10,64,18,2);drum('y',34,154,171,72,8,{lines:0});slab(162,152,18,8,64,18,2,{});
 slab(20,10,110,24,196,18,4,{},.9);screws(20,10,110,24,214,6);slab(74,34,40,44,186,30,4,{tone:'hi'},.9);screws(74,34,40,44,216,5,1.3);cyl(94,58,8,178,8,{},24);
 o.push(`<polygon points="${pp([[94,58,178],[100,84,54],[122,74,54]])}" class="mf"/>`);red([[94,58,178],[112,84,54]],2);
 label([114,60,204],420,70,'雷射掃描器');label([171,150,82],470,150,'鋪粉滾輪');label([240,110,54],560,215,'供粉區');label([40,70,54],200,150,'成形區','end');
},{el:38,az:52});

// ── 三軸 CNC ──（靜止姿勢：刀尖在工件上表面 z=77、口袋中心；工作台 .ct、口袋 .cp、主軸 .cs 由 app.js 驅動）
fig('cnc',[...k.boxCorners({x:0,y:0,w:260,d:220,r:0},-8,50),[130,30,256]],'三軸 CNC：主軸沿 X、Z 移動，工作台沿 Y 移動，分層銑出口袋',()=>{
 halo(0,0,260,220,-8);feet(0,0,260,220);slab(0,0,260,220,0,26,8,{},1.4);L(k.sideSeam({x:0,y:0,w:260,d:220,r:8},7,P,8),'faint');screws(0,0,260,220,26,10);
 for(const x of[66,182]){slab(x,10,12,202,26,7,2);seg([x+6,12,33],[x+6,210,33])}
 slab(8,24,30,44,26,150,3);D([[38,32,40],[38,60,40],[38,32,160],[38,60,160]]);
 // 工作台與 T 槽、工件、壓板
 o.push('<g class="ct">');slab(48,46,164,158,33,12,3,{},.9);for(let i=0;i<6;i++){const y=62+i*25;poly([[48,y,45],[212,y,45],[212,y+4,45],[48,y+4,45]],'iso-shade','data-shade="0"');seg([48,y,45],[212,y,45]);seg([48,y+4,45],[212,y+4,45])}
 slab(72,76,116,98,45,32,2,{tone:'hi'},0);o.push(`<g class="cp" data-v="${axes()}"></g>`);
 for(const[x,y]of[[62,126],[198,126]]){const l=x<100;slab(l?52:180,y-7,28,14,77,5,1.5);cyl(l?60:200,y,2.6,45,40,{},14);cyl(l?60:200,y,5,82,4,{},6)}
 o.push('</g>');
 // 前方立柱與橫樑
 slab(222,24,30,44,26,150,3);D([[252,32,40],[252,60,40],[252,32,160],[252,60,160]]);vents('x',252,38,34,80,4);
 slab(8,24,244,30,176,38,3,{},1);for(const z of[184,206])seg([8,54,z],[252,54,z]);for(let x=16;x<246;x+=5)L(k.segment([x,54,196],[x,54,x%25==16?191:193.5],P));
 const cx=130,cy=116,u=19;o.push('<g class="cs">');slab(cx-26,54,52,14,150+u,70,3);slab(cx-20,68,40,14,140+u,76,3);screws(cx-26,54,52,14,220+u,4,1.2);slab(cx-16,82,32,16,150+u,42,2);
 o.push('<g class="cu"></g>');cyl(cx,cy,8,100+u,8,{},20);cyl(cx,cy,12,108+u,22,{},32);L(k.knurl(cx,cy,12,110+u,120+u,30,P));cyl(cx,cy,18,130+u,74,{tone:'hi'},48);for(const z of[146,150,186,190])L(k.sideArc(cx,cy,18,z+u,P,40));cyl(cx,cy,14,204+u,10,{},36);for(let i=0;i<3;i++)L(k.ring(cx,cy,4+i*3.4,214+u,P,32));
 o.push('</g>');
 lab([210,54,200],490,50,'橫樑：主軸走 X');lab([cx+15,cy+4,190+u],104,96,'主軸：升降 Z','s','end');lab([cx+4,cy,108],70,190,'銑刀','s','end');lab([182,170,62],560,275,'工件','t');lab([206,196,40],520,350,'工作台：走 Y','t');
},{az:48,el:32});

// ── 六軸手臂 ──（底座與工件固定；手臂 .ra 與刀路 .rp 由 app.js 的 armView() 驅動）
fig('arm',[[-52,-46,0],[-52,46,0],[262,66,0],[262,-66,0],[0,0,238],[100,0,238]],'六軸機械手臂握著銑刀，沿拱形工件表面加工，工具垂直於表面',()=>{
 halo(-48,-44,96,88,0);slab(-48,-44,96,88,0,9,6,{},1.2);screws(-48,-44,96,88,9,8,2.2);
 // 工件桌
 halo(96,-64,160,128,0);for(const[x,y]of[[102,-58],[242,-58],[102,50],[242,50]])slab(x,y,8,8,0,14,1);slab(94,-66,164,132,14,6,3,{},.8);screws(94,-66,164,132,20,6,1.4);
 // 拱形工件：半徑 60、軸向 y、圓心 (175, 20)
 const A=(r,y,z=0)=>Array.from({length:49},(_,i)=>{const w=i/48*Math.PI;return[175+r*Math.cos(w),y,20+r*Math.sin(w)]}),a=A(60,-48),b=A(60,48);
 o.push(`<polygon points="${ps(hull([...a,...b].map(xy)))}" class="iso-shade" data-shade="2"/>`);
 for(let i=0;i<48;i++){const w=(i+.5)/48*180;if(w<128)poly([a[i],a[i+1],b[i+1],b[i]],w<22?'iso-shade':w<48?'iso-shade':w<112?'iso-top':'iso-shade',`data-shade="${w<22?0:w<48?2:3}"`)}
 poly(b,'iso-shade','data-shade="1"');for(let i=1;i<5;i++)o.push(`<polyline points="${pp(A(60-i*11,48))}" class="iso-line" data-tone="faint"/>`);
 o.push(`<polygon points="${ps(hull([...a,...b].map(xy)))}" class="iso-line" data-tone="mid"/>`);poly(b,'iso-line','data-tone="hi"');
 o.push(`<g class="rp" data-v="${axes()}"></g>`);cyl(0,0,36,9,10,{},48);cyl(0,0,31,19,40,{},48);L(k.sideArc(0,0,31,26,P,48));L(k.sideArc(0,0,31,52,P,48));
 o.push('<g class="ra"></g>');
 lab([22,22,40],88,330,'J1 基座旋轉','','end');lab([0,0,0],88,190,'J2 大臂','j2','end');lab([0,0,0],400,44,'J3 小臂','j3');lab([0,0,0],545,90,'J4–J6 腕部','w');lab([0,0,0],560,150,'工具','tool');lab([222,48,40],560,330,'工件');
},{az:66,el:24,pad:26});
writeFileSync('machines.js','// 由 machines.mjs 產生，請勿手動修改\nconst MACHINES='+JSON.stringify(out)+';\n');
// 樣式：把 kit 的深淺兩套變數合成 light-dark()
const css=k.ISO_CSS,vars=t=>Object.fromEntries([...t.matchAll(/--anatomy-([\w-]+):(#[0-9a-f]+)/g)].map(q=>[q[1],q[2]])),[dk,lt]=css.split('.iso[data-theme="light"]'),d0=vars(dk),l0=vars(lt.split('}')[0]);
writeFileSync('machines.css',`:root{${Object.keys(l0).map(n=>`--anatomy-${n}:light-dark(${l0[n]},${d0[n]})`).join(';')};--anatomy-paper:light-dark(#fff,#1b1b1b);--anatomy-weight:.7px;--anatomy-halo-opacity:.32}\n`+css.split('\n').filter(l=>/^\.iso-(svg|fill|solid|shade|top|halo|line|dots)/.test(l)&&!/data-(flow|pulse)/.test(l)).join('\n')+`
.mr{fill:none;stroke:var(--anatomy-red);stroke-linecap:round;stroke-linejoin:round}.mf{fill:var(--anatomy-red);fill-opacity:.25}.mt{fill:var(--anatomy-red);fill-opacity:.35;stroke:var(--anatomy-red)}.mk{fill:none;stroke:var(--anatomy-hi);stroke-width:1.2}.ml{stroke:var(--anatomy-mid);stroke-width:.8;fill:none}.md{fill:var(--anatomy-hi)}
`);
console.log(Object.entries(out).map(([n,s])=>n+' '+(s.length/1024|0)+'KB').join(', '));
