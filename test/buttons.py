"""Long, wobbly presses must work on every button."""
from look import *
def f(g):
  cdp=g.context.new_cdp_session(g)
  def hold(s,ms=.8,wob=14):
    x,y=g.evaluate(f'(()=>{{const r=document.querySelector("{s}").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()')
    t=lambda k,*p:cdp.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':a,'y':b,'id':0} for a,b in p]})
    t('touchStart',(x,y));time.sleep(ms);t('touchMove',(x+wob,y+3));t('touchEnd');time.sleep(.05);g.evaluate('G.tick(.02)')
  n=lambda:g.evaluate('G.track.list.length')
  def ok(what,v): print('ok  ' if v else 'FAIL',what)
  hold('#mode');ok('play',g.evaluate('G.mode')=='play');hold('#mode',.02,0);ok('quick tap back to build',g.evaluate('G.mode')=='build')
  a=n();hold('.tile[data-t=straight]',.8,6);ok('add piece',n()==a+1);hold('#undo');ok('undo',n()==a)
  hold('#tidy');ok('ask',g.evaluate("$('ask').classList.contains('on')"));hold('#no');ok('no',n()==a and not g.evaluate("$('ask').classList.contains('on')"))
  hold('#tidy');hold('#yes');ok('yes',n()==0);hold('#undo');ok('undo brings it back',n()==a)
  hold('#snd');ok('sound off',g.evaluate("$('sndw').style.display")=='none')
run(f)
