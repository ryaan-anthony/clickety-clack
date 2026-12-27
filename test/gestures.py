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
  shot(g,'1')
  # draw from the lower open end of the split, sweeping round
  p=g.evaluate('(()=>{const a=G.track.open().find(p=>p.pc.t==="split");return G.scr(a.x+Math.cos(a.h)*2,a.y,a.z+Math.sin(a.h)*2)})()')
  print('end at',p,'pieces',n())
  drag([p,(p[0]+60,p[1]+90),(330,560)],16,20);tick(60);print('after draw',n(),'hist');shot(g,'2')
  tile=lambda s:g.evaluate(f'(()=>{{const r=document.querySelector("{s}").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()')
  a=n();tap(*tile('.tile[data-t=straight]'));tick(40);print('tap straight',n()-a)
  a=n();tap(*tile('#join'));tick(80);print('tap join',n()-a);shot(g,'3')
  a=n();x,y=tile('.tile[data-t=curve]');drag([(x,y),(x,y-150),(120,300)],10,3);tick(40);print('drag piece out',n()-a);shot(g,'4')
  # select + turn + delete
  q=g.evaluate('(()=>{const p=G.track.list[G.track.list.length-1],e=evalPath(p,0,p.len[0]/2);return G.scr(e[0],e[1]+.6,e[2])})()');tap(*q);print('selected',g.evaluate('G.sel&&G.sel.t'));shot(g,'5')
  k=g.evaluate('G.sel&&[G.sel.id]');tap(*tile('#turn'));print('turned',k,g.evaluate('G.sel&&[G.sel.id]'));a=n();tap(*tile('#del'));print('deleted',n()-a)
  a=n();tap(*tile('#undo'));print('undo',n()-a)
  # play
  tap(*tile('#mode'));tick(30);print(g.evaluate('G.mode'),g.evaluate('G.trains.sets.map(s=>s.cars.map(c=>c.kind))'))
  car=lambda k:g.evaluate(f'(()=>{{const m=G.trains.cars.find(c=>c.kind=="{k}").mesh.position;return [...G.scr(m.x,m.y+1.2,m.z),m.x,m.z]}})()')
  c=car('steam');shot(g,'6');drag([c[:2],(c[0]+60,c[1]-5)],10,6);print('dragged',c[2:],car('steam')[2:],g.evaluate('G.trains.sets.map(s=>[s.cars.length,s.v])'));shot(g,'7')
  c=car('steam');tap(*c[:2]);print('run',g.evaluate('G.trains.cars.map(c=>c.run)'))
  for i in range(14):
    tick(120,1/60);print(g.evaluate('''[G.trains.sets.map(s=>s.cars.length),G.trains.loose.length,...G.trains.sets.map(s=>s.cars.slice(1).map((c,i)=>+Math.hypot(c.xyz[0]-s.cars[i].xyz[0],c.xyz[2]-s.cars[i].xyz[2]).toFixed(2)))]'''),end=' ')
  print();shot(g,'8')
run(f)
