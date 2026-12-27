from look import *
def f(g):
  cdp=g.context.new_cdp_session(g)
  def t(kind,*pts): cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(pts)]})
  tick=lambda n=1,d=.016:g.evaluate(f'for(let i=0;i<{n};i++)G.tick({d})')
  def drag(path,steps=12,hold=0,per=2):
    t('touchStart',path[0])
    for a,b in zip(path,path[1:]):
      for i in range(1,steps+1): t('touchMove',(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps));time.sleep(.03);tick(per)
    for _ in range(hold): time.sleep(.03);tick(per)
    t('touchEnd')
  def tap(x,y): t('touchStart',(x,y));t('touchEnd');tick(2)
  n=lambda:g.evaluate('G.track.list.length')
  end=lambda:g.evaluate('(()=>{const a=G.active;return G.scr(a.x+Math.cos(a.h)*2,a.y,a.z+Math.sin(a.h)*2)})()')

  g.evaluate("G.setMode('play');Object.assign(G.view,{x:0,z:14,d:70,gx:null});G.tick(.01)")
  q=g.evaluate("(()=>{const p=G.track.list[2],q=evalPath(p,p.sw,3.5);return G.scr(q[0],q[1],q[2])})()");
  print('blocked while train is on it?',g.evaluate("G.trains.canSwitch(G.track.list[2])"));g.evaluate("G.trains.cars.forEach(c=>G.trains.drop(c))");tap(*q);print('switch at',q,g.evaluate("G.track.list[2].sw"))
  t('touchStart',(150,300));t('touchStart',(150,300),(250,300))
  for i in range(8): t('touchMove',(150-i*8,300),(250+i*8,300))
  print('pinch 70 ->',g.evaluate('G.view.d'));t('touchEnd')
  # fuzz: many random railways; every join must be exact and trains must keep their spacing
  print(g.evaluate("""()=>{let joins=0,fail=0,ms=0,bad=0,gap=0,broke=0,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(42);
   for(let r=0;r<40;r++){G.trains.cars.forEach(c=>G.trains.drop(c));G.setList([]);G.active=null;Object.assign(G.view,{x:0,z:15});G.setMode('build');
    const T=['straight','curve','curve','curve','ramp','split','cross','tunnel'];for(let i=0;i<14;i++){const t=T[rnd()*8|0];G.lay(t,t==='curve'||t==='ramp'?(rnd()*2|0):0);}
    const t=performance.now();if(G.track.open().length>1){G.join()?joins++:fail++;}ms=Math.max(ms,performance.now()-t);
    G.track.list.forEach(p=>{if(!G.track.fits(p))bad++;p.ports.forEach(q=>{if(q.link&&Math.hypot(q.x-q.link.x,q.z-q.link.z,q.y-q.link.y)>.13)gap++;});});
    G.setMode('play');const e=G.trains.cars[0];if(!e)continue;e.run=1;for(let i=0;i<900;i++){if(i%200===199)G.track.list.forEach(p=>{if(p.t==='split'&&G.trains.canSwitch(p))p.sw^=1});G.trains.step(1/60);G.trains.sets.forEach(s=>s.cars.forEach((c,i)=>{if(i){const p=pointAt(s.cars[i-1].pos,-(s.cars[i-1].len+c.len)/2);if(Math.hypot(p[0]-c.xyz[0],p[2]-c.xyz[2])>.3)broke++;}}));G.trains.loose.forEach(c=>{if(!isFinite(c.mesh.position.x)||c.mesh.position.y<-3)broke+=1000;});}}
   return{joins,fail,ms,bad,gap,broke}}"""))
  g.evaluate("G.setMode('build')");print('save/load',g.evaluate("(()=>{const s=JSON.stringify(G.state());return [s.length,JSON.parse(s).p.map(load1).every(Boolean)]})()"))
  g.evaluate("G.render()");print('ok');shot(g,'s')
run(f)
