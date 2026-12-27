import os,sys,time
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(ROOT,'test','shots'),exist_ok=True)
from playwright.sync_api import sync_playwright
import http.server,threading,functools
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.join(ROOT,'game'))
class Q(http.server.ThreadingHTTPServer): pass
h.log_message=lambda *a:None
import http.server as hs; hs.SimpleHTTPRequestHandler.log_message=lambda *a:None
s=Q(('127.0.0.1',8123),h);threading.Thread(target=s.serve_forever,daemon=True).start()
def run(fn,w=412,hh=870,touch=True):
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':w,'height':hh},has_touch=touch);g=c.new_page()
    g.on('console',lambda m:m.type=='error' and print('ERR',m.text));g.on('pageerror',lambda e:print('PAGEERR',e.stack[:600]))
    g.goto('http://127.0.0.1:8123/index.html');g.wait_for_function('G.track',timeout=60000);g.evaluate('G.stop=1;for(let i=0;i<150;i++)G.tick(.03)')
    fn(g);b.close()
def shot(g,n): g.evaluate('G.tick(.001);G.render()');g.screenshot(path=os.path.join(ROOT,'test','shots',n+'.png'))
