(()=>{
const key='amom-op2-notas-1',root=document.createElement('div')
root.id='revisor'
root.innerHTML=`<style>
#revisor{font:14px/1.3 "Segoe UI",sans-serif;color:#12392d}
#revisor canvas{position:fixed;inset:0;z-index:9997;touch-action:none}
#revisor .tools,#revisor output{position:fixed;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:9999;background:#fff;border-radius:18px;padding:7px;box-shadow:0 4px 28px #001d1744;display:flex;align-items:center;gap:4px;max-width:96vw}
#revisor button,#revisor select,#revisor input{border:0;border-radius:11px;color:#12392d;background:#eef3ed;padding:0 10px;height:42px;min-width:40px;font:600 14px "Segoe UI",sans-serif;cursor:pointer;white-space:nowrap}
#revisor button{display:flex;align-items:center;justify-content:center;gap:6px}
#revisor button:hover{background:#dcecd5}
#revisor [aria-pressed=true],#revisor .save{background:#093e30;color:white}
#revisor button:disabled{opacity:.45;cursor:default}
#revisor svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
#revisor input{padding:4px;width:42px}
#revisor .hide{display:none}
#revisor output{bottom:82px;background:#083629;color:white;border-radius:10px;padding:10px 16px;pointer-events:none;text-align:center;width:max-content}
#revisor dialog{background:white;color:#12392d;padding:18px;width:min(380px,94vw);border-radius:16px}
#revisor dialog button{position:static}
#revisor textarea{display:block;width:100%;margin:14px 0;font:16px "Segoe UI";padding:10px;border-radius:8px}
#revisor form div{display:flex;gap:10px;justify-content:flex-end;padding:0}
body:has(#revisor) footer{padding-bottom:120px}
@media(max-width:900px){#revisor button span{display:none}#revisor .tools{flex-wrap:wrap;justify-content:center}#revisor button,#revisor input,#revisor select{min-width:34px;padding:4px;height:39px}#revisor input{width:34px}}
@media(max-width:430px){#revisor .tools{width:96vw}#revisor output{bottom:122px}}
</style><canvas></canvas><div class="tools" role="group" aria-label="Revisão"></div><output class="hide"></output><dialog><form><strong>Comentário</strong><textarea rows="4" maxlength="240" placeholder="O que você quer mudar?" required></textarea><div><button type="button">Cancelar</button><button class="save">Adicionar</button></div></form></dialog>`
document.body.append(root)
const get=s=>root.querySelector(s),bar=get('.tools'),layer=get('canvas'),dialog=get('dialog'),field=get('textarea'),status=get('output')
const lib=document.createElement('script');lib.src='html-to-image.js';root.append(lib)
const sections=Array.from(document.querySelectorAll('header,main section,main .indice,footer'))
let marks=[],history=[],mode,stroke,anchor,timer
try{marks=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
function message(s){status.textContent=s;status.classList.remove('hide');clearTimeout(timer);timer=setTimeout(()=>status.classList.add('hide'),3200)}
function button(name,path,fn){
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name)
 b.innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg><span>'+name+'</span>';b.onclick=fn;bar.append(b);return b
}
const modes={}
function choose(m){
 mode=m;for(const k in modes)modes[k].setAttribute('aria-pressed',String(k===m))
 layer.style.pointerEvents=m==='Mover'?'none':'auto';layer.style.cursor=m==='Borracha'?'cell':'crosshair'
 if(m==='Mover')message('Role a página e use os links normalmente.')
}
for(const [m,d] of Object.entries({'Mover':'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4','Caneta':'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zM14 6l4 4','Comentar':'M3 3h18v14H9l-6 5zM7 8h10M7 12h6','Borracha':'M3 14L14 3l7 7-11 11H8zM8 9l7 7M10 21h11'}))modes[m]=button(m,d,()=>choose(m))
bar.insertAdjacentHTML('beforeend','<input type="color" title="Cor" aria-label="Cor" value="#ff3048"><select aria-label="Espessura" title="Espessura"><option value="2">2 px</option><option selected value="4">4 px</option><option value="8">8 px</option><option value="12">12 px</option></select>')
const undo=button('Desfazer','M9 4l-6 6 6 6M3 10h12a5 5 0 0 1 0 10h-3',()=>{if(history.length){marks=history.pop();save()}})
const download=button('Baixar PNG','M12 2v13M6 10l6 6 6-6M3 16v5h18v-5',exportPage)
download.className='save'
const collapse=button('Recolher','M4 12h16',()=>{let hidden=collapse.title==='Recolher';for(const el of bar.children)if(el!==collapse)el.classList.toggle('hide',hidden);collapse.title=hidden?'Abrir revisão':'Recolher';collapse.setAttribute('aria-label',collapse.title);collapse.querySelector('span').textContent=collapse.title;collapse.querySelector('path').setAttribute('d',hidden?'M4 12h16M12 4v16':'M4 12h16');bar.style.width=hidden?'auto':'';choose('Mover')})
function save(){
 try{localStorage.setItem(key,JSON.stringify(marks))}catch{message('Não foi possível salvar localmente. Baixe o PNG.')}
 render()
}
function snapshot(){history.push(marks.slice());if(history.length>60)history.shift()}
function rects(){return sections.map(el=>{const r=el.getBoundingClientRect();return {x:r.x,y:el.classList.contains('indice')?el.offsetTop-scrollY:r.y,w:r.width,h:r.height}})}
function point(e,rs){let i=rs.findIndex(r=>e.clientY>=r.y&&e.clientY<r.y+r.h);if(i<0)i=0;const r=rs[i];return [i,(e.clientX-r.x)/r.w,(e.clientY-r.y)/r.h]}
function xy(p,rs){const r=rs[p[0]];return [r.x+p[1]*r.w,r.y+p[2]*r.h]}
function paint(ctx,rs,m){
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=m.color;ctx.lineWidth=m.width
 if(m.text){
  let [x,y]=xy(m.points[0],rs)
  ctx.font='600 16px "Segoe UI",sans-serif'
  const max=Math.min(274,document.documentElement.clientWidth-46),lines=[]
  for(const row of m.text.split('\n')){let line='';for(const ch of row){if(ctx.measureText(line+ch).width>max){lines.push(line);line=''}line+=ch}lines.push(line)}
  const w=Math.max(...lines.map(l=>ctx.measureText(l).width))+24,h=lines.length*22+16
  const a=Math.min(Math.max(5,x-10),document.documentElement.clientWidth-w-6),b=y+16+h>document.body.scrollHeight-scrollY?y-h-16:y+16
  ctx.fillStyle=m.color;ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill()
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,b>y?b:b+h);ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle='#fffef6';ctx.beginPath();ctx.roundRect(a,b,w,h,9);ctx.fill();ctx.stroke();ctx.fillStyle='#142b21'
  lines.forEach((line,i)=>ctx.fillText(line,a+12,b+24+i*22));m.bounds=[a,b,w,h]
 }else{
  ctx.beginPath();for(const p of m.points)ctx.lineTo(...xy(p,rs))
  if(m.points.length===1){const [x,y]=xy(m.points[0],rs);ctx.lineTo(x+.01,y)}ctx.stroke()
 }
}
function render(){
 const ctx=layer.getContext('2d'),rs=rects()
 ctx.clearRect(0,0,innerWidth,innerHeight)
 for(const m of marks)paint(ctx,rs,m)
 if(stroke)paint(ctx,rs,stroke)
 undo.disabled=!history.length
}
function resize(){const d=Math.min(devicePixelRatio,2);layer.width=innerWidth*d;layer.height=innerHeight*d;layer.style.width=innerWidth+'px';layer.style.height=innerHeight+'px';layer.getContext('2d').scale(d,d);render()}
function erase(e){
 const rs=rects(),x=e.clientX,y=e.clientY
 marks=marks.filter(m=>{
  if(m.bounds){let [a,b,w,h]=m.bounds;if(x>=a&&y>=b&&x<=a+w&&y<=b+h)return false}
  let [u,v]=xy(m.points[0],rs)
  for(const p of m.points){const [a,b]=xy(p,rs),dx=a-u,dy=b-v,t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-u-t*dx,y-v-t*dy)<12+m.width/2)return false;u=a;v=b}
  return true
 });render()
}
layer.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 const p=point(e,rects())
 if(mode==='Comentar'){anchor=p;field.value='';dialog.showModal();field.focus();return}
 layer.setPointerCapture(e.pointerId)
 if(mode==='Borracha'){snapshot();erase(e);return}
 stroke={points:[p],color:get('input').value,width:+get('select').value};render()
}
layer.onpointermove=e=>{if(!layer.hasPointerCapture(e.pointerId))return;if(stroke){stroke.points.push(point(e,rects()));render()}else if(mode==='Borracha')erase(e)}
layer.onlostpointercapture=()=>{if(stroke){snapshot();marks.push(stroke);stroke=null}save()}
get('form button').onclick=()=>dialog.close()
get('form').onsubmit=e=>{e.preventDefault();if(!field.value.trim())return;snapshot();marks.push({points:[anchor],text:field.value.trim(),color:get('input').value,width:3});dialog.close();save()}
document.addEventListener('keydown',e=>{if(dialog.open)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo.click()}if(e.key==='Escape')choose('Mover')})
addEventListener('resize',resize);addEventListener('scroll',render,{passive:true})
new ResizeObserver(render).observe(document.body)
async function exportPage(){
 download.disabled=true;message('Preparando imagem da página inteira…')
 try{
 await Promise.all(Array.from(document.querySelectorAll('img[src]'),i=>{i.loading='eager';return i.decode()}))
 const width=document.documentElement.clientWidth,height=document.body.scrollHeight
 const canvas=await htmlToImage.toCanvas(document.body,{width,height,skipFonts:true,filter:n=>n!==root&&n.tagName!=='SCRIPT'&&n.tagName!=='DIALOG',pixelRatio:Math.min(2,14000/height,Math.sqrt(14500000/(width*height)))})
 const ctx=canvas.getContext('2d');ctx.scale(canvas.width/width,canvas.height/height);ctx.translate(0,scrollY)
 const rs=rects();for(const m of marks)paint(ctx,rs,m)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve))
 const a=document.createElement('a');a.download='Revisao-AMOM.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);message('PNG pronto. Envie o arquivo nesta conversa.')
 }catch(err){console.error(err);message('Falha ao gerar PNG. Recarregue a página e tente novamente.')}
 finally{download.disabled=false}
}
choose('Caneta');resize();message('Risque com a caneta. Para rolar no celular, toque em Mover.')
})()
