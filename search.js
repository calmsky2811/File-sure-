// Pure search logic: no DOM, so it can be tested alone.
const LEGAL=/\b(private|pvt|limited|ltd|llp|opc)\b/g;
export const words=s=>s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9 ]/g,' ').replace(LEGAL,' ').split(/\s+/).filter(Boolean);
export function dist(a,b){ // Damerau-Levenshtein (swap = 1 edit)
  const d=[...Array(a.length+1)].map((_,i)=>[i]);
  for(let j=1;j<=b.length;j++)d[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1]));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
  }
  return d[a.length][b.length];
}
const word=(q,w)=>{if(q===w)return 1;if(w.startsWith(q))return .9;
  const max=q.length>6?2:q.length>3?1:0,e=dist(q,w);return e<=max?.85-e*.15:0};
function nameScore(q,name){
  const n=words(name);if(!n.length)return 0;
  let s=0;for(const t of q){const b=Math.max(...n.map(w=>word(t,w)));if(!b)return joined(q,n);s+=b}
  return s/q.length+.05*Math.min(1,q.length/n.length);
}
const joined=(q,n)=>{const a=q.join(''),b=n.join('');return a.length>5&&(b.startsWith(a)||dist(a,b)<=2)?.7:0};
export function search(rows,raw){
  const text=raw.trim().slice(0,120);if(!text)return rows.map(r=>({r}));
  const id=text.replace(/[\s-]/g,'').toUpperCase(),isId=/^[A-Z]?\d{3,}[A-Z0-9]*$/.test(id);
  const q=words(text),out=[];
  for(const r of rows){
    if(isId){const n=r.company_number;
      const s=n===id?2:n.includes(id)?1:id.length>18&&dist(id,n)<=2?.8:0;
      if(s)out.push({r,s,via:'id'});continue}
    if(!q.length)continue;
    const a=nameScore(q,r.name),b=r.old_name?nameScore(q,r.old_name)*.97:0,s=Math.max(a,b);
    if(s)out.push({r,s,via:b>a?'old':'name'});
  }
  return out.sort((x,y)=>y.s-x.s||(y.r.status==='Active')-(x.r.status==='Active')||x.r.name.localeCompare(y.r.name));
}
