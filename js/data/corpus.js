/* A small story the counting models in Lessons 40, 41 and 57 learn from. */
const STORY = `The cat sat on the mat. The cat sat on the sofa. The dog sat on the mat. The dog slept on the sofa. The cat slept in the sun. The old cat was tired. The old dog was happy.
The girl fed the cat. The girl fed the dog in the morning. The boy walked the dog in the park. The boy sat on the bench in the park. The dog ran to the boy. The cat ran up the tree. The bird sat in the tree. The bird sang in the morning.
It was a cold morning. It was a warm day in the park. The sun was warm. The rain fell on the roof. The rain fell all day. The girl made a cup of tea. The girl drank the tea by the window. The cat sat by the window. The cat looked at the bird. The bird looked at the cat. The bird flew away.
The boy lost his ball. The dog found the ball in the grass. The dog gave the ball to the boy. The boy was happy. The girl was happy too. The cat was not happy. The cat wanted the fish. The girl gave the fish to the cat. The cat ate the fish. Then the cat was happy.
In the evening the family sat by the fire. The dog slept by the fire. The girl read a book. The boy read a book about the sea. The cat slept on the book. The girl looked at the cat and laughed. The boy laughed too. It was a good day.`;
/* Count what follows every group of 1, 2 or 3 words. */
const countWords = (text, order=2) => { const w=text.toLowerCase().replace(/([.,!?;:])/g," $1 ").split(/\s+/).filter(Boolean), t=new Map(), add=(k,x)=>{ let m=t.get(k); if(!m)t.set(k,m=new Map()); m.set(x,(m.get(x)||0)+1); };
  w.forEach((x,i)=>{ for(let n=0;n<=order;n++) if(i>=n) add(w.slice(i-n,i).join(" "),x); }); return {t,order,words:w,size:new Set(w).size}; };
/* What could come next? Use the longest group we have seen; fall back to shorter ones. */
const nextWords = (m, words) => { for(let n=Math.min(m.order,words.length);n>=0;n--){ const c=m.t.get(words.slice(words.length-n).join(" ")); if(c){ const s=[...c.values()].reduce((a,b)=>a+b,0); return {used:n,list:[...c].map(([w,k])=>[w,k/s,k]).sort((a,b)=>b[1]-a[1])}; } } return {used:0,list:[]}; };
const drawFrom = list => { let r=Math.random(); for(const x of list) if((r-=x[1])<=0) return x[0]; return list[0][0]; };
const tidy = w => { const t=w.join(" ").replace(/ ([.,!?;:])/g,"$1").replace(/(^|[.!?] )([a-z])/g,(m,a,b)=>a+b.toUpperCase()); return t; };
