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

  tile=lambda s:g.evaluate(f'(()=>{{const r=document.querySelector("{s}").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()')
  def pt(js): return g.evaluate('(()=>{'+js+'})()')
  shot(g,'1')
  # select a piece in the middle, turn it, delete it
  q=pt("const p=G.track.list[4],e=evalPath(p,0,4);return G.scr(e[0],e[1]+.6,e[2])");tap(*q);print('sel',g.evaluate('G.sel&&G.sel.t'));shot(g,'2')
  tap(*tile('#del'));print('n',n(),'active',g.evaluate('!!G.active'));tap(*tile('#undo'));print('n',n())
  q=pt("const p=G.track.list.at(-1),e=evalPath(p,0,1);return G.scr(e[0],e[1]+.6,e[2])");tap(*q);print('sel',g.evaluate('G.sel&&G.sel.t'))
  # split: turn cycles, add up to top level, ramp down, tunnel, cross, long random build
  r=g.evaluate("""()=>{const r=[];for(const [t,k] of [['ramp',0],['ramp',0],['straight',0],['curve',0],['curve',0],['ramp',1],['ramp',1],['ramp',1],['tunnel',0],['cross',0],['straight',0]])r.push(!!G.lay(t,k));for(let i=0;i<60;i++)G.tick(.03);return r}""");print(r);shot(g,'3')
  tap(*tile('#mode'));tick(30)
  # drive off the raised end
  g.evaluate("""()=>{G.trains.cars.forEach(c=>G.trains.drop(c));G.setList(G.track.list.slice(0,10));G.view.gx=null;const T=G.trains,pc=G.track.list[5];for(const [i,k] of [[5,'steam'],[4,'coach']]){}
   const c=T.car('steam');T.rail(c,{pc:G.track.list[7],pi:0,s:3,dir:1});G.addCar('coach');G.addCar('logs');G.addCar('caboose');Object.assign(G.view,{x:0,z:4,d:55,yaw:.2});c.run=1}""")
  for i in range(4): tick(55,1/60);print(g.evaluate('[G.trains.sets.map(s=>s.cars.length),G.trains.loose.map(c=>c.mesh.position.toArray().map(v=>+v.toFixed(1)))]'));shot(g,str(4+i))
  tick(400,1/60);print('rest',g.evaluate('[G.trains.sets.length,G.trains.loose.map(c=>[+c.body.q.toFixed(1),...c.mesh.position.toArray().map(v=>+v.toFixed(1))])]'));shot(g,'8')
  # pick a fallen one up and put it back on the track
  c=pt("const m=G.trains.loose[0].mesh.position;return G.scr(m.x,m.y+1,m.z)");e=pt("const q=evalPath(G.track.list[4],0,4);return G.scr(q[0],q[1]+.6,q[2])")
  drag([c,((c[0]+e[0])/2,(c[1]+e[1])/2-20),e],10,10);tick(20);print('re-railed',g.evaluate('G.trains.sets.map(s=>s.cars.map(c=>c.kind))'));shot(g,'9')
  # split switch
  g.evaluate("Object.assign(G.view,{x:0,z:14,d:70,yaw:0,gx:null});G.tick(.01)")
  s0=pt("return G.track.list[2].sw");q=pt("const p=G.track.list[2],q=evalPath(p,p.sw,3.5);return G.scr(q[0],q[1],q[2])");tap(*q);print('switch',s0,pt("return G.track.list[2].sw"))
  # resting thumb, second finger pans
  v=g.evaluate('G.view.x');t('touchStart',(30,700));time.sleep(.45);t('touchStart',(30,700),(300,650))
  for i in range(8): t('touchMove',(30,700),(300-i*12,650))
  print('thumb pan',v,g.evaluate('[G.view.x,G.act&&G.act.m]'));t('touchEnd')
  v=g.evaluate('G.view.d');t('touchStart',(150,600),(250,600));
  for i in range(8): t('touchMove',(150-i*8,600),(250+i*8,600))
  print('pinch',v,g.evaluate('[G.view.d,G.act&&G.act.m]'));t('touchEnd')
  # sideways crash + magnets
  g.evaluate("G.trains.cars.forEach(c=>G.trains.drop(c))")
  print(g.evaluate("""()=>{const T=G.trains,L=G.track.list,a=T.car('diesel'),b=T.car('gems');T.rail(a,{pc:L[0],pi:0,s:3,dir:1});T.rail(b,{pc:L[4],pi:0,s:6,dir:-1});a.run=1;let r=[];for(let i=0;i<300&&T.sets.length>1;i++)T.step(1/60);const s=T.sets[0];r.push(T.sets.length,s.cars.map(c=>c.kind+c.f));a.run=0;s.v=0;T.tap(b);for(let i=0;i<200;i++)T.step(1/60);r.push(T.sets.length);return r}"""))
  g.evaluate("localStorage.clear()")
run(f)
def o(g):
  g.evaluate("Object.assign(G.view,{x:4,z:-34,d:165,yaw:-.16,gx:null})");shot(g,'o')
  g.evaluate("Object.assign(G.view,{x:-50,z:-20,d:120,yaw:-.5,gx:null})");shot(g,'p')
  g.evaluate("Object.assign(G.view,{x:4,z:-34,d:165,yaw:-.16,gx:null})");g.set_viewport_size({'width':412,'height':870});time.sleep(.5);shot(g,'q')
  g.set_viewport_size({'width':870,'height':412});time.sleep(.5);g.evaluate("Object.assign(G.view,{x:0,z:10,d:60,yaw:0,gx:null})");shot(g,'r')
run(o,1280,800)
