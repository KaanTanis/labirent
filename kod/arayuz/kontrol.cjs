const fs=require('fs'),path=require('path');
process.chdir(path.resolve(__dirname,'../..'));
const html=fs.readFileSync('Labirent.html','utf8');
const tur=new Function(html.split('<script>')[1].split('// PANEL')[0]+';return tur')();
let n=0,h=0,max=0;
for(const file of fs.readdirSync('kanit/labirent').filter(f=>/-\d+\.json$/.test(f))){
 const step=file.match(/-(\d+)/)[1];
 for(const d of JSON.parse(fs.readFileSync('kanit/labirent/'+file))){
  const map=d.harita.join('').split('');
  for(const [[a,b],c] of [[d.konum[0],'S'],[d.hedef,'G']])map[a*7+b]=c;
  const o=tur(map.join(''),step);
  if(o.hamle.join()!=d.hamle.join()||o.son!==d.son)throw Error(file+' '+n);
  o.puan.forEach((v,i)=>v.forEach((x,j)=>max=Math.max(max,Math.abs(x-d.puan[i][j]))));
  n++;h+=o.hamle.length;
 }
}
console.log({n,h,max});if(max>1e-4)process.exit(1);
const run=new Function(html.split('<script>')[1].split('// PANEL')[0]+';return (m,n)=>{W=H=n;return tur(m,3000)}')();
for(const size of [7,15,21,31]){
 let diff=0,ok=0,no=0,errors=0;
 for(const d of JSON.parse(fs.readFileSync('kanit/buyuk/'+size+'.json'))){
  no++;const m=d.harita.join('').split('');
  for(const [[a,b],c] of [[d.konum[0],'S'],[d.hedef,'G']])m[a*size+b]=c;
  const res=run(m.join(''),size);
  if(res.hamle.join()!=d.hamle.join()||res.son!==d.son){
   diff++;
   const j=res.hamle.findIndex((d1,t)=>d1!==d.hamle[t]);
   const gap=j<0||j>=d.hamle.length?Infinity:res.puan[j][res.hamle[j]]-res.puan[j][d.hamle[j]];
   console.log({size,no,step:j+1,gap,son:res.son});
   if(!(gap<1e-6)||res.son!==d.son)errors++;
  }
  if(res.son==='cikis')ok++;
 }
 console.log({size,diff,ok});if(errors)process.exitCode=1;
}
