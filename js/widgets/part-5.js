const softmax = z => { const m=Math.max(...z), e=z.map(x=>Math.exp(x-m)), t=e.reduce((a,b)=>a+b,0); return e.map(x=>x/t); };
const pct = p => p>0&&p<.005 ? "<1%" : p<1&&p>.995 ? ">99%" : Math.round(p*100)+"%";
/* rows: [label, share 0..1, optional text, optional class] */
const barRows = (box, rows, color="in") => { box.style.setProperty("--c",`var(--${color})`); box.innerHTML = rows.map(([l,p,t,c])=>`<div class="${c||""}"><span>${l}</span><u><i style="width:${p*100}%"></i></u><b>${t??pct(p)}</b></div>`).join(""); };
const pills = (items, pick) => { const el=h("div",{class:"stages"}); items.forEach((t,i)=>el.append(h("button",{type:"button",onclick:()=>{set(i);pick(i);}},t))); const set=i=>[...el.children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i)); set(0); return {el,set}; };
/* A sentence with arcs from one word to the others */
const arcs = (words, from, w, label) => { const step=600/words.length, X=i=>step*(i+.5), svg=s("svg",{viewBox:"0 0 600 190",role:"img","aria-label":label});
  words.forEach((t,j)=>{ if(j!==from&&w[j]>.02){ const a=X(from),b=X(j),top=150-Math.min(135,Math.abs(a-b)*.55+22); svg.append(s("path",{d:`M${a} 148 Q${(a+b)/2} ${top*2-148} ${b} 148`,fill:"none",stroke:"var(--in)","stroke-width":1+w[j]*9,opacity:.25+w[j]*.75})); }
    svg.append(s("text",{x:X(j),y:172,"text-anchor":"middle","font-size":Math.min(19,step*.29),"font-weight":j===from?700:400,style:j===from?"fill:var(--wt)":w[j]>.25?"fill:var(--in)":""},t)); }); return svg; };

/* Lesson 25 */
WIDGETS.softmax = root => {
  const S=[["mat",2],["sofa",1],["moon",0]].map(([t,v])=>slider({label:`Score for “${t}”`,min:-4,max:6,step:.5,value:v,on:()=>draw()})), bars=h("div",{class:"bars",style:"margin:1.2rem 0"}), eq=say();
  const draw=()=>{ const z=S.map(x=>x.v),p=softmax(z); barRows(bars,["mat","sofa","moon"].map((t,i)=>[t,p[i]]),"out"); const e=z.map(Math.exp),t=e.reduce((a,b)=>a+b); eq.innerHTML=`<i>e</i> to each score: ${e.map(num).join(", ")}. Total: ${num(t)}. For “mat”: ${num(e[0])} ÷ ${num(t)} = <b class="out">${num(p[0]*100)}%</b>`; };
  root.append(...S.map(x=>x.el),bars,eq,h("div",{class:"row"},btn("Add 1 to every score",()=>{ if(S.some(x=>x.v>=6)){ S.forEach(x=>x.v=x.v-3); } else S.forEach(x=>x.v=x.v+1); draw(); },1),h("span",{class:"dim"},"Do the shares change?"))); draw();
};

/* Lesson 26: the shares here are made up to show the idea */
WIDGETS.whyAttention = root => {
  const pic=h("div"), note=say(), set=[["tired",[.02,.72,.02,.03,.02,.09,.02,.04,.02,.02],"“Tired” fits a living thing, so “it” should look at <b class='in'>animal</b>."],["wide",[.02,.09,.02,.03,.02,.72,.02,.04,.02,.02],"“Wide” fits a road, so “it” should look at <b class='in'>road</b>."]];
  const p=pills(set.map(x=>`“${x[0]}”`),i=>draw(i));
  const draw=i=>{ const W=["The","animal","didn’t","cross","the","road","because","it","was too",set[i][0]]; pic.replaceChildren(arcs(W,7,set[i][1],`Attention from the word it when the last word is ${set[i][0]}`)); note.innerHTML=set[i][2]+" <span class='dim'>(The line widths are drawn by hand to show the idea.)</span>"; };
  root.append(p.el,pic,note); draw(0);
};

/* Lesson 27: real self-attention on two-number vectors */
WIDGETS.selfAttention = root => {
  const V={river:[3,0],fish:[2.5,.5],loan:[0,3],cash:[.5,2.5],bank:[1.5,1.5]}; let ctx=[];
  const c=chart({x:[0,3.4],y:[0,3.4],ht:380,xt:[0,1,2,3],yt:[0,1,2,3],xl:"nature",yl:"money",label:"A map with nature on one axis and money on the other"}), row=h("div",{class:"row",style:"margin:0 0 1rem"}), bars=h("div",{class:"bars",style:"margin-top:1rem"}), note=say("sum");
  ["river","fish","loan","cash"].forEach(w=>{ const b=btn(w,()=>{ ctx=ctx.includes(w)?ctx.filter(x=>x!==w):[...ctx,w]; draw(); },1); b.dataset.w=w; row.append(b); });
  const draw=()=>{ [...row.children].forEach(b=>b.setAttribute("aria-pressed",ctx.includes(b.dataset.w))); const W=[...ctx,"bank"],q=V.bank,p=softmax(W.map(w=>q[0]*V[w][0]+q[1]*V[w][1])),y=[0,1].map(k=>W.reduce((s,w,i)=>s+p[i]*V[w][k],0)); c.layer.innerHTML="";
    const dot=(x,r,f,t,dy=-14)=>c.layer.append(s("circle",{cx:c.X(x[0]),cy:c.Y(x[1]),r,fill:f}),s("text",{x:c.X(x[0])+12,y:c.Y(x[1])+dy,"font-size":15},t));
    ctx.forEach(w=>{ c.layer.append(s("line",{x1:c.X(1.5),y1:c.Y(1.5),x2:c.X(V[w][0]),y2:c.Y(V[w][1]),stroke:"var(--in)","stroke-dasharray":"4 5",opacity:.6})); dot(V[w],7,"var(--in)",w,V[w][0]>2?-12:20); });
    dot([1.5,1.5],6,"var(--dim)","bank, on its own",22); if(ctx.length) dot(y,10,"var(--out)","bank, in this sentence");
    barRows(bars,W.map((w,i)=>[w,p[i]])); note.innerHTML = ctx.length?`New vector for “bank”: <b class="out">[${num(y[0])}, ${num(y[1])}]</b>. ${Math.abs(y[0]-y[1])<.1?"The neighbors pull both ways, so it stays in the middle.":y[0]>y[1]?"It leans toward nature.":"It leans toward money."}`:"With no neighbors, “bank” can only attend to itself. Pick a word above."; };
  root.append(row,c.svg,bars,note); draw();
};

/* Lesson 28 */
WIDGETS.qkv = root => {
  const K=[["cat",[3,0,0],"a small furry pet"],["sat",[0,0,3],"was resting"],["mat",[0,3,0],"a flat thing on the floor"]], Q=[["Who?",[2,0,0],"an animal"],["Where?",[0,2,0],"a place"],["Did what?",[0,0,2],"an action"],["Who, and where?",[1,1,0],"an animal and a place"]];
  const p=pills(Q.map(q=>q[0]),i=>draw(i)), tb=h("table"), note=say();
  const draw=i=>{ const [,q,t]=Q[i], z=K.map(k=>k[1].reduce((s,x,j)=>s+x*q[j],0)), w=softmax(z); tb.innerHTML=`<tr><th>Word</th><th>Key</th><th>Match with query</th><th>Attention</th><th>Value it hands over</th></tr>`+K.map((k,j)=>`<tr><td>${k[0]}</td><td class="wt">[${k[1].join(", ")}]</td><td>${z[j]}</td><td class="out"><b>${pct(w[j])}</b></td><td style="opacity:${.3+w[j]*.7}">${k[2]}</td></tr>`).join("");
    const top=K[w.indexOf(Math.max(...w))]; note.innerHTML=`Query: <b class="in">[${q.join(", ")}]</b>, looking for ${t}. The three numbers stand for [animal, place, action]. ${i<3?`Best match: <b class="out">${top[0]}</b>.`:"Two words match equally, so it takes in both."}`; };
  root.append(p.el,h("div",{class:"scroll"},tb),note); draw(0);
};

/* Lesson 29: typical scores grow with the square root of the vector length */
WIDGETS.scaling = root => {
  const k=slider({label:"Numbers in each key",min:0,max:5,value:3,on:()=>draw()}), a=h("div",{class:"bars"}), b=h("div",{class:"bars"}), note=say(), base=[1,.4,-.2,-.9], w=["cat","sat","on","mat"];
  const draw=()=>{ const d=4**(k.v+1), r=Math.sqrt(d); k.el.querySelector("b").textContent=d; barRows(a,softmax(base.map(x=>x*r)).map((p,i)=>[w[i],p]),"bad"); barRows(b,softmax(base).map((p,i)=>[w[i],p]),"out");
    note.textContent = d>=64?`Scores have grown to about ${num(r)}. Without shrinking, one word takes nearly everything. With it, nothing changes.`:"With short vectors the difference is small. Make them longer."; };
  root.append(k.el,h("div",{class:"two",style:"margin-top:1.2rem"},h("div",{},h("p",{},"Without shrinking"),a),h("div",{},h("p",{html:"Divided by √<i>d</i><sub><i>k</i></sub>"}),b)),note); k.input.addEventListener("input",draw); draw();
};

/* Lesson 30: every number is calculated live */
WIDGETS.byHand = root => {
  const W=["cat","sat","mat"],Q=[[0,2],[2,0],[2,2]],K=[[2,0],[0,1],[2,1]],V=[[1,0],[0,2],[1,2]],r=Math.SQRT2; let i=2,st=0;
  const who=pills(W.map(w=>`“${w}”`),x=>{i=x;draw();}), steps=pills(["1. Match","2. Shrink","3. Softmax","4. Blend"],x=>{st=x;draw();}), tb=h("table"), note=say("sum"), next=btn("Next step",()=>{st=(st+1)%4;steps.set(st);draw();}); who.set(2);
  const draw=()=>{ const z=K.map(k=>Q[i][0]*k[0]+Q[i][1]*k[1]), u=z.map(x=>x/r), p=softmax(u), y=[0,1].map(d=>V.reduce((s,v,j)=>s+v[d]*p[j],0));
    const cols=[["Key",j=>tint("wt",`[${K[j]}]`)],["Score",j=>`${Q[i][0]}×${K[j][0]} + ${Q[i][1]}×${K[j][1]} = <b>${z[j]}</b>`],...(st>0?[["÷ 1.41",j=>num(u[j])]]:[]),...(st>1?[["Attention",j=>tint("out",`<b>${num(p[j]*100)}%</b>`)]]:[]),...(st>2?[["Value",j=>`[${V[j]}]`]]:[])];
    tb.innerHTML=`<tr><th>“${W[i]}” looks at</th>${cols.map(c=>`<th>${c[0]}</th>`).join("")}</tr>`+W.map((w,j)=>`<tr><td>${w}</td>${cols.map(c=>`<td>${c[1](j)}</td>`).join("")}</tr>`).join("");
    note.innerHTML=[`The query of “${W[i]}” is <b class="in">[${Q[i]}]</b>. Take its dot product with each key.`,"Divide every score by √2 ≈ 1.41, because each key has 2 numbers.","Turn the scores into shares that add up to 100%.",`Mix the values in those shares: <b class="out">[${num(y[0])}, ${num(y[1])}]</b>. That is the new “${W[i]}”.`][st]; next.textContent=st===3?"Back to step 1":"Next step"; };
  root.append(who.el,steps.el,h("div",{class:"scroll"},tb),note,h("div",{class:"row"},next)); draw();
};

/* Lesson 31 */
WIDGETS.causal = root => {
  const W=["the","cat","sat","on"],Z=[[1.2,.6,.2,.4],[.8,1.4,.9,.1],[.2,1.9,1,1.6],[.3,.7,1.8,1.1]]; const box=h("input",{type:"checkbox",checked:"",onchange:()=>draw()}), tb=h("table",{class:"heat"}), note=say();
  const draw=()=>{ tb.innerHTML=`<tr><th></th>${W.map(w=>`<th>${w}</th>`).join("")}</tr>`+Z.map((z,i)=>{ const p=softmax(z.map((x,j)=>box.checked&&j>i?-Infinity:x)); return `<tr><th>${W[i]}</th>${p.map((v,j)=>box.checked&&j>i?`<td class="no">hidden</td>`:`<td style="--v:${v};${j>i?"outline:2px solid var(--bad)":""}">${pct(v)}</td>`).join("")}</tr>`; }).join("");
    note.innerHTML = box.checked?"Each row still adds up to 100%, shared among the words it is allowed to see. “The” can only see itself.":"<b class='bad'>Cheating is possible.</b> The cells outlined in red look at words that haven’t been written yet."; };
  root.append(h("label",{class:"tog"},box,"Hide later words (causal mask)"),h("div",{class:"scroll"},tb),note); draw();
};

/* Lesson 32: three hand-drawn patterns that look like ones found in real models */
WIDGETS.heads = root => {
  const W=["The","tired","cat","chased","the","mouse","and","slept"], H=[["Who did it?",7,[.02,.06,.8,.05,.01,.04,.01,.01],"This head links an action to whoever did it. “Slept” looks past “mouse” and finds <b class='in'>cat</b>."],["Describing words",2,[.05,.85,.06,.01,.01,.01,.01,0],"This head links a thing to the words that describe it. “Cat” finds <b class='in'>tired</b>."],["The word before",5,[.01,.01,.02,.04,.88,.03,.01,0],"This head simply looks one step back. Real models have heads like this too."]];
  const pic=h("div"),note=say(),p=pills(H.map((x,i)=>`Head ${i+1}: ${x[0]}`),i=>draw(i)); const draw=i=>{ pic.replaceChildren(arcs(W,H[i][1],H[i][2],H[i][0])); note.innerHTML=H[i][3]+" <span class='dim'>(Drawn by hand to show the idea.)</span>"; };
  root.append(p.el,pic,note); draw(0);
};
