(function(){
'use strict';
function pitch(samples,rate){
 const n=samples.length, min=Math.floor(rate/500),max=Math.min(Math.ceil(rate/65),Math.floor(n/2));let mean=0;
 for(const x of samples)mean+=x;mean/=n;
 let energy=0;for(const x of samples)energy+=(x-mean)**2;
 if(Math.sqrt(energy/n)<.008||max<=min)return null;
 const c=new Float64Array(max+1);
 for(let lag=min-1;lag<=max;lag++){let ab=0,a=0,b=0;for(let i=0;i<n-max;i++){const x=samples[i]-mean,y=samples[i+lag]-mean;ab+=x*y;a+=x*x;b+=y*y;}c[lag]=ab/Math.sqrt(a*b||1);}
 for(let l=min;l<max;l++)if(c[l]>.85&&c[l]>=c[l-1]&&c[l]>c[l+1]){const d=c[l-1]-2*c[l]+c[l+1];return rate/(l+(d? .5*(c[l-1]-c[l+1])/d:0));}return null;
}
function note(hz){if(!Number.isFinite(hz)||hz<=0)return null;const m=69+12*Math.log2(hz/440),k=Math.round(m);return {name:['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][((k%12)+12)%12]+(Math.floor(k/12)-1),cents:Math.round((m-k)*100)};}
if(typeof module!=='undefined'&&module.exports){module.exports={pitch,note};return;}
const controls=document.querySelector('.controls-row');if(!controls)return;
const panel=document.createElement('section');panel.hidden=true;panel.style.cssText='padding:16px;border:1px solid #666;border-radius:8px;margin:12px 0';
panel.innerHTML='<h2>AFINADOR E METRÔNOMO</h2><p>Use entrada limpa e toque uma corda por vez. O afinador não reproduz o microfone.</p><button class="btn" id="pt-tune">LIGAR AFINADOR</button> <output id="pt-note" aria-live="polite">Desligado</output><hr><label>BPM <input id="pt-bpm" type="number" min="40" max="240" value="120"></label> <label>Compasso <select id="pt-meter"><option value="2">2/4</option><option value="3">3/4</option><option value="4" selected>4/4</option><option value="6">6/8</option></select></label> <label>Volume <input id="pt-vol" type="range" min="0" max="100" value="30"></label> <button class="btn" id="pt-click">INICIAR</button> <output id="pt-beat"></output> <button class="btn" id="pt-close">FECHAR</button>';
controls.before(panel);const toggle=document.createElement('button');toggle.className='btn';toggle.textContent='AFINADOR / METRÔNOMO';controls.prepend(toggle);
const el=id=>document.getElementById(id);let ctx,stream,source,analyser,tuneTimer,clickTimer,token=0,beat=0,next=0,voices=new Set(),playing=false,clickToken=0;
async function audio(){if(!ctx)ctx=new AudioContext();await ctx.resume();return ctx;}
function stopTune(){token++;clearInterval(tuneTimer);tuneTimer=null;if(source)source.disconnect();if(stream)stream.getTracks().forEach(t=>t.stop());source=stream=analyser=null;el('pt-note').textContent='Desligado';el('pt-tune').textContent='LIGAR AFINADOR';}
el('pt-tune').onclick=async()=>{if(stream||el('pt-tune').textContent==='CANCELAR'){stopTune();return;}const id=++token;el('pt-tune').textContent='CANCELAR';try{const a=await audio();const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(id!==token){s.getTracks().forEach(t=>t.stop());return;}stream=s;source=a.createMediaStreamSource(s);analyser=a.createAnalyser();analyser.fftSize=4096;source.connect(analyser);const data=new Float32Array(4096);el('pt-tune').textContent='DESLIGAR AFINADOR';tuneTimer=setInterval(()=>{analyser.getFloatTimeDomainData(data);const f=pitch(data,a.sampleRate),n=note(f);el('pt-note').textContent=n?n.name+' · '+f.toFixed(2)+' Hz · '+(n.cents>0?'+':'')+n.cents+' cents'+(Math.abs(n.cents)<=5?' · AFINADO':''):'Toque uma corda';},150);}catch(e){if(id===token){stopTune();el('pt-note').textContent='Entrada indisponível: '+e.message;}}};
function stopClick(){clickToken++;playing=false;clearInterval(clickTimer);for(const o of voices){try{o.stop();}catch{}}voices.clear();el('pt-click').textContent='INICIAR';el('pt-beat').textContent='';}
function schedule(){const bpm=Math.max(40,Math.min(240,Number(el('pt-bpm').value)||120)),meter=Number(el('pt-meter').value);if(next<ctx.currentTime)next=ctx.currentTime+.02;while(next<ctx.currentTime+.1){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=beat%meter===0?1500:1000;g.gain.setValueAtTime(Number(el('pt-vol').value)/100*.12,next);g.gain.linearRampToValueAtTime(0,next+.035);o.connect(g).connect(ctx.destination);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};o.start(next);o.stop(next+.04);el('pt-beat').textContent=(beat%meter+1)+' / '+meter;beat++;next+=60/bpm;}}
el('pt-click').onclick=async()=>{if(playing){stopClick();return;}playing=true;const id=++clickToken;el('pt-click').textContent='PARAR';try{await audio();if(!playing||id!==clickToken)return;beat=0;next=ctx.currentTime+.03;el('pt-click').textContent='PARAR';schedule();clickTimer=setInterval(schedule,25);}catch{if(id===clickToken)stopClick();}};
function close(){stopTune();stopClick();panel.hidden=true;}toggle.onclick=()=>{if(panel.hidden)panel.hidden=false;else close();};el('pt-close').onclick=close;window.addEventListener('pagehide',close);
})();