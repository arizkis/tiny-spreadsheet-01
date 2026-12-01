import*as fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR||'/input',O=e.MAKEFUN_OUTPUT_DIR||'/output';
const $=Math.floor,ER=c=>({e:c});
const V=ER('#VALUE!'),A=ER('#DIV/0!'),G=ER('#REF!'),J=ER('#NAME?'),M=ER('#N/A'),Z=ER('#NUM!'),F=ER('#CIRC!');
const E=v=>v&&v.e,fin=x=>Number.isFinite(x)?x:Z;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v!='string')return E(v)?v:typeof v=='number'?v:v==null?0:+v;const m=NT.exec(v);return m?+m[1]/(m[2]?100:1):V};
const T=v=>typeof v=='string'?v:v==null?'':E(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+(+v.toPrecision(15));
const B=v=>{if(typeof v=='boolean')return v;if(E(v))return v;if(v==null)return false;if(typeof v=='number')return v!=0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??V};
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const z=(a,b)=>a??(typeof b=='number'?0:typeof b=='string'?'':false);
const C=(a,b)=>{a=z(a,b);b=z(b,a);const x=R(a),y=R(b);if(x!=y)return Math.sign(x-y);if(x==1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return Math.sign(a-b)||0};
const X=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const L=s=>[...s.matchAll(X)];
let SL,m;const Q=(s,C,R)=>{SL=0;const t=L(s);let i=0;const BP={undefined:-1,',':-1,')':-1,'&':20,'+':30,'-':30,'*':40,'/':40,'^':50,'%':60};
const P=v=>t[i]&&t[i][5]==v,Z=()=>{if(!P(')'))throw 0;i++};
const nud=()=>{const k=t[i++];if(!k)throw 0;if('-+'.includes(k[5]))return['u',k[5],ex(70)];if(k[1]!==undefined)return+k[1];if(k[2]!==undefined)return k[2].slice(1,-1).replace(/""/g,'"');if(k[3]!==undefined){const p=k[3].replaceAll('$','').split(':'),g=s=>[s.charCodeAt(0)-64,+s.slice(1)];if(p.length<2)return['r',...g(p[0])];const[a,b]=g(p[0]),[c,d]=g(p[1]),u=a<c?a:c,v=b<d?b:d,w=a<c?c:a,y=b<d?d:b;SL|=(C>=u&&C<=w&&R>=v&&R<=y);return['g',u,v,w,y]}if(k[4]!==undefined){const w=k[4].toUpperCase();if(P('(')){i++;const a=P(')')?[]:[ex(0)];while(P(',')){i++;a.push(ex(0))}Z();return['f',w,a]}return{TRUE:true,FALSE:false}[w]??['N']}if(k[5]=='('){const e2=ex(0);Z();return e2}throw 0};
const ex=p=>{let a=nud();while(t[i]){const o=t[i][5],b=BP[o]??10;if(b<p)break;if(o=='%'){i++;a=['p',a];continue}i++;a=['b',o,a,ex(b+1)]}return a};
const a=ex(0);if(i<t.length)throw 0;return a};
const K=x=>x[0]=="'"?x.slice(1):{TRUE:true,FALSE:false}[x]??(/^-?\d+(\.\d+)?$/.test(x)?+x:x);
const Y=v=>E(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v??0);
const vs=new Set;
const vl=(c,r)=>{const k=r*32+c,x=m[k];if(!x)return null;if(x.v!==undefined)return x.v;if(vs.has(k)||x.s)return F;vs.add(k);x.v=ev(x.a);vs.delete(k);return x.v};
const rt=n=>typeof n=='object'?(n[0]=='g'?n:n[0]=='r'?['g',n[1],n[2],n[1],n[2]]:null):null;
const co=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(vl(c,r));return o};
const ag=(a,k)=>{const o=[];for(const y of a){const q=rt(y);if(q){for(const v of co(q)){if(E(v))return v;if(typeof v=='number')o.push(v)}}else{const v=N(ev(y));if(E(v))return v;o.push(v)}}if(k<2){const s=o.reduce((a,b)=>a+b,0);return k?o.length?fin(s/o.length):A:fin(s)}return o.length?Math[k==3?'max':'min'](...o):0};
const w2=a=>{const v=N(ev(a));return E(v)?v:Math.trunc(v)};
const lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||E(x)||R(x)!=R(v))continue;const o=C(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const sd=(a,l)=>{const t=T(ev(a[0]));if(E(t))return t;const n=a.length==2?w2(a[1]):1;if(E(n))return n;if(n<0)return V;return l?t.slice(0,n):t.slice(-n||9e9)};
const D=['getUTCFullYear','getUTCMonth','getUTCDate'];
const pt=(a,k)=>{let n=N(ev(a[0]));if(E(n))return n;n=$(n);if(n<61||n>2958465)return Z;return new Date((n-25569)*864e5)[D[k]]()+(k==1)};
const AC={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,DATE:33,LEN:11,LEFT:12,RIGHT:12,YEAR:11,MONTH:11,DAY:11};
const H={
SUM:a=>ag(a,0),
AVERAGE:a=>ag(a,1),
MIN:a=>ag(a,2),
MAX:a=>ag(a,3),
COUNT(a){let n=0;for(const x of a){const q=rt(x);if(q){for(const v of co(q))if(typeof v=='number')n++}else{const v=ev(x);if(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!E(N(v)))n++}}return n},
IF(a){const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length==3?ev(a[2]):false},
VLOOKUP(a){const v=ev(a[0]);if(E(v))return v;if(v==null)return M;const q=rt(a[1]);if(!q)return V;const c=w2(a[2]);if(E(c))return c;const p=a.length==4?B(ev(a[3])):true;if(E(p))return p;if(c<1||c>q[3]-q[1]+1)return c<1?V:G;const k=lk(v,co(['g',q[1],q[2],q[1],q[4]]),p?1:0);if(k<0)return M;return vl(q[1]+c-1,q[2]+k)},
INDEX(a){const q=rt(a[0]);if(!q)return V;let r=w2(a[1]);if(E(r))return r;let c=1;if(a.length==3){c=w2(a[2]);if(E(c))return c}else if(q[2]==q[4]){c=r;r=1}if(r<1||c<1||r>q[4]-q[2]+1||c>q[3]-q[1]+1)return r<1||c<1?V:G;return vl(q[1]+c-1,q[2]+r-1)},
MATCH(a){const v=ev(a[0]);if(E(v))return v;if(v==null)return M;const q=rt(a[1]);if(!q)return V;let t=1;if(a.length==3){t=w2(a[2]);if(E(t))return t;t=Math.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return M;const k=lk(v,co(q),t);return k<0?M:k+1},
CONCAT(a){let s='';for(const x of a){const q=rt(x);for(const v of q?co(q):[ev(x)]){const t=T(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN(a){const t=T(ev(a[0]));return E(t)?t:t.length},
DATE(a){const p=a.map(w2);for(const v of p)if(E(v))return v;const[y,m,d]=p;if(y<1900||y>9999)return Z;const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465||s!=s?Z:s},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
const bi=(o,u,w)=>{const a=ev(u),b=ev(w);if(o=='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}if('=<>'.includes(o[0])){if(E(a))return a;if(E(b))return b;const c=C(a,b);return{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]}const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;const r={'+':x+y,'-':x-y,'*':x*y}[o];if(r!==undefined)return fin(r);if(o=='/')return y==0?A:fin(x/y);if(x==0)return y==0?Z:y<0?A:0;const p=x**y;return Number.isNaN(p)?Z:fin(p)};
const ev=n=>{if(typeof n!='object')return n;switch(n[0]){case 'r':return vl(n[1],n[2]);case 'g':return V;case 'N':return J;case 'u':{const v=ev(n[2]);if(n[1]=='+')return v;const x=N(v);return E(x)?x:-x}case 'p':{const x=N(ev(n[1]));return E(x)?x:x/100}case 'f':{const f=H[n[1]],c=AC[n[1]],l=n[2].length;if(!f)return J;if(c&&(l<(c/10|0)||l>c%10))return V;return f(n[2])}case 'b':return bi(n[1],n[2],n[3])}};
for(const id of fs.readdirSync(I)){const cs=[];for(const l of fs.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){if(!l)continue;const t=l.indexOf('\t'),r=l.slice(0,t);cs.push([r,r.charCodeAt(0)-64,+r.slice(1),l.slice(t+1)])}m={};for(const c of cs){const f=c[3][0]=='=';m[c[2]*32+c[1]]={a:f?Q(c[3].slice(1),c[1],c[2]):null,v:f?undefined:K(c[3]),s:f?SL:0}}const o=[];for(const c of cs)if(c[3][0]=='=')o.push(c[0]+'\t'+Y(vl(c[1],c[2]))+'\n');fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',o.join(''))}
