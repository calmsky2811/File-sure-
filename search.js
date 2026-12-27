// Pure search logic: no DOM, so it can be tested alone.
const LEGAL=/\b(private|pvt|limited|ltd|llp|opc)\b/g;
const words=s=>s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(LEGAL,' ').split(/\s+/).filter(Boolean);
function dist(a,b){ // Damerau-Levenshtein (swap = 1 edit)
  const d=[...Array(a.length+1)].map((_,i)=>[i]);
  for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}
// Company names are split into words once per list, not on every keystroke.
const cache=new WeakMap();
function prepare(rows){
  if(!cache.has(rows))cache.set(rows,rows.map(r=>({r,name:words(r.name),old:words(r.old_name||''),id:r.company_number.replace(/[\s-]/g,'').toUpperCase()})));
  return cache.get(rows);
}
const word=(q,w)=>{if(q===w)return 1;if(w.startsWith(q))return .9;
  const max=q.length>6?2:q.length>3?1:0;if(!max||Math.abs(q.length-w.length)>max)return 0;
  const e=dist(q,w);return e<=max?.85-e*.15:0};
const joined=(q,n)=>{const a=q.join(''),b=n.join('');return a.length>5&&(b.startsWith(a)||(Math.abs(a.length-b.length)<=2&&dist(a,b)<=2))?.7:0};
function nameScore(q,n,score){
  if(!n.length)return 0;
  let s=0;for(const t of q){let best=0;for(const w of n)best=Math.max(best,score(t,w));if(!best)return joined(q,n);s+=best}
  return s/q.length+.05*Math.min(1,q.length/n.length);
}
function search(rows,raw){
  const text=raw.trim().slice(0,120);if(!text)return rows.map(r=>({r}));
  const index=prepare(rows),id=text.replace(/[\s-]/g,'').toUpperCase();
  let out=[];
  // CIN (contains digits) or LLPIN (AAB-1234)
  if(/^([A-Z]?\d{3,}[A-Z0-9]*|[A-Z]{3}\d{4})$/.test(id))
    out=index.map(x=>({r:x.r,via:'id',s:x.id===id?2:x.id.includes(id)?1:id.length>18&&dist(id,x.id)<=2?.8:0})).filter(x=>x.s);
  if(!out.length){ // not a number, or a name that looks like one
    const q=words(text),memo=new Map();
    const score=(t,w)=>{const k=t+' '+w;let v=memo.get(k);if(v===undefined)memo.set(k,v=word(t,w));return v};
    if(q.length)for(const x of index){
      const a=nameScore(q,x.name,score),b=nameScore(q,x.old,score)*.97,s=Math.max(a,b);
      if(s)out.push({r:x.r,s,via:b>a?'old':'name'});
    }
  }
  return out.sort((x,y)=>y.s-x.s||(y.r.status==='Active')-(x.r.status==='Active')||x.r.name.localeCompare(y.r.name));
}
if(typeof module!=='undefined')module.exports={words,dist,search};
