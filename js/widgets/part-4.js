/* Lesson 18: one word, two meanings */
WIDGETS.ambiguous = root => {
  const Q=[["She sat on the bank and watched the boats.","river"],["The bank closed my account.","money"],["Kids were fishing from the bank.","river"],["He asked the bank for a loan.","money"],["The bank was muddy after the rain.","river"]];
  const picks=Q.map(()=>null), list=h("div"), note=say("sum");
  const draw=()=>{ list.innerHTML=""; Q.forEach(([t,a],i)=>{ const row=h("div",{class:"row",style:"margin:.2rem 0 1rem"});
      ["money","river"].forEach(k=>{ const b=btn(k==="money"?"A place for money":"The side of a river",()=>{picks[i]=k;draw();},1); b.setAttribute("aria-pressed",picks[i]===k); row.append(b); });
      if(picks[i]) row.append(h("span",{class:picks[i]===a?"out":"bad"},picks[i]===a?"✓ fits":"✗ look at the other words"));
      list.append(h("div",{html:t.replace("bank","<b>bank</b>")}),row); });
    const n=picks.filter((p,i)=>p===Q[i][1]).length, all=picks.every(Boolean);
    note.innerHTML = all?`You: <b class="out">${n} of 5</b>. A program that always answers “money”: <b class="bad">2 of 5</b>. You used words like “boats” and “loan”. It can’t.`:"Choose a meaning for each sentence."; };
  root.append(list,note); draw();
};

/* Lesson 19: how far back can each method see? */
WIDGETS.memory = root => {
  const W="The cat that the neighbors adopted last winter".split(" "); let mode="count";
  const n=slider({label:"Words it looks back",min:1,max:8,value:3,on:()=>draw()}), keep=slider({label:"Memory kept per word",min:50,max:95,step:5,value:75,unit:"%",kind:"wt",on:()=>draw()});
  const row=h("div",{class:"stages"}), line=h("p",{class:"sentence"}), note=say();
  [["count","Counting"],["rnn","RNN"],["tr","Transformer"]].forEach(([k,t])=>{ const b=h("button",{type:"button",onclick:()=>{mode=k;draw();}},t); b.dataset.k=k; row.append(b); });
  const draw=()=>{ [...row.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===mode)); n.el.style.display=mode==="count"?"":"none"; keep.el.style.display=mode==="rnn"?"":"none";
    const see=W.map((_,i)=>{ const ago=W.length-i; return mode==="tr"?1:mode==="count"?(ago<=n.v?1:0):(keep.v/100)**(ago-1); });
    line.innerHTML=W.map((w,i)=>`<span style="opacity:${Math.max(.1,see[i])};${i===1?"color:var(--in);font-weight:700":""}">${w}</span>`).join(" ")+' <span class="caret"></span> asleep.';
    const c=Math.round(see[1]*100);
    note.innerHTML = mode==="tr"?"Every earlier word is fully visible. The model can go straight to “cat” and choose <b class='out'>was</b>.":mode==="count"?(n.v<7?`It can’t see “cat”. ${n.v>=4?"The nearest noun it sees is “neighbors”, so it may choose <b class='bad'>were</b>.":"It has to guess from the last few words alone."}`:"Now it can see “cat”. But it would need to have read this exact 7-word phrase before, and it almost certainly hasn’t."):`About ${c}% of “cat” is left in the memory and ${Math.round(see[4]*100)}% of “neighbors”. ${c<30?"The older word has nearly washed out.":"Enough may be left to choose <b class='out'>was</b>."} (A simplified picture. Real RNNs learn what to keep, but they face the same fading.)`; };
  root.append(row,line,n.el,keep.el,note); draw();
};

/* Lesson 20: a real byte-pair tokenizer, learning as you press */
WIDGETS.bpe = root => {
  const T={play:6,playing:4,played:3,sing:2,singing:3}; let split,merges;
  const words=h("div"), note=say("sum"), learned=say(), test=h("input",{type:"text",value:"singing player",maxlength:28,"aria-label":"Try the tokenizer on your own words"}), out=h("div",{class:"cells",style:"margin-top:.7rem"});
  const join=(s,a,b)=>{ const r=[]; for(let i=0;i<s.length;i++) if(s[i]===a&&s[i+1]===b){r.push(a+b);i++;} else r.push(s[i]); return r; };
  const count=()=>{ const c=new Map(); for(const w in T) split[w].forEach((a,i)=>{ const b=split[w][i+1]; if(b){ const k=a+" "+b; c.set(k,(c.get(k)||0)+T[w]); } }); return [...c].sort((x,y)=>y[1]-x[1]); };
  const go=btn("Glue the most common pair",()=>{ const [k]=count()[0], [a,b]=k.split(" "); merges.push([a,b]); for(const w in T) split[w]=join(split[w],a,b); draw(); });
  const draw=()=>{ words.innerHTML=""; for(const w in T) words.append(h("div",{class:"cells",style:"margin:.35rem 0;align-items:center"},...split[w].map(p=>h("span",{class:"cell"+(p.length>1?" on":"")},p)),h("span",{class:"dim"},`× ${T[w]}`)));
    const c=count(); go.disabled=!c.length; note.innerHTML = c.length?`Most common pair now: <b class="wt">${c[0][0].replace(" "," + ")}</b>, seen ${c[0][1]} times`:"Every word is one piece now. A real tokenizer stops earlier, when its list is full.";
    learned.textContent = merges.length?`Pieces learned: ${merges.map(m=>m.join("")).join(", ")}`:"No pieces learned yet. Everything is single letters."; enc(); };
  const enc=()=>{ out.innerHTML=""; test.value.toLowerCase().split(/\s+/).filter(Boolean).forEach(w=>{ let s=[...w]; merges.forEach(([a,b])=>s=join(s,a,b)); s.forEach(p=>out.append(h("span",{class:"cell"+(p.length>1?" on":"")},p))); out.append(h("span",{style:"width:.6rem"})); }); };
  const reset=()=>{ split=Object.fromEntries(Object.keys(T).map(w=>[w,[...w]])); merges=[]; draw(); };
  test.oninput=enc; root.append(words,note,learned,h("div",{class:"row"},go,btn("Start again",reset,1)),h("p",{style:"margin:1.4rem 0 .4rem"},"Now use it on your own words:"),test,out); reset();
};

/* Lesson 21: text to IDs and back */
WIDGETS.tokenIds = root => {
  const V=["<end>",..."abcdefghijklmnopqrstuvwxyz",".","!","?","ing","the","cat","dog","sat","on","mat","is","my","a","i","love","you","and","was","sleep","play","happy","hello","good","not","it","to"].filter((x,i,a)=>a.indexOf(x)===i);
  const input=h("input",{type:"text",value:"hello! my cat is sleeping",maxlength:40,"aria-label":"Your message"}), out=h("div",{class:"cells",style:"margin:1rem 0"}), note=say();
  const draw=()=>{ const ids=[]; let skip=0; input.value.toLowerCase().split(/\s+/).filter(Boolean).forEach(w=>{ while(w){ let k=w.length; while(k&&!V.includes(w.slice(0,k)))k--; if(!k){w=w.slice(1);skip++;continue;} ids.push(V.indexOf(w.slice(0,k))); w=w.slice(k); } });
    out.innerHTML=""; ids.forEach(i=>out.append(h("div",{class:"cell"},V[i],h("small",{},String(i)))));
    note.innerHTML = ids.length?`The model receives: <b class="in">[${ids.join(", ")}]</b>${skip?`. ${skip} character${skip>1?"s aren’t":" isn’t"} in this tiny list, so ${skip>1?"they were":"it was"} dropped. Real tokenizers cover every possible character.`:""}`:"Type a word to see its number."; };
  input.oninput=draw; root.append(input,out,note); draw();
};

/* Lesson 22: the embedding table is a lookup */
WIDGETS.embedding = root => {
  const R=[["cat",.9,.8,-.6,.1],["dog",.8,.9,-.5,.2],["car",-.7,.1,.9,-.3],["truck",-.8,0,.8,-.2],["happy",.2,-.4,.1,.9],["glad",.3,-.5,0,.8]]; let k=0;
  const row=h("div",{class:"stages"}), tb=h("table",{class:"heat"}), out=say("sum"), note=say();
  R.forEach((r,i)=>row.append(h("button",{type:"button",onclick:()=>{k=i;draw();}},r[0])));
  const dot=(a,b)=>a.slice(1).reduce((s,x,i)=>s+x*b[i+1],0);
  const draw=()=>{ [...row.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===k));
    tb.innerHTML=R.map((r,i)=>`<tr class="${i===k?"lit":""}"><th>${i}</th>${r.slice(1).map(v=>`<td style="--v:${Math.max(0,v)};${v<0?"color:var(--dim)":""}">${num(v)}</td>`).join("")}</tr>`).join("");
    out.innerHTML=`“${R[k][0]}” is ID ${k}, so take row ${k}: <b class="in">[${R[k].slice(1).map(num).join(", ")}]</b>`;
    const near=R.map((r,i)=>[r[0],dot(R[k],r),i]).filter(x=>x[2]!==k).sort((a,b)=>b[1]-a[1])[0]; note.textContent=`The row that matches it best is “${near[0]}” (dot product ${num(near[1])}). These six rows were written by hand for this demo. A real model learns them.`; };
  root.append(row,h("div",{class:"scroll"},tb),out,note); draw();
};

/* Lesson 23: direction, not length */
WIDGETS.cosine = root => {
  const a={name:"a",x:2,y:3,kind:"in"}, b={name:"b",x:3,y:2,kind:"wt"}, eq=say("sum"), note=say(), bars=h("div",{class:"bars"});
  const draw=()=>{ const d=a.x*b.x+a.y*b.y, la=Math.hypot(a.x,a.y), lb=Math.hypot(b.x,b.y), c=la&&lb?d/la/lb:0;
    eq.innerHTML=`Dot product <b>${num(d)}</b>, cosine similarity <b class="out big">${la&&lb?num(c):"none"}</b>`;
    note.textContent = !la||!lb?"One arrow has no length, so it has no direction to compare.":c>.95?"Almost the same direction.":c>.5?"Broadly similar.":c>-.2?"Little or nothing in common.":c>-.8?"They disagree.":"Nearly opposite."; };
  const p=plane({range:6,points:[a,b],on:draw,label:"Two arrows. Drag their ends, or use the arrow keys."});
  const size=f=>{ const x=a.x*f,y=a.y*f; if(Math.abs(x)>6||Math.abs(y)>6||x%1||y%1||(!x&&!y)) { note.textContent="It won’t fit on the map that way. Try the other button."; return; } a.x=x;a.y=y;p.draw();draw(); };
  root.append(p.svg,eq,note,h("div",{class:"row"},btn("Make a twice as long",()=>size(2)),btn("Make a half as long",()=>size(.5),1),btn("cat and dog",()=>{Object.assign(a,{x:2,y:3});Object.assign(b,{x:3,y:2});p.draw();draw();},1))); draw();
};

/* Lesson 24: the same words in another order */
WIDGETS.wordOrder = root => {
  const E={dog:[3,2],bites:[0,-2],man:[1,3]}; let s=["dog","bites","man"], pos=false;
  const cells=h("div",{class:"cells"}), box=h("input",{type:"checkbox",onchange:()=>{pos=box.checked;draw();}}), sees=h("div",{class:"box mono"}), note=say();
  const bag=q=>q.map((w,i)=>pos?[+(E[w][0]+.1*(i+1)).toFixed(1),E[w][1]]:E[w]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(v=>`[${v.map(num).join(", ")}]`).join("  ");
  const draw=()=>{ cells.innerHTML=""; s.forEach((w,i)=>cells.append(h("div",{class:"cell"},w,h("small",{},`place ${i+1}`))));
    const o=["dog","bites","man"], same=bag(s)===bag(o), moved=s.join()!==o.join();
    sees.textContent=`dog bites man:\n${bag(o)}\n\n${s.join(" ")}:\n${bag(s)}`;
    note.innerHTML = !moved?"Press a button to change the order. The model receives a pile of vectors, shown here from smallest to largest.":same?"<b class='bad'>Identical piles.</b> The model can’t tell these two sentences apart.":"<b class='out'>The piles are different now.</b> Each vector carries a trace of its place."; };
  root.append(cells,h("div",{class:"row"},btn("Swap first and last",()=>{s=[s[2],s[1],s[0]];draw();}),btn("Swap the first two",()=>{s=[s[1],s[0],s[2]];draw();},1)),h("label",{class:"tog",style:"margin-top:1rem"},box,"Add position numbers"),sees,note); draw();
};
