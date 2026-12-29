const softmax = z => { const m=Math.max(...z), e=z.map(x=>Math.exp(x-m)), t=e.reduce((a,b)=>a+b,0); return e.map(x=>x/t); };
const story = countWords(STORY, 2);
const asWords = t => t.toLowerCase().replace(/([.,!?;:])/g," $1 ").split(/\s+/).filter(Boolean);
/* Clickable list of next words */
const guesses = (box, list, pick) => { box.innerHTML=""; list.slice(0,6).forEach(([w,p])=>box.append(h("button",{type:"button",class:"guess",onclick:()=>pick(w)},h("span",{},w==="."?"(full stop)":w),h("i",{style:`width:${p*100}%`}),h("span",{},Math.round(p*100)+"%")))); };

/* Lesson 40: works for anything you type, because it can fall back to shorter phrases */
WIDGETS.nextToken = root => {
  const input=h("input",{type:"text",value:"The cat sat on the",maxlength:120,"aria-label":"Start of a sentence"}), bars=h("div",{style:"margin-top:1rem"}), note=say();
  const draw=()=>{ const w=asWords(input.value), {used,list}=nextWords(story,w); guesses(bars,list,x=>{ input.value=tidy([...w,x]); draw(); });
    const n=list.reduce((a,b)=>a+b[2],0); note.textContent = used===2?`It has seen “${w.slice(-2).join(" ")}” ${n} time${n>1?"s":""}. These words came next.`:used===1?`It has never seen “${w.slice(-2).join(" ")}”, so it falls back to the last word, “${w.at(-1)}”.`:"It doesn’t know that word at all, so it falls back to the most common words in the story. A real LLM would do far better here."; if(list.length>6) note.textContent+=` The top 6 of ${list.length} are shown.`; };
  input.oninput=draw; root.append(input,bars,note); draw();
};

/* Lesson 41: the loop */
WIDGETS.autoregress = root => {
  let w,runs,timer; const line=h("p",{class:"sentence"}), box=h("div",{class:"box"}), note=say();
  const step=()=>{ const x=drawFrom(nextWords(story,w).list); w.push(x); runs++; draw(x); if(ends()) stop(); }, ends=()=>w.at(-1)==="."||runs>=24, stop=()=>{ clearInterval(timer); timer=0; draw(); };
  const one=btn("One step",step), all=btn("Run the loop",()=>{ if(timer) return stop(); timer=setInterval(step,550); draw(); },1), again=btn("Start again",()=>{ clearInterval(timer); timer=0; w=[["the","cat"],["the","girl"],["it","was"],["the","dog"]][Math.random()*4|0]; w=[...w]; runs=0; draw(); },1);
  const draw=x=>{ const t=tidy(w); line.innerHTML=(x&&x!=="."?`${tidy(w.slice(0,-1))} <b class="out">${x}</b>`:t)+(ends()?"":' <span class="caret"></span>'); box.innerHTML=`<span class="dim">The model reads</span>  <b class="in">${ends()?"nothing more":t}</b>`; note.innerHTML=`The model has run <b>${runs}</b> time${runs===1?"":"s"}.${ends()?" It picked the full stop, which this toy uses as its “end” token.":""}`; one.disabled=all.disabled=ends(); all.textContent=timer?"Pause":"Run the loop"; };
  root.append(line,box,note,h("div",{class:"row"},one,all,again)); again.click();
};

/* Lesson 42: real sampling from six fixed scores */
WIDGETS.sampling = root => {
  const W=[["mat",3],["sofa",2],["floor",1.4],["roof",.8],["table",.4],["moon",-1]]; let tally=null;
  const T=slider({label:"Temperature",min:0,max:2,step:.1,value:1,kind:"wt",on:()=>draw(1)}), K=slider({label:"Top-k: keep the best",min:1,max:6,value:6,kind:"wt",on:()=>draw(1)}), P=slider({label:"Top-p: keep until",min:10,max:100,step:5,value:100,unit:"%",kind:"wt",on:()=>draw(1)}), box=h("div",{class:"bars",style:"margin:1.1rem 0"}), note=say();
  const probs=()=>{ const p=T.v===0?W.map((_,i)=>i?0:1):softmax(W.map(x=>x[1]/T.v)); let c=0; const keep=p.map((x,i)=>{ const ok=i<K.v&&c<P.v/100-1e-9; c+=x; return ok&&x>0; }), t=p.reduce((a,x,i)=>a+(keep[i]?x:0),0); return p.map((x,i)=>keep[i]?x/t:0); };
  const draw=reset=>{ if(reset) tally=null; const p=probs(); box.style.setProperty("--c","var(--out)"); box.innerHTML=W.map(([w],i)=>`<div class="${p[i]?"":"cutoff"}"><span>${w}</span><u><i style="width:${p[i]*100}%"></i></u><b>${p[i]?(p[i]<.01?"<1":Math.round(p[i]*100))+"%":"out"}</b></div>`).join("");
    const n=p.filter(Boolean).length; note.innerHTML = tally?`100 picks: ${W.map(([w],i)=>tally[i]?`${w} <b>${tally[i]}</b>`:"").filter(Boolean).join(", ")}.`:n===1?"Only one word is left, so the choice is always the same.":`${n} words are still in the draw.`; };
  root.append(T.el,K.el,P.el,box,h("div",{class:"row"},btn("Pick 100 words",()=>{ const p=probs(); tally=W.map(()=>0); for(let k=0;k<100;k++){ let r=Math.random(),i=0; while(i<5&&(r-=p[i])>0)i++; while(!p[i])i--; tally[i]++; } draw(); }),btn("Reset",()=>{T.v=1;K.v=6;P.v=100;draw(1);},1)),note); draw();
};

/* Lesson 43 */
WIDGETS.contextWindow = root => {
  const M=[[1,"Hi! My name is Maya and I am allergic to nuts."],[0,"Nice to meet you, Maya. I will keep that in mind."],[1,"Can you help me plan a birthday party for my son?"],[0,"Of course. How about games in the garden and a treasure hunt?"],[1,"Great. He loves dinosaurs and rockets."],[0,"Then hide small dinosaur eggs and let the children build paper rockets."],[1,"Perfect. Now suggest a cake for all of us."]], size=M.map(m=>Math.round(m[1].split(" ").length*1.3));
  const total=size.reduce((a,b)=>a+b), n=slider({label:"Window, in tokens",min:12,max:total+5,value:total+5,on:()=>draw()}), chat=h("div",{class:"chat",style:"margin:1rem 0"}), note=say();
  const draw=()=>{ let u=0,first=M.length; for(let i=M.length-1;i>=0&&u+size[i]<=n.v;i--){u+=size[i];first=i;} chat.innerHTML=M.map((m,i)=>`<div class="${m[0]?"me":""} ${i<first?"gone":""}">${m[1]}</div>`).join(""); note.innerHTML = first===0?`All ${u} tokens fit. The model can see the allergy and suggest a <b class="out">nut-free</b> cake.`:first===1?"The first message is out. The reply says “I will keep that in mind”, but not what. The allergy is <b class='bad'>lost</b>.":`The first ${first} messages no longer fit. The model may happily suggest an <b class="bad">almond</b> cake.`; };
  root.append(n.el,chat,note); draw();
};

/* Lesson 44: exact counts */
WIDGETS.kvCache = root => {
  const p=slider({label:"Tokens in the question",min:10,max:500,step:10,value:100,on:()=>draw()}), n=slider({label:"Tokens in the answer",min:10,max:1000,step:10,value:200,on:()=>draw()}), bars=h("div",{class:"bars",style:"margin:1.1rem 0"}), note=say(), f=x=>x.toLocaleString("en");
  const draw=()=>{ const a=n.v*p.v+n.v*(n.v-1)/2,b=p.v+n.v-1; bars.innerHTML=[["No cache",1,f(a),"var(--bad)"],["Cache",b/a,f(b),"var(--out)"]].map(([t,w,v,c])=>`<div style="--c:${c};grid-template-columns:5rem 1fr 6rem"><span>${t}</span><u><i style="width:${w*100}%"></i></u><b>${v}</b></div>`).join(""); note.innerHTML=`The cache makes it <b class="out">${Math.round(a/b)} times</b> less work. The longer the answer, the more it saves.`; };
  root.append(p.el,n.el,bars,note); draw();
};
