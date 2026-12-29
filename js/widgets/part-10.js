const pills = (items, pick) => { const el=h("div",{class:"stages"}); items.forEach((t,i)=>el.append(h("button",{type:"button",onclick:()=>{set(i);pick(i);}},t))); const set=i=>[...el.children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i)); set(0); return {el,set}; };
const softmax = z => { const m=Math.max(...z), e=z.map(x=>Math.exp(x-m)), t=e.reduce((a,b)=>a+b,0); return e.map(x=>x/t); };

/* Lesson 57: learns from whatever text is in the box */
WIDGETS.wordCounter = root => {
  const area=h("textarea",{"aria-label":"Text to learn from",maxlength:20000}), n=slider({label:"Words of memory",min:1,max:3,value:2,kind:"wt",on:()=>learn()}), out=h("div",{class:"box"}), note=say(); let m; area.value=STORY;
  const learn=()=>{ m=countWords(area.value,n.v); note.textContent=`Learned from ${m.words.length.toLocaleString("en")} words and punctuation marks, ${m.size} of them different. It remembers ${m.t.size-1} phrases.`; };
  const write=()=>{ if(m.words.length<4){ out.textContent="Give it a little more text first."; return; } const starts=m.words.map((w,i)=>i===0||/[.!?]/.test(m.words[i-1])?i:-1).filter(i=>i>=0&&i<m.words.length-1), s=starts[Math.random()*starts.length|0], w=[m.words[s]]; while(w.length<45){ const o=nextWords(m,w).list; if(!o.length) break; w.push(drawFrom(o)); } while(w.length>12&&!/[.!?]/.test(w.at(-1))) w.pop(); out.textContent=tidy(w); };
  area.oninput=learn; root.append(area,n.el,note,h("div",{class:"row"},btn("Write something",write),btn("Back to our story",()=>{area.value=STORY;learn();},1)),out); learn(); write();
};

/* Lesson 58: a full GPT forward pass in plain JavaScript */
const tinyGPT = () => {
  const bin=atob(TINY_GPT.b64), W={}; let o=0;
  TINY_GPT.meta.forEach(([k,shape,scale])=>{ const n=shape.reduce((a,b)=>a*b), a=new Float32Array(n); for(let i=0;i<n;i++) a[i]=(bin.charCodeAt(o+i)<<24>>24)*scale; o+=n; W[k]={a,n:shape.at(-1)}; });
  const d=48, H=4, D=d/H, row=(k,i)=>W[k].a.subarray(i*W[k].n,(i+1)*W[k].n);
  const linear=(k,x)=>{ const w=W[k+".weight"],b=W[k+".bias"].a,y=new Float32Array(b.length); for(let i=0;i<b.length;i++){ let t=b[i]; for(let j=0;j<w.n;j++) t+=w.a[i*w.n+j]*x[j]; y[i]=t; } return y; };
  const norm=(k,x)=>{ let m=0,v=0; for(const q of x)m+=q/d; for(const q of x)v+=(q-m)**2/d; const s=Math.sqrt(v+1e-5),g=W[k+".weight"].a,b=W[k+".bias"].a; return x.map((q,i)=>(q-m)/s*g[i]+b[i]); };
  return ids => { let look=null, X=ids.map((id,t)=>{ const e=row("token_emb.weight",id),p=row("pos_emb.weight",t); return e.map((v,i)=>v+p[i]); });
    for(let L=0;L<3;L++){ const B=`blocks.${L}.`, Q=X.map(x=>linear(B+"qkv",norm(B+"norm1",x)));
      const A=X.map((_,i)=>{ const y=new Float32Array(d); for(let n=0;n<H;n++){ const s=[]; for(let j=0;j<=i;j++){ let t=0; for(let c=0;c<D;c++) t+=Q[i][n*D+c]*Q[j][d+n*D+c]; s.push(t/Math.sqrt(D)); } const p=softmax(s); if(i===X.length-1){ look??=new Float32Array(X.length); p.forEach((v,j)=>look[j]+=v/(3*H)); } p.forEach((v,j)=>{ for(let c=0;c<D;c++) y[n*D+c]+=v*Q[j][2*d+n*D+c]; }); } return linear(B+"mix",y); });
      X=X.map((x,i)=>x.map((v,c)=>v+A[i][c])); X=X.map(x=>{ const f=linear(B+"down",linear(B+"up",norm(B+"norm2",x)).map(v=>Math.max(0,v))); return x.map((v,c)=>v+f[c]); }); }
    return {logits:[...linear("to_logits",norm("norm",X.at(-1)))],look}; };
};
WIDGETS.tinyGPT = root => {
  let run, timer; const C=TINY_GPT.chars, input=h("input",{type:"text",value:"the girl was tired so",maxlength:60,"aria-label":"Beginning of the story"}), T=slider({label:"Temperature",min:.1,max:2,step:.1,value:.7,kind:"wt",on:()=>{}}), out=h("div",{class:"box",style:"min-height:5.5rem;font-size:1.1rem"}), bars=h("div",{class:"bars"}), look=h("div",{style:"font:500 1rem/2.1 var(--mono);overflow-wrap:anywhere"}), go=btn("Write",()=>timer?stop():start()), row=h("div",{class:"row"});
  const show=c=>c===" "?"(space)":c; let text="";
  const step=()=>{ const ids=[...text].slice(-64).map(c=>C.indexOf(c)), r=run(ids), p=softmax(r.logits.map(z=>z/T.v)); bars.innerHTML=p.map((v,i)=>[C[i],v]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([c,v])=>`<div><span>${show(c)}</span><u><i style="width:${v*100}%"></i></u><b>${v<.005?"<1":Math.round(v*100)}%</b></div>`).join("");
    const m=Math.max(...r.look), tail=text.slice(-64); look.innerHTML=[...tail].map((c,i)=>`<span style="background:color-mix(in srgb,var(--wt) ${Math.round(r.look[i]/m*75)}%,transparent);border-radius:3px;padding:.15em 0">${c===" "?"&nbsp;":c}</span>`).join(""); let x=Math.random(),i=0; while(i<p.length-1&&(x-=p[i])>0)i++; return C[i]; };
  const stop=()=>{ clearInterval(timer); timer=0; go.textContent="Write"; };
  const start=()=>{ run??=tinyGPT(); text=[...input.value.toLowerCase()].filter(c=>C.includes(c)).join("")||"the "; const from=text.length; go.textContent="Stop"; timer=setInterval(()=>{ if(!root.getClientRects().length) return stop(); text+=step(); const a=h("b",{class:"in"}),b=h("span"); a.textContent=text.slice(0,from); b.textContent=text.slice(from); out.replaceChildren(a,b); if(text.length-from>150&&text.endsWith(".")||text.length-from>260) stop(); },60); };
  ["the dog was tired so","the king saw the","the little"].forEach(t=>row.append(btn(t+" …",()=>{ stop(); input.value=t; start(); },1)));
  root.append(input,row,T.el,h("div",{class:"row"},go),out,h("div",{class:"two"},h("div",{},h("p",{style:"margin:0 0 .5rem"},"Its best guesses for the letter it just picked"),bars),h("div",{},h("p",{style:"margin:0 0 .3rem"},"Where it looked (brighter means more attention)"),look)));
  text="the girl was tired so"; out.innerHTML='<b class="in">the girl was tired so</b> <span class="dim">Press Write.</span>'; run=tinyGPT(); step(); root._logits=t=>run([...t].map(c=>C.indexOf(c))).logits;
};
WIDGETS.codeWalk = root => {
  const S=[["token_emb = nn.Embedding(28, 48)\npos_emb   = nn.Embedding(64, 48)","Two tables. One row for each of the 28 characters and one row for each of the 64 places.","22 and 24"],
    ["x = token_emb(ids) + pos_emb(places)","Look up each character and add where it stands.","24"],
    ["h = norm1(x)","Bring the numbers to a sensible size before attention.","35"],
    ["q, k, v = qkv(h).chunk(3)","One matrix makes the Queries, Keys and Values together, and then they are split in three.","28"],
    ["q, k, v = split each into 4 heads of 12","48 numbers shared between 4 heads gives 12 each.","32"],
    ["scores = q @ k.transpose(-2, -1) / 12 ** 0.5","Match every query with every key, then shrink by √12.","29"],
    ["scores = scores.masked_fill(future, -inf)","Hide everything that comes later.","31"],
    ["weights = softmax(scores)\nout = mix(weights @ v)","Turn the scores into shares, blend the values, and mix the heads.","30"],
    ["x = x + out","The shortcut: add the result, keep the original.","34"],
    ["x = x + down(relu(up(norm2(x))))","The feed-forward network: 48 widens to 192, bends, and goes back to 48. Added on top again.","33"],
    ["# ... three blocks like this ...","The same steps three times, each with its own weights.","37"],
    ["logits = to_logits(norm(x))[-1]","Take the last place and give each of the 28 characters a score.","39"],
    ["next = sample(softmax(logits / temperature))","Turn scores into chances and draw one.","42"],
    ["ids.append(next)      # and start again","Its own output becomes its next input.","41"]]; let k=0; const list=h("div",{class:"codewalk"}), note=h("div",{class:"box","aria-live":"polite"});
  S.forEach(([c],i)=>list.append(h("button",{type:"button",onclick:()=>{k=i;draw();}},c))); const draw=()=>{ [...list.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===k)); note.innerHTML=`${S[k][1]} <span class="dim">Lesson ${S[k][2]}</span>`; };
  root.append(list,note,h("div",{class:"row"},btn("Next piece",()=>{k=(k+1)%S.length;draw();}))); draw();
};

/* Lesson 59 */
WIDGETS.nextPath = root => {
  const P=[["Build an app",["Call an LLM service from a short Python script and give it one tool (Lesson 54).","Build a small RAG helper over your own notes (Lesson 53).","Write 30 test questions and measure whether your changes help (Lesson 50)."],[["Hugging Face LLM Course","https://huggingface.co/learn/llm-course/chapter1/1"]]],["Go deeper into the math",["Do Lesson 30 again on paper with your own numbers.","Learn a little more linear algebra and calculus.","Read the 2017 Transformer paper. You will recognize most of it."],[["The Illustrated Transformer","https://jalammar.github.io/illustrated-transformer/"],["Attention Is All You Need","https://arxiv.org/abs/1706.03762"]]],["Train models myself",["Run the complete program from Lesson 58 and change one thing at a time.","Train it on a book you like that is out of copyright.","Fine-tune a small open model with LoRA (Lesson 48)."],[["Neural Networks: Zero to Hero","https://karpathy.ai/zero-to-hero.html"],["nanoGPT","https://github.com/karpathy/nanoGPT"]]],["Just use it well",["Use the four pieces of a good prompt this week (Lesson 51).","Always give it the source text when facts matter.","Teach one idea from this course to a friend. It is the best test there is."],[]]];
  const box=h("div"), p=pills(P.map(x=>x[0]),i=>draw(i)), draw=i=>{ box.innerHTML=`<ol>${P[i][1].map(x=>`<li>${x}</li>`).join("")}</ol>`+(P[i][2].length?`<p style="margin:0">Free to read: ${P[i][2].map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(", ")}</p>`:""); }; root.append(p.el,box); draw(0);
};
