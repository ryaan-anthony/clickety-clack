// The bedroom: floor, walls, furniture. Everything here is original scenery.
const ROOM={x:110,z:80};          // half sizes of the play floor, in track units
const OBST=[];                    // [x0,z0,x1,z1] places track cannot go
const col=c=>new THREE.Color(c);
function canvasTex(w,h,draw,rx=1,ry=1){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx,ry);t.anisotropy=4;return t;
}
const rng=(s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296)(77);
function rboxGeo(w,h,d,r=.2){       // rounded box, origin at bottom centre
  r=Math.min(r,w/2-.01,h/2-.01,d/2-.01);
  const s=new THREE.Shape(),a=w/2-r,b=h/2-r;
  s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:4});
  g.translate(0,h/2,-(d/2-r));return g;
}
const paint=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.5,...o});
function add(parent,geo,mat,x=0,y=0,z=0,cast=true){
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;
}
function buildRoom(scene){
  const room=new THREE.Group();scene.add(room);
  const X=ROOM.x,Z=ROOM.z,H=95;
  // floor boards
  const planks=canvasTex(1024,1024,(g,w,h)=>{
    for(let i=0;i<8;i++){const x=i*128,c0=60+rng()*250,cuts=[c0,c0+300+rng()*90,c0+640+rng()*60];
      const board=(off,len,c,seed)=>{g.fillStyle=c;g.fillRect(x,off,128,len);
        for(let k=0;k<16;k++){const q=x+4+((seed*(k+3)*37.7)%120);g.strokeStyle=`rgba(60,25,8,${.05+(k%5)*.022})`;g.lineWidth=1+k%3;g.beginPath();g.moveTo(q,off);g.bezierCurveTo(q+4,off+len*.3,q-4,off+len*.6,q,off+len);g.stroke();}
        g.fillStyle='rgba(35,14,5,.55)';g.fillRect(x,off,128,2.5);};
      cuts.forEach((c,n)=>{const end=n<2?cuts[n+1]:h+c0,k=`hsl(${22+rng()*5},${46+rng()*8}%,${36+rng()*8}%)`,sd=1+rng();board(c,end-c,k,sd);if(n===2)board(c-h,end-c,k,sd);});
      g.fillStyle='rgba(35,14,5,.6)';g.fillRect(x,0,3,h);}
  },3.4,3);
  const fl=add(room,new THREE.PlaneGeometry(2*X,2*Z+60),new THREE.MeshStandardMaterial({map:planks,roughness:.62}),0,-.05,30,false);
  fl.rotation.x=-Math.PI/2;
  // rug
  const rug=canvasTex(1024,1024,(g,w)=>{
    const rings=['#f3e3bf','#d9503f','#f3e3bf','#23607a','#2b7391','#23607a','#f1b740','#23607a','#1f566e'];
    const rad=[512,494,462,450,390,330,318,300,170];
    rings.forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(512,512,rad[i],0,7);g.fill();});
    g.fillStyle='#f3e3bf';for(let i=0;i<24;i++){const a=i/24*6.283;g.save();g.translate(512+420*Math.cos(a),512+420*Math.sin(a));g.rotate(a);g.beginPath();g.moveTo(16,0);g.lineTo(0,10);g.lineTo(-16,0);g.lineTo(0,-10);g.fill();g.restore();}
    for(let i=0;i<26000;i++){g.fillStyle=rng()<.5?'rgba(255,255,255,.07)':'rgba(0,0,30,.09)';g.fillRect(rng()*w,rng()*w,3,3);}
  });
  const rg=add(room,new THREE.CylinderGeometry(58,58,.3,72),[paint('#e9d6ac'),new THREE.MeshStandardMaterial({map:rug,roughness:1}),paint('#fff')],8,-.17,8,false);
  rg.scale.z=.92;
  // walls
  const paper=canvasTex(512,512,(g,w)=>{
    g.fillStyle='#f6cf9a';g.fillRect(0,0,w,w);g.fillStyle='#f2c48a';for(let i=0;i<4;i++)g.fillRect(i*128,0,64,w);
    const kite=(x,y,c,r)=>{g.save();g.translate(x,y);g.rotate(r);g.fillStyle=c;g.beginPath();g.moveTo(0,-34);g.lineTo(23,0);g.lineTo(0,40);g.lineTo(-23,0);g.fill();
      g.strokeStyle='#fff3dd';g.lineWidth=3;g.beginPath();g.moveTo(0,-34);g.lineTo(0,40);g.moveTo(-23,0);g.lineTo(23,0);g.stroke();
      g.strokeStyle='#a9652f';g.beginPath();g.moveTo(0,40);g.bezierCurveTo(22,56,-20,72,4,92);g.stroke();g.restore();};
    kite(96,96,'#d9674e',.35);kite(352,190,'#3f8f9e',-.3);kite(150,350,'#e59b2f',-.15);kite(420,430,'#7d9f55',.4);
  },1,1);
  const wall=(w,x,z,ry,grp)=>{
    const t=paper.clone();t.repeat.set(w/36,H/36);t.needsUpdate=true;
    const m=add(grp,new THREE.PlaneGeometry(w,H),new THREE.MeshStandardMaterial({map:t,roughness:1,emissiveMap:t,emissive:'#6b5a48'}),x,H/2,z,false);m.rotation.y=ry;
    const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;grp.add(s);
    const white=paint('#fbf3e4',{emissive:'#5c5245'});
    add(s,new THREE.BoxGeometry(w,24,.5),white,0,12,.2,false);
    add(s,new THREE.BoxGeometry(w,1.6,1.6),white,0,24.5,.6,false);add(s,new THREE.BoxGeometry(w,5,1.3),white,0,2.5,.6,false);
    const pan=paint('#efe3cd',{emissive:'#4a4236'});for(let i=-w/2+9;i<w/2-4;i+=17)add(s,new THREE.BoxGeometry(12.5,13.5,.3),pan,i,14.5,.5,false);
    return s;
  };
  const left=new THREE.Group(),right=new THREE.Group(),back=new THREE.Group();room.add(left,right,back);
  const wb=wall(2*X,0,-Z,0,back),wl=wall(2*Z+60,-X,30,Math.PI/2,left),wr=wall(2*Z+60,X,30,-Math.PI/2,right);
  // window (back wall) + sunlight on the floor
  const sky=canvasTex(256,256,(g,w)=>{const a=g.createLinearGradient(0,0,0,w);a.addColorStop(0,'#7cc4ea');a.addColorStop(1,'#fff0cf');g.fillStyle=a;g.fillRect(0,0,w,w);
    g.fillStyle='#8fb573';g.beginPath();g.ellipse(70,262,150,60,0,0,7);g.fill();g.fillStyle='#7aa562';g.beginPath();g.ellipse(230,268,120,70,0,0,7);g.fill();});
  add(wb,new THREE.PlaneGeometry(40,38),new THREE.MeshBasicMaterial({map:sky}),18,52,.4,false);
  const wt=paint('#fffaf0');
  for(const [w,h,x,y] of [[44,3,18,71.5],[48,3,18,32.5],[3,40,-3,52],[3,40,39,52],[1.6,38,18,52],[40,1.6,18,54]])add(wb,new THREE.BoxGeometry(w,h,2.4),wt,x,y,1,false);
  const cur=paint('#d9503f',{roughness:1});
  for(const s of[-1,1])for(let i=0;i<5;i++)add(wb,new THREE.CylinderGeometry(1.5,1.8,48,10),cur,18+s*(20+i*2.4),50,2.4+(i%2)*.7,false);
  const rod=add(wb,new THREE.CylinderGeometry(.7,.7,68,10),paint('#8a5530'),18,75,3,false);rod.rotation.z=Math.PI/2;
  const sun=canvasTex(256,256,(g)=>{g.filter='blur(5px)';g.fillStyle='#fff';for(const x of[22,136])for(const y of[22,136])g.fillRect(x,y,98,98);});
  const sp=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:sun,transparent:true,opacity:.2,color:'#ffdf9a',blending:THREE.AdditiveBlending,depthWrite:false}));
  sp.geometry.setAttribute('position',new THREE.Float32BufferAttribute([-6,.02,-42, 38,.02,-42, -34,.02,24, 18,.02,24],3));room.add(sp);
  // pennants
  const flags=['#d9503f','#f1b740','#2b7391','#7d9f55'];
  for(let i=0;i<13;i++){const t=i/12,s=new THREE.Shape();s.moveTo(-3,0);s.lineTo(3,0);s.lineTo(0,-7);
    add(wb,new THREE.ShapeGeometry(s),paint(flags[i%4],{side:THREE.DoubleSide,roughness:1}),-88+t*78,78-22*(1-(2*t-1)**2)*.45,1.2,false);}
  // bed: high enough for trains to drive underneath
  const bed=new THREE.Group();room.add(bed);const bw=paint('#a8622f'),bx=-84,bz=-40;
  for(const x of[-22,22])for(const z of[-36,36]){add(bed,rboxGeo(4,z<0?44:28,4,.6),bw,bx+x,0,bz+z);add(bed,new THREE.SphereGeometry(2.8,16,12),bw,bx+x,z<0?45.5:29.5,bz+z);OBST.push([bx+x-2,bz+z-2,bx+x+2,bz+z+2]);}
  add(bed,rboxGeo(42,20,2,.6),bw,bx,21,bz-36);add(bed,rboxGeo(42,10,2,.6),bw,bx,15,bz+36);
  for(const x of[-22,22])add(bed,rboxGeo(2,5,70,.5),bw,bx+x,14,bz);
  add(bed,rboxGeo(43,7,70,2.2),paint('#fff6e6',{roughness:1}),bx,16,bz);
  const quilt=canvasTex(512,512,(g)=>{const c=['#d9503f','#f3e3bf','#2b7391','#f1b740','#7d9f55','#e98f6a'];
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){const k=(i*2+j*3)%6;g.fillStyle=c[k];g.fillRect(i*86,j*86,86,86);g.fillStyle=c[(k+2)%6];
      if((i+j)%2){g.beginPath();g.arc(i*86+43,j*86+43,22,0,7);g.fill();}else{g.beginPath();g.moveTo(i*86+43,j*86+14);g.lineTo(i*86+72,j*86+43);g.lineTo(i*86+43,j*86+72);g.lineTo(i*86+14,j*86+43);g.fill();}
      g.strokeStyle='rgba(255,255,255,.65)';g.setLineDash([7,5]);g.lineWidth=2;g.strokeRect(i*86+5,j*86+5,76,76);}},1/45,1/45);
  quilt.offset.set(.5,.5);
  add(bed,rboxGeo(47,8.5,49,2.6),new THREE.MeshStandardMaterial({map:quilt,roughness:1}),bx,15.6,bz+9);
  const pil=add(bed,new THREE.SphereGeometry(1,24,16),paint('#fffdf6',{roughness:1}),bx,25,bz-25);pil.scale.set(15,3.8,7);
  bed.userData.rect=[bx-26,bz-38,bx+26,bz+38];
  // bookshelf
  const sh=new THREE.Group();sh.position.set(72,0,-72);room.add(sh);const wd=paint('#c98445');
  for(const x of[-17,17])add(sh,rboxGeo(2,56,13,.4),wd,x,0,0);for(const y of[0,18,36,54])add(sh,rboxGeo(35,2,13,.4),wd,0,y,0);
  add(sh,new THREE.BoxGeometry(34,54,1),paint('#9b5f2e'),0,28,-6);
  const bc=['#d9503f','#2b7391','#f1b740','#7d9f55','#f3e3bf','#8d5a8f','#e98f6a'];
  for(const y of[2,20,38]){let x=-15;while(x<(y===20?2:12)){const w=1.6+rng()*2;add(sh,rboxGeo(w,10+rng()*4,8,.2),paint(bc[rng()*7|0]),x+w/2,y,0);x+=w+.15;}}
  const bear=(p,x,y,z,s)=>{const g=new THREE.Group(),f=paint('#b9793f',{roughness:1}),l=paint('#edc48f',{roughness:1}),k=paint('#2a1a12');g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);const b=(r,x,y,z,m)=>add(g,new THREE.SphereGeometry(r,18,14),m,x,y,z);
    b(3.4,0,3.2,0,f);b(2.4,0,3.1,1.3,l);b(2.7,0,8,0,f);b(1.25,0,7.3,2.2,l);b(1,-2,10,0,f);b(1,2,10,0,f);b(.4,0,7.8,3.3,k);b(.32,-1,8.7,2.4,k);b(.32,1,8.7,2.4,k);b(1.3,-3.2,4.6,1,f);b(1.3,3.2,4.6,1,f);b(1.5,-2.2,1.3,2.8,f);b(1.5,2.2,1.3,2.8,f);};
  bear(sh,9,20,1,1);OBST.push([54,-80,90,-64]);
  // toy chest
  const ch=new THREE.Group();ch.position.set(94,0,-28);ch.rotation.y=-Math.PI/2;room.add(ch);
  add(ch,rboxGeo(32,15,19,.8),paint('#2b7391'),0,0,0);add(ch,rboxGeo(34,2.6,21,.9),paint('#f1b740'),0,15,0);
  for(const x of[-11,11])add(ch,rboxGeo(2.4,15.2,19.8,.3),paint('#f3e3bf'),x,0,0);
  const kb=add(ch,new THREE.SphereGeometry(1.4,16,12),paint('#d9503f'),0,11,10);OBST.push([83,-46,106,-10]);
  // ball, blocks, crayons
  const ball=canvasTex(256,128,(g)=>{['#d9503f','#fff6e6','#2b7391','#fff6e6','#f1b740','#fff6e6','#7d9f55','#fff6e6'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*32,0,32,128);});});
  const bl=add(room,new THREE.SphereGeometry(7,32,24),new THREE.MeshStandardMaterial({map:ball,roughness:.35}),88,7,34);bl.rotation.set(.5,.4,.6);OBST.push([82,28,94,40]);
  const bt=(l,c)=>canvasTex(128,128,g=>{g.fillStyle='#efcf9c';g.fillRect(0,0,128,128);g.strokeStyle=c;g.lineWidth=12;g.strokeRect(9,9,110,110);g.fillStyle=c;g.font='bold 84px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(l,64,68);});
  [['A','#d9503f',-96,44,0,.2],['B','#2b7391',-87,47,0,-.25],['C','#7d9f55',-92,45,7.6,.5]].forEach(([l,c,x,z,y,r])=>{const m=add(room,new THREE.BoxGeometry(7.6,7.6,7.6),new THREE.MeshStandardMaterial({map:bt(l,c),roughness:.6}),x,y+3.8,z);m.rotation.y=r;});OBST.push([-102,39,-81,53]);
  [['#d9503f',66,66,.5],['#f1b740',72,70,.9],['#7d9f55',78,64,-.2]].forEach(([c,x,z,r])=>{const g=new THREE.Group();g.position.set(x,.9,z);g.rotation.y=r;room.add(g);
    const a=add(g,new THREE.CylinderGeometry(.9,.9,11,14),paint(c)),b=add(g,new THREE.CylinderGeometry(.3,.85,1.8,14),paint(c),6.3,0,0);a.rotation.z=Math.PI/2;b.rotation.z=-Math.PI/2;
    for(const q of[-4.4,4.4]){const k=add(g,new THREE.CylinderGeometry(.93,.93,.5,14),paint('#2a1a12'),q,0,0);k.rotation.z=Math.PI/2;}});OBST.push([59,58,85,76]);
  bear(room,-54,0,-68,1.5);OBST.push([-60,-76,-48,-61]);
  room.traverse(o=>{if(o.isMesh){o.matrixAutoUpdate=false;o.updateMatrix();}});
  const bm=new Set();bed.traverse(o=>o.isMesh&&bm.add(o.material));
  let see=false;
  return{update(cam,x,z){
    left.visible=cam.x>-X+2;right.visible=cam.x<X-2;ch.visible=cam.x<90;
    const r=bed.userData.rect,inside=x!=null&&x>r[0]&&x<r[2]&&z>r[1]&&z<r[3];
    if(inside!==see){see=inside;for(const m of bm){m.transparent=see;m.opacity=see?.22:1;m.depthWrite=!see;m.needsUpdate=true;}}
  }};
}
