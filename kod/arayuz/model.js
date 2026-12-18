// labirent.py ile aynı dört görünüm ve PyTorch encoder katmanı.
let W=7,H=7;
function limit(){return W<=7&&H<=7?40:4*(W+H)}
const agirlik=__DATA__, cache={}, yonler=[[-1,0],[0,1],[1,0],[0,-1]];
function yukle(step){
 if(!cache[step]) cache[step]=Object.fromEntries(Object.entries(agirlik[step]).map(([k,s])=>
  [k,new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)]));
 if(step==='iz'&&!cache.iz['giris.weight'])Object.assign(cache.iz,yukle('karma'));
 return cache[step];
}
function git(p,i){
 const [dr,dc]=yonler[i],r=Math.floor(p/W)+dr,c=p%W+dc;
 return r<0||c<0||r>=H||c>=W?-1:r*W+c;
}
function soft(v){
 const m=Math.max(...v),e=v.map(x=>Math.exp(x-m)),s=e.reduce((a,b)=>a+b);
 return e.map(x=>x/s);
}
function karar(map,p,iz,w,entry=-1){
 const g=map.indexOf('G'),r=Math.floor(p/W),c=p%W;
 let z=Array(169).fill(0),u=Math.floor(g/W)-r,v=g%W-c;
 for(let a=Math.max(0,r-6);a<=Math.min(H-1,r+6);a++){
  for(let b=Math.max(0,c-6);b<=Math.min(W-1,c+6);b++){
   const j=a*W+b;
   z[(a-r+6)*13+b-c+6]=j===g?3:iz.has(j)?-1:map[j]==='#'?0:1;
  }
 }
 const front=[],tokens=[];
 function linear(x,k,att=false){
  const a=w[k+(att?'_weight':'.weight')],b=w[k+(att?'_bias':'.bias')],y=[];
  for(let i=0,t=0;i<b.length;i++){
   let s=b[i];for(let j=0;j<x.length;j++)s+=x[j]*a[t++];
   y.push(s);
  }return y;
 }
 function norm(x,k){
  const a=w[k+'.weight'],b=w[k+'.bias'],m=x.reduce((s,y)=>s+y)/48;
  const sd=Math.sqrt(x.reduce((s,y)=>s+(y-m)**2,0)/48+1e-5);
  return x.map((y,j)=>(y-m)/sd*a[j]+b[j]);
 }
 for(let i=0;i<4;i++){
  front.push(z[71]);
  tokens.push(linear([...z,z[71],-u,v,Math.abs(u),Math.abs(v)],'giris'));
  z=z.map((_,j)=>z[j%13*13+12-Math.floor(j/13)]);
  [u,v]=[-v,u];
 }
 const qkv=tokens.map(h=>linear(h,'blok.self_attn.in_proj',true));
 const logits=tokens.map((h,i)=>{
  const mix=[];
  for(let a=0;a<48;a+=12){
   const pay=soft(qkv.map(k=>{
    let s=0;for(let t=a;t<a+12;t++)s+=qkv[i][t]*k[t+48];return s/Math.sqrt(12);
   }));
   for(let t=a;t<a+12;t++) mix.push(pay.reduce((s,x,j)=>s+x*qkv[j][96+t],0));
  }
  const n=norm(linear(mix,'blok.self_attn.out_proj').map((x,j)=>x+h[j]),'blok.norm1');
  const ff=linear(linear(n,'blok.linear1').map(x=>Math.max(0,x)),'blok.linear2');
  return linear(norm(n.map((x,j)=>x+ff[j]),'blok.norm2'),'puan')[0];
 });
 if(!w['iz.0.weight'])return soft(logits);
 return soft(logits.map((l,i)=>{
  const f=front[i],features=[+(f===0),+(f===-1),+(f===1),+(f===3),+(entry===i)];
  const hidden=linear(features,'iz.0').map(x=>Math.max(0,x));
  return .17*l+linear(hidden,'iz.2')[0];
 }));
}
function tur(map,step){
 const w=yukle(step==='rota'?'iz':step), yol=[map.indexOf('S')],iz=new Set(),hamle=[],puan=[];
 const memory=new Map(),known=step==='rota'?new Uint8Array(map.length):null,plans=[];
 let son='limit';
 for(let i=0;i<limit();i++){
  const p=yol.at(-1),v=karar(map,p,iz,w,memory.get(p)); 
  const forecast=known?plan(map,p,known,v,routeCoef):null;
  if(forecast)plans.push(forecast.options);
  const d=forecast?forecast.d:v.indexOf(Math.max(...v));
  if(d<0){son='yok';break}
  const q=git(p,d);
  puan.push(v);hamle.push(d);
  if(q<0||map[q]==='#'){son='duvar';break}
  if(!iz.has(q)&&!memory.has(q))memory.set(q,(d+2)%4);
  yol.push(q);iz.add(p);
  if(map[q]==='G'){son='cikis';break}
 }
 return {yol,hamle,puan,son,plans};
}
// Sadece kullanıcı karşılaştırma istediğinde çizilen bağımsız referans.
function bfs(map){
 const s=map.indexOf('S'),queue=[[s]],seen=new Set([s]);
 for(const path of queue){
  const p=path.at(-1);if(map[p]==='G')return path;
  for(let i=0;i<4;i++){
   const q=git(p,i);
   if(q>=0&&!seen.has(q)&&map[q]!=='#'){seen.add(q);queue.push([...path,q])}
  }
 }return [];
}

// Bağlı açık karelerin her birinin dört bağlantısını pencere sınırında incele.
function tara(map,p){
 const r=Math.floor(p/W),c=p%W,queue=[p],seen=new Set(queue);
 for(const a of queue)for(let d=0;d<4;d++){
  const q=git(a,d);
  if(q<0||Math.abs(q%W-c)>6||Math.abs(Math.floor(q/W)-r)>6||seen.has(q)||map[q]==='#')continue;
  seen.add(q);queue.push(q);
 }
 return seen;
}
// Çıkış arama ve erişilebilir bölgeyi tamamen tarama aynı DFS yığınını kullanır.
function kesif(map,step,full=false){
 const w=yukle(step==='rota'?'iz':step),yol=[map.indexOf('S')],stack=yol.slice(),iz=new Set(),visited=new Set(stack);
 const hamle=[],puan=[],geri=[],adet=[1],tarama=[],moved=[0];
 const memory=new Map(),known=step==='rota'?new Uint8Array(map.length):null,plans=[];
 let ilk=null;
 while(stack.length){
  const p=stack.at(-1),local=tara(map,p);
  tarama.push(local.size);
  if(map[p]==='G'&&ilk===null){ilk=hamle.length;if(!full)break}
  const v=karar(map,p,iz,w,memory.get(p));
  const forecast=known?plan(map,p,known,v,routeCoef):null;
  if(forecast)plans.push(forecast.options);
  let d=-1;
  for(let i=0;i<4;i++){
   const q=git(p,i);
   if(local.has(q)&&!visited.has(q)&&(d<0||v[i]>v[d]))d=i;
  }
  if(forecast&&d>=0){
   const choices=[0,1,2,3].filter(i=>local.has(git(p,i))&&!visited.has(git(p,i)));
   d=choices.sort((a,b)=>Number(b===forecast.d)-Number(a===forecast.d)||forecast.options[a].len-forecast.options[b].len||v[b]-v[a])[0];
  }
  const back=d<0;
  if(back){
   if(stack.length===1)break;
   stack.pop();d=yonler.findIndex((_,i)=>git(p,i)===stack.at(-1));
  }else{
   stack.push(git(p,d));visited.add(stack.at(-1));memory.set(stack.at(-1),(d+2)%4);
  }
  hamle.push(d);puan.push(v);geri.push(back);iz.add(p);yol.push(stack.at(-1));
  adet.push(visited.size);moved.push(moved.at(-1)+Number(back));
 }
 return {yol,hamle,puan,geri,adet,tarama,moved,ilk,plans,son:ilk===null?'yok':'cikis'};
}
