// Coordinates are in cells. Stop at a closed edge or the propagation limit.
function cast(links,n,v,x,y,dx,dy,limit){
  let length=0
  while(length<limit){
    const tx=dx===0?Infinity:(v%n+Number(dx>0)-x)/dx
    const ty=dy===0?Infinity:(Math.floor(v/n)+Number(dy>0)-y)/dy
    const vertical=tx<ty
    length=Math.min(tx,ty)
    const w=v+(vertical?Math.sign(dx):n*Math.sign(dy))
    if(length>limit||!links[v].includes(w))return {length,vertical,v}
    v=w
  }
  return {length:Infinity}
}

export const period=245
export function pulse(links,n,origin,time){
  const x=origin%n+.5,y=Math.floor(origin/n)+.5
  const rays=[]
  for(let i=0;i<720;i++){
    const angle=(i+.5)*Math.PI/360
    const dx=Math.cos(angle),dy=Math.sin(angle)
    const {length:d,vertical,v}=cast(links,n,origin,x,y,dx,dy,5.5)
    const hx=x+d*dx,hy=y+d*dy
    const rx=vertical?-dx:dx,ry=vertical?dy:-dy
    const end=d>5.5?0:Math.min(6,cast(links,n,v,hx,hy,rx,ry,6).length)
    rays.push({dx,dy,d,hx,hy,rx,ry,end})
  }
  return {time,x,y,rays}
}

export function paint(ctx,wave,t,s){
  const r=(t-wave.time)/period
  if(r<0||r>11.5)return
  ctx.save()
  ctx.translate(50,50)
  ctx.scale(s,s)
  ctx.globalCompositeOperation='lighter'
  for(const ray of wave.rays){
    const {dx,dy,d,hx,hy,rx,ry,end}=ray
    if(r<d && r<=5.5){
      ctx.fillStyle='rgba(30,220,245,.46)'
      ctx.fillRect(wave.x+dx*r-.024,wave.y+dy*r-.024,.048,.048)
    }
    const a=r-d
    if(a<0||d>5.5)continue
    if(a<1.7){
      ctx.globalAlpha=(1-a/1.7)**2
      ctx.fillStyle='rgba(18,124,160,.35)'
      ctx.fillRect(hx-.075,hy-.075,.15,.15)
      ctx.fillStyle='white'
      ctx.fillRect(hx-.027,hy-.027,.054,.054)
    }
    if(a<end){
      ctx.globalAlpha=1-.75*a/end
      ctx.fillStyle='#ce8cff'
      ctx.fillRect(hx+rx*a-.021,hy+ry*a-.021,.042,.042)
    }
  }
  ctx.restore()
}

