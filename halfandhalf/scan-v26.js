(()=>{
if(location.hostname!=='halfandhalf.art')return;
if(window.HH26)return window.HH26.stop();
if(window.HHProbe25)return alert('請先重新整理，再單獨執行 Scan26');
let D=document,Q=s=>D.querySelector(s),start=performance.now(),time=()=>Math.round(performance.now()-start),off=[],last='',down=0,live=true,timer,buf,cycle,cur,txt;
let log={v:26,ui:[],actions:[],pens:[],cycles:[],checks:[],errors:[],calls:{}};
let panel=D.createElement('div'),b=D.createElement('button');
panel.style.cssText='position:fixed;right:6px;top:4px;z-index:2147483647;background:#172031;color:white;padding:6px;border-radius:12px;font:13px system-ui';
b.style.cssText='padding:8px;color:black;background:white;border-radius:8px;font:13px system-ui';b.textContent='S26 監測中 · 結束複製';panel.append(b);D.body.append(panel);
let cv=D.createElement('canvas');cv.width=18;cv.height=23;let mini=cv.getContext('2d',{willReadFrequently:true});
function digest(c){try{mini.clearRect(0,0,18,23);mini.drawImage(c,0,0,18,23);let h=1,a=mini.getImageData(0,0,18,23).data;for(let x of a)h=Math.imul(h^x,16777619);return (h>>>0).toString(16)}catch{return '?'}}
function ui(){
let list=Array.from(D.querySelectorAll('button,input,[role=slider],[role=radio]')).filter(x=>!panel.contains(x)&&x.getBoundingClientRect().width).map(x=>{
let a=x.getAttribute('aria-label')||'',t=x.dataset.testid||'',type=x.type||'';
if(/home|ca-strip|prompt-lang|contract|address/i.test(a+t)||/^Ink #/.test(a))return;
if(type&&x.tagName==='INPUT'&&!/^(color|range)$/.test(type))return;
let dot=x.querySelector('circle,span'),r=x.getBoundingClientRect();
return [x.tagName,a.slice(0,45),t.slice(0,35),type,x.getAttribute('aria-pressed'),x.getAttribute('aria-checked'),x.getAttribute('aria-expanded'),x.getAttribute('aria-valuenow'),x.tagName==='INPUT'?[x.value,x.min,x.max]:null,Math.round(r.width),x.getAttribute('title')?.slice(0,40),x.getAttribute('data-size'),dot?.getAttribute('r')||dot?.getAttribute('class')?.slice(0,44)]
}).filter(Boolean);
let key=JSON.stringify(list);if(list.length&&key!==last&&log.ui.length<12){last=key;log.ui.push([time(),list])}}
function on(k,f){window.addEventListener(k,f,true);off.push(()=>window.removeEventListener(k,f,true))}
on('click',e=>{let x=e.target.closest?.('button,[role=radio]');if(!x||panel.contains(x))return;let a=x.getAttribute('aria-label')||x.dataset.testid||'';if(!/contract|address|ca-strip/i.test(a)&&log.actions.length<60)log.actions.push([time(),a.slice(0,45),x.getAttribute('aria-pressed')]);queueMicrotask(()=>{if(live)ui()})});
on('change',e=>{if(e.target.matches?.('input[type=color],input[type=range]'))log.actions.push([time(),e.target.type,e.target.value])});
on('pointerdown',e=>{if(e.target!==Q('canvas[data-testid="canvas"]'))return;down++;cur={n:down,t:time(),tool:['Brush','Eraser','Fill'].find(x=>Q('[aria-label="'+x+'"][aria-pressed="true"]')),styles:[],frames:0};if(down<=24)log.pens.push(cur);b.textContent='S26 · '+down+' 筆 · 結束複製'});
function end(){if(cycle&&cycle.keep&&log.cycles.length<48)log.cycles.push(cycle);cycle=null}
function record(c,k,a,pre){
if(k==='clearRect'){end();let n=cur?++cur.frames:0;cycle={pen:down,keep:!!cur&&(n===1||n===3),frame:n,ops:[],counts:{}};if(cycle.keep)cycle.rect=a.slice(0,4);if(pre)log.checks.push([down,pre,digest(c.canvas)]);return}
if(!cycle)return;
let ct=cycle.counts;ct[k]=(ct[k]||0)+1;
if(cycle.keep&&cycle.ops.length<34&&(!/CurveTo|lineTo/.test(k)||ct[k]<=2))cycle.ops.push(k);
if(k==='stroke'||k==='arc'||k==='fill'){
let v=[k,k==='stroke'?c.strokeStyle:c.fillStyle,c.lineWidth,k==='arc'?a[2]:null,c.globalCompositeOperation,c.globalAlpha].join('/');
if(cur&&cur.styles.length<14&&!cur.styles.includes(v))cur.styles.push(v);
if(cur)cur.last=v;if(cycle.keep)cycle.last=v
}}
for(let p of new Set([window.CanvasRenderingContext2D?.prototype,window.OffscreenCanvasRenderingContext2D?.prototype]))if(p)for(let k of ['clearRect','beginPath','moveTo','lineTo','quadraticCurveTo','bezierCurveTo','arc','closePath','stroke','fill','getImageData','putImageData','drawImage','save','restore']){
let old=p[k];if(!old)continue;
function wrap(...a){if(!live||this.canvas.width!==360||this.canvas.height!==450)return old.apply(this,a);
let pre=k==='clearRect'&&cur&&cur.frames===0&&down<=12?digest(this.canvas):null;
let out=old.apply(this,a);try{buf=this.canvas;log.calls[k]=(log.calls[k]||0)+1;record(this,k,a,pre)}catch(e){if(log.errors.length<3)log.errors.push(e.name)}return out}
p[k]=wrap;off.push(()=>{if(p[k]===wrap)p[k]=old})}
function stop(){if(!live)return;live=false;end();clearInterval(timer);for(let f of off.reverse())f();log.ms=time();txt=JSON.stringify(log);b.textContent='複製 S26 報告';let x=D.createElement('button');x.textContent='關閉';x.style.cssText=b.style.cssText;x.onclick=()=>{panel.remove();delete window.HH26};panel.append(x)}
window.HH26={stop,get report(){return txt}};b.onclick=async()=>{stop();try{await navigator.clipboard.writeText(txt);b.textContent='已複製'}catch{let a=panel.querySelector('textarea')||D.createElement('textarea');a.value=txt;a.style.cssText='display:block;width:75vw;height:100px;font-size:16px;background:white;color:black';panel.append(a);a.focus();a.select()}};
ui();timer=setInterval(()=>{if(time()>60000)stop();else ui()},200)
})()