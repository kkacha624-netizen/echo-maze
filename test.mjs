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
