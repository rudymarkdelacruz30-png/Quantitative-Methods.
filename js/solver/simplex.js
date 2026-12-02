/* Exact-rational, tableau-based primal simplex solver for maximization LPs. */
const Q = (() => {
  const abs = n => n < 0n ? -n : n;
  function gcd(a,b){a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t;}return a||1n;}
  function make(n,d=1n){if(d===0n)throw Error('Division by zero in fraction calculation.');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return {n:n/g,d:d/g};}
  function parse(v){if(v&&typeof v==='object'&&'n'in v)return v;let s=String(v).trim();if(!s)throw Error('Enter a value for every coefficient.');if(s.includes('/')){const p=s.split('/');if(p.length!==2||!p.every(x=>/^[+-]?\d+$/.test(x.trim())))throw Error('Use a valid fraction such as 3/4.');return make(BigInt(p[0]),BigInt(p[1]));}if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s))throw Error('Enter valid numbers or fractions.');if(/[eE]/.test(s)){const [a,b='0']=s.toLowerCase().split('e');return parseDecimal(a,Number(b));}return parseDecimal(s,0);}
  function parseDecimal(s,exp){let sign=1n;if(s[0]==='-'){sign=-1n;s=s.slice(1);}else if(s[0]==='+')s=s.slice(1);let [a,b='']=s.split('.');let den=10n**BigInt(b.length);let num=BigInt((a||'0')+b)*sign;if(exp>0)num*=10n**BigInt(exp);if(exp<0)den*=10n**BigInt(-exp);return make(num,den);}
  const add=(a,b)=>make(a.n*b.d+b.n*a.d,a.d*b.d), neg=a=>make(-a.n,a.d), sub=(a,b)=>add(a,neg(b)), mul=(a,b)=>make(a.n*b.n,a.d*b.d), div=(a,b)=>make(a.n*b.d,a.d*b.n), cmp=(a,b)=>{const x=a.n*b.d-b.n*a.d;return x<0n?-1:x>0n?1:0;}, zero=a=>a.n===0n;
  const str=a=>a.d===1n?String(a.n):`${a.n}/${a.d}`;
  return {parse,add,neg,sub,mul,div,cmp,zero,str};
})();
function runSimplex(problem){
 const {parse:addP}=Q, eps=Q.parse('0');
 const objective=problem.objective.map(Q.parse), vars=objective.length, constraints=problem.constraints.map(c=>{let a=c.coeffs.map(Q.parse),rhs=Q.parse(c.rhs),rel=c.relation;if(Q.cmp(rhs,eps)<0){a=a.map(Q.neg);rhs=Q.neg(rhs);rel=rel==='<='?'>=':rel==='>='?'<=':rel;}return {a,rhs,rel};});
 let slack=0,art=0;constraints.forEach(r=>{if(r.rel!=='=')slack++;if(r.rel==='>='||r.rel==='=')art++;});
 const names=[...Array.from({length:vars},(_,i)=>'x'+(i+1)),...Array.from({length:slack},(_,i)=>'s'+(i+1)),...Array.from({length:art},(_,i)=>'a'+(i+1))],n=names.length,m=constraints.length;let si=vars,ai=vars+slack;
 const rows=constraints.map(r=>{const a=Array.from({length:n},()=>Q.parse(0));r.a.forEach((v,j)=>a[j]=v);let basis;if(r.rel==='<='){a[si]=Q.parse(1);basis=si++;}else if(r.rel==='>='){a[si]=Q.parse(-1);si++;a[ai]=Q.parse(1);basis=ai++;}else{a[ai]=Q.parse(1);basis=ai++;}return {a,rhs:r.rhs,basis};});
 const artificial=names.map((v,j)=>v[0]==='a'?j:-1).filter(j=>j>=0),snapshots=[];
 function tableau(c){const t=rows.map(r=>[...r.a,r.rhs]);t.push([...Array.from({length:n},()=>Q.parse(0)),Q.parse(0)]);for(let j=0;j<n;j++)t[m][j]=Q.neg(c[j]||Q.parse(0));rows.forEach((r,i)=>{const cb=c[r.basis]||Q.parse(0);if(!Q.zero(cb))for(let j=0;j<=n;j++)t[m][j]=Q.add(t[m][j],Q.mul(cb,t[i][j]));});return t;}
 function iterate(c,phase,excluded=[]){let t=tableau(c),guard=0;while(guard++<300){let col=-1;for(let j=0;j<n;j++){if(excluded.includes(j)||Q.cmp(t[m][j],eps)>=0)continue;if(col<0||Q.cmp(t[m][j],t[m][col])<0)col=j;}if(col<0)return {status:'ok',t};let row=-1,ratio=null;for(let i=0;i<m;i++)if(Q.cmp(t[i][col],eps)>0){const r=Q.div(t[i][n],t[i][col]);if(row<0||Q.cmp(r,ratio)<0){ratio=r;row=i;}}if(row<0)return {status:'unbounded'};
 const before=t.map(r=>r.slice()),previousBasis=rows.map(r=>r.basis),pivot=t[row][col],normalized=before[row].map(v=>Q.div(v,pivot));const operations=[];for(let i=0;i<=m;i++){if(i===row)continue;const factor=before[i][col];const after=before[i].map((v,j)=>Q.sub(v,Q.mul(factor,normalized[j])));operations.push({row:i,factor,formula:`R${i+1} = R${i+1} - (${Q.str(factor)}) × R${row+1}`,before:before[i].map(Q.str),after:after.map(Q.str)});t[i]=after;}t[row]=normalized;rows[row].basis=col;for(let i=0;i<m;i++){rows[i].a=t[i].slice(0,n);rows[i].rhs=t[i][n];}
 snapshots.push({phase,table:before.map(r=>r.map(Q.str)),after:t.map(r=>r.map(Q.str)),basis:rows.map(r=>r.basis),previousBasis,col,row,pivot:Q.str(pivot),ratio:Q.str(ratio),normalized:normalized.map(Q.str),operations});
 }return {status:'limit'};}
 if(artificial.length){const c1=Array.from({length:n},()=>Q.parse(0));artificial.forEach(j=>c1[j]=Q.parse(-1));const p1=iterate(c1,'Phase 1');if(p1.status!=='ok')return {status:p1.status,snapshots};if(Q.cmp(p1.t[m][n],eps)<0)return {status:'infeasible',snapshots};}
 const c2=Array.from({length:n},()=>Q.parse(0));objective.forEach((v,j)=>c2[j]=v);const p2=iterate(c2,'Simplex',artificial);if(p2.status!=='ok')return {status:p2.status,snapshots};const t=p2.t,solution=Array.from({length:vars},()=>Q.parse(0));rows.forEach((r,i)=>{if(r.basis<vars)solution[r.basis]=t[i][n];});let z=Q.parse(0);objective.forEach((v,j)=>z=Q.add(z,Q.mul(v,solution[j])));
 return {status:'optimal',solution:solution.map(Q.str),objective:Q.str(z),iterations:snapshots.length,snapshots,columns:names,basis:rows.map(r=>r.basis),finalTableau:t.map(r=>r.map(Q.str)),variableCount:vars};
}
