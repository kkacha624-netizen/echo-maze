import assert from 'node:assert/strict'
import {maze,distances} from './maze.mjs'
for(const n of [7,11,15]) for(let seed=0;seed<256;seed++){
  const {links,parent,depth,start}=maze(n,seed)
  assert.deepEqual(distances(links,0),depth)
  assert.equal(depth[start],Math.max(...depth))
  assert.equal(links.flat().length,2*(n*n-1))
  links.forEach((a,v)=>{
    for(const w of a){
      assert.ok(links[w].includes(v))
      assert.equal(Math.abs(w%n-v%n)+Math.abs(Math.floor(w/n)-Math.floor(v/n)),1)
    }
    if(v) assert.deepEqual(a.filter(w=>depth[w]<depth[v]),[parent[v]])
  })
}
console.log('768 mazes passed')
import {pulse} from './waves.mjs'
const corridor=maze(7,42).links
const wave=pulse(corridor,7,0,0)
for(const ray of wave.rays){
  assert.ok(ray.d>=.5)
  assert.ok(ray.end>=0)
  if(ray.end){
    const nx=Math.abs(ray.hx-Math.round(ray.hx))<1e-8
    assert.equal(ray.rx,nx?-ray.dx:ray.dx)
    assert.equal(ray.ry,nx?ray.dy:-ray.dy)
  }
}
