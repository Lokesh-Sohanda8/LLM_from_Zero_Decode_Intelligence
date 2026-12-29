const pills = (items, pick) => { const el=h("div",{class:"stages"}); items.forEach((t,i)=>el.append(h("button",{type:"button",onclick:()=>{set(i);pick(i);}},t))); const set=i=>[...el.children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i)); set(0); return {el,set}; };

/* Lesson 33: widen, bend, squeeze */
WIDGETS.ffn = root => {
  const A=[[1,0],[0,1],[1,-1],[-1,1]],B=[[1,0,1,0],[0,1,0,1]]; const x=[slider({label:"First number",min:-4,max:4,value:1,on:()=>draw()}),slider({label:"Second number",min:-4,max:4,value:2,on:()=>draw()})];
  const svg=s("svg",{viewBox:"0 0 600 270",role:"img","aria-label":"Two numbers widen to four and shrink back to two"}), eq=say("sum"), note=say();
  const draw=()=>{ const v=x.map(q=>q.v),w=A.map(r=>r[0]*v[0]+r[1]*v[1]),r=w.map(q=>Math.max(0,q)),y=B.map(b=>b.reduce((t,q,i)=>t+q*r[i],0)); svg.innerHTML=""; const P=[[80,[95,185]],[300,[40,105,170,235]],[520,[95,185]]];
    A.forEach((a,i)=>a.forEach((q,j)=>q&&svg.append(s("line",{x1:80,y1:P[0][1][j],x2:300,y2:P[1][1][i],stroke:q<0?"var(--bad)":"var(--wt)","stroke-width":2,opacity:.6})))); B.forEach((b,i)=>b.forEach((q,j)=>q&&svg.append(s("line",{x1:300,y1:P[1][1][j],x2:520,y2:P[2][1][i],stroke:"var(--wt)","stroke-width":r[j]?3:1,opacity:r[j]?.8:.25}))));
    const node=(cx,cy,t,c,off)=>svg.append(s("circle",{cx,cy,r:26,fill:"var(--raised)",stroke:`var(--${c})`,"stroke-width":2.5,opacity:off?.4:1}),s("text",{x:cx,y:cy+6,"text-anchor":"middle","font-size":18,opacity:off?.5:1},t));
    v.forEach((q,i)=>node(80,P[0][1][i],num(q),"in")); r.forEach((q,i)=>node(300,P[1][1][i],num(q),"wt",!q)); y.forEach((q,i)=>node(520,P[2][1][i],num(q),"out"));
    eq.innerHTML=`${tint("in",`[${v.map(num).join(", ")}]`)} widens to [${w.map(num).join(", ")}], bends to [${r.map(num).join(", ")}], squeezes to <b class="out">[${y.map(num).join(", ")}]</b>`;
    note.textContent=`${r.filter(q=>q>0).length} of the 4 detectors fired. The faded ones were 0 or negative.`; };
  root.append(svg,x[0].el,x[1].el,eq,note); draw();
};

/* Lesson 34 */
WIDGETS.residual = root => {
  const n=slider({label:"Layers",min:1,max:60,value:10,on:()=>draw()}), k=slider({label:"Each layer passes on",min:50,max:95,step:5,value:80,unit:"%",kind:"wt",on:()=>draw()}), bars=h("div",{class:"bars",style:"margin:1.1rem 0"}), note=say();
  const draw=()=>{ const a=(k.v/100)**n.v; bars.innerHTML=[["No shortcut",a,"var(--bad)"],["Shortcut",1,"var(--out)"]].map(([t,p,c])=>`<div style="--c:${c}"><span>${t}</span><u><i style="width:${p*100}%"></i></u><b>${p<.0001?"<0.01":num(p*100)}%</b></div>`).join("");
    note.textContent=`Without a shortcut, ${a<.01?"less than 1%":`about ${Math.round(a*100)}%`} of the signal reaches the first layer. The shortcut keeps one path where it isn’t reduced at all. (Simplified: real layers don’t all shrink the signal equally.)`; };
  root.append(n.el,k.el,bars,note); draw();
};

/* Lesson 35 */
WIDGETS.layerNorm = root => {
  let mul=1; const S=[1,2,3,6].map((v,i)=>slider({label:`Number ${i+1}`,min:-10,max:10,value:v,on:()=>draw()})), a=h("div",{class:"cells"}), b=h("div",{class:"cells"}), note=say(), tog=btn("Multiply all by 10",()=>{mul=mul===1?10:1;tog.setAttribute("aria-pressed",mul===10);draw();},1);
  const draw=()=>{ const x=S.map(q=>q.v*mul),m=x.reduce((p,q)=>p+q)/4,sd=Math.sqrt(x.reduce((p,q)=>p+(q-m)**2,0)/4); a.innerHTML=x.map(q=>`<div class="cell"><span class="in">${num(q)}</span></div>`).join(""); b.innerHTML=x.map(q=>`<div class="cell"><span class="out">${sd?num((q-m)/sd):0}</span></div>`).join("");
    note.innerHTML = sd?`Average ${num(m)}, typical distance from it ${num(sd)}. Afterward the average is 0 and the typical distance is 1.`:"All four numbers are equal, so there is no pattern to keep. Everything becomes 0."; };
  root.append(...S.map(q=>q.el),h("div",{class:"row"},tog),h("div",{class:"two",style:"margin-top:1.1rem"},h("div",{},h("p",{style:"margin:0 0 .4rem"},"Before"),a),h("div",{},h("p",{style:"margin:0 0 .4rem"},"After"),b)),note); draw();
};

/* Lesson 36 */
WIDGETS.block = root => {
  const T={in:["Vectors come in","5 words, one vector each","The words arrive with whatever earlier blocks have added to them."],n:["Normalize","tidy the scale","Bring each vector back to a sensible size (Lesson 35)."],a:["Attention","words share","Every word gathers information from itself and the words before it (Lesson 32)."],p:["Add","keep the original","Add the result to what was there before this step (Lesson 34)."],f:["Feed-forward","each word thinks alone","A small network works on each word separately (Lesson 33)."],out:["Vectors go out","same shape as before","Still 5 vectors of the same size, so the next block can take over."]};
  const O=[["in","n","a","p","n","f","p","out"],["in","a","p","n","f","p","n","out"]]; let m=0,k=0; const p=pills(["Modern order (norm first)","2017 order (norm last)"],i=>{m=i;draw();}), list=h("div",{class:"flowline"}), note=say();
  const draw=()=>{ list.innerHTML=""; O[m].forEach((q,i)=>list.append(h("div",{class:i===k?"on":"",role:"button",tabindex:0,style:"cursor:pointer",onclick:()=>{k=i;draw();},onkeydown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();k=i;draw();list.children[i].focus();}}},h("b",{},T[q][0]),h("small",{},T[q][1])))); note.textContent=T[O[m][k]][2]; };
  root.append(p.el,list,note,h("div",{class:"row"},btn("Next step",()=>{k=(k+1)%8;draw();}))); draw();
};

/* Lesson 37: published sizes */
WIDGETS.stack = root => {
  const M=[["GPT-2 small (2019)",12,768,12,"124 million"],["GPT-2 XL (2019)",48,1600,25,"1.5 billion"],["GPT-3 (2020)",96,12288,96,"175 billion"],["Llama 3.1 8B (2024)",32,4096,32,"8 billion"],["Llama 3.1 405B (2024)",126,16384,128,"405 billion"]];
  const pic=h("div",{style:"display:flex;flex-direction:column-reverse;gap:1px;align-items:center;height:16rem;justify-content:flex-start",role:"img","aria-label":"A stack of blocks"}), note=say("sum"), p=pills(M.map(m=>m[0].split(" (")[0]),i=>draw(i));
  const draw=i=>{ const [n,b,d,hd,t]=M[i]; pic.innerHTML=Array.from({length:b},(_,k)=>`<i style="flex:0 1 14px;width:${12+Math.sqrt(d/16384)*80}%;background:color-mix(in srgb,var(--vi) ${35+k/b*65}%,var(--raised));border-radius:2px"></i>`).join(""); note.innerHTML=`<b>${n}</b>: ${tint("wt",b)} blocks, vectors of ${tint("wt",d.toLocaleString("en"))} numbers, ${hd} heads. In total <b class="wt">${t}</b> weights.`; };
  root.append(p.el,pic,note,h("p",{class:"dim",style:"margin:.4rem 0 0"},"Height shows the number of blocks. Width shows the length of the vectors.")); draw(0);
};

/* Lesson 38 */
WIDGETS.encDec = root => {
  const R=["le","chat","dort"],W=["the","cat","sleeps"], tb=h("table",{class:"heat"}), note=say(), p=pills(["Encoder","Decoder","Encoder and decoder"],i=>draw(i));
  const cell=ok=>`<td class="${ok?"":"no"}" style="--v:${ok?.6:0}">${ok?"sees":"hidden"}</td>`;
  const draw=i=>{ const cols=i===2?[...R,...W]:W; tb.innerHTML=`<tr><th></th>${cols.map(c=>`<th>${c}</th>`).join("")}</tr>`+W.map((w,r)=>`<tr><th>${w}</th>${i===2?R.map(()=>cell(1)).join(""):""}${W.map((_,c)=>cell(i===0||c<=r)).join("")}</tr>`).join("");
    note.textContent=["Every word sees every word, in both directions. Good for understanding a text that is already complete.","Each word sees itself and what came before. Good for writing.","The writer’s words look back at each other and at the whole French sentence. Good for translation."][i]; };
  root.append(p.el,h("div",{class:"scroll"},tb),note); draw(0);
};

/* Lesson 39: sizes from GPT-2 small */
WIDGETS.pipeline = root => {
  const S=[["Text","“The cat sat on the”","Just characters. The model can’t use this yet.",20],["Tokens","5 pieces","The tokenizer cuts the text into known pieces.",20],["Token IDs","5 numbers","Each piece becomes its place in the list of 50,257.",21],["Embeddings","5 × 768","Each ID picks a row of 768 numbers.",22],["Add positions","5 × 768","Stamp each vector with its place. The shape stays the same.",24],["12 blocks","5 × 768","Share, think, add. Twelve times. The shape never changes.",36],["Final normalize","5 × 768","Tidy the scale one last time.",35],["Take the last vector","1 × 768","The last token has seen the whole text.",31],["Scores (logits)","1 × 50,257","One score for every token in the vocabulary.",39],["Softmax","1 × 50,257","The scores become chances that add up to 100%.",25],["Pick","“ mat”","Choose one token, add it to the text and start again.",41]];
  let k=0; const list=h("div",{class:"flowline"}), note=say(), draw=()=>{ list.innerHTML=S.map((q,i)=>`<div class="${i===k?"on":""}" style="${i>k?"opacity:.35":""}"><b>${q[0]}</b><small>${q[1]}</small></div>`).join(""); note.textContent=`${S[k][2]} (Lesson ${S[k][3]})`; go.textContent=k===10?"Start again":"Next step"; };
  const go=btn("",()=>{k=(k+1)%11;draw();}); root.append(list,note,h("div",{class:"row"},go,btn("Back one step",()=>{k=Math.max(0,k-1);draw();},1))); draw();
};
