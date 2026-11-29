/** Định tuyến bổ sung cho cạnh CFG bị cắt qua khối lệnh khác. */
'use strict';
window.LabCFGRoute = (() => {
  function samples(d) {
    const tokens = d.match(/[MLCQ]|-?\d+(?:\.\d+)?/g) || [];
    let i = 0, p = { x: 0, y: 0 };
    const out = [];
    while (i < tokens.length) {
      const command = tokens[i++];
      const count = command === 'C' ? 6 : command === 'Q' ? 4 : 2;
      const a = tokens.slice(i, i + count).map(Number);
      i += count;
      if (command === 'M') { p = { x: a[0], y: a[1] }; continue; }
      const start = p;
      for (let step = 1; step <= 100; step++) {
        const u = step / 100, v = 1 - u;
        if (command === 'L') p = { x: v * start.x + u * a[0], y: v * start.y + u * a[1] };
        if (command === 'Q') p = { x: v*v*start.x + 2*v*u*a[0] + u*u*a[2], y: v*v*start.y + 2*v*u*a[1] + u*u*a[3] };
        if (command === 'C') p = { x: v**3*start.x + 3*v*v*u*a[0] + 3*v*u*u*a[2] + u**3*a[4], y: v**3*start.y + 3*v*v*u*a[1] + 3*v*u*u*a[3] + u**3*a[5] };
        out.push(p);
      }
    }
    return out;
  }
  function crosses(path, edge, positions, width, height) {
    const points = samples(path);
    for (const [id, r] of positions) {
      if (id === edge.from || id === edge.to) continue;
      if (points.some(p => p.x > r.x + 0.5 && p.x < r.x + width - 0.5 && p.y > r.y + 0.5 && p.y < r.y + height - 0.5)) return true;
    }
    return false;
  }
  // Hàng đợi ưu tiên cho tìm đường A* trên lưới khoảng trống giữa các khối.
  class Heap {
    constructor() { this.items = []; }
    push(item) {
      const a = this.items; a.push(item); let i = a.length - 1;
      while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= item[0]) break; a[i] = a[p]; i = p; } a[i] = item;
    }
    pop() {
      const a = this.items, first = a[0], last = a.pop();
      if (a.length) { let i = 0; while (2*i+1 < a.length) { let c = 2*i+1; if (c+1<a.length && a[c+1][0]<a[c][0]) c++; if (a[c][0]>=last[0]) break; a[i]=a[c]; i=c; } a[i]=last; }
      return first;
    }
  }
  function rounded(points) {
    // Chỉ bo góc tối đa 5px để không cắt vào vùng an toàn quanh khối.
    const p = points.filter((a, i) => !i || a.x !== points[i-1].x || a.y !== points[i-1].y);
    const simple = p.filter((b, i) => !i || i === p.length-1 || !((p[i-1].x === b.x && b.x === p[i+1].x) || (p[i-1].y === b.y && b.y === p[i+1].y)));
    let d = `M ${simple[0].x} ${simple[0].y}`;
    for (let i = 1; i < simple.length-1; i++) {
      const a=simple[i-1], b=simple[i], c=simple[i+1];
      const ab=Math.hypot(b.x-a.x,b.y-a.y), bc=Math.hypot(c.x-b.x,c.y-b.y), r=Math.min(5,ab/2,bc/2);
      d += ` L ${b.x+(a.x-b.x)*r/ab} ${b.y+(a.y-b.y)*r/ab} Q ${b.x} ${b.y} ${b.x+(c.x-b.x)*r/bc} ${b.y+(c.y-b.y)*r/bc}`;
    }
    const end = simple.at(-1); return d + ` L ${end.x} ${end.y}`;
  }
  function route(edge, positions, width, height) {
    const a=positions.get(edge.from), b=positions.get(edge.to), margin=12;
    const first={x:a.x+width/2,y:a.y+height}, last={x:b.x+width/2,y:b.y};
    const start={x:first.x,y:first.y+margin}, end={x:last.x,y:last.y-margin};
    const rects=[...positions.values()];
    const xs=[start.x,end.x], ys=[start.y,end.y];
    for (const r of rects) { xs.push(r.x-margin,r.x+width/2,r.x+width+margin); ys.push(r.y-margin,r.y+height/2,r.y+height+margin); }
    xs.push(Math.min(...xs)-margin,Math.max(...xs)+margin); ys.push(Math.min(...ys)-margin,Math.max(...ys)+margin);
    const x=[...new Set(xs)].sort((a,b)=>a-b), y=[...new Set(ys)].sort((a,b)=>a-b), nx=x.length, size=nx*y.length;
    const blocked=new Uint8Array(size);
    for (let j=0;j<y.length;j++) for (let i=0;i<nx;i++) blocked[j*nx+i]=rects.some(r=>x[i]>r.x-7 && x[i]<r.x+width+7 && y[j]>r.y-7 && y[j]<r.y+height+7)?1:0;
    const source=y.indexOf(start.y)*nx+x.indexOf(start.x), target=y.indexOf(end.y)*nx+x.indexOf(end.x);
    const distance=new Float64Array(size).fill(Infinity), parent=new Int32Array(size).fill(-1), closed=new Uint8Array(size), heap=new Heap();
    const heuristic=id=>Math.abs(x[id%nx]-end.x)+Math.abs(y[Math.floor(id/nx)]-end.y);
    distance[source]=0; heap.push([heuristic(source),source]);
    while(heap.items.length) {
      const [,id]=heap.pop(); if(closed[id]) continue; if(id===target) break; closed[id]=1;
      const i=id%nx,j=Math.floor(id/nx);
      for(const [ni,nj] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]) {
        if(ni<0||ni>=nx||nj<0||nj>=y.length) continue;
        const next=nj*nx+ni; if(blocked[next]||closed[next]) continue;
        const cost=distance[id]+Math.abs(x[i]-x[ni])+Math.abs(y[j]-y[nj]);
        if(cost<distance[next]) { distance[next]=cost; parent[next]=id; heap.push([cost+heuristic(next),next]); }
      }
    }
    if(!Number.isFinite(distance[target])) return null;
    const points=[];for(let id=target;id!==-1;id=parent[id]) points.push({x:x[id%nx],y:y[Math.floor(id/nx)]});
    return rounded([first,...points.reverse(),last]);
  }
  function repair(layout, edges, width, height) {
    let repaired=0;
    edges.forEach((edge,index)=>{
      const old=layout.edgePaths.get(index);
      if(!old || !crosses(old,edge,layout.nodesPos,width,height)) return;
      const replacement=route(edge,layout.nodesPos,width,height);
      if(!replacement || crosses(replacement,edge,layout.nodesPos,width,height)) throw new Error('Không thể định tuyến CFG mà không cắt qua khối lệnh.');
      layout.edgePaths.set(index,replacement);repaired++;
    });
    // Chừa chỗ cho các tuyến đi vòng ngoài và giữ kích thước hữu hạn.
    if(repaired) { layout.width+=48;layout.height+=48; }
    return layout;
  }
  return {repair,crosses};
})();
