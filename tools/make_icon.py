"""Draws the app icon from the game's own models. Needs Playwright and Chrome."""
import base64, io, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT + "/test")
from look import run
from PIL import Image, ImageDraw
def f(g):
    u = g.evaluate("""()=>{const c=document.createElement('canvas'),r=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(1296,1296,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
      const s=new THREE.Scene(),m=new THREE.PerspectiveCamera(20,1,1,300);s.add(new THREE.HemisphereLight('#fff','#c99a6a',2.1));const l=new THREE.DirectionalLight('#fff0d6',2.8);l.position.set(-6,16,9);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.normalBias=.04;Object.assign(l.shadow.camera,{left:-12,right:12,top:12,bottom:-12});s.add(l);
      for(let i=-3;i<3;i++)s.add(trackMesh(make('straight',0,i*8,0,0,0)));const t=KINDS.steam.build();t.position.set(.1,TOP,0);t.scale.setScalar(1.12);s.add(t);
      const p=new THREE.Vector3(.1,1.7,0);m.position.copy(p).add(new THREE.Vector3(.62,.5,1).normalize().multiplyScalar(33));m.lookAt(p);r.render(s,m);return c.toDataURL();}""")
    a = Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA")
    art = Image.new("RGBA", a.size); d = ImageDraw.Draw(art); d.ellipse((150, 150, 1146, 1146), fill="#f1b740"); d.ellipse((190, 190, 1106, 1106), fill="#2b7391"); art.alpha_composite(a)
    art.resize((432, 432), Image.LANCZOS).save(ROOT + "/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_art.png", optimize=True)
    bg = Image.new("RGBA", a.size, "#23607a"); bg.alpha_composite(art)
    os.makedirs(ROOT + "/store", exist_ok=True); bg.crop((216, 216, 1080, 1080)).convert("RGB").resize((512, 512), Image.LANCZOS).save(ROOT + "/store/icon-512.png")
run(f)
