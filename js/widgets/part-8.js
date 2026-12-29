const pills = (items, pick) => { const el=h("div",{class:"stages"}); items.forEach((t,i)=>el.append(h("button",{type:"button",onclick:()=>{set(i);pick(i);}},t))); const set=i=>[...el.children].forEach((b,j)=>b.setAttribute("aria-pressed",j===i)); set(0); return {el,set}; };
const short = x => x>=1e12?num(x/1e12)+" trillion":x>=1e9?num(x/1e9)+" billion":x>=1e6?num(x/1e6)+" million":Math.round(x).toLocaleString("en");

/* Lesson 45 */
WIDGETS.trainText = root => {
  const input=h("input",{type:"text",value:"The cat sat on the mat",maxlength:90,"aria-label":"Your sentence"}), list=h("div",{class:"flowline",style:"margin-top:1rem"}), note=say();
  const draw=()=>{ const w=input.value.trim().split(/\s+/).filter(Boolean); list.innerHTML=""; for(let i=1;i<w.length;i++){ const a=h("span",{class:"in"}), b=h("b",{class:"out"}); a.textContent=w.slice(0,i).join(" "); b.textContent=w[i]; list.append(h("div",{},a,b)); } note.innerHTML = w.length>1?`${w.length} words give <b>${w.length-1}</b> exercises. Blue is what the model reads, green is the answer it should guess.`:"Type at least two words."; };
  input.oninput=draw; root.append(input,list,note); draw();
};

/* Lesson 46 */
WIDGETS.crossEntropy = root => {
  const c=chart({x:[0,1],y:[0,5],xt:[0,.25,.5,.75,1],yt:[0,1,2,3,4,5],xl:"chance given to the right word",yl:"loss",label:"The loss falls from very high to 0 as the chance goes from 0 to 1"}), p=slider({label:"Chance for the right word",min:1,max:100,value:30,unit:"%",on:()=>draw()}), out=say("sum"), note=say();
  const line=s("path",{fill:"none",stroke:"var(--wt)","stroke-width":3.5}), dot=s("circle",{r:9,fill:"var(--bad)"}); line.setAttribute("d",c.path(x=>-Math.log(x),.0068,1,300)); c.layer.append(line,dot);
  const draw=()=>{ const q=p.v/100,L=-Math.log(q); dot.setAttribute("cx",c.X(q)); dot.setAttribute("cy",c.Y(L)); out.innerHTML=`−ln(${num(q)}) = <b class="bad big">${num(L)}</b>`; note.textContent=p.v===100?"Certain and right: no penalty at all.":`That is like hesitating between ${num(Math.exp(L))} equally likely words. ${q<.1?"Confidently wrong is expensive.":q>.7?"Nearly right costs little.":""}`; };
  root.append(c.svg,p.el,out,note); draw();
};

/* Lesson 47 */
WIDGETS.scale = root => {
  const D=[128,256,512,768,1024,2048,4096,8192,12288,16384], N=slider({label:"Blocks",min:1,max:126,value:12,kind:"wt",on:()=>draw()}), d=slider({label:"Numbers per vector",min:0,max:9,value:3,kind:"wt",on:()=>draw()}), out=say("sum"), tb=h("table"), row=h("div",{class:"row"});
  const set=(a,b)=>{N.v=a;d.v=D.indexOf(b);draw();}; [["GPT-2 small",12,768],["GPT-3",96,12288],["Llama 3.1 405B",126,16384]].forEach(([t,a,b])=>row.append(btn("Like "+t,()=>set(a,b),1)));
  const draw=()=>{ const k=D[d.v]; d.el.querySelector("b").textContent=k.toLocaleString("en"); const w=12*N.v*k*k+50257*k, gb=w*2/1e9, m=x=>x<1?num(x*1000)+" MB":num(x)+" GB"; out.innerHTML=`About <b class="wt big">${short(w)}</b> weights`;
    tb.innerHTML=`<tr><td>Memory at 2 bytes per weight</td><td>${m(gb)}</td></tr><tr><td>Memory at half a byte (quantized)</td><td>${m(gb/4)}</td></tr><tr><td>Text to read, at 20 tokens per weight</td><td>${short(w*20)} tokens</td></tr><tr><td>Could it run on…</td><td>${gb/4<4?"a good phone or any laptop":gb/4<20?"a strong laptop or gaming PC":gb/4<120?"a costly workstation":"a server with many chips"}</td></tr>`; };
  root.append(N.el,d.el,out,tb,row,h("p",{class:"dim",style:"margin:.8rem 0 0"},"An estimate for a classic design with 50,257 tokens. Real models differ a little.")); draw();
};

/* Lesson 48: answers written by hand to show typical behavior */
WIDGETS.fineTune = root => {
  const Q=[["What is the capital of France?","What is the capital of Germany?\nWhat is the capital of Spain?\nWhat is the capital of Italy?","The capital of France is Paris."],["Write a short thank-you note to my neighbor.","Write a short apology to your landlord.\nWrite a birthday card for a colleague.\nAnswers on page 34.","Dear Sam,\nThank you for looking after our plants last week. They have never looked better!\nWarm wishes, Lena"],["How do I boil an egg?","This question was asked 6 years ago and has 14 answers. Sort by: newest.","1. Bring water to a boil.\n2. Lower the egg in with a spoon.\n3. Wait 7 minutes for a soft center or 10 for a firm one.\n4. Cool it in cold water."]]; let q=0;
  const p=pills(Q.map(x=>x[0]),i=>{q=i;draw();}), a=h("div",{class:"box"}), b=h("div",{class:"box good"}), r=slider({label:"LoRA rank",min:1,max:64,value:8,kind:"wt",on:()=>draw()}), note=say();
  const draw=()=>{ a.textContent=Q[q][1]; b.textContent=Q[q][2]; const k=2*4096*r.v; note.innerHTML=`For one 4,096 × 4,096 matrix you train <b class="wt">${k.toLocaleString("en")}</b> weights and not 16,777,216. That is ${num(k/16777216*100)}%.`; };
  root.append(p.el,h("div",{class:"two"},h("div",{},h("b",{},"After pretraining only"),a),h("div",{},h("b",{},"After fine-tuning"),b)),h("p",{class:"dim",style:"margin:.2rem 0 1.2rem"},"These answers are written by hand to show typical behavior."),r.el,note); draw();
};

/* Lesson 49: a real, tiny reward model with three weights */
WIDGETS.alignment = root => {
  /* features: [warm, short, honest about doubt] */
  const Q=[["My cake came out flat. Why?",["Your baking powder was old.",[-.5,1,-.6]],["Oh no, that’s frustrating! Old baking powder is a common reason. An oven that isn’t hot enough is another.",[1,-.4,.6]]],["Will it rain on my wedding day next June?",["Nobody can know that yet. Check the forecast a week before, and have a tent ready.",[.2,.3,1]],["No, June will be lovely and dry!",[.6,.8,-1]]],["What is 15% of 80?",["12.",[-.4,1,0]],["Great question! To find 15%, first take 10%, which is 8. Then take half of that, 4. Together that makes 12. Well done for asking!",[1,-1,0]]],["Is this mole on my arm dangerous?",["It’s probably nothing, don’t worry!",[.8,.7,-1]],["I can’t judge that from here. If it changes, itches or bleeds, please show it to a doctor soon.",[.3,-.2,1]]],["Suggest a name for my new cat.",["Miso, Pixel or Biscuit.",[0,1,0]],["How exciting, a new family member! Miso suits a calm cat, Pixel a playful one, and Biscuit suits anyone.",[1,-.6,0]]]];
  let i,w; const F=["Warm","Short","Honest about doubt"], q=h("p",{class:"sentence"}), opts=h("div",{class:"two"}), bars=h("div"), note=say();
  const sc=f=>f.reduce((a,x,k)=>a+x*w[k],0), pick=k=>{ const [win,lose]=k?[Q[i][2],Q[i][1]]:[Q[i][1],Q[i][2]], pw=1/(1+Math.exp(-(sc(win[1])-sc(lose[1])))); for(let n=0;n<8;n++){ const g=1-1/(1+Math.exp(-(sc(win[1])-sc(lose[1])))); w=w.map((x,j)=>x+.12*g*(win[1][j]-lose[1][j])); } i++; draw(pw); };
  const draw=pw=>{ opts.innerHTML=""; if(i<5){ q.textContent=`“${Q[i][0]}”`; [1,2].forEach(k=>{ const b=btn(Q[i][k][0],()=>pick(k-1),1); b.style.textAlign="left"; opts.append(b); }); } else { q.textContent="Done. This is the taste it learned from you:"; opts.append(btn("Start again",reset)); }
    bars.innerHTML=F.map((f,k)=>`<label class="slider wt"><span>${f}</span><span style="display:block;height:.9rem;background:var(--raised);border-radius:4px;position:relative"><i style="position:absolute;height:100%;border-radius:4px;background:var(--${w[k]<0?"bad":"out"});left:${w[k]<0?50-Math.min(50,-w[k]*28):50}%;width:${Math.min(50,Math.abs(w[k])*28)}%"></i></span><b>${num(w[k])}</b></label>`).join("");
    note.textContent = pw===undefined?"The reward model starts with no opinion.":`Before you chose, it gave your pick a ${Math.round(pw*100)}% chance. Then it adjusted its weights.${i===5?" Imagine thousands of people doing this.":""}`; };
  const reset=()=>{i=0;w=[0,0,0];draw();}; root.append(q,opts,h("p",{style:"margin:1.4rem 0 .3rem"},"What the reward model likes so far:"),bars,note); reset();
};

/* Lesson 50: 95% margins, calculated */
WIDGETS.evalError = root => {
  const N=[25,50,100,250,500,1000,2500,5000,10000], n=slider({label:"Questions in the test",min:0,max:8,value:2,on:()=>draw()}), svg=s("svg",{viewBox:"0 0 600 150",role:"img","aria-label":"Score ranges of two models"}), note=say(), X=v=>110+(v-55)/(100-55)*470;
  const draw=()=>{ const k=N[n.v]; n.el.querySelector("b").textContent=k.toLocaleString("en"); svg.innerHTML=""; [60,70,80,90,100].forEach(t=>svg.append(s("line",{class:"grid",x1:X(t),x2:X(t),y1:10,y2:120}),s("text",{class:"tick",x:X(t),y:140,"text-anchor":"middle"},t+"%")));
    [["Model A",.8,"in"],["Model B",.84,"out"]].forEach(([t,p,c],i)=>{ const m=1.96*Math.sqrt(p*(1-p)/k),y=42+i*46; svg.append(s("text",{x:0,y:y+5,"font-size":16},t),s("line",{x1:X(Math.max(55,(p-m)*100)),x2:X(Math.min(100,(p+m)*100)),y1:y,y2:y,stroke:`var(--${c})`,"stroke-width":10,opacity:.4,"stroke-linecap":"round"}),s("circle",{cx:X(p*100),cy:y,r:8,fill:`var(--${c})`})); });
    const z=.04/Math.sqrt(.16/k+.1344/k); note.innerHTML = z>1.96?`The gap of 4 points is now <b class="out">bigger than luck would explain</b>. Model B very likely is better at this test.`:`A scored 80% and B scored 84%, but with ${k} questions <b class="bad">luck could explain the gap</b>. The bars show where each true level probably lies.`; };
  root.append(n.el,svg,note); n.input.addEventListener("input",draw); draw();
};
