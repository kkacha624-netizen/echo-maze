import {pulse,paint,period} from './waves.mjs'
let enemy,caught
let waves,charges,capacity,seed,readyTimer
import {maze,distances} from './maze.mjs'
const $=s=>document.querySelector(s)
const ctx=$('canvas').getContext('2d')
let n,board,pos,steps,trail,flash,audio,muted=false
const dirs=()=>[-n,n,-1,1]
const keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
function tone(f,delay=0,pan=0,level=.06){
  if(muted||!window.AudioContext)return
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const osc=audio.createOscillator(),gain=audio.createGain(),stereo=audio.createStereoPanner()
  const t=audio.currentTime+delay
  osc.frequency.value=f
  stereo.pan.value=pan
  gain.gain.setValueAtTime(level,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.42)
  osc.connect(gain).connect(stereo).connect(audio.destination)
  osc.start(t)
  osc.stop(t+.43)
}
function ping(silent=false){
  if(!pos||caught)return
  const now=performance.now()
  if(!silent && ($("#ping").disabled||charges===0))return
  if(!silent){
    charges--
    $('#ping').disabled=true
    readyTimer=setTimeout(()=>{$('#ping').disabled=charges===0||!pos||caught},1500)
  }
  $('#charges').textContent='反響 '+charges+' / '+capacity

  const d=distances(board.links,pos)
  flash=d.map(k=>k<=5?now+(k+.5)*period:-Infinity)
  const wave=pulse(board.links,n,pos,now)
  waves=silent?[wave]:[...waves.slice(-1),wave]
  if(silent)return
  tone(740)
  // Four axial echoes follow the round-trip travel time.
  ;[0,180,360,540].forEach((index,i)=>{
    const {d,dx}=wave.rays[index]
    if(d>5.5)return
    const delay=2*d*period/1000
    const gain=.04/(1+d*.6)
    const pitch=[440,310,440,620][i]
    tone(pitch,delay,dx*.9,gain)
    tone(pitch*.99,delay+.08,dx*.65,gain*.3)
  })
}
function start(){
  seed=crypto.getRandomValues(new Uint32Array(1))[0]
  retry()
}
function retry(){
  clearTimeout(readyTimer)
  $('#ping').disabled=false
  if(audio){audio.close();audio=null}
  n=Number($('#size').value)
  board=maze(n,seed)
  capacity={7:8,11:16,15:28}[n]
  charges=capacity
  pos=board.start
  steps=0
  enemy=null
  caught=false
  hunterStatus()
  trail=new Set([pos])
  ping(true)
  statusLine('水色の点を左上の ◇ へ')
}
function statusLine(msg){
  $('#msg').textContent=msg
  $('#count').textContent=steps+' STEPS'
}
function hunterStatus(){
  const label=$('#hunter')
  if(!pos)label.textContent='脱出成功'
  else if(caught)label.textContent='捕獲'
  else if(enemy===null)label.textContent='追跡まで '+(6-steps)+' 歩'
  else label.textContent='敵まで '+distances(board.links,pos)[enemy]+' 歩'
}
function chase(){
  if(pos && steps===6)enemy=board.start
  else if(pos && enemy!==null && enemy!==pos && steps%4!==0){
    const d=distances(board.links,pos)
    enemy=board.links[enemy].find(w=>d[w]===d[enemy]-1)
  }
  caught=pos===enemy
  hunterStatus()
  if(caught){
    $('#ping').disabled=true
    tone(88)
    tone(60,.17)
    statusLine('追跡者に捕まった！ 再挑戦で同じ迷路へ')
  }
}
function move(i){
  if(!pos||caught)return
  const w=pos+dirs()[i]
  if(!board.links[pos].includes(w)){
    tone(100)
    flash[pos]=performance.now()
    statusLine('壁があります。反響で通路を確認')
    return
  }
  pos=w
  trail.add(w)
  steps++
  chase()
  if(caught)return
  tone(260)
  statusLine(pos?'赤い▲から逃げよう。小さな点は足跡':'脱出成功！ '+steps+' 歩 ／ 最短 '+board.depth[board.start]+' 歩')
  if(!pos){
    $('#ping').disabled=true
    tone(520,.12)
    tone(780,.25)
  }
}
function draw(t){
  const s=800/n
  const x=v=>50+(v%n+.5)*s,y=v=>50+(Math.floor(v/n)+.5)*s
  ctx.clearRect(0,0,900,900)
  ctx.lineCap='round'
  for(let v=0;v<n*n;v++){
    ctx.fillStyle=trail.has(v)?'#5a9aab':'#183346'
    ctx.beginPath()
    ctx.arc(x(v),y(v),trail.has(v)?4:2,0,7)
    ctx.fill()
    const age=t-flash[v]
    const a=!pos?1:Math.max(v===pos?.65:0,age<0?0:1-age/3200)
    if(!a)continue
    ctx.globalAlpha=a
    ctx.fillStyle='#10353e'
    ctx.fillRect(x(v)-s/2,y(v)-s/2,s,s)
    ctx.strokeStyle='#72f2ed'
    ctx.lineWidth=5
    dirs().forEach((step,i)=>{
      if(board.links[v].includes(v+step))return
      const sign=i%2?1:-1
      const dx=i<2?1:0,dy=1-dx
      const X=x(v)+dy*sign*s/2,Y=y(v)+dx*sign*s/2
      ctx.beginPath()
      ctx.moveTo(X-dx*s/2,Y-dy*s/2)
      ctx.lineTo(X+dx*s/2,Y+dy*s/2)
      ctx.stroke()
    })
    ctx.globalAlpha=1
    if(trail.has(v)){ctx.fillStyle='#72adba';ctx.fillRect(x(v)-3,y(v)-3,6,6)}
  }
  for(const wave of waves)paint(ctx,wave,t,s)
  ctx.save()
  ctx.translate(x(0),y(0))
  ctx.rotate(Math.PI/4)
  ctx.strokeStyle='#ffb065'
  ctx.lineWidth=5
  ctx.strokeRect(-13,-13,26,26)
  ctx.restore()
  ctx.shadowBlur=22
  ctx.shadowColor=ctx.fillStyle='#73fff2'
  ctx.beginPath()
  ctx.arc(x(pos),y(pos),12,0,7)
  ctx.fill()
  ctx.shadowBlur=0
  if(enemy!==null && pos){
    ctx.save()
    ctx.translate(x(enemy),y(enemy))
    ctx.fillStyle=ctx.shadowColor='#ff405f'
    ctx.shadowBlur=18
    ctx.beginPath()
    ctx.moveTo(0,-19)
    ctx.lineTo(18,14)
    ctx.lineTo(-18,14)
    ctx.fill()
    ctx.shadowBlur=0
    ctx.fillStyle='#fff'
    ctx.fillRect(-7,2,14,4)
    ctx.restore()
  }
  requestAnimationFrame(draw)
}
$('#sound').onclick=()=>{
  muted=!muted
  $('#sound').textContent=muted?'音 OFF':'音 ON'
  if(muted){audio?.close();audio=null}
  else tone(520)
}
$('#ping').onclick=()=>ping()
$('#retry').onclick=retry
$('#next').onclick=start
$('#size').onchange=()=>{start();$('#size').blur()}
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>move(keys.indexOf(b.dataset.k)))
window.onkeydown=e=>{
  if(e.target.tagName==='SELECT'||e.ctrlKey||e.altKey||e.metaKey)return
  const i=keys.indexOf(e.key)>=0?keys.indexOf(e.key):['KeyW','KeyS','KeyA','KeyD'].indexOf(e.code)
  if(i<0&&e.code!=='Space')return
  e.preventDefault()
  if(i>=0)move(i)
  else if(!e.repeat)ping()
}
start()
requestAnimationFrame(draw)
