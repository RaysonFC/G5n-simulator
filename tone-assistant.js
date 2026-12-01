/* Rule-based tone assistant; suggestions are not calibrated Zoom presets. */
(function(){
'use strict';
function build(db,style,solo,bpm){
 const profiles={Clean:['FD TWNR','FD2x12',24],Crunch:['UK 30A','UK2x12',45],Rock:['MS 800','MS4x12',62],Metal:['BG MK3','MK3 1x12',70],Worship:['FD TWNR','FD2x12',28]};
 if(!Object.prototype.hasOwnProperty.call(profiles,style)||!Number.isFinite(bpm)||bpm<40||bpm>240)throw Error('Seleção inválida');
 const [amp,cab,gain]=profiles[style], result=[];
 function add(name,values={}){
  const cat=Object.keys(db).find(c=>db[c].some(f=>f.name===name));
  if(!cat)throw Error('Efeito ausente: '+name);
  const fx=JSON.parse(JSON.stringify(db[cat].find(f=>f.name===name)));
  for(const [key,v] of Object.entries(values)){
   const p=fx.params.find(p=>p.n===key);
   if(!p||!Number.isFinite(v)||v<(p.min??0)||v>p.max)throw Error('Parâmetro inválido: '+name+' '+key);
   p.v=v;
  }
  result.push({...fx,cat,on:true});
 }
 add('PDL Vol');add('ZNR',{DETCT:1,Depth:80,THRSH:style==='Metal'?40:25,Decay:37});
 add('Comp',{Sense:style==='Metal'?3:5,ATTCK:1,VOL:90});
 if(style==='Metal'||style==='Rock'||solo||style==='Crunch')add('TS Drive',{Gain:style==='Metal'?12:solo?35:24,Tone:45,VOL:75});
 add(amp,amp==='BG MK3'?{Gain1:gain,Gain2:solo?75:65,MID:solo?65:50,VOL:65}:{Gain:gain+(solo?5:0),VOL:65});
 add(cab,{MIC:1,Hi:45,Lo:50});
 if(style==='Worship'||style==='Clean')add('Chorus',{Depth:30,Rate:15,Mix:20});
 if(solo||style==='Worship')add('Delay',{Time:Math.round(60000/bpm*(style==='Worship'?.75:1)), 'F.B':style==='Worship'?35:25,Mix:style==='Worship'?30:20});
 add(style==='Worship'?'Hall':'Room',{Decay:style==='Worship'?24:12,Mix:style==='Worship'?32:solo?20:12});
 if(result.length>9)throw Error('Limite de slots excedido');
 return {name:(style+' '+(solo?'SOLO':'BASE')).toUpperCase(),chain:result,out:{master:60,boost:solo?12:0,tone:50}};
}
if(typeof module!=='undefined'&&module.exports){module.exports=build;return;}
const panel=document.createElement('section');
panel.id='tone-assistant';panel.hidden=true;
panel.style.cssText='padding:16px;border:1px solid var(--muted);margin:12px 0;border-radius:8px';
panel.innerHTML='<h2>ASSISTENTE DE TIMBRES</h2><p>Sugestões para guitarra single-coil e saída direta à mesa. Simulação aproximada.</p><label>Estilo <select id="ta-style"><option>Clean</option><option>Crunch</option><option>Rock</option><option>Metal</option><option>Worship</option></select></label> <label>Uso <select id="ta-role"><option>Base</option><option>Solo</option></select></label> <label>BPM <input id="ta-bpm" type="number" min="40" max="240" value="120" style="width:70px"></label> <button class="btn" id="ta-generate">GERAR</button><pre id="ta-preview" style="white-space:pre-wrap"></pre><button class="btn primary" id="ta-apply" disabled>APLICAR COMO NOVO PATCH</button> <button class="btn" id="ta-close">FECHAR</button><p>Aplicar abre um patch não salvo. Use Guitar Sound Test para ouvir e SALVAR PATCH para guardar.</p>';
const controls=document.querySelector('.controls-row');
if(!controls)return;
controls.before(panel);
const toggle=document.createElement('button');toggle.className='btn';toggle.textContent='ASSISTENTE DE TIMBRES';controls.prepend(toggle);
const get=id=>document.getElementById(id);
let draft=null;
function invalidate(){draft=null;get('ta-apply').disabled=true;get('ta-preview').textContent='Gere uma nova sugestão.';}
['ta-style','ta-role','ta-bpm'].forEach(id=>get(id).addEventListener('input',invalidate));
toggle.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollIntoView({block:'nearest'});};
get('ta-close').onclick=()=>{panel.hidden=true;};
get('ta-generate').onclick=()=>{invalidate();try{draft=build(FX_DB,get('ta-style').value,get('ta-role').value==='Solo',Number(get('ta-bpm').value));get('ta-preview').textContent=draft.name+' · '+draft.chain.length+'/9\n'+draft.chain.map(f=>f.name+': '+f.params.map(p=>p.n+' '+(p.options?p.options[p.v]:p.v)).join(' | ')).join('\n');get('ta-apply').disabled=false;}catch(e){get('ta-preview').textContent=e.message;}};
get('ta-apply').onclick=()=>{if(!draft||!confirm('Abrir novo patch? Alterações não salvas no patch atual serão descartadas. Patches salvos serão preservados.'))return;stopDrag();newPatch();chain=deepClone(draft.chain);patchOut=normalizePatchOut(draft.out);document.getElementById('patchNameInput').value=draft.name;selIdx=0;unitPage=0;renderAll();panel.hidden=true;showToast('TIMBRE APLICADO — SALVE SE DESEJAR');};
})();
