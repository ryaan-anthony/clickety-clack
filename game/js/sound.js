// All sound is synthesised, so there are no audio files to load.
const Snd=(()=>{
  let A=null,out,noise,roll,rollF,last=0,on=true;
  const go=()=>{if(A){A.state==='suspended'&&A.resume();return;}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    try{A=new C();}catch(e){return;}out=A.createGain();out.gain.value=on?.8:0;const cp=A.createDynamicsCompressor();out.connect(cp);cp.connect(A.destination);
    noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.6+w*.4;d[i]=b*1.6;}
    const s=A.createBufferSource();s.buffer=noise;s.loop=true;rollF=A.createBiquadFilter();rollF.type='bandpass';rollF.frequency.value=320;rollF.Q.value=.8;roll=A.createGain();roll.gain.value=0;s.connect(rollF);rollF.connect(roll);roll.connect(out);s.start();};
  const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);};
  const tone=(f,v,d,type='sine',when=0,f2)=>{if(!A)return;const t=A.currentTime+when,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);env(g,t,v,.002,d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.05);};
  const puff=(f,q,v,d,when=0)=>{if(!A)return;const t=A.currentTime+when,s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;b.type='bandpass';b.frequency.value=f;b.Q.value=q;env(g,t,v,.002,d);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d+.05);};
  // a knock on wood: a few short, inharmonic resonances plus the tap itself
  const wood=(p,v,when=0)=>{p*=.94+Math.random()*.12;tone(p,v*.5,.07,'sine',when);tone(p*2.71,v*.28,.04,'sine',when);tone(p*5.1,v*.12,.02,'sine',when);puff(p*3,1.2,v*.5,.025,when);};
  return{go,sleep:()=>A&&A.suspend(),wake:()=>A&&A.resume(),toggle(){on=!on;if(out)out.gain.value=on?.8:0;return on;},
    clack:(v=.6,w=0)=>{wood(620,v,w);wood(880,v*.5,w+.035);},click:()=>wood(1100,.4),
    no:()=>{wood(240,.6);wood(200,.6,.09);},
    joint(sp){const t=performance.now();if(t-last<55)return;last=t;wood(430,Math.min(.4,.08+sp*.011));},
    snap(v=1){puff(4200,2,.5*v,.012);tone(2300,.22*v,.035,'triangle');tone(3420,.12*v,.03,'triangle');wood(980,.45*v,.004);},
    thud(v){wood(260+Math.random()*120,v);puff(140,.7,v*.7,.12);},fall(){tone(720,.09,.3,'sine',0,240);},
    whistle(k){if(!A)return;const F=k==='steam'?[587,740,880]:k==='diesel'?[311,370,466]:[880,1109];for(const[w,d]of k==='steam'?[[0,.16],[.24,.55]]:k==='diesel'?[[0,.6]]:[[0,.12],[.17,.2]])
      {const t=A.currentTime+w;for(const f of F){const o=A.createOscillator(),g=A.createGain(),b=A.createBiquadFilter();o.type=k==='diesel'?'sawtooth':'triangle';b.type='lowpass';b.frequency.value=k==='diesel'?1100:2600;o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.03);g.gain.setValueAtTime(.075,t+d);g.gain.linearRampToValueAtTime(0,t+d+.12);o.connect(b);b.connect(g);g.connect(out);o.start(t);o.stop(t+d+.2);}if(k==='steam')puff(2400,1,.12,d,w);}},
    tada(){[523,659,784,1047].forEach((f,i)=>{tone(f,.2,.35,'triangle',i*.09);wood(f*1.5,.15,i*.09);});},
    rolling(sp){if(roll){roll.gain.setTargetAtTime(Math.min(.2,sp*.0065),A.currentTime,.06);rollF.frequency.setTargetAtTime(240+sp*13,A.currentTime,.06);}}};
})();
