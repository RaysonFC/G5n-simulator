'use strict';
const $=id=>document.getElementById(id);
let ctx, input, stream, mic, master, pre, shape, cabinet, delay, wet, feedback, limiter, generation=0;
const voices=new Set();
const presets={clean:[1,4800,0],solo:[1.8,4400,.19],rock:[5,3500,.03],lead:[8,3600,.19],metal:[15,2900,.02],metalSolo:[18,3400,.22]};
async function init(){
 if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});input=ctx.createGain();pre=ctx.createGain();shape=ctx.createWaveShaper();shape.oversample='2x';cabinet=ctx.createBiquadFilter();cabinet.type='lowpass';cabinet.Q.value=.65;delay=ctx.createDelay(1);delay.delayTime.value=.32;wet=ctx.createGain();feedback=ctx.createGain();feedback.gain.value=.23;master=ctx.createGain();limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=12;input.connect(pre).connect(shape).connect(cabinet);cabinet.connect(master);cabinet.connect(delay).connect(wet).connect(master);delay.connect(feedback).connect(delay);master.connect(limiter).connect(ctx.destination);apply();}
 await ctx.resume();
}
function apply(){if(!ctx)return;const p=presets[$('preset').value];pre.gain.value=p[0];const curve=new Float32Array(4096);for(let i=0;i<curve.length;i++){const x=2*i/(curve.length-1)-1;curve[i]=Math.tanh(x*1.4)/Math.tanh(1.4);}shape.curve=curve;cabinet.frequency.value=p[1];wet.gain.value=Number($('delay').value)/100*.45;master.gain.value=Number($('master').value)/100*.6;}
function note(midi,offset=0){const t=ctx.currentTime+offset;const f=440*Math.pow(2,(midi-69)/12);const sr=ctx.sampleRate;const duration=2.4;const b=ctx.createBuffer(1,Math.floor(sr*duration),sr);const data=b.getChannelData(0);const pos=[.08,.13,.19,.24,.29][Number($('pickup').value)];const strength=Number($('attack').value);const tone=Number($('tone').value)/100;const volume=Number($('vol').value)/100;const dual=['1','3'].includes($('pickup').value);for(let h=1;h<=Math.min(20,Math.floor(sr/(2*f)));h++){const weight=(Math.sin(Math.PI*h*pos)+(dual?Math.sin(Math.PI*h*(pos+.07)):0))/(dual?2:1);const amp=weight/Math.pow(h,1.05+(1-tone)*1.4);const decay=1.6/(1+h*.13);for(let i=0;i<data.length;i++){const s=i/sr;data[i]+=amp*Math.sin(2*Math.PI*f*h*s)*Math.exp(-s/decay)*Math.min(1,s/.004)*Math.min(1,(duration-s)/.05)*strength*volume*.22;}}const src=ctx.createBufferSource();src.buffer=b;src.connect(input);voices.add(src);src.onended=()=>{voices.delete(src);src.disconnect();};src.start(t);}
async function play(notes){try{await init();notes.forEach(([n,t])=>note(n,t));$('status').textContent='Motor ativo';}catch(e){$('status').textContent=e.message;}}
[['E2',40],['A2',45],['D3',50],['G3',55],['B3',59],['E4',64]].forEach(([name,n])=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>play([[n,0]]);$('strings').append(b);});
$('chord').onclick=()=>play([40,47,52,56,59,64].map((n,i)=>[n,i*.035]));
$('riff').onclick=()=>play([40,40,43,45,40,47,45,43].map((n,i)=>[n,i*.24]));
$('preset').onchange=()=>{$('delay').value=Math.round(presets[$('preset').value][2]*100/.45);apply();};
$('master').oninput=$('delay').oninput=apply;
function disconnect(){generation++;if(mic){mic.disconnect();mic=null;}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}$('status').textContent='Entrada física desligada';}
$('disconnect').onclick=disconnect;
$('connect').onclick=async()=>{disconnect();const token=generation;try{await init();const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});if(token!==generation){s.getTracks().forEach(t=>t.stop());return;}stream=s;mic=ctx.createMediaStreamSource(stream);mic.connect(input);$('status').textContent='Entrada física ativa — ajuste o volume com cuidado';}catch(e){$('status').textContent='Entrada indisponível: '+e.message;}};
$('stop').onclick=()=>{disconnect();for(const v of voices){try{v.stop();}catch{}}if(ctx)ctx.suspend();$('status').textContent='Áudio desligado';};
window.addEventListener('pagehide',()=>{disconnect();if(ctx)ctx.close();});