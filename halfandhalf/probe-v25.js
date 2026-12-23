(()=>{
'use strict';
if(location.hostname!=='halfandhalf.art')return alert('請在 halfandhalf.art 執行');
if(window.HHProbe25)return window.HHProbe25.finish();
const $=s=>document.querySelector(s), board=()=>$('canvas[data-testid="canvas"]'),now=()=>performance.now(),start=now(),ms=()=>Math.round(now()-start),round=x=>Math.round(x*100)/100;
let undo=[],ids=new WeakMap(),contexts=[],active=true,stroke=null,last=null,phase='等待',seq=0,frame=now(),timer,raf,report,after=0;
const data={version:'25.1',dpr:devicePixelRatio,contexts,changes:[],edges:[],events:{},samples:[],groups:[],frames:[0,0,0,0],maxFrame:0,errors:[],controls:[],stages:{},capture:0};
const add=(o,k,v=1)=>o[k]=(o[k]||0)+v;
const push=(a,v,n)=>{if(a.length<n)a.push(v)};
const err=e=>push(data.errors,String(e?.name||e),8);
const box=document.createElement('div');box.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 5px);right:6px;z-index:2147483647;background:#171717eb;color:white;border-radius:12px;padding:7px;font:12px system-ui;max-width:88vw';
const status=document.createElement('span'),btn=document.createElement('button');btn.style.cssText='color:#181818;background:#fff;border:0;border-radius:8px;padding:7px;font:13px system-ui;margin-left:7px';btn.textContent='結束並複製';box.append(status,btn);document.body.append(box);
function id(c){
 if(!c||typeof c.width!=='number')return 0;
 let o=ids.get(c);if(o&&o.w===c.width&&o.h===c.height)return o.id;
 if(contexts.length>=30)return 0;
 o={id:contexts.length+1,w:c.width,h:c.height,role:c===board()?'board':c.isConnected?'other':'buffer',first:ms(),calls:{},sampledStyles:{},timing:{}};ids.set(c,o);contexts.push(o);return o.id
}
function info(c){let i=id(c);return contexts[i-1]}
function stage(){
 const c=board(),r=c?.getBoundingClientRect(),done=$('[data-testid="done"]'),b=$('[aria-label="Brush"]');
 let p=c&&r?.width&&b?(b.disabled?'鎖定':'繪圖'):seq?'合圖或離場':'等待';
 let key=[p,id(c),Math.round(r?.width||0),Math.round(r?.height||0),!!done?.disabled].join('/');
 if(key!==last){last=key;push(data.changes,[ms(),key],32);if(seq&&p==='合圖或離場'&&!after)after=ms()}
 phase=p;status.textContent='監測 '+phase+' · '+seq+' 筆';
 if((after&&ms()-after>3500)||ms()>90000)finish()
}
function group(){let i=Math.floor((Math.max(1,seq)-1)/25);if(i>=80)return data.groups[79];return data.groups[i]??={from:25*i+1,n:0,move:0,pts:0,draw:{},busy:0}}
function close(reason){if(!stroke)return;let s=stroke;stroke=null;s.end=reason;s.duration=ms()-s.t;s.busy=round(s.busy);if(s.n<=8||s.n%50===0||s.tool!=='Brush'&&s.n<25)push(data.samples,s,40);data.last=s}
const pending=new WeakMap();function event(e){
 try{
 if(!e.target?.matches?.('canvas[data-testid="canvas"]'))return;
 let k=e.type;if(k==='gotpointercapture')data.capture++;add(data.events,(e.isTrusted?'real/':'script/')+k);
 if(k==='pointerdown'){
 close('next');seq++;let tool=['Fill','Eraser','Brush'].find(x=>$('[aria-label="'+x+'"][aria-pressed="true"]'))||'?';
 stroke={n:seq,t:ms(),tool,source:e.isTrusted?'real':'script',device:e.pointerType,moves:0,pts:0,draw:{},busy:0};group().n++
 }
 let s=stroke;if(!s)return; if(k.startsWith('pointer')){s.pressureMin=Math.min(s.pressureMin??1,e.pressure);s.pressureMax=Math.max(s.pressureMax??0,e.pressure)}
 if(k==='pointermove'){let n=1;try{n=e.getCoalescedEvents?.().length||1}catch{}s.moves++;s.pts+=n;group().move++;group().pts+=n;data.maxBatch=Math.max(n,data.maxBatch||0)}
 if(k.startsWith('pointer')){pending.set(e,[s,now()]);if(k==='pointerup'||k==='pointercancel')queueMicrotask(()=>{if(s===stroke)close(k)})}
 }catch(e){err(e)}
}
function on(k,f){window.addEventListener(k,f,true);undo.push(()=>window.removeEventListener(k,f,true))}
for(let k of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture'])on(k,event);
function end(e){let item=pending.get(e);if(!item||item[0]!==stroke)return;let dt=now()-item[1];stroke.busy+=dt;group().busy+=dt;add(data.events,'timed');if(e.type==='pointerup'||e.type==='pointercancel')close(e.type)}
for(let k of ['pointerdown','pointermove','pointerup','pointercancel']){window.addEventListener(k,end);undo.push(()=>window.removeEventListener(k,end))}
on('click',e=>{let b=e.target?.closest?.('button');if(!b||box.contains(b))return;let name=b.getAttribute('aria-label')||b.dataset.testid||'';if(/^(Ink #[a-f0-9]{6}|Brush|Fill|Undo|Clear|Eraser|More colors|done)$/i.test(name))push(data.controls,[ms(),name],40)});
on('input',e=>{if(e.target?.matches?.('input[type=color][aria-label="Custom color"]'))push(data.controls,[ms(),e.target.value],40)});

const edges=new Map(),anchors=new WeakMap();
function observe(ctx,k,a,duration){
 const o=info(ctx.canvas);if(!o)return;
 if(k==='moveTo'){if(seq&&o.w===360&&o.h===450){let point=anchors.get(ctx);if(!point){point=[a[0],a[1]];anchors.set(ctx,point);o.anchorAt=seq}if(point[0]===a[0]&&point[1]===a[1]){add(o.calls,'anchorMatches');add(group().draw,'anchorMatches');if(stroke)add(stroke.draw,'anchorMatches')}}return}
 let count=add(o.calls,k);if(count===1){let m=ctx.getTransform();o.scale=[round(m.a),round(m.d)]}
 if(duration!=null){let t=o.timing[k]??=[0,0,0];t[0]++;t[1]+=duration;t[2]=Math.max(t[2],duration)}
 let main=o.role==='board'||(o.w===360&&o.h===450);
 if(main){
 if(seq)add(group().draw,k);if(stroke)add(stroke.draw,k);
 add(data.stages[phase]??={},k);
 if(k==='stroke'||k==='arc'||k==='fillRect'){
 if(count>8&&count%32!==0&&stroke?.draw[k]!==1)return;
 let style=[k,k==='stroke'?ctx.strokeStyle:ctx.fillStyle,round(ctx.lineWidth),k==='arc'?round(a[2]):'',ctx.globalCompositeOperation,ctx.globalAlpha,ctx.lineCap,ctx.lineJoin].join('/');
 if(o.sampledStyles[style]||Object.keys(o.sampledStyles).length<40)add(o.sampledStyles,style)
 }
 }
 if(k==='drawImage'){
 let src=id(a[0]);let key=src+'>'+o.id+'/'+a.slice(1).map(round).join(',')+'/'+Number(ctx.imageSmoothingEnabled);
 let edge=edges.get(key);if(!edge&&edges.size<32){edge={key,first:ms(),n:0};edges.set(key,edge);data.edges.push(edge)}
 if(edge){edge.n++;if(edge.n<5||edge.n%30===0)edge.lastSample=ms();edge.phase=phase}
 }
 if((k==='putImageData'||k==='getImageData'||k==='clearRect')&&count===1)o[k]=k==='putImageData'?[a[0].width,a[0].height]:a.slice(0,4)
}
function patch(p,k){
 let old=p[k];if(typeof old!=='function')return;let idx=0;
 function wrapped(...a){
 if(!active)return old.apply(this,a);
 let time=k!=='moveTo'&&(++idx<5||idx%64===0),t=time?now():0;
 let v=old.apply(this,a);try{observe(this,k,a,time?now()-t:null)}catch(e){err(e)}return v
 }
 try{p[k]=wrapped;undo.push(()=>{if(p[k]===wrapped)p[k]=old})}catch(e){err(e)}
}
for(const p of new Set([window.CanvasRenderingContext2D?.prototype,window.OffscreenCanvasRenderingContext2D?.prototype]))if(p)for(const k of ['moveTo','clearRect','drawImage','stroke','arc','fill','fillRect','getImageData','putImageData'])patch(p,k);
function tick(t){if(!active)return;let dt=t-frame;frame=t;if(dt>0){data.frames[dt<20?0:dt<34?1:dt<67?2:3]++;data.maxFrame=Math.max(data.maxFrame,round(dt))}raf=requestAnimationFrame(tick)}
function finish(){
 if(!active)return;active=false;clearInterval(timer);cancelAnimationFrame(raf);close('stop');for(let f of undo.reverse())try{f()}catch(e){err(e)}
 data.ms=ms();data.n=seq;for(let o of contexts)for(let a of Object.values(o.timing)){a[1]=round(a[1]);a[2]=round(a[2])}
 for(let g of data.groups)if(g)g.busy=round(g.busy);
 report=JSON.stringify(data);status.textContent='已停止 · '+seq+' 筆';btn.textContent='複製報告';
 let x=document.createElement('button');x.textContent='關閉';x.style.cssText=btn.style.cssText;x.onclick=()=>{box.remove();delete window.HHProbe25};box.append(x)
}
btn.onclick=async()=>{finish();try{await navigator.clipboard.writeText(report);btn.textContent='已複製'}catch{let a=box.querySelector('textarea')||document.createElement('textarea');a.value=report;a.style.cssText='display:block;width:75vw;height:100px;color:black;background:white;font-size:16px';box.append(a);a.focus();a.select();btn.textContent='請長按複製'}};
window.HHProbe25={finish,get report(){return report}};timer=setInterval(stage,250);raf=requestAnimationFrame(tick);stage()
})()
