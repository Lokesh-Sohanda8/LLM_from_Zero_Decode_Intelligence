/* Lesson 1: a real (tiny) next-word guesser. It counts which word followed each pair of words. */
WIDGETS.nextWord = root => {
  const READ = ["the cat sat on the mat","the cat sat on the sofa","the cat sat on the mat and slept","the cat slept on the sofa","the cat ran to the door",
    "the dog sat on the mat","the dog slept on the mat","the dog ran to the park","the dog ran to the door and barked","the boy sat on the chair"];
  const seen = {};
  READ.forEach(line => { const w = (line+" .").split(" ");
    for (let i=2;i<w.length;i++){ const key=w[i-2]+" "+w[i-1]; (seen[key]??={})[w[i]] = (seen[key][w[i]]||0)+1; } });
  let words;
  const line = h("p",{class:"sentence","aria-live":"polite"}), bars = h("div"), note = say();
  const add = w => { words.push(w); draw(); };
  const auto = btn("Let the toy choose", () => { const o=options(); let r=Math.random(); for (const [w,p] of o){ if((r-=p)<=0) return add(w); } add(o[0][0]); });
  const start = s => { words = s.split(" "); draw(); };
  const options = () => { const c = seen[words.slice(-2).join(" ")]||{}, t = Object.values(c).reduce((a,b)=>a+b,0);
    return Object.entries(c).map(([w,n])=>[w,n/t]).sort((a,b)=>b[1]-a[1]); };
  function draw(){
    const end = words.at(-1)===".", text = words.join(" ").replace(" .",".");
    line.innerHTML = text[0].toUpperCase()+text.slice(1)+(end?"":' <span class="caret"></span>');
    bars.innerHTML = ""; auto.disabled = end;
    if (!end) options().forEach(([w,p]) => bars.append(h("button",{type:"button",class:"guess",onclick:()=>add(w)}, h("span",{},w==="."?"(stop)":w), h("i",{style:`width:${p*100}%`}), h("span",{},Math.round(p*100)+"%"))));
    note.textContent = end ? "Finished. Every word was a guess based on the words before it." : `Looking at “${words.slice(-2).join(" ")}”, these came next in the sentences it has read.`;
  }
  root.append(line, bars, note, h("div",{class:"row"}, auto, btn("Start with “The cat”",()=>start("the cat"),1), btn("Start with “The dog”",()=>start("the dog"),1)),
    h("details",{class:"code",style:"margin:1rem 0 0"}, h("summary",{},"See everything this toy has read"), h("p",{style:"padding:0 1.1rem 1rem;margin:0",html:READ.map(r=>r[0].toUpperCase()+r.slice(1)+".").join("<br>")})));
  start("the cat");
};

/* Lesson 2: text is stored as numbers */
WIDGETS.textNumbers = root => {
  const input = h("input",{type:"text",value:"Hi cat!",maxlength:14,"aria-label":"Type something"}), cells = h("div",{class:"cells",style:"margin-top:1rem"}), note = say();
  const draw = () => { cells.innerHTML=""; [...input.value].forEach(c => cells.append(h("div",{class:"cell"}, c===" "?"space":c, h("small",{},String(c.codePointAt(0))))));
    note.textContent = input.value ? "Try a capital and a small version of the same letter. They get different numbers." : "Type a letter to see its number."; };
  input.oninput = draw; root.append(input, cells, note); draw();
};

/* Lesson 3: you give examples, the machine finds the rule */
WIDGETS.learnRule = root => {
  const T=[6,12,18,22,25,29,33,38]; let hot=T.map(t=>t>=29);
  const cells=h("div",{class:"cells"}), rule=say("sum"), note=say(), ans=say();
  const test=slider({label:"A new temperature",min:0,max:45,value:27,unit:"°",on:()=>draw()});
  function draw(){
    cells.innerHTML="";
    T.forEach((t,i)=>cells.append(h("button",{type:"button",class:"cell"+(hot[i]?" on":""),"aria-pressed":hot[i],onclick:()=>{hot[i]=!hot[i];draw();cells.children[i].focus();}},`${t}°`,h("small",{class:"dim"},hot[i]?"hot":"not hot"))));
    const cuts=[-Infinity,...T.slice(1).map((t,i)=>(t+T[i])/2),Infinity];               // every possible dividing line
    const wrong=cuts.map(c=>T.filter((t,i)=>(t>c)!==hot[i]).length), best=Math.min(...wrong), cut=cuts[wrong.indexOf(best)];
    rule.innerHTML = "The machine’s rule: " + (cut===Infinity?"nothing is hot":cut===-Infinity?"everything is hot":`hot means above ${tint("wt",num(cut)+"°")}`);
    note.textContent = best ? `No single dividing line fits all your answers. This one gets ${best} wrong, the fewest possible.` : "This rule fits every example you gave.";
    ans.innerHTML = `It says ${num(test.v)}° is ${tint("out", test.v>cut?"hot":"not hot")}.`;
  }
  root.append(cells,rule,note,h("div",{style:"margin-top:1.2rem"},test.el),ans); draw();
};

/* Lesson 4: turn the dials by hand */
WIDGETS.dials = root => {
  const rate=slider({label:"Price per km",min:0,max:4,step:.5,value:.5,kind:"wt",on:()=>draw()}), base=slider({label:"Starting price",min:0,max:6,step:.5,value:1,kind:"wt",on:()=>draw()});
  const body=h("tbody"), note=say();
  function draw(){ let off=0; body.innerHTML="";
    TAXI.forEach(([k,p])=>{ const g=rate.v*k+base.v, d=Math.abs(g-p); off+=d; body.append(h("tr",{html:`<td>${tint("in",k+" km")}</td><td>${p}</td><td>${tint("out",num(g))}</td><td class="${d?"bad":""}">${d?num(d):"✓"}</td>`})); });
    note.innerHTML = off ? `Total mistake: <b class="bad">${num(off)}</b>. Move the dials to bring it down to 0.` : `<b class="out">Total mistake: 0.</b> You just trained a model by hand.`; }
  root.append(rate.el,base.el,h("table",{style:"margin-top:1rem"},h("thead",{html:"<tr><th>Trip</th><th>Real price</th><th>Model’s guess</th><th>Off by</th></tr>"}),body),note); draw();
};

/* Lesson 5: train, then use */
WIDGETS.trainUse = root => {
  let w=.5,b=0,rounds=0;
  const A=slider({label:"Price per km",min:0,max:4,step:.01,value:w,kind:"wt"}), B=slider({label:"Starting price",min:0,max:6,step:.01,value:b,kind:"wt"});
  A.input.disabled=B.input.disabled=true;
  const note=say(), km=slider({label:"Trip length",min:1,max:20,value:10,unit:" km",on:()=>use()}), out=say("sum"), note2=say();
  const step=n=>{ for(let i=0;i<n;i++){ let gw=0,gb=0; TAXI.forEach(([x,y])=>{const e=w*x+b-y; gw+=2*e*x/4; gb+=2*e/4;}); w-=.05*gw; b-=.05*gb; rounds++; } draw(); };
  const draw=()=>{ A.exact=w; B.exact=b; const off=TAXI.reduce((a,[x,y])=>a+Math.abs(w*x+b-y),0)/4; note.innerHTML=`After ${rounds} rounds, the average mistake is <b>${num(off)}</b>.`; use(); };
  const use=()=>{ const p=w*km.v+b; out.innerHTML=`Predicted price: <b class="out big">${num(p)}</b>`; note2.textContent = rounds<200 ? `The true price is ${3+2*km.v}. The model needs more training.` : `The true price is ${3+2*km.v}. The model was never shown this trip.`; };
  root.append(h("p",{html:"<b>Training.</b> The dials move by themselves."}),A.el,B.el,h("div",{class:"row"},btn("Train 1 round",()=>step(1)),btn("Train 200 rounds",()=>step(200),1),btn("Reset",()=>{w=.5;b=0;rounds=0;draw();},1)),note,
    h("p",{style:"margin:1.6rem 0 .6rem",html:"<b>Using.</b> The dials stay still. Only the trip changes."}),km.el,out,note2); draw();
};

/* Lesson 6: which field sits inside which */
WIDGETS.family = root => {
  const F={ai:["AI","Artificial intelligence: any machine doing something that seems to need intelligence. A 1950s chess program counts."],
    ml:["Machine learning","AI that learns from examples, like the hot and not hot rule you made in Lesson 3."],
    dl:["Deep learning","Machine learning with many-layered neural networks. It recognizes faces and voices as well as text."],
    tr:["Transformers","One design of neural network, published in 2017. Mostly used for text, but also for images and sound."],
    llm:["LLMs","Large language models: very big Transformers trained on huge amounts of text. This is where we are going."],
    nlp:["Language (NLP)","Natural language processing: anything that makes computers work with human language. It is a topic, not a method, so it cuts across the others. Early NLP used hand-written rules and no learning at all."]};
  const box=(k,x,y,w,ht,tx,ty)=>[s("rect",{class:"region "+k,"data-k":k,x,y,width:w,height:ht,rx:10}),s("text",{x:tx??x+14,y:ty??y+25,"font-size":16,"pointer-events":"none"},F[k][0])];
  const svg=s("svg",{viewBox:"0 0 640 340",role:"img","aria-label":"Nested boxes: AI contains machine learning, which contains deep learning, which contains Transformers, which contain LLMs. Language cuts across all of them."},
    ...box("ai",5,5,630,330),...box("ml",35,48,565,270),...box("dl",65,91,500,210),...box("tr",95,134,435,150),...box("nlp",290,20,325,248,475,45),...box("llm",310,178,190,72));
  const row=h("div",{class:"row"}), out=say();
  const pick=k=>{ svg.querySelectorAll(".region").forEach(r=>r.classList.toggle("lit",r.dataset.k===k)); [...row.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k)); out.textContent=F[k][1]; };
  Object.keys(F).forEach(k=>{ const b=btn(F[k][0],()=>pick(k),1); b.dataset.k=k; row.append(b); });
  svg.addEventListener("click",e=>e.target.dataset.k&&pick(e.target.dataset.k));
  root.append(svg,row,out); pick("ai");
};
