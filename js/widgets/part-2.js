/* Lesson 7: walk through a sum */
WIDGETS.sigma = root => {
  const x=[2,5,1,4]; let i=0; const cells=h("div",{class:"cells"}), eq=say("sum"), note=say(), go=btn("Add the next one",()=>{ i++; draw(); });
  const draw=()=>{ cells.innerHTML=""; x.forEach((v,j)=>cells.append(h("div",{class:"cell"+(j===i-1?" lit":j<i-1?" used":"")},String(v),h("small",{html:`<i>x</i><sub>${j+1}</sub>`}))));
    eq.innerHTML = i ? x.slice(0,i).map(v=>tint("in",v)).join(" + ")+` = <b class="out">${x.slice(0,i).reduce((a,b)=>a+b,0)}</b>` : "Total so far: 0";
    note.innerHTML = i===0?"<i>i</i> starts at 1.": i<4?`<i>i</i> is ${i}, so we just added <i>x</i><sub>${i}</sub>.`:"<i>i</i> has reached 4, the number on top of Σ, so we stop."; go.disabled=i===4; };
  root.append(cells,eq,note,h("div",{class:"row"},go,btn("Start again",()=>{i=0;draw();},1))); draw();
};

const WORDS=[["cat",2,3],["dog",3,2],["car",-2,1]];
/* Lesson 8: drag a vector */
WIDGETS.vector = root => {
  const out=say("sum"), note=say(), me={name:"you",x:-1,y:-2,kind:"in"};
  const draw=()=>{ out.innerHTML=`Your vector: <b class="in">[${num(me.x)}, ${num(me.y)}]</b>`;
    const near=WORDS.map(([n,x,y])=>[n,Math.hypot(x-me.x,y-me.y)]).sort((a,b)=>a[1]-b[1]);
    note.textContent = near[0][1]===0 ? `You are exactly on “${near[0][0]}”.` : near[0][1]===near[1][1] ? `You are equally close to “${near[0][0]}” and “${near[1][0]}”.` : `The closest word is “${near[0][0]}”.`; };
  const p=plane({points:[...WORDS.map(([name,x,y])=>({name,x,y,kind:"dim",fixed:1})),me],on:draw,labels:["playful","found at home"],label:"A map of words. Drag the blue point, or use the arrow keys."});
  root.append(p.svg,out,note); draw();
};

/* Lesson 9: two arrows, one number */
WIDGETS.dot = root => {
  const a={name:"cat",x:2,y:3,kind:"in",moved:p=>p.name="a"}, b={name:"dog",x:3,y:2,kind:"wt",moved:p=>p.name="b"}, out=say("sum"), note=say();
  const draw=()=>{ const d=a.x*b.x+a.y*b.y;
    out.innerHTML=`${tint("in",num(a.x))} × ${tint("wt",par(b.x))} + ${tint("in",par(a.y))} × ${tint("wt",par(b.y))} = ${num(a.x*b.x)} + ${par(a.y*b.y)} = <b class="out big">${num(d)}</b>`;
    note.textContent = d>0?"Positive: the arrows point in a similar direction.":d<0?"Negative: the arrows point away from each other.":(a.x||a.y)&&(b.x||b.y)?"Zero: the arrows are at a right angle, so they have nothing in common.":"Zero: one of the arrows has no length."; };
  const p=plane({points:[a,b],on:draw,label:"Two arrows. Drag their ends, or use the arrow keys."});
  const set=(m,n)=>{ [a,b].forEach((q,i)=>{ const w=WORDS.find(z=>z[0]===[m,n][i]); [q.name,q.x,q.y]=w; }); p.draw(); draw(); };
  root.append(p.svg,out,note,h("div",{class:"row"},btn("cat and dog",()=>set("cat","dog"),1),btn("cat and car",()=>set("cat","car"),1),btn("dog and car",()=>set("dog","car"),1))); draw();
};

/* Lesson 10: matrix times vector, a row at a time */
WIDGETS.matrix = root => {
  const M=[[1,2],[3,-1],[0,1]], v=[2,3]; let r=0; const m=h("div",{class:"grid-m"}), o=h("div",{class:"grid-m"}), eq=say("sum");
  const inputs=v.map((x,i)=>h("input",{class:"num in",type:"number",value:x,min:-9,max:9,"aria-label":`Vector number ${i+1}`,oninput:e=>{v[i]=Math.max(-99,Math.min(99,+e.target.value||0));draw();}}));
  const dot=k=>M[k][0]*v[0]+M[k][1]*v[1];
  const draw=()=>{ m.innerHTML=o.innerHTML="";
    M.forEach((row,k)=>{ m.append(h("button",{type:"button",class:"r"+(k===r?" lit":""),"aria-label":`Row ${k+1}`,onclick:()=>{r=k;draw();m.children[k].focus();}},...row.map(x=>h("span",{class:"wt"},num(x))))); o.append(h("div",{class:"r res"+(k===r?" lit":"")},h("span",{class:"out"},num(dot(k))))); });
    eq.innerHTML=`Row ${r+1}: ${tint("wt",num(M[r][0]))} × ${tint("in",par(v[0]))} + ${tint("wt",par(M[r][1]))} × ${tint("in",par(v[1]))} = <b class="out">${num(dot(r))}</b>`; };
  root.append(h("div",{class:"matrix"},m,"×",h("div",{class:"grid-m"},...inputs),"=",o),eq,h("div",{class:"row"},btn("Next row",()=>{r=(r+1)%3;draw();}))); draw();
};
