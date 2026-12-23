// 凸包與通用函式
const hull2=a=>{a=[...a].sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=l=>{const r=[];for(const p of l){while(r.length>1&&c(r.at(-2),r.at(-1),p)<=0)r.pop();r.push(p)}r.pop();return r};return[...h(a),...h([...a].reverse())]};
const cumul=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(...p[i].map((v,q)=>v-p[i-1][q])));return c};
// 沿折線走到長度 s
const along=(p,c,s)=>{let i=1;while(i<p.length-1&&c[i]<s)i++;const u=Math.min(1,Math.max(0,(s-c[i-1])/(c[i]-c[i-1]||1)));return{i,q:p[i].map((v,k)=>p[i-1][k]+(v-p[i-1][k])*u)}};
const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
// CNC 模型：60 × 40 mm 口袋（圖上放大 1.2 倍），分 3 層；d 為刀具直徑 mm
const MILL={n:3,h:20/3,top:77,pk:[94,100,72,48],up:25,memo:{},
  plan(d){if(this.memo[d])return this.memo[d];const[x,y,w,g]=this.pk,r=d*.6,ins=[];for(let i=r;i<g/2;i+=1.4*r)ins.push(i);if(g/2-ins.at(-1)>r)ins.push(g/2-.1);
    const p=ins.reverse().flatMap(i=>[[x+i,y+i],[x+w-i,y+i],[x+w-i,y+g-i],[x+i,y+g-i],[x+i,y+i]]),c=cumul(p),len=c.at(-1),cut=Math.min(7,Math.max(3,len/130)),one=.5+cut+.6,work=this.n*one-.6;
    return this.memo[d]={r,p,c,len,cut,one,work,total:work+.9+2.6+.9}},
  at(t,d){const m=this.plan(d),{p,c,len,cut,one,work,total}=m,z=k=>this.top-k*this.h;t=((t%total)+total)%total;const a=p[0],b=p.at(-1);
    if(t>=work){const r=t-work,u=smooth((r-3.5)/.9);return{...m,k:this.n-1,done:this.n,s:null,q:[b[0]+(a[0]-b[0])*u,b[1]+(a[1]-b[1])*u,z(this.n)+(this.top+this.up-z(this.n))*smooth(r/.9)],fade:1-u,ph:'end'}}
    const k=Math.min(this.n-1,Math.floor(t/one)),l=t-k*one;
    if(l<.5){const from=k?z(k)+5:this.top+this.up;return{...m,k,done:k,s:0,q:[...a,from+(z(k+1)-from)*smooth(l/.5)],fade:1,ph:'z'}}
    if(l<.5+cut){const s=(l-.5)/cut*len,{i,q}=along(p,c,s),dx=Math.abs(p[i][0]-p[i-1][0]),dy=Math.abs(p[i][1]-p[i-1][1]);return{...m,k,done:k,s,i,q:[...q,z(k+1)],fade:1,ph:dx>.01&&dy>.01?'xy':dx>.01?'x':'y'}}
    const u=smooth((l-.5-cut)/.6);return{...m,k,done:k+1,s:null,q:[b[0]+(a[0]-b[0])*u,b[1]+(a[1]-b[1])*u,z(k+1)+5*u],fade:1,ph:'back'}}};
function cncView(svg){const q=s=>svg.querySelector(s),cp=q('.cp'),cs=q('.cs'),ct=q('.ct'),cu=q('.cu'),v=cp.dataset.v.split(',').map(Number),S=stage(svg,cp.dataset.v),{pg}=S,[ox,oy,ax,ay,bx,by,cx,cy]=v,M=z=>`matrix(${ax} ${ay} ${bx} ${by} ${(ox+z*cx).toFixed(2)} ${(oy+z*cy).toFixed(2)})`,key=cp.id||'cn'+Math.random().toString(36).slice(2,7),[X,Y,W,H]=MILL.pk,nv='vector-effect:none',R0=[130,116,77];
  // 直立圓柱的側面與頂面
  const rod=(x,y,r,z0,z1,cls,ex='')=>{const c=z=>Array.from({length:24},(_,i)=>S.pt(x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),z).split(' ').map(Number));return`<path d="M${hull2([...c(z0),...c(z1)]).map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L')}Z" class="${cls}" ${ex}/>`};
  return(t=MILL.plan(6).total*.52,d=6)=>{const s=MILL.at(t,d),{r}=s,[x,y,z]=s.q,T=MILL.top,zk=k=>T-k*MILL.h,rr=`M${X+r} ${Y}H${X+W-r}A${r} ${r} 0 0 1 ${X+W} ${Y+r}V${Y+H-r}A${r} ${r} 0 0 1 ${X+W-r} ${Y+H}H${X+r}A${r} ${r} 0 0 1 ${X} ${Y+H-r}V${Y+r}A${r} ${r} 0 0 1 ${X+r} ${Y}Z`;
    const pl=(D,z,ex)=>`<path d="${D}" transform="${M(z)}" ${ex}/>`,sw=s.s===null?'':'M'+[...s.p.slice(0,s.i||1),[x,y]].map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L'),stroke=(col,w=2*r)=>`fill="none" stroke-width="${w.toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" style="${nv};stroke:${col}"`;
    const tip=Math.min(z,T),low=z<T?rod(x,y,r*.92,z,T,'mt'):'';let w=`<defs><clipPath id="${key}c">${pl(rr,T,'')}</clipPath><mask id="${key}m" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="430">${sw?pl(sw,zk(s.done),stroke('#fff')):''}</mask></defs>`,In='';
    if(s.done)In+=pl(rr,T,'class="iso-shade" data-shade="0"')+pg([[X,Y,T],[X,Y+H,T],[X,Y+H,zk(s.done)],[X,Y,zk(s.done)]],'iso-shade','data-shade="2"')+pl(rr,zk(s.done),'class="iso-top"')+pl(rr,zk(s.done),'class="iso-line" data-tone="mid"');
    if(sw){const a=zk(s.done);if(z<a)In+=pl(sw,a,stroke('var(--anatomy-mid)',2*r+1))+pl(sw,a,stroke('var(--anatomy-shade-0)'))+`<g mask="url(#${key}m)">${pl(sw,a-MILL.h,stroke('var(--anatomy-top)'))}${s.done?'':low}</g>`}
    if(s.done)In+=low;
    w+=s.done?`<g clip-path="url(#${key}c)">${In}</g>`+pl(rr,T,'class="iso-line" data-tone="hi"'):In;
    if(s.ph=='end'){const c=(a,b,i,j)=>`M${a+i*r} ${b}A${r} ${r} 0 0 ${i*j>0?0:1} ${a} ${b+j*r}L${a} ${b}Z`;w+=pl(c(X,Y,1,1)+c(X+W,Y,-1,1)+c(X,Y+H,1,-1)+c(X+W,Y+H,-1,-1),T,'class="mr" stroke-width="2.5" style="fill:var(--anatomy-red)"')}
    cp.innerHTML=w;cp.setAttribute('opacity',s.fade.toFixed(3));
    const dt=S.by(0,R0[1]-y,0),ds=S.by(x-R0[0],0,z-R0[2]),tr=v=>`translate(${v.map(c=>c.toFixed(2)).join(' ')})`,b=R0[2]+T-tip;ct.setAttribute('transform',tr(dt));cs.setAttribute('transform',tr(ds));
    // 露出工件上方的刀身，斜線表示旋轉
    let u=rod(R0[0],R0[1],r*.92,b,119,'mt');const ph=(t*2.2%1)*7;for(let q=b-2+ph%7;q<116;q+=7){const p=e=>S.pt(R0[0]+r*.65*e,R0[1]-r*.65*e,Math.min(119,Math.max(b,q+(e>0?5:0))));u+=`<path d="M${p(-1)}L${p(1)}" class="mr" stroke-width="1"/>`}cu.innerHTML=u;
    S.labels({s:ds,t:dt});const n=`第 ${s.k+1}／${MILL.n} 層：`;
    return s.ph=='end'?`完成：紅色內角銑不到，圓角半徑 ${(d/2).toFixed(1)} mm`:n+{z:'Z 向下刀',x:'X 向切削，主軸移動',y:'Y 向切削，工作台移動',xy:'X、Y 同時移動，換到外圈',back:'抬刀，回到起點'}[s.ph]}}
// 六軸手臂：腕心由 J1–J3 的反運動學求出，工具方向沿曲面法線
const ARM=(()=>{const a=14,h=88,L2=125,L3=135,tl=52,c=[175,20],R=60,V=62,rad=Math.PI/180,path=[];
  [-33,-11,11,33].forEach((y,n)=>{for(let i=0;i<=30;i++){const u=n%2?i/30:1-i/30;path.push([(48+u*78)*rad,y])}});
  const pos=([w,y])=>[c[0]+R*Math.cos(w),y,c[1]+R*Math.sin(w)],P3=path.map(pos),cum=cumul(P3),len=cum.at(-1),work=len/V,total=work+.8+1.6+1.8;
  const ik=(p,N,up=0)=>{const W=p.map((v,i)=>v+N[i]*(tl+up)),j1=Math.atan2(W[1],W[0]),u=Math.hypot(W[0],W[1])-a,v=W[2]-h,D=Math.hypot(u,v),e=Math.acos((L2*L2+D*D-L3*L3)/(2*L2*D)),j2=Math.atan2(v,u)+e,eu=a+L2*Math.cos(j2),ez=h+L2*Math.sin(j2),j3=Math.atan2(W[2]-ez,u+a-eu);return{W,j1,j2,j3,D,E:[eu,ez],u:u+a}};
  const at=t=>{t=((t%total)+total)%total;let w,up=0,s=len,phase='cut';const end=path.at(-1),st=path[0];
    if(t<work){s=t*V;w=along(path,cum,s).q}else{const r=t-work;up=34*smooth(r/.8);w=end;phase=r<2.4?'done':'back';if(r>2.4){const u=smooth((r-2.4)/1.8);w=end.map((v,i)=>v+(st[i]-v)*u);up=34*(1-smooth((r-3.4)/.8))}}
    const N=[Math.cos(w[0]),0,Math.sin(w[0])],p=pos(w);return{s,p,N,up,phase,tip:p.map((v,i)=>v+N[i]*up),...ik(p,N,up),fade:phase=='back'?1-smooth((t-work-2.4)/.8):1}};
  return{a,h,L2,L3,tl,P3,cum,len,work,total,at}})();
function armView(svg){const rp=svg.querySelector('.rp'),ra=svg.querySelector('.ra'),S=stage(svg,rp.dataset.v),v=rp.dataset.v.split(',').map(Number),[,,ax,ay,bx,by,cx,cy]=v,sub=(a,b)=>a.map((q,i)=>q-b[i]),add=(a,b,k=1)=>a.map((q,i)=>q+b[i]*k),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=Math.hypot(...a);return a.map(q=>q/l)};
  let V=unit(X([ax,bx,cx],[ay,by,cy]));if(V[2]<0)V=V.map(q=>-q);const px=Math.hypot(ax,bx,cx),scr=p=>S.pt(...p).split(' ').map(Number),d2=a=>'M'+a.map(p=>p.map(n=>n.toFixed(2)).join(' ')).join('L')+'Z';
  // 凸柱：多邊形 f 沿 e 拉伸；只畫朝向觀者的面，邊線用投影外輪廓
  const solid=(f,e,{tone='mid',cap='',red=0}={})=>{const g=f.map(p=>add(p,e)),mid=f.reduce((s,p)=>add(s,p,1/f.length),[0,0,0]),face=(p,n,c)=>{if(dot(n,V)<=0)return'';if(red)return S.pg(p,'',`fill="var(--anatomy-red)"`);const m=unit(n),k=Math.min(3,Math.max(0,Math.round(Math.atan2(m[1],m[0])/(Math.PI/2)*3)));return m[2]>.72||c?S.pg(p,'iso-top'):S.pg(p,'iso-shade',`data-shade="${m[2]>.35?3:k}"`)};
    let w=`<path d="${d2(hull2([...f,...g].map(scr)))}" class="iso-shade" data-shade="1"/>`;for(let i=0;i<f.length;i++){const a=f[i],b=f[(i+1)%f.length],m=add(a.map((q,j)=>(q+b[j])/2),mid,-1);let n=X(sub(b,a),e);if(dot(n,m)<0)n=n.map(q=>-q);w+=face([a,b,add(b,e),add(a,e)],n)}
    const near=dot(e,V)>0?g:f;w+=face(near,dot(e,V)>0?e:e.map(q=>-q),1);return w+`<path d="${d2(hull2([...f,...g].map(scr)))}" class="iso-line" data-tone="${tone}"/>`+S.pg(near,'iso-line','data-tone="mid"')};
  const ring=(c,n,r,N=28)=>{const u=unit(Math.abs(n[2])>.9?X(n,[0,1,0]):X(n,[0,0,1])),w=X(unit(n),u);return Array.from({length:N},(_,i)=>{const q=i/N*2*Math.PI;return c.map((v,j)=>v+r*(Math.cos(q)*u[j]+Math.sin(q)*w[j]))})};
  const base=ARM.at(ARM.total*.5);
  return(t=ARM.total*.5)=>{const s=ARM.at(t),c=Math.cos(s.j1),n=Math.sin(s.j1),nn=[-n,c,0],A=(u,z,o)=>[u*c-o*n,u*n+o*c,z],cir=(u,z,r)=>Array.from({length:24},(_,i)=>[u+r*Math.cos(i*Math.PI/12),z+r*Math.sin(i*Math.PI/12)]),plate=(pts,o0,o1,op)=>solid(hull2(pts).map(([u,z])=>A(u,z,o0)),nn.map(q=>q*(o1-o0)),op),Sh=[ARM.a,ARM.h],E=s.E,Wr=[s.u,s.W[2]],mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];
    // 刀路：走過的留細線，剛加工的用紅色
    const f=along(ARM.P3,ARM.cum,s.s),done=[...ARM.P3.slice(0,f.i),f.q],m=s.phase=='cut'?1:0;let far=0,hot='';for(let i=done.length-1;i>0&&far<60;i--){const l=Math.hypot(...sub(done[i],done[i-1]));if(m)hot+=`<path d="${S.line([done[i],done[i-1]])}" class="mr" stroke-width="3" opacity="${(1-far/60).toFixed(2)}"/>`;far+=l}
    rp.innerHTML=`<g opacity="${s.fade.toFixed(3)}"><path d="${S.line(ARM.P3)}" class="iso-line" data-tone="lo" stroke-dasharray="3 3"/><path d="${S.line(done)}" class="mk"/>${hot}</g>`;
    const ax2=s.N,at=k=>add(s.W,ax2,-k),rod=(r,a,b,op)=>solid(ring(at(a),ax2,r),ax2.map(q=>-q*(b-a)),op),wp=scr(s.W);let w='';
    w+=solid(ring([0,0,59],[0,0,1],28,36),[0,0,5])+plate([[-22,64],[34,64],...cir(...Sh,23)],-16,16);
    // 工具在腕部後方，先畫
    w+=rod(2.6,38,ARM.tl,{red:1})+rod(4.5,33,38)+rod(9,16,33)+rod(11,9,16);
    w+=plate([...cir(...mix(E,Wr,.12),15),...cir(...Wr,9)],-10,10)+plate(cir(...E,20),-16,16);
    w+=`<circle cx="${wp[0]}" cy="${wp[1]}" r="${(12.5*px).toFixed(2)}" class="iso-top"/><circle cx="${wp[0]}" cy="${wp[1]}" r="${(12.5*px).toFixed(2)}" class="iso-line" data-tone="hi"/>`+plate(cir(...Wr,5),11,14);
    w+=plate([...cir(...Sh,22),...cir(...E,17)],16,30,{tone:'hi'})+plate(cir(...Sh,13),30,35)+plate(cir(...E,10),30,35);
    for(const[u,z,r]of[[...Sh,8],[...E,6]])for(let i=0;i<6;i++){const p=scr(A(u+r*Math.cos(i*Math.PI/3+s.j2),z+r*Math.sin(i*Math.PI/3+s.j2),35));w+=`<circle cx="${p[0]}" cy="${p[1]}" r=".9" class="md"/>`}
    ra.innerHTML=w;const at0=S.pt(0,0,0).split(' ').map(Number),mv=p=>{const q=scr(p);return[q[0]-at0[0],q[1]-at0[1]]};
    S.labels({j2:mv(A(...mix(Sh,E,.45),30)),j3:mv(A(...mix(E,Wr,.45),10)),w:mv(add(s.W,V,8)),tool:mv(at(25))});
    const g=q=>(q*180/Math.PI).toFixed(0).replace('-','−')+'°';return`J1 ${g(s.j1)}、J2 ${g(s.j2)}、J3 ${g(s.j3-s.j2)}，${{cut:'工具垂直於曲面',done:'完成，工具退開',back:'回到起點'}[s.phase]}`}}
// 光固化模型：18 層（層厚放大），零件是下方控制項設定的空心球；holes 0–2
const SLA={n:18,h:4.5,film:68,level:86,R:36,cure:.6,lift:.4,low:.5,up:12,rise:1.3,drain:3,fade:.6,down:1.4,
  total(){return this.n*1.5+this.rise+this.drain+this.fade+this.down},
  at(t,holes=0){const{n,h,film,cure,lift,low,up}=this,E=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)},T=this.total();t=((t%T)+T)%T;const work=n*1.5,k=Math.min(n-1,Math.floor(t/1.5)),l=t<work?t-k*1.5:1.5+t-work,zb=film+(k+1)*h,last=k==n-1,r=t-(work-low),top=zb+34;
    let z=zb+up*E((l-cure)/lift);if(!last)z+=(h-up)*E((l-cure-lift)/low);else if(r>0)z=zb+up+(top-zb-up)*E(r/(this.rise+low));
    const end=work+this.rise+this.drain,gone=E((t-end)/this.fade),back=E((t-end-this.fade)/this.down);z+=(film+h-z)*back;
    return{k,l,z,light:Math.max(0,Math.min(1,l/.1,(cure-l)/.1)),cured:E(l/cure),phase:l<cure?0:l<cure+lift?1:2,out:last&&r>0,alpha:1-gone,back,
      flow:last&&holes?E(r/(holes>1?2.6:4.6)):0,hang:last?Math.max(0,Math.min(1,(r-1)/.5,(end-t)/.4)):0,t}},
  // 第 j 層（由平台往下數）的外半徑、內半徑；前兩層是底座與支撐
  ring(j,ri){const d=-(j+.5)*this.h+2*this.h+this.R;return j<2?null:{r:Math.sqrt(Math.max(0,this.R**2-d*d)),i:Math.abs(d)<ri?Math.sqrt(ri*ri-d*d):0,d}},
  solid(j,ri,holes){if(j==0)return[[-15,15]];if(j==1)return[[-11,-8],[8,11]];const{r,i,d}=this.ring(j,ri),g=Math.max(i,(d<0?holes>0:holes>1)?2.6:0);return g?[[-r,-g],[g,r]]:[[-r,r]]}};
function slaView(svg){const q=s=>svg.querySelector(s),sv=q('.sv'),sp=q('.sp'),sg=q('.sg'),S=stage(svg,sv.dataset.v),{line,pg}=S,X=75,Y=90,F=(a,b,z0,z1)=>[[X+a,Y,z0],[X+b,Y,z0],[X+b,Y,z1],[X+a,Y,z1]];
  sp.innerHTML='<g></g><g></g><g></g>';const[now,done,wet]=sp.children;let key='';
  const layer=(j,ri,holes)=>{const z1=-j*SLA.h,z0=z1-SLA.h,s=SLA.solid(j,ri,holes);let w='';
    if(j==1)w+=s.map(([a,b])=>pg([[X+b,Y,z0],[X+b,Y-3,z0],[X+b,Y-3,z1],[X+b,Y,z1]],'iso-shade','data-shade="0"')).join('');
    else{const r=s.at(-1)[1],arc=z=>Array.from({length:25},(_,i)=>[X+r*Math.cos(i/24*Math.PI),Y-r*Math.sin(i/24*Math.PI),z]),A=arc(z1);w+=pg([...A,...arc(z0).reverse()],'iso-shade','data-shade="0"')+pg(A,'iso-shade','data-shade="3"')+`<path d="${line(A)}" class="iso-line" data-tone="lo"/>`;
      if(s.length>1)w+=pg(F(s[0][1],s[1][0],z0,z1),'iso-shade','data-shade="0"')}
    return w+s.map(([a,b])=>pg(F(a,b,z0,z1),'iso-top')+pg(F(a,b,z0,z1),'iso-line','data-tone="mid"')).join('')};
  const red=(j,ri,holes,o)=>o<.01?'':SLA.solid(j,ri,holes).map(([a,b])=>pg(F(a,b,-(j+1)*SLA.h,-j*SLA.h),'',`fill="var(--anatomy-red)" opacity="${o.toFixed(3)}"`)).join('');
  return(t=SLA.total()*.55,d=50,wall=2,holes=2)=>{const s=SLA.at(t,holes),ri=Math.max(0,SLA.R*(1-wall/(d/2))),{h,film,level,n}=SLA,k=s.k,bot=s.z-(k+1)*h;
    // 樹脂、光源與遮光螢幕
    let w=pg([[30,50,level],[120,50,level],[120,Y,level],[30,Y,level]],'mf')+pg(F(-45,45,film,level),'mf')+`<path d="${line([[30,50,level],[30,Y,level],[120,Y,level]])}" class="mr" stroke-width=".8"/><path d="${line([[30,Y,film],[120,Y,film]])}" class="iso-line" data-tone="hi"/>`;
    w+=pg(F(-45,45,62,66),'','fill="var(--anatomy-mid)"');if(s.light){w+=pg(F(-45,45,19.6,62),'',`fill="var(--anatomy-red)" opacity="${(.2*s.light).toFixed(3)}"`)+SLA.solid(k,ri,holes).map(([a,b])=>pg(F(a,b,62,film),'',`fill="var(--anatomy-red)" opacity="${s.light.toFixed(3)}"`)).join('')}
    // 排出的樹脂與滴落
    const drop=[];if(s.flow>0&&s.flow<1&&bot>level)drop.push(`<path d="${line([[X,Y,bot+3],[X,Y,level]])}" class="mr" stroke-width="${holes>1?2.6:1.4}" opacity="${Math.min(1,s.flow*12,(1-s.flow)*8).toFixed(3)}"/>`);
    if(s.hang>0&&bot>level+4)for(const[x,o]of[[-7,0],[6,.45]]){const u=(s.t/.9+o)%1,z=bot+1.5-(bot-level)*u*u,c=S.pt(X+x,Y,z).split(' ');drop.push(`<circle cx="${c[0]}" cy="${c[1]}" r="1.8" fill="var(--anatomy-red)" opacity="${(s.hang*Math.min(1,u*6,(1-u)*6)).toFixed(3)}"/>`)}
    sv.innerHTML=w+drop.join('');
    const nk=[k,ri,holes].join();if(nk!==key){key=nk;let v='';for(let j=k-1;j>=0;j--)v+=layer(j,ri,holes);done.innerHTML=v;now.innerHTML=layer(k,ri,holes)}
    now.setAttribute('opacity',s.cured.toFixed(3));
    // 空腔裡的液態樹脂：沒有上方進氣孔時會被吸在杯內；兩孔時與槽內液面齊平
    const base=-(2*h+SLA.R)-ri,full=holes>1?Math.min(2*ri,Math.max(0,level-s.z-base)):2*ri,rest=[2*ri,.9*ri,0][holes],start=holes>1&&s.out?Math.min(2*ri,level-film-(SLA.R-ri)):full,lv=base+(s.out||s.back?start+(rest-start)*(s.back?1:s.flow):full);let c='';
    for(let j=2;j<=k;j++){const g=SLA.ring(j,ri).i,z0=-(j+1)*h,z1=Math.min(-j*h,lv);if(g&&z1>z0)c+=line(F(-g,g,z0,z1))+'Z'}
    wet.innerHTML=(c?`<path d="${c}" fill="var(--anatomy-red)" opacity="${(.55*(k==n-1?1:s.cured)).toFixed(3)}"/>`:'')+red(k,ri,holes,s.l<SLA.cure?s.cured:Math.exp(-(s.l-SLA.cure)*2.5))+(k?red(k-1,ri,holes,Math.exp(-(s.l+.9)*2.5)):'');
    const e=S.by(0,0,s.z),f=S.by(0,0,s.z-100),tr=v=>`translate(${v.map(c=>c.toFixed(2)).join(' ')})`;sp.setAttribute('transform',tr(e));sp.setAttribute('opacity',s.alpha.toFixed(3));sg.setAttribute('transform',tr(f));S.labels({p:f});S.L[2].g.setAttribute('opacity',(s.alpha*Math.min(1,Math.max(0,(k+s.cured-8)))).toFixed(3));
    return s.back||s.alpha<1?'取下零件，準備下一次列印':s.out?(s.hang?['列印完成：樹脂封在空腔裡','列印完成：只有一孔，樹脂排不乾淨','列印完成：樹脂排出，空腔清空'][holes]:'列印完成，平台升起'):`第 ${k+1}／${n} 層：${['曝光固化','抬升，與離型膜剝離','降回，樹脂補入'][s.phase]}`}}
// 由 E1、E2 產生條目，組成目錄、連結與換頁
const CH=['形狀的語言','建模方法','從模型到檔案','雷射加工','CNC 加工','加法製造','機械手臂','成形與組裝','分析','驗證'],CHE=['Geometry','Modelling','Files','Laser','CNC','Additive','Robotics','Assembly','Analysis','Checking'];
const OLD={curvature:[0,'高斯曲率與可展性','這個曲面能攤平嗎？'],layer:[5,'切層與層高','為什麼會有階梯紋？'],joint:[7,'板材接榫','為什麼插不進去？']};
const ENT=Object.fromEntries([...E1,...E2,...E3].map(e=>[e.id,e]));
const ORDER='repr cont curvature water sweep flow panel unit mesh layers fit kerf laser safe cnc feeds scallop hold three layer over orient resin smooth flaw paint silmold inject leather woodbend robot rproc tcp hotwire rsafe unroll joint waffle anload anfem anwall andraft antip ansun stack'.split(' ');
const INFO=Object.fromEntries(ORDER.map(i=>[i,OLD[i]||[ENT[i].ch,ENT[i].t,ENT[i].qs]]));
const ID=Object.fromEntries(ORDER.map(i=>[INFO[i][1],i]));
const main=document.querySelector('main'),svgO=(id,al)=>`<svg id="${id}" viewBox="0 0 420 330" role="img" aria-label="${al}"></svg>`;
for(const e of Object.values(ENT)){
  const st={},i=k=>e.id+'-'+k,ctl=e.ctl.map(c=>Array.isArray(c[2])
    ?`<fieldset><legend>${c[1]}</legend>${c[2].map((o,n)=>`<label for="${i(c[0])+n}"><input type="radio" name="${i(c[0])}" id="${i(c[0])+n}" data-v="${n}"${n==c[3]?' checked':''}>${o}</label>`).join('')}</fieldset>`
    :`<label for="${i(c[0])}">${c[1]}<output id="${i(c[0])}-o"></output><input type="range" id="${i(c[0])}" min="${c[2]}" max="${c[3]}" step="${c[4]}" value="${c[5]}"></label>`).join('');
  e.ctl.forEach(c=>st[c[0]]=Array.isArray(c[2])?c[3]:c[5]);
  const def={...st},a=document.createElement('article');a.id=e.id;if(e.hero)a.className='hs';
  a.innerHTML=`<div class="band"><div class="in head"><div><p class="ch">${CH[e.ch]}</p><h2>${e.t}<span>${e.en}</span></h2></div><p>${e.def}</p></div></div>
<div class="stage band"><div class="in">${e.hero?`<figure class="hero"><div class="scroll" id="${i('hero')}"></div><figcaption>${e.hc}</figcaption></figure>`:''}
<div class="figs">${['a','b'].map((k,n)=>`<figure>${svgO(i(k+'-fig'),e.cap[n])}<figcaption>${e.cap[n]}</figcaption></figure>`).join('')}</div><div class="ctl">${ctl}</div>
<dl class="read">${e.rl.map((l,n)=>`<div><dt>${l}</dt><dd id="${i('r'+n)}"></dd></div>`).join('')}</dl><p class="say" id="${i('say')}" aria-live="polite"></p></div></div>
<div class="band"><div class="in"><div class="trio">${e.trio.map(([v,t,s,g],n)=>{const tag=v?'button':'div';return`<${tag} class="tc" data-n="${n}"><svg viewBox="0 0 420 330" aria-hidden="true">${(g||e.draw({...def,...v})[e.th||'a']).replace(/<text[\s\S]*?<\/text>/g,'').replace(/(id="|url\(#)([\w-]+)/g,'$1$2t'+n)}</svg><div><b>${t}</b><span>${s}</span></div></${tag}>`}).join('')}</div>
<div class="cols"><section><h3>${e.kh}</h3><ul>${e.key.map(x=>`<li>${x}</li>`).join('')}</ul></section><section><h3>常見錯誤</h3><ul>${e.err.map(([b,x])=>`<li><b>${b}</b>${x}</li>`).join('')}</ul></section>
<section><h3>三系怎麼用</h3><dl class="use">${['工業設計','室內設計','建築'].map((d,n)=>`<dt>${d}</dt><dd>${e.use[n]}</dd>`).join('')}</dl></section></div>
<div class="foot"><div><b>可用工具</b>　${e.tool}</div><div><b>相關條目</b>　<span class="lk">${e.link.replaceAll('|','、')}</span></div><details><summary>課堂提問：${e.q}</summary>${e.a}</details></div></div></div>`;
  main.append(a);
  let hero='';const draw=()=>{const o=e.draw(st);$(i('a-fig')).innerHTML=o.a;$(i('b-fig')).innerHTML=o.b;o.r.forEach((t,n)=>$(i('r'+n)).textContent=t);$(i('say')).textContent=o.s;const h=o.hero||e.hero;if(h&&h!==hero){$(i('hero')).innerHTML=machine(hero=h);const v={sla:slaView,cnc:cncView,arm:armView}[h];if(v)v($(i('hero')).firstElementChild)()}for(const c of e.ctl)if(!Array.isArray(c[2]))$(i(c[0])+'-o').textContent=c[5+1](st[c[0]])};
  a.addEventListener('input',ev=>{const t=ev.target,k=(t.type=='radio'?t.name:t.id).slice(e.id.length+1);if(!(k in st))return;st[k]=t.type=='radio'?+t.dataset.v:+t.value;draw()});
  a.querySelectorAll('button.tc').forEach(b=>b.onclick=()=>{const v={...def,...e.trio[b.dataset.n][0]};for(const k in v){const r=$(i(k)+v[k]),x=r&&r.type=='radio'?r:$(i(k));if(x.type=='radio')x.checked=true;else x.value=v[k];st[k]=v[k];x.dispatchEvent(new Event('input',{bubbles:true}))}$(i('a-fig')).scrollIntoView({block:'center'})});
  draw();
}
// 依章節排序、加上條目連結
ORDER.forEach(id=>{const a=$(id);main.append(a);
  a.querySelectorAll('.lk').forEach(l=>{let h=l.textContent;const hit=Object.keys(ID).filter(t=>h.includes(t)).sort((x,y)=>y.length-x.length);hit.forEach((t,m)=>h=h.replace(t,`\u0001${m}\u0002`));l.innerHTML=h.replace(/\u0001(\d+)\u0002/g,(_,m)=>`<a href="#${ID[hit[m]]}">${hit[m]}</a>`)});
});
document.querySelectorAll('[data-m]').forEach(d=>d.innerHTML=machine(d.dataset.m));
$('cv').innerHTML=machine('fdm');
// 熱端動畫：畫面只由時間 t 與層高 h 決定。長度單位 1 mm = 15
const HOT={len:120,v:75,rise:.3,hold:1.4,back:1.1,wall:1.6,
  at(t,h){const n=Math.ceil(this.wall/h-1e-9),pass=(this.len-6)/this.v,one=pass+this.rise,work=n*one,total=work+this.hold+this.back,X=this.len/2-3,H=h*15,ease=u=>u*u*(3-2*u);
    t=((t%total)+total)%total;const k=Math.min(n-1,Math.floor(t/one)),s=t<work?t-k*one:one,d=k%2?-1:1,run=Math.min(s,pass),lift=k<n-1?ease(Math.min(1,Math.max(0,s-pass)/this.rise)):0;
    const b=t>work+this.hold?ease((t-work-this.hold)/this.back):0,x=d*(-X+run*this.v),z=(k+1+lift)*H;
    return{n,k,d,H,total,x:x+(-X-x)*b,z:z+(H-z)*b,bead:x+3*d,idle:t-k*one-run,fed:(k*pass+run)*h*75,fade:1-b,pass}}};
// 共用播放控制：可見時才動，尊重減少動態效果；o.draw(t) 回傳狀態文字，o.total() 回傳一輪秒數
function player(box,id,o,extra=''){
  const svg=box.firstElementChild,still=matchMedia('(prefers-reduced-motion:reduce)');let t=0,on=!still.matches,seen=false,last=0,raf=0;
  box.insertAdjacentHTML('afterend',`<div class="play"><button type="button" id="${id}play"></button><label for="${id}pos">動畫進度<input type="range" id="${id}pos" min="0" max="1" step="0.001" value="0"></label><output id="${id}out"></output>${extra}</div>`);
  const draw=()=>{$(id+'out').textContent=o.draw(t);$(id+'pos').value=t%o.total()/o.total();$(id+'play').textContent=on?'暫停':'播放'};
  const tick=now=>{raf=0;if(!on||!seen||document.hidden)return;t+=Math.min(.05,Math.max(0,now-last)/1000);last=now;draw();raf=requestAnimationFrame(tick)};
  const go=()=>{if(on&&seen&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}},pose=()=>{t=o.total()*o.pose;draw()};
  $(id+'play').onclick=()=>{on=!on;draw();go()};$(id+'pos').oninput=e=>{on=false;t=+e.target.value*o.total()*.9999;draw()};
  new IntersectionObserver(es=>{seen=es.at(-1).isIntersecting;go()}).observe(svg);document.addEventListener('visibilitychange',go);addEventListener('beforeprint',pose);pose();
  return{draw,scale:r=>{t*=r},seek:u=>{t=u*o.total();draw();go()}};
}
// 讀出圖中的座標軸，並讓標籤引線跟著零件
function stage(svg,v){const[ox,oy,ax,ay,bx,by,cx,cy]=v.split(',').map(Number),L=[...svg.querySelectorAll('.hl')].map(g=>({g,p:g.dataset.q.split(',').map(Number),path:g.querySelector('path'),dot:g.querySelector('circle'),end:g.querySelector('path').getAttribute('d').split('L')[1]}));
  const pt=(x,y,z)=>[ox+x*ax+y*bx+z*cx,oy+x*ay+y*by+z*cy].map(c=>c.toFixed(2)).join(' '),line=p=>'M'+p.map(r=>pt(...r)).join('L');
  return{pt,line,by:(x,y,z)=>[x*ax+y*bx+z*cx,x*ay+y*by+z*cy],pg:(p,c,e='')=>`<path d="${line(p)}Z" class="${c}" ${e}/>`,
    labels:mv=>{for(const l of L){const[dx,dy]=mv[l.g.dataset.mv]||[0,0],x=(l.p[0]+dx).toFixed(2),y=(l.p[1]+dy).toFixed(2);l.path.setAttribute('d',`M${x} ${y}L${l.end}`);l.dot.setAttribute('cx',x);l.dot.setAttribute('cy',y)}},L}}
(()=>{const box=document.querySelector('[data-m=hotend]'),svg=box.firstElementChild,q=s=>svg.querySelector(s),hh=q('.hh'),hw=q('.hw'),S=stage(svg,hh.dataset.v),{pt,pg}=S,E=HOT.len/2;let h=.2;
  const slab=(x0,x1,z0,z1)=>[[[[x0,-3,z1],[x1,-3,z1],[x1,0,z1],[x0,0,z1]],1],[[[x1,0,z0],[x1,-3,z0],[x1,-3,z1],[x1,0,z1]],0],[[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],3]].map(([p,s])=>pg(p,'iso-shade',`data-shade="${s}"`)+pg(p,'iso-line','data-tone="mid"')).join('');
  // 剛擠出的料由紅轉橘再冷卻；漸層跟著擠出端走
  const hot=(id,end,d,x0,x1,z0,z1,o)=>{const g=pt(end,0,z0).split(' '),f=pt(end-d*HOT.len,0,z0).split(' ');return`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g[0]}" y1="${g[1]}" x2="${f[0]}" y2="${f[1]}">${[0,.08,.18,.32,.5,.75,1].map(u=>`<stop offset="${u}" stop-color="${u<.15?'#e5484d':'#e39a4a'}" stop-opacity="${u==1?0:Math.exp(-u*3.6).toFixed(3)}"/>`).join('')}</linearGradient>`+pg([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],'',`fill="url(#${id})" opacity="${o.toFixed(3)}"`)};
  const draw=t=>{const s=HOT.at(t,h),[dx,dy]=S.by(s.x,0,s.z);let w='';
    for(let i=0;i<s.k;i++)w+=slab(-E,E,i*s.H,(i+1)*s.H);
    if(s.k){const d=-s.d;w+=hot('hotA',E*d,d,-E,E,(s.k-1)*s.H,s.k*s.H,Math.exp(-(s.idle+(s.bead+E*s.d)*s.d/HOT.v+HOT.rise)*2.25))}
    const a=s.d>0?-E:s.bead,b=s.d>0?s.bead:E;w+=slab(a,b,s.k*s.H,(s.k+1)*s.H)+hot('hotB',s.bead,s.d,a,b,s.k*s.H,(s.k+1)*s.H,Math.exp(-s.idle*2.25));
    hw.innerHTML=w;hw.setAttribute('opacity',s.fade.toFixed(3));hh.setAttribute('transform',`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    svg.querySelectorAll('.hg').forEach(g=>g.setAttribute('transform',`rotate(${(g.dataset.s*s.fed/14.5*57.296).toFixed(2)})`));q('.hf').setAttribute('stroke-dashoffset',(-s.fed%7).toFixed(2));
    S.labels({h:[dx,dy]});S.L.at(-1).g.setAttribute('opacity',s.k?s.fade:0);
    return`${$('pf').checked?'':'僅示範 FDM，'}層高 ${h.toFixed(2)} mm，第 ${s.k+1}／${s.n} 層`};
  const pl=player(box,'h',{draw,total:()=>HOT.at(0,h).total,pose:.56});
  // 換層高時保留進度比例；等本頁的層高拉桿先更新範圍
  const sync=()=>requestAnimationFrame(()=>{const n=+$('lh').value;if($('pf').checked&&n!==h){const was=HOT.at(0,h).total;h=n;pl.scale(HOT.at(0,h).total/was)}pl.draw()});
  for(const i of['pf','ps','lh'])$(i).addEventListener('input',sync);$('ltrio').addEventListener('click',sync)})();
// 雷切動畫：路徑在板面座標；order 0 先內孔、1 先外框
const LAS=(()=>{const arc=(x,y,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{const w=a+(b-a)*i/n;return[x+r*Math.cos(w),y+r*Math.sin(w)]}),Q=Math.PI/2,box=(x,y,w,d,r)=>{const p=[...arc(x+w-r,y+r,r,-Q,0,6),...arc(x+w-r,y+d-r,r,0,Q,6),...arc(x+r,y+d-r,r,Q,2*Q,6),...arc(x+r,y+r,r,2*Q,3*Q,6)];return[...p,p[0]]};
  const path=(name,p)=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{name,p,c,len:c.at(-1)}};
  const P=[path('內孔',arc(120,118,20,-Q,3*Q,48)),path('內孔',box(154,92,9,52,1)),path('內孔',box(178,92,9,52,1)),path('外框',box(84,76,120,84,9))],home=[226,68],V=60,ease=u=>u*u*(3-2*u),mid=[144,118];
  // 走到長度 s 為止的折線
  const upto=(k,s)=>{const{p,c}=P[k];let i=1;while(i<p.length-1&&c[i]<s)i++;const u=Math.min(1,Math.max(0,(s-c[i-1])/(c[i]-c[i-1])));return[...p.slice(0,i),[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]]};
  const plan=[[0,1,2,3],[3,0,1,2]].map(o=>{const s=[];let at=home;const go=q=>{s.push({a:at,b:q,T:.35+Math.hypot(q[0]-at[0],q[1]-at[1])/170});at=q};for(const k of o){go(P[k].p[0]);s.push({k,T:P[k].len/V});at=P[k].p.at(-1)}go(home);let t=0;for(const x of s){x.t=t;t+=x.T}return{s,work:t}});
  const LIFT=.9,HOLD=2.6,FADE=.8;
  // 外框先切斷時，零件鬆脫後的偏移（示意）
  const loose=u=>([x,y])=>{const w=.07*u,c=Math.cos(w),n=Math.sin(w),a=x-mid[0],b=y-mid[1];return[mid[0]+a*c-b*n+7*u,mid[1]+a*n+b*c+5*u]};
  const at=(t,o)=>{const{s,work}=plan[o],total=work+LIFT+HOLD+FADE;t=((t%total)+total)%total;const i=s.findLastIndex(x=>x.t<=t),x=s[i],l=Math.min(t-x.t,x.T),done=s.slice(0,i).filter(y=>y.k!==undefined).map(y=>y.k);let head,cut=null,on=0;
    if(x.k===undefined){const u=ease(l/x.T);head=[x.a[0]+(x.b[0]-x.a[0])*u,x.a[1]+(x.b[1]-x.a[1])*u]}else{const s=l*V;cut={k:x.k,s};head=upto(x.k,s).at(-1);on=Math.min(1,l/.12,(x.T-l)/.12)}
    const e=s.find(y=>y.k===3),after=t-e.t-e.T,r=t-work;
    return{total,work,head,cut,on,done,free:after>0,slip:o&&after>0?ease(Math.min(1,after/.5)):0,lift:ease(Math.min(1,Math.max(0,r/LIFT))),fade:1-ease(Math.min(1,Math.max(0,(r-LIFT-HOLD)/FADE))),since:k=>{const y=s.find(z=>z.k===k);return t-y.t-y.T}}};
  return{P,upto,at,loose,V}})();
(()=>{const box=$('laser-hero'),svg=box.firstElementChild,all=s=>svg.querySelectorAll(s),lc=svg.querySelector('.lc'),lp=svg.querySelector('.lp'),S=stage(svg,lc.dataset.v),{line,pg}=S,on3=(p,z)=>p.map(([x,y])=>[x,y,z]);let order=0;
  const part=(s,z,o)=>{const f=LAS.loose(s.slip),out=on3(LAS.P[3].p.map(f),z),c=o?1:0;let w='';
    if(z>36.5){const low=on3(LAS.P[3].p.map(f),z-4);for(let i=1;i<out.length;i++)w+=pg([out[i-1],out[i],low[i],low[i-1]],'iso-shade','data-shade="1"');w+=pg(low,'iso-line','data-tone="mid"')}
    w+=pg(out,'iso-top')+pg(out,'iso-line','data-tone="hi"');return w};
  const hole=(k,z,a)=>pg(on3(LAS.P[k].p,z),'iso-shade',`data-shade="0" opacity="${a.toFixed(3)}"`)+pg(on3(LAS.P[k].p,z),'iso-line',`data-tone="hi"`);
  const draw=t=>{const s=LAS.at(t,order),z=36+34*s.lift,[hx,hy]=s.head,g=S.by(0,hy-112,0),h=S.by(hx-196,hy-112,0),tr=(q,d)=>all(q).forEach(e=>e.setAttribute('transform',`translate(${d[0].toFixed(2)} ${d[1].toFixed(2)})`));
    const holes=Z=>s.done.filter(k=>k<3).map(k=>hole(k,Z,Math.min(1,s.since(k)/.3))).join(''),
      want=Z=>s.slip?[0,1,2].map(k=>`<path d="${line(on3(LAS.P[k].p.map(LAS.loose(s.slip)),Z))}" class="mk" stroke-dasharray="3 3" opacity="${s.slip.toFixed(3)}"/>`).join(''):'';
    let w=s.free?pg(on3(LAS.P[3].p,36),'iso-shade','data-shade="0"')+pg(on3(LAS.P[3].p,36),'iso-line','data-tone="hi"'):'',up='';
    const piece=Z=>(s.free?part(s,Z,order):'')+holes(Z)+want(Z);if(s.lift>0)up=piece(z);else w+=piece(36);
    if(s.cut){const{k}=s.cut,p=LAS.upto(k,s.cut.s);w+=`<path d="${line(on3(p,36))}" class="mk"/>`;
      // 剛切過的邊緣仍熱，紅色隨距離變淡
      let far=0;for(let i=p.length-1;i>0&&far<46;i--){const q=p[i],r=p[i-1],d=Math.hypot(q[0]-r[0],q[1]-r[1]),n=Math.max(1,Math.ceil(d/5));for(let j=0;j<n&&far<46;j++){const m=u=>[q[0]+(r[0]-q[0])*u,q[1]+(r[1]-q[1])*u,36];w+=`<path d="${line([m(j/n),m((j+1)/n)])}" class="mr" stroke-width="2.4" opacity="${(s.on*(1-far/46)).toFixed(2)}"/>`;far+=d/n}}
      const[cx,cy]=S.pt(hx,hy,36).split(' ');w+=`<circle cx="${cx}" cy="${cy}" r="7" class="mf" opacity="${s.on.toFixed(2)}"/>`}
    lc.innerHTML=w;lc.setAttribute('opacity',s.fade.toFixed(3));lp.innerHTML=up;lp.setAttribute('opacity',s.fade.toFixed(3));
    tr('.lg',g);tr('.lh',h);svg.querySelector('.lb2').setAttribute('d',line([[276,26,62],[276,hy-24,62]]));svg.querySelector('.lb3').setAttribute('d',line([[264,hy,62],[hx+9,hy,62]]));svg.querySelector('.lb4').setAttribute('d',line([[hx,hy,43],[hx,hy,36]]));
    all('.lon').forEach(e=>e.setAttribute('opacity',s.on.toFixed(3)));S.labels({g,h});
    return s.cut?`切穿${LAS.P[s.cut.k].name}，雷射開啟`:s.lift?(order?'零件已位移，孔偏了':'取出零件，孔位正確'):'移動中，雷射關閉'};
  const pl=player(box,'l',{draw,total:()=>LAS.at(0,order).total,pose:.6},'<fieldset><legend>切割順序</legend><label for="lord0"><input type="radio" name="lorder" id="lord0" checked>先切內孔</label><label for="lord1"><input type="radio" name="lorder" id="lord1">先切外框</label></fieldset>');
  for(const i of['lord0','lord1'])$(i).addEventListener('input',()=>{const n=$('lord1').checked?1:0;if(n===order)return;order=n;$('lpos').value=0;pl.scale(0);pl.draw()})})();
// 分類頁、頁籤、側邊清單與搜尋；沒有指定時顯示第一類
const EN=i=>$(i).querySelector('.head h2 span').textContent,USED=CH.map((c,n)=>[c,n,ORDER.filter(i=>INFO[i][0]==n)]).filter(c=>c[2].length);
$('tocg').innerHTML=USED.map(([c,n,l])=>`<section data-c="${n}"><h2>${c}<small>${CHE[n]}</small></h2><div class="ig">${l.map(i=>`<a href="#${i}" data-i="${i}"><svg viewBox="0 0 420 330" aria-hidden="true"></svg><span><b>${INFO[i][1]}</b><small>${EN(i)}</small><span>${INFO[i][2]}</span></span></a>`).join('')}</div></section>`).join('');
$('tabs').innerHTML=USED.map(([c,n])=>`<a href="#ch-${n}">${c}<small>${CHE[n]}</small></a>`).join('');
$('list').innerHTML=USED.map(([c,,l])=>`<h3>${c}</h3>`+l.map(i=>`<a href="#${i}">${INFO[i][1]}<small>${EN(i)}</small></a>`).join('')).join('');
const TEXT=Object.fromEntries(ORDER.map(i=>[i,(INFO[i].slice(1).join(' ')+EN(i)+$(i).querySelector('.head>p').textContent+$(i).querySelector('.foot').textContent).toLowerCase()]));
function route(){const h=location.hash.slice(1),on=ORDER.includes(h)?h:'',n=ORDER.indexOf(on);if(h.startsWith('ch-'))$('q').value='';const q=$('q').value.trim().toLowerCase(),ch=h.startsWith('ch-')?h.slice(3):q?'':'0';
  ORDER.forEach(i=>$(i).hidden=i!==on);$('toc').hidden=!!on;$('nav').hidden=!on;
  for(const[id,to]of[['pv',ORDER[n-1]],['nx',ORDER[n+1]]]){$(id).hidden=!on||!to;if(to)$(id).href='#'+to}
  let c=0;document.querySelectorAll('#tocg section').forEach(s=>{let m=0;s.querySelectorAll('a').forEach(a=>{const ok=(!ch||ch==s.dataset.c)&&(!q||TEXT[a.dataset.i].includes(q));a.hidden=!ok;m+=ok});s.hidden=!m;c+=m});
  $('cnt').textContent=c?`${q?'找到':CH[ch]} ${c} 條，點選可看圖例、常見錯誤與三系用法`:'沒有符合的條目，請換個關鍵字';
  const tab='#ch-'+(on?INFO[on][0]:ch);if(on){$('bk').href=tab;$('bk').textContent='回「'+CH[INFO[on][0]]+'」'}for(const a of document.querySelectorAll('#tabs a,#list a'))a.getAttribute('href')==(a.closest('#tabs')?tab:'#'+on)?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');
  if(on){const l=$('list'),x=l.querySelector('[aria-current]');l.scrollTop=x.offsetTop-l.clientHeight/2}
  const T=$('tabs'),cur=T.querySelector('[aria-current]');T.scrollLeft=!cur?0:cur.offsetLeft-T.offsetLeft-(T.clientWidth-cur.offsetWidth)/2;
  document.title=on?INFO[on][1]+'｜CAD/CAM 圖鑑':'CAD/CAM 圖鑑';document.querySelectorAll('.scroll').forEach(d=>d.scrollLeft=(d.scrollWidth-d.clientWidth)/2)}
addEventListener('hashchange',()=>{route();scrollTo(0,0)});
$('q').oninput=()=>{if(ORDER.includes(location.hash.slice(1))||location.hash.startsWith('#ch-'))history.replaceState(null,'','#');route()};
$('up').onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});addEventListener('scroll',()=>$('up').hidden=scrollY<600,{passive:true});
// Claude 的頁面檢視器不能下載檔案
if(/claude/.test(location.hostname))$('pdf').hidden=true;
// 縮圖取自各條目的第一張圖
const thumbs=()=>document.querySelectorAll('#tocg a').forEach(a=>a.firstElementChild.innerHTML=$({curvature:'c3d',layer:'ldome',joint:'j3d'}[a.dataset.i]||a.dataset.i+'-a-fig').innerHTML.replace(/<text[\s\S]*?<\/text>/g,'').replace(/(id="|url\(#)([\w-]+)/g,'$1$2th'));
// 光固化動畫接上該頁的外徑、壁厚與開孔數量
(()=>{const box=$('resin-hero'),view=slaView(box.firstElementChild),v=k=>+$('resin-'+k).value,pl=player(box,'s',{draw:t=>view(t,v('d'),v('w'),v('k')),total:()=>SLA.total(),pose:.55},'<button type="button" id="send">看列印結束</button>');
  $('resin').addEventListener('input',e=>{if(e.target.id!='spos')requestAnimationFrame(pl.draw)});$('send').onclick=()=>pl.seek((SLA.n*1.5+.2)/SLA.total())})();
$('cnc-hero').innerHTML&&(()=>{const box=$('cnc-hero'),view=cncView(box.firstElementChild),d=()=>+$('cnc-d').value,pl=player(box,'c',{draw:t=>view(t,d()),total:()=>MILL.plan(d()).total,pose:.52},'<button type="button" id="cend">看完成的口袋</button>');
  let was=d();$('cnc').addEventListener('input',e=>{if(e.target.id=='cpos')return;const n=d();if(n!==was){pl.scale(MILL.plan(n).total/MILL.plan(was).total);was=n}pl.draw()});$('cend').onclick=()=>{const p=MILL.plan(d());pl.seek((p.work+1)/p.total)}})();
(()=>{const box=$('robot-hero');player(box,'r',{draw:armView(box.firstElementChild),total:()=>ARM.total,pose:.5})})();
