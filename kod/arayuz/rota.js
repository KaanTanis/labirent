// Sensor memory: 0 unseen, 1 open, 2 wall. Never read unexplored tiles.
function observe(map,p,known){
 const r=Math.floor(p/W),c=p%W;
 for(let y=Math.max(0,r-6);y<=Math.min(H-1,r+6);y++)
  for(let x=Math.max(0,c-6);x<=Math.min(W-1,c+6);x++){
   const j=y*W+x; known[j]=map[j]==='#'?2:1;
  }
}
// Reverse wave on the optimistic graph. Removing p rules out a return through
// this junction. For each shortest continuation count unseen cells and paths.
function routes(known,p,g){
 const L=known.length,dist=new Int32Array(L).fill(-1),unknown=new Int32Array(L),ways=new Float64Array(L);
 const queue=new Int32Array(L);let count=1;queue[0]=g;dist[g]=0;ways[g]=1;
 for(let k=0;k<count;k++){
  const a=queue[k];
  for(let i=0;i<4;i++){
   const q=git(a,i);
   if(q<0||q===p||known[q]===2)continue;
   const u=unknown[a]+(known[q]===0?1:0);
   if(dist[q]<0){dist[q]=dist[a]+1;unknown[q]=u;queue[count++]=q}
   if(dist[q]===dist[a]+1){
    unknown[q]=Math.min(unknown[q],u);
    ways[q]+=ways[a]*(known[q]===0?.5:1);
   }
  }
 }
 return yonler.map((_,i)=>{
  const q=git(p,i);
  if(q<0||known[q]===2)return {kind:'Duvar',len:Infinity};
  if(dist[q]<0)return {kind:'Çıkmaz',len:Infinity};
  return {kind:unknown[q]?'Tahmin':'Açık',len:dist[q]+1,u:unknown[q],log:Math.log(ways[q])};
 });
}
function inputs(a,v){
 return [Math.log(v+1e-10)/8,Math.sqrt(v),a.log/5,a.u/10,Number(!a.u)];
}
function plan(map,p,known,v,coef){
 observe(map,p,known);
 const options=routes(known,p,map.indexOf('G'));
 const best=Math.min(...options.map(a=>a.len));
 const sure=options.some(a=>a.len===best&&a.u===0);
 if(!isFinite(best))return {options,d:-1};
 const scores=options.map((a,i)=>a.len===best&&(!sure||!a.u)?
  inputs(a,v[i]).reduce((s,x,j)=>s+x*coef[j],0):-Infinity);
 return {options,d:scores.indexOf(Math.max(...scores))};
}
