export function maze(n, seed) {
  const parent = Array(n*n).fill(-1), depth = Array(n*n).fill(0)
  const stack = [0], links = parent.map(()=>[])
  let goal = 0, state = seed >>> 0
  parent[0] = 0
  while (stack.length) {
    const v = stack.at(-1)
    const options = [v-n,v+n,v-1,v+1].filter(w =>
      parent[w] === -1 && Math.abs(v%n - w%n) <= 1)
    if (!options.length) {
      stack.pop()
      continue
    }
    state = (Math.imul(state,1664525)+1013904223) >>> 0
    const w = options[Math.floor(state/4294967296*options.length)]
    parent[w] = v
    depth[w] = depth[v]+1
    links[v].push(w)
    links[w].push(v)
    if (depth[w] > depth[goal]) goal = w
    stack.push(w)
  }
  // Play from the deepest leaf back to the root.
  return {links, parent, depth, start:goal}
}

export function distances(links, origin) {
  const queue = [origin], d = Array(links.length).fill(Infinity)
  d[origin] = 0
  for (const v of queue) {
    for (const w of links[v]) {
      if (d[w] !== Infinity) continue
      d[w] = d[v]+1
      queue.push(w)
    }
  }
  return d
}
