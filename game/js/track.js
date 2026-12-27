// Track pieces, fitting, and the "join up" path finder. No DOM in here.
const R=8,LVL=4,TOP=.6,HALF=1.2,MAXL=3;      // curve radius = straight length, so square corners always line up
const norm=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<=-Math.PI?a+2*Math.PI:a;};
// A path is samples [x,y,z,heading]; heading 0 = +x, turning left makes it smaller.
const line=(x,z,h,len,y0=0,y1=0,n=8)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return[x+Math.cos(h)*len*t,y0+(y1-y0)*(.5-.5*Math.cos(Math.PI*t)),z+Math.sin(h)*len*t,h];});
const arc=(sgn,a=Math.PI/4,n=10)=>Array.from({length:n+1},(_,i)=>{const t=a*i/n;return[R*Math.sin(t),0,sgn*R*(1-Math.cos(t)),sgn*t];});
const endPort=p=>{const e=p[p.length-1];return[e[0],e[1],e[2],e[3]];},startPort=p=>[p[0][0],p[0][1],p[0][2],p[0][3]+Math.PI];
const DEFS={
  straight:{paths:[line(0,0,0,R)]},
  curve:{paths:[arc(-1)]},                   // entry 0 = left, entry 1 = right
  ramp:{paths:[line(0,0,0,2*R,0,LVL,20)]},   // entry 0 = up, entry 1 = down
  split:{paths:[arc(-1),arc(1)]},
  cross:{paths:[line(0,0,0,R),line(R/2,-R/2,Math.PI/2,R)]},
  tunnel:{paths:[line(0,0,0,R)]},
};
for(const [k,d] of Object.entries(DEFS)){
  const P=d.paths;
  if(k==='split'){d.ports=[startPort(P[0]),endPort(P[0]),endPort(P[1])];d.conn=[[0,1],[0,2]];}
  else if(k==='cross'){d.ports=[startPort(P[0]),endPort(P[0]),startPort(P[1]),endPort(P[1])];d.conn=[[0,1],[2,3]];}
  else{d.ports=[startPort(P[0]),endPort(P[0])];d.conn=[[0,1]];}
}
let PID=1;
function measure(pts){const c=[0];for(let i=1;i<pts.length;i++)c.push(c[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]));return c;}
function finish(o){
  o.id=PID++;o.cum=o.paths.map(measure);o.len=o.cum.map(c=>c[c.length-1]);o.sw=0;
  o.ports=o.ports.map((p,i)=>({x:p[0],y:p[1],z:p[2],h:norm(p[3]),pc:o,i,link:null}));return o;
}
// Make a piece whose port k plugs in at (x,y,z) and carries on along heading h.
function make(t,k,x,y,z,h){
  const d=DEFS[t],p=d.ports[k],a=h+Math.PI-p[3],c=Math.cos(a),s=Math.sin(a);
  const f=q=>[x+(q[0]-p[0])*c-(q[2]-p[2])*s,y+q[1]-p[1],z+(q[0]-p[0])*s+(q[2]-p[2])*c,q[3]+a];
  return finish({t,k,at:[x,y,z,h],paths:d.paths.map(P=>P.map(f)),ports:d.ports.map(f),conn:d.conn});
}
// A bendy piece between two exact places; null if it would be too tight or steep.
function makeFlex(a,b,minR=4.6){           // a,b: [x,y,z,heading of travel]
  const d=Math.hypot(b[0]-a[0],b[2]-a[2]);if(d<.6)return null;
  const turn=Math.abs(norm(b[3]-a[3])),m=d*(1+turn*turn*.09),n=Math.max(6,Math.ceil(d*1.4)),pts=[];
  const ax=Math.cos(a[3])*m,az=Math.sin(a[3])*m,bx=Math.cos(b[3])*m,bz=Math.sin(b[3])*m;
  for(let i=0;i<=n;i++){const t=i/n,t2=t*t,t3=t2*t,A=2*t3-3*t2+1,B=t3-2*t2+t,C=3*t2-2*t3,D=t3-t2,
    da=6*t2-6*t,db=3*t2-4*t+1,dd=3*t2-2*t;
    pts.push([A*a[0]+B*ax+C*b[0]+D*bx,a[1]+(b[1]-a[1])*C,A*a[2]+B*az+C*b[2]+D*bz,Math.atan2(da*a[2]+db*az-da*b[2]+dd*bz,da*a[0]+db*ax-da*b[0]+dd*bx)]);}
  for(let i=1;i<=n;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]);
    if(l<.05||Math.abs(norm(pts[i][3]-pts[i-1][3]))>l/minR+.02||Math.abs(pts[i][1]-pts[i-1][1])>l*.5)return null;}
  return finish({t:'flex',k:0,at:a.slice(),to:b.slice(),paths:[pts],ports:[startPort(pts),endPort(pts)],conn:[[0,1]]});
}
class Track{
  constructor(){this.list=[];this.grid=new Map();}
  set(list){this.list=list.slice();this.relink();}
  relink(){
    this.grid.clear();const ps=[];
    for(const pc of this.list){for(const p of pc.ports){p.link=null;ps.push(p);}
      for(const P of pc.paths)for(const q of P){const k=(q[0]>>2)+','+(q[2]>>2);let c=this.grid.get(k);c||this.grid.set(k,c=[]);c.push([q[0],q[1],q[2],pc]);}}
    for(let i=0;i<ps.length;i++)if(!ps[i].link)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];
      if(!b.link&&a.pc!==b.pc&&Math.abs(a.x-b.x)<.12&&Math.abs(a.z-b.z)<.12&&Math.abs(a.y-b.y)<.12&&Math.abs(norm(a.h-b.h-Math.PI))<.05){a.link=b;b.link=a;break;}}
  }
  open(){const o=[];for(const pc of this.list)for(const p of pc.ports)if(!p.link)o.push(p);return o;}
  near(x,z,r,fn){for(let i=(x-r)>>2;i<=(x+r)>>2;i++)for(let j=(z-r)>>2;j<=(z+r)>>2;j++){const c=this.grid.get(i+','+j);if(c)for(const q of c)if(fn(q))return true;}return false;}
  // Can this piece sit here? `extra` = other pieces planned but not yet laid.
  fits(pc,extra){
    const joined=new Set(),two=new Set();
    for(const p of pc.ports)this.near(p.x,p.z,.6,q=>{if(!joined.has(q[3]))for(const o of q[3].ports)if(Math.hypot(o.x-p.x,o.z-p.z)<.2&&Math.abs(o.y-p.y)<.2)joined.add(q[3]);});
    for(const j of joined)for(const p of j.ports)if(p.link)two.add(p.link.pc);
    const hit=(q,o)=>{const e=o[3];if(joined.has(e))return false;
      if(Math.abs(o[1]-q[1])>3.3||(o[0]-q[0])**2+(o[2]-q[2])**2>2.3*2.3)return false;
      return!(two.has(e)&&pc.ports.some(p=>Math.hypot(p.x-q[0],p.z-q[2])<2.4));};
    for(const P of pc.paths)for(const q of P){
      if(q[1]<-.05||q[1]>MAXL*LVL+.05||Math.abs(q[0])>ROOM.x-2.5||Math.abs(q[2])>ROOM.z-2.5)return false;
      for(const o of OBST)if(q[0]>o[0]-1.4&&q[0]<o[2]+1.4&&q[2]>o[1]-1.4&&q[2]<o[3]+1.4)return false;
      if(this.near(q[0],q[2],2.3,o=>hit(q,o)))return false;
      if(extra)for(let i=0;i<extra.length-1;i++)for(const E of extra[i].paths)for(const o of E)if(Math.abs(o[1]-q[1])<3.3&&(o[0]-q[0])**2+(o[2]-q[2])**2<5.3&&Math.hypot(o[0]-pc.at[0],o[2]-pc.at[2])>2.4)return false;
    }
    return true;
  }
  // Nudge a piece that nearly meets an open end so that it does meet it.
  settle(pc){
    if(pc.paths.length>1||pc.t==='tunnel'||pc.t==='flex')return pc;
    const s=pc.ports[pc.k],e=pc.ports[1-pc.k];
    for(const o of this.open()){if(Math.abs(o.x-s.x)+Math.abs(o.z-s.z)<.2)continue;const d=Math.hypot(o.x-e.x,o.z-e.z);
      if(d>.1&&d<2.4&&Math.abs(o.y-e.y)<.2&&Math.abs(norm(o.h-e.h-Math.PI))<.5){const f=makeFlex(pc.at,[o.x,o.y,o.z,o.h+Math.PI],4);if(f&&this.fits(f))return f;}}
    return pc;
  }
  // Best-first search for pieces that lead from one open end to another.
  join(from,targets){
    targets=targets||this.open().filter(p=>p!==from);if(!targets.length)return null;
    const hs=(x,y,z,h)=>{let b=1e9;for(const t of targets){const dx=t.x-x,dz=t.z-z,d=Math.hypot(dx,dz),to=Math.atan2(dz,dx);
      const v=d+Math.abs(y-t.y)*3+(d>5?3.5*Math.abs(norm(to-h))+3.5*Math.abs(norm(t.h+Math.PI-to)):6*Math.abs(norm(t.h+Math.PI-h)));if(v<b)b=v;}return b;};
    const seen=new Set(),q=[{p:[from.x,from.y,from.z,from.h],g:0,f:0,ch:[]}],t0=Date.now();
    for(let n=0;n<2500&&q.length&&Date.now()-t0<700;n++){
      let bi=0;for(let i=1;i<q.length;i++)if(q[i].f<q[bi].f)bi=i;
      const c=q[bi];q[bi]=q[q.length-1];q.pop();
      const[x,y,z,h]=c.p,key=[Math.round(x),Math.round(y),Math.round(z),Math.round(norm(h)*4)].join();
      if(seen.has(key))continue;seen.add(key);
      for(const t of targets){const d=Math.hypot(t.x-x,t.z-z);
        if(d<.12&&Math.abs(t.y-y)<.1&&Math.abs(norm(t.h+Math.PI-h))<.05)return c.ch;
        if(d<17){const f=makeFlex(c.p,[t.x,t.y,t.z,t.h+Math.PI],5.2);if(f&&this.fits(f,c.ch))return[...c.ch,f];}}
      if(c.ch.length>=26)continue;
      const lv=targets.some(t=>Math.abs(t.y-y)>1),mv=[['straight',0],['curve',0],['curve',1]];if(lv)mv.push(['ramp',0],['ramp',1]);
      for(const[t,k]of mv){const pc=make(t,k,x,y,z,h);if(!this.fits(pc,c.ch))continue;
        const e=pc.ports[1-k],g=c.g+pc.len[0]+(t==='curve'?.8:0);q.push({p:[e.x,e.y,e.z,e.h],g,f:g*.75+hs(e.x,e.y,e.z,e.h)*1.15,ch:[...c.ch,pc]});}
    }
    return null;
  }
}
const save1=p=>p.t==='flex'?['flex',0,...p.at,...p.to]:[p.t,p.k,...p.at];
const load1=a=>a[0]==='flex'?makeFlex(a.slice(2,6),a.slice(6,10),1):make(...a);
// ---- moving along the track ----
function evalPath(pc,pi,s){
  const P=pc.paths[pi],c=pc.cum[pi];let lo=0,hi=c.length-1;s=Math.max(0,Math.min(s,c[hi]));
  while(hi-lo>1){const m=(lo+hi)>>1;c[m]<=s?lo=m:hi=m;}
  const t=(s-c[lo])/(c[hi]-c[lo]||1),a=P[lo],b=P[hi];
  return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+norm(b[3]-a[3])*t,(b[1]-a[1])/(c[hi]-c[lo]||1)];
}
// pos={pc,pi,s,dir}; moves it by ds in its own forward sense. Returns 0, or how far it ran past an open end.
function advance(pos,ds){
  if(!ds)return 0;const sg=Math.sign(ds);let v=pos.dir*sg;pos.s+=pos.dir*ds;
  for(let g=0;g<60;g++){
    const L=pos.pc.len[pos.pi];let over,pt;const cn=pos.pc.conn[pos.pi];
    if(pos.s>L){over=pos.s-L;pt=pos.pc.ports[cn[1]];}else if(pos.s<0){over=-pos.s;pt=pos.pc.ports[cn[0]];}else return 0;
    const l=pt.link;if(!l){pos.s=pos.s>L?L:0;pos.end=pt;return over;}
    const np=l.pc;let pi=np.conn.findIndex(c=>c.includes(l.i));if(np.t==='split'){if(l.i===0)pi=np.sw;else np.sw=pi;} // a train coming in from a branch pushes the switch its way
    v=np.conn[pi][0]===l.i?1:-1;pos.pc=np;pos.pi=pi;pos.s=v>0?over:np.len[pi]-over;pos.dir=v*sg;
  }
  return 0;
}
function pointAt(pos,off){
  const p={pc:pos.pc,pi:pos.pi,s:pos.s,dir:pos.dir},o=advance(p,off),e=evalPath(p.pc,p.pi,p.s);
  if(o){e[0]+=Math.cos(p.end.h)*o;e[2]+=Math.sin(p.end.h)*o;}
  return e;
}
const heading=pos=>evalPath(pos.pc,pos.pi,pos.s)[3]+(pos.dir<0?Math.PI:0);
// ---- meshes ----
let woodMat=null;
function getWood(){
  if(woodMat)return woodMat;
  const t=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.strokeStyle=`rgba(150,85,30,${.05+rng()*.17})`;g.lineWidth=.6+rng()*2;const y=rng()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rng()*8-4,w*.6,y+rng()*8-4,w,y);g.stroke();}});
  return woodMat=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.6});
}
const WOODS=['#f0c388','#ecbb7c','#f3ca94','#e8b676'].map(col),DARK=col('#7a4a22'),EDGE=col('#a56c36');
function trackGeo(pc){
  const P=[],N=[],U=[],C=[],w=WOODS[pc.id%4];
  const quad=(a,b,c,d,n,cs,uv)=>{ // a,b at sample i; c,d at i+1
    const cr=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])];
    const f=cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]>0,V=[a,b,c,d];
    for(const i of f?[0,1,2,1,3,2]:[0,2,1,1,2,3]){P.push(...V[i]);N.push(...n);U.push(...uv[i]);C.push(cs[i%2].r,cs[i%2].g,cs[i%2].b);}
  };
  pc.paths.forEach((pts,pi)=>{
    const lift=pi*.004,prof=[[-HALF,0],[-HALF,.5],[-1.1,TOP],[1.1,TOP],[HALF,.5],[HALF,0],[-HALF,0]];
    const at=(q,u,y)=>[q[0]+Math.sin(q[3])*u,q[1]+y,q[2]-Math.cos(q[3])*u],cum=pc.cum[pi];
    const strip=(u0,y0,u1,y1,cs)=>{const l=Math.hypot(u1-u0,y1-y0)||1,nu=-(y1-y0)/l,ny=(u1-u0)/l;
      for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],h=(a[3]+norm(b[3]-a[3])/2);
        quad(at(a,u0,y0),at(a,u1,y1),at(b,u0,y0),at(b,u1,y1),[Math.sin(h)*nu,ny,-Math.cos(h)*nu],cs,[[cum[i-1]/9,u0/3+y0/3],[cum[i-1]/9,u1/3+y1/3],[cum[i]/9,u0/3+y0/3],[cum[i]/9,u1/3+y1/3]]);}};
    for(let i=1;i<prof.length;i++){const y=i===3?lift:0;strip(prof[i-1][0],prof[i-1][1]+y,prof[i][0],prof[i][1]+y,[w,w]);}
    const g=TOP+.014;strip(-.84,g,-.5,g,[DARK,EDGE]);strip(.5,g,.84,g,[DARK,EDGE]);
    for(const[i,s]of[[0,-1],[pts.length-1,1]]){const q=pts[i],n=[Math.cos(q[3])*s,0,Math.sin(q[3])*s];quad(at(q,-HALF,0),at(q,HALF,0),at(q,-HALF,.54),at(q,HALF,.54),n,[w,w],[[0,0],[0,.8],[.1,0],[.1,.8]]);}
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g;
}
let tunGeo,tunMat;
function trackMesh(pc,mat){
  const m=new THREE.Mesh(trackGeo(pc),mat||getWood());m.castShadow=m.receiveShadow=true;
  if(pc.t==='tunnel'){
    if(!tunGeo){const s=new THREE.Shape();s.moveTo(-2.3,0);s.lineTo(-2.3,2.1);s.bezierCurveTo(-2.3,4.5,2.3,4.5,2.3,2.1);s.lineTo(2.3,0);s.lineTo(1.4,0);s.lineTo(1.4,2.3);s.bezierCurveTo(1.4,3.95,-1.4,3.95,-1.4,2.3);s.lineTo(-1.4,0);
      tunGeo=new THREE.ExtrudeGeometry(s,{depth:5.4,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:2,curveSegments:14});tunGeo.translate(0,0,-2.7);
      tunMat=[paint('#f3e3bf'),paint('#7fa84f')];}
    const p=evalPath(pc,0,pc.len[0]/2),t=new THREE.Mesh(tunGeo,mat||tunMat);t.position.set(p[0],p[1],p[2]);t.rotation.y=Math.PI/2-p[3];t.castShadow=t.receiveShadow=true;m.add(t);
  }
  return m;
}
