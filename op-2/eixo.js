(() => {
  const blocks = [...document.querySelectorAll('header,main section,footer')]
  const ns = 'http://www.w3.org/2000/svg'
  const observer = new ResizeObserver(entries => {
    for(const {target} of entries) draw(target,blocks.indexOf(target))
  })
  function draw(block,index){
    const w=block.clientWidth,h=block.clientHeight
    if(!w || !h)return
    const x=Math.round(Math.min(46,w*.03))+.5, mid=w/2, y=h-36
    const small=w<760, r=small?12:26, gap=small?18:23
    let svg=block.querySelector('.eixo')
    if(!svg){
      svg=document.createElementNS(ns,'svg')
      svg.setAttribute('class','eixo')
      svg.setAttribute('aria-hidden','true')
      block.append(svg)
    }
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    const cross=(a,b,k)=>'<g transform="translate('+a+' '+b+')"><circle r="'+k+'"/><circle r="1.6" fill="currentColor" stroke="none"/><path d="M-'+(k+4)+' 0H'+(k+4)+'M0 -'+(k+4)+'V'+(k+4)+'"/></g>'
    const node=Math.round(h*.32),rad=small?4:7
    let path='M'+x+' 0 V'+(y-r)+' q0 '+r+' '+r+' '+r+' H'+(mid-gap)+' M'+(mid+gap)+' '+y+' H'+(w-x-r)+' q'+r+' 0 '+r+' '+r+' V'+h
    let detail=cross(x,node,rad)
    if(index===0){
      path='M'+x+' '+(h-105)+'V'+h
      detail=cross(x,h-105,rad)
    }else if(index===blocks.length-1){
      path='M'+x+' 0V'+(h-52)
      detail=cross(x,h-52,rad)
    }else{
      const d=small?7:12
      for(let j=-5;j<=5;j++){
        const a=mid*.5+j*d,b=w-a,len=j%5===0?6:2.5
        detail+='<path d="M'+a+' '+(y-len)+'v'+2*len+' M'+b+' '+(y-len)+'v'+2*len+'"/>'
      }
      if(!small){
        detail+='<path stroke-dasharray="3 6" d="M'+(x+10)+' '+(node+22)+'V'+(y-r-12)+'"/>'
        detail+='<path d="M'+(x-6)+' '+(node+30)+'l12 -12M'+(x-6)+' '+(y-r-4)+'l12 -12"/>'
      }
    }
    const flip=index>0&&index%2===0?'translate('+w+' 0) scale(-1 1)':''
    svg.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1" transform="'+flip+'"><path d="'+path+'"/>'+detail+'</g>'
  }
  blocks.forEach(block=>observer.observe(block))
})()
