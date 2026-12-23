const G=require('./geometry.js'),A=require('assert');
const ex=(a,b)=>G.excess(G.petals(G.disc(a,b)));
const near=(x,y,e,m)=>A(Math.abs(x-y)<e,`${m}: ${x} vs ${y}`);
near(ex(0,0),0,1e-9,'plane'); near(ex(1.4,0),0,1e-3,'cylinder develops');
near(ex(.2,.2),-.04/6,3e-4,'K>0: -K r²/6'); near(ex(.2,-.2),.04/6,3e-4,'K<0: +|K| r²/6');
A(ex(1,1)<-.05&&ex(1,-1)>.05);
const l=G.layer(.2,30),w=l.step; near(l.cusp,.2*w/Math.hypot(.2,w),1e-12,'cusp = triangle altitude');
near(G.layer(.2,90).cusp,0,1e-12,'vertical wall');
near(G.joint(2.85,.15,3).gap,.3,1e-12,'loose'); near(G.joint(2.85,.15,G.slotFor(2.85,.15,-.05)).gap,-.05,1e-12,'inverse');
console.log('ok',{cyl:ex(1.4,0),dome:ex(1,1),saddle:ex(1,-1)});
A.equal(G.segs(50,.1),50); A(G.sag(50,50)<=.1&&G.sag(50,49)>.1);
near(G.overhang(.2,45).rest,.5,1e-9,'45° 半托'); near(G.overhang(.12,45).rest,.7,1e-9,'0.12');
{const c=G.cone(120,240,160);near(c.Ro*c.deg*Math.PI/180,Math.PI*240,1e-9,'外弧 = 下圓周');near(c.Ri*c.deg*Math.PI/180,Math.PI*120,1e-9,'內弧 = 上圓周');near(c.Ro-c.Ri,c.s,1e-9,'帶寬 = 斜邊')}
near(G.cone(0,2,Math.sqrt(3)).deg,180,1e-9,'正三角形圓錐');
near(G.beam(50.8,0),.1143,1e-3,'光斑'); near(G.pull(.5,90),.5,1e-9,'直立');
{const H=600,n=5,c=H/1500**2,d=3000/n,z=(x,y)=>c*x*y;near(z(d,d)-z(0,d)-z(d,0),G.panel(H,n).warp,1e-9,'翹曲');near(z(d,d)/2-z(d/2,d/2),G.panel(H,n).dev,1e-9,'三角片偏差')}
console.log('formulas ok');
{const G=require('./geometry.js'),A=require('assert'),n=(a,b,t=1e-3)=>A(Math.abs(a-b)<t,a+' '+b);n(G.chip(18000,2,3600),.1);n(G.scallop(6,1),.0420);n(G.scallop(6,6),3);n(G.sag2(800,200),6.27,.01);n(G.safe(.5),1650);n(G.safe(.1069),1021,1);console.log('cnc/robot formulas ok')}
