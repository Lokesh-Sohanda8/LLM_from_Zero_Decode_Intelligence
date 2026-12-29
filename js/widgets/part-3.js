const relu = x => Math.max(0,x);

/* Lesson 11: one neuron */
WIDGETS.neuron = root => {
  const mk=(label,min,max,step,value,kind)=>slider({label,min,max,step,value,kind,on:()=>draw()});
  const km=mk("Distance (km)",0,20,1,5,"in"), mi=mk("Time (minutes)",0,40,1,10,"in"), w1=mk("Weight for distance",-3,4,.5,2,"wt"), w2=mk("Weight for time",-2,2,.5,.5,"wt"), b=mk("Bias",-5,8,.5,3,"wt");
  const svg=s("svg",{viewBox:"0 0 600 200",role:"img","aria-label":"Two inputs flow into one neuron, which gives one output"}), eq=say("sum"), note=say();
  const node=(x,y,r,t,c)=>[s("circle",{cx:x,cy:y,r,fill:"var(--raised)",stroke:`var(--${c})`,"stroke-width":2}),s("text",{x,y:y+6,"text-anchor":"middle","font-size":18,"font-weight":600},t)];
  const draw=()=>{ const y=km.v*w1.v+mi.v*w2.v+b.v; svg.innerHTML="";
    [[50,w1.v],[150,w2.v]].forEach(([yy,w],i)=>svg.append(s("line",{x1:90,y1:yy,x2:290,y2:100,stroke:w<0?"var(--bad)":"var(--wt)","stroke-width":Math.max(.6,Math.abs(w)*3)}),s("text",{x:178,y:i?166:46,"font-size":15,fill:"var(--wt)",style:"fill:var(--wt)"},`× ${num(w)}`)));
    svg.append(s("line",{x1:330,y1:100,x2:500,y2:100,stroke:"var(--dim)","stroke-width":2}),...node(65,50,28,num(km.v),"in"),...node(65,150,28,num(mi.v),"in"),...node(310,100,36,"add","wt"),...node(520,100,40,num(y),"out"),s("text",{x:310,y:160,"text-anchor":"middle","font-size":15,style:"fill:var(--wt)"},`${b.v<0?"−":"+"} ${num(Math.abs(b.v))} bias`));
    eq.innerHTML=`${tint("in",num(km.v))} × ${tint("wt",par(w1.v))} + ${tint("in",num(mi.v))} × ${tint("wt",par(w2.v))} + ${tint("wt",par(b.v))} = <b class="out">${num(y)}</b>`;
    note.textContent = !w1.v&&!w2.v?"Both weights are 0, so the neuron ignores its inputs. Only the bias is left.":!w1.v?"The distance weight is 0, so distance no longer matters.":!w2.v?"The time weight is 0, so time no longer matters.":w1.v<0||w2.v<0?"A negative weight (red line) means more of that input pushes the answer down.":"A thicker line means that input matters more."; };
  root.append(svg,eq,note,h("div",{style:"margin-top:1rem"},km.el,mi.el,w1.el,w2.el,b.el)); draw();
};

/* Lesson 12: bend the line */
WIDGETS.activation = root => {
  const F={"None":[x=>x,"A straight line. What goes in comes out."],"ReLU":[relu,"Negatives become 0. Positives pass through unchanged."],"Sigmoid":[x=>1/(1+Math.exp(-x)),"Everything is squashed to between 0 and 1."],
    "GELU":[x=>x*(1+Math.tanh(.7978845608*(x+.044715*x**3)))/2,"Like ReLU with a soft corner. GPT-2 uses this one."]};
  let cur="ReLU"; const c=chart({x:[-5,5],y:[-5,5],ht:330,xt:[-4,-2,2,4],yt:[-4,-2,0,2,4],xl:"number going in",yl:"number coming out",label:"Graph of the chosen activation function"});
  const line=s("path",{fill:"none",stroke:"var(--wt)","stroke-width":3.5}), v=s("line",{stroke:"var(--dim)","stroke-dasharray":"4 4"}), d=s("circle",{r:8,fill:"var(--out)"}); c.layer.append(v,line,d);
  const row=h("div",{class:"row",style:"margin:0 0 1rem"}), out=say("sum"), note=say(), x=slider({label:"Number going in",min:-5,max:5,step:.5,value:-3,on:()=>draw()});
  Object.keys(F).forEach(k=>row.append(btn(k,()=>{cur=k;draw();},1)));
  const draw=()=>{ const f=F[cur][0],y=f(x.v); [...row.children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===cur)); line.setAttribute("d",c.path(f)); d.setAttribute("cx",c.X(x.v)); d.setAttribute("cy",c.Y(y));
    for(const[k,q]of Object.entries({x1:c.X(x.v),x2:c.X(x.v),y1:c.Y(0),y2:c.Y(y)}))v.setAttribute(k,q);
    out.innerHTML=`${tint("in",num(x.v))} goes in, <b class="out">${num(y)}</b> comes out`; note.textContent=F[cur][1]; };
  root.append(row,c.svg,x.el,out,note); draw();
};

/* Lesson 13: a two-layer network that solves the staircase light */
WIDGETS.stairs = root => {
  let a=1,b=0; const svg=s("svg",{viewBox:"0 0 600 270",role:"img","aria-label":"Two switches feed two hidden neurons, which feed one output neuron"}), row=h("div",{class:"row"}), eq=say("sum"), note=say();
  const N={a:[60,75],b:[60,205],h1:[290,75],h2:[290,205],o:[520,140]};
  const draw=()=>{ const h1=relu(a+b),h2=relu(a+b-1),o=h1-2*h2, val={a,b,h1,h2,o}; svg.innerHTML="";
    [["a","h1",1],["a","h2",1],["b","h1",1],["b","h2",1],["h1","o",1],["h2","o",-2]].forEach(([f,t,w])=>{ const[x1,y1]=N[f],[x2,y2]=N[t],on=val[f]!==0, k=t==="o"?.5:.27;
      svg.append(s("line",{x1,y1,x2,y2,stroke:w<0?"var(--bad)":"var(--wt)","stroke-width":on?4:1.2,opacity:on?1:.45}),s("text",{x:x1+(x2-x1)*k,y:y1+(y2-y1)*k-9,"font-size":14,style:"fill:var(--wt)","text-anchor":"middle"},`× ${num(w)}`)); });
    Object.entries(N).forEach(([k,[x,y]])=>svg.append(s("circle",{cx:x,cy:y,r:32,fill:"var(--raised)",stroke:`var(--${k==="o"?"out":k[0]==="h"?"wt":"in"})`,"stroke-width":val[k]?4:1.5}),s("text",{x,y:y+7,"text-anchor":"middle","font-size":20,"font-weight":600},num(val[k]))));
    [["a","Switch A"],["b","Switch B"],["h1","Neuron 1"],["h2","Neuron 2"],["o","Light"]].forEach(([k,t])=>svg.append(s("text",{class:"tick",x:N[k][0],y:N[k][1]-42,"text-anchor":"middle"},t)));
    svg.append(s("text",{class:"tick",x:290,y:256,"text-anchor":"middle"},"bias −1"));
    [["A",a],["B",b]].forEach(([n,v],i)=>{ row.children[i].textContent=`Switch ${n}: ${v?"up":"down"}`; row.children[i].setAttribute("aria-pressed",!!v); });
    eq.innerHTML=`${tint("in",num(h1))} × ${tint("wt",1)} + ${tint("in",num(h2))} × ${tint("wt","(−2)")} = <b class="out">${num(o)}</b>. The light is <b class="${o?"out":""}">${o?"on":"off"}</b>.`;
    note.textContent = a+b===2?"Both are up. Neuron 2 finally wakes up, and its weight of −2 cancels Neuron 1.":a+b===1?"Exactly one is up. Only Neuron 1 responds, so the light is on.":"Both are down. Nothing flows through."; };
  row.append(btn("",()=>{a=1-a;draw();},1),btn("",()=>{b=1-b;draw();},1)); root.append(svg,row,eq,note); draw();
};

/* Lesson 14: see the mistakes */
WIDGETS.loss = root => {
  const w=slider({label:"Price per km",min:0,max:4,step:.25,value:1.5,kind:"wt",on:()=>draw()}), b=slider({label:"Starting price",min:0,max:6,step:.25,value:3,kind:"wt",on:()=>draw()});
  const c=chart({x:[0,5],y:[0,16],xt:[0,1,2,3,4,5],yt:[0,4,8,12,16],xl:"km",yl:"price",label:"Taxi prices, the model's line, and the gap at each point"}), eq=say("sum"), note=say(), body=h("tbody");
  const draw=()=>{ c.layer.innerHTML=""; let t=0; body.innerHTML=""; c.layer.append(s("path",{d:c.path(x=>w.v*x+b.v),stroke:"var(--wt)","stroke-width":3.5,fill:"none"}));
    TAXI.forEach(([x,y])=>{ const g=w.v*x+b.v,e=g-y; t+=e*e; const yy=Math.min(16,g); c.layer.append(s("line",{x1:c.X(x),x2:c.X(x),y1:c.Y(y),y2:c.Y(yy),stroke:"var(--bad)","stroke-width":4}),s("circle",{cx:c.X(x),cy:c.Y(y),r:7,fill:"var(--in)"}));
      body.append(h("tr",{html:`<td>${x} km</td><td>${y}</td><td class="out">${num(g)}</td><td class="${e?"bad":""}">${num(e)}</td><td>${num(e*e)}</td>`})); });
    eq.innerHTML=`Loss: <b class="${t?"bad":"out"} big">${num(t/4)}</b>`; note.textContent = t?"The loss is the average of the last column. Make the red lines shrink.":"No red lines left. The loss is 0."; };
  root.append(c.svg,w.el,b.el,eq,note,h("table",{style:"margin-top:.8rem"},h("thead",{html:"<tr><th>Trip</th><th>Real</th><th>Guess</th><th>Mistake</th><th>Squared</th></tr>"}),body)); draw();
};

/* Lesson 15: roll downhill */
WIDGETS.descent = root => {
  const L=w=>7.5*(w-2)**2, G=w=>15*(w-2); let w=4, past=[];
  const c=chart({x:[-.5,4.5],y:[0,48],xt:[0,1,2,3,4],yt:[0,10,20,30,40],xl:"weight (price per km)",yl:"loss",label:"The loss for each possible weight. It is lowest at 2."});
  const lr=slider({label:"Learning rate",min:.01,max:.15,step:.01,value:.02,kind:"in"}), eq=say("sum"), note=say(), go=btn("Take a step",()=>{ past.push(w); const g=G(w); w-=lr.v*g; draw(g); });
  const draw=g=>{ c.layer.innerHTML=""; const dot=(v,r,f,o=1)=>c.layer.append(s("circle",{cx:c.X(v),cy:c.Y(L(v)),r,fill:f,opacity:o}));
    c.layer.append(s("path",{d:c.path(L),stroke:"var(--dim)","stroke-width":3,fill:"none"})); const ok=v=>v>=-.5&&v<=4.5&&L(v)<=48;
    past.filter(ok).forEach(p=>dot(p,4,"var(--wt)",.6)); const off=!ok(w);
    if(!off){ const m=G(w),d=Math.min(.55,14/Math.max(1,Math.abs(m))); c.layer.append(s("line",{x1:c.X(w-d),x2:c.X(w+d),y1:c.Y(L(w)-m*d),y2:c.Y(L(w)+m*d),stroke:"var(--in)","stroke-width":3})); dot(w,9,"var(--wt)"); }
    eq.innerHTML = g===undefined?`Weight ${tint("wt",num(w))}, loss ${num(L(w))}, slope ${num(G(w))}`:`${tint("wt",num(past.at(-1)))} − ${num(lr.v)} × ${par(g)} = <b class="wt">${num(w)}</b>. The loss is now ${num(L(w))}.`;
    go.disabled=off; note.textContent = off?"The steps were so big that the ball flew off the chart. Lower the learning rate and start again.":L(w)<.02?`At the bottom after ${past.length} steps. The slope is almost 0, so the steps have become tiny.`:g!==undefined&&(past.at(-1)-2)*(w-2)<0?"It jumped over the bottom and landed on the other side.":"The blue line shows the slope where the ball is now. Steeper slope, bigger step."; };
  root.append(c.svg,lr.el,eq,note,h("div",{class:"row"},go,btn("Start again",()=>{w=4;past=[];draw();},1))); draw();
};

/* Lesson 16: forward, then backward */
WIDGETS.backprop = root => {
  const x=2,target=5,lr=.01; let w1=3,w2=.5,st=0,round=1; const ch=h("div",{class:"chain"}), eq=say("sum"), note=say(), go=btn("",()=>{ if(st===8){st=0;round++;} else { st++; if(st===8){ const v=calc(); w1-=lr*v.dw1; w2-=lr*v.dw2; } } draw(); });
  const calc=()=>{ const hh=x*w1,y=hh*w2,e=y-target,dy=2*e; return {h:hh,y,L:e*e,dy,dw2:dy*hh,dh:dy*w2,dw1:dy*w2*x}; };
  const draw=()=>{ const v=calc(), after=st===8, fw=k=>st>=k&&!after, box=(t,val,g,k,now)=>h("div",{class:now?"now":"",html:`${t}<strong class="${k}">${val}</strong><em>${g}</em>`});
    ch.replaceChildren(box("input",x,"","in"),box("weight 1",num(w1),fw(7)?"slope "+num(v.dw1):"","wt",st===7||after),box("middle",fw(1)?num(v.h):"?",fw(6)?"slope "+num(v.dh):"","",st===1||st===6),box("weight 2",num(w2),fw(5)?"slope "+num(v.dw2):"","wt",st===5||after),box("output",fw(2)?num(v.y):"?",fw(4)?"slope "+num(v.dy):"","out",st===2||st===4));
    const T=[["We want the output to be 5.",`Round ${round}. Press the button to send the input forward.`],
      [`${x} × ${num(w1)} = ${num(v.h)}`,"Forward: input times weight 1."],[`${num(v.h)} × ${num(w2)} = ${num(v.y)}`,"Forward: middle times weight 2. That is the network’s answer."],
      [`(${num(v.y)} − ${target})² = ${num(v.L)}`,"The loss: how far the answer is from 5, squared."],[`2 × (${num(v.y)} − ${target}) = ${num(v.dy)}`,"Now backward. If the output goes up a little, how does the loss change?"],
      [`${num(v.dy)} × ${num(v.h)} = ${num(v.dw2)}`,"Weight 2 was multiplied by the middle value, so multiply its slope by that."],[`${num(v.dy)} × ${num(w2)} = ${num(v.dh)}`,"Pass the blame back through weight 2 to the middle value."],
      [`${num(v.dh)} × ${x} = ${num(v.dw1)}`,"Weight 1 was multiplied by the input, so multiply by that. Every weight now has its slope."],
      [`New loss: ${num(v.L)}`,`Each weight moved a small step against its slope. The output is now ${num(v.y)}. Go again to get closer to 5.`]][st];
    eq.textContent=T[0]; note.textContent=T[1]; go.textContent = st===0?"Send it forward":st===8?"Do another round":st===7?"Update the weights":st>=3?"Go back one step":"Next"; };
  root.append(ch,eq,note,h("div",{class:"row"},go,btn("Start again",()=>{w1=3;w2=.5;st=0;round=1;draw();},1))); draw();
};

/* Lesson 17: too simple, about right, memorized. Curves are fitted exactly (least squares). */
WIDGETS.overfit = root => {
  const wave=x=>5+3*Math.sin(2.6*x), xs=[-1,-.78,-.55,-.33,-.1,.12,.34,.55,.79,1], nz=[.7,-.9,.6,.8,-1,.9,-.7,.8,-.9,.6];
  const train=xs.map((x,i)=>[x,wave(x)+nz[i]]), fresh=[-.9,-.66,-.44,-.2,.02,.24,.45,.68,.9].map((x,i)=>[x,wave(x)+[-.4,.5,-.5,.3,.5,-.4,.4,-.5,.3][i]]);
  const fit=k=>{ const A=[...Array(k)].map((_,i)=>[...Array(k)].map((_,j)=>train.reduce((s,[x])=>s+x**(i+j),0)).concat(train.reduce((s,[x,y])=>s+y*x**i,0)));
    for(let i=0;i<k;i++){ let p=i; for(let r=i;r<k;r++) if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r; [A[i],A[p]]=[A[p],A[i]]; for(let r=0;r<k;r++) if(r!==i){ const m=A[r][i]/A[i][i]; for(let c=i;c<=k;c++)A[r][c]-=m*A[i][c]; } }
    const co=A.map((r,i)=>r[k]/r[i]); return x=>co.reduce((s,c,i)=>s+c*x**i,0); };
  const mse=(f,d)=>d.reduce((s,[x,y])=>s+(f(x)-y)**2,0)/d.length;
  const c=chart({x:[-1.05,1.05],y:[-1,11],yt:[0,5,10],label:"Training examples, new examples and the model's curve"}), k=slider({label:"Weights in the model",min:2,max:10,value:2,kind:"wt",on:()=>draw()}), nums=h("div",{class:"two",style:"margin-top:1rem"}), note=say();
  const draw=()=>{ const f=fit(k.v),a=mse(f,train),b=mse(f,fresh); c.layer.innerHTML=""; c.layer.append(s("path",{d:c.path(f,-1,1,400),fill:"none",stroke:"var(--wt)","stroke-width":3.5}));
    train.forEach(([x,y])=>c.layer.append(s("circle",{cx:c.X(x),cy:c.Y(y),r:7,fill:"var(--in)"}))); fresh.forEach(([x,y])=>c.layer.append(s("circle",{cx:c.X(x),cy:c.Y(y),r:6,fill:"none",stroke:"var(--out)","stroke-width":2.5})));
    nums.innerHTML=`<div>${tint("in","● Training examples")}<br>loss <b class="big">${num(a)}</b></div><div>${tint("out","○ New examples")}<br>loss <b class="big">${num(b)}</b></div>`;
    note.textContent = k.v<4?"Too stiff. It misses the shape, so both losses are high.":k.v<7?"It follows the overall shape and ignores the wobble. This is what we want.":k.v<10?"It is starting to chase individual blue dots. Watch the loss on new examples.":"It touches every blue dot: perfect on training, poor on new examples. It memorized."; };
  root.append(c.svg,k.el,nums,note); draw();
  root._probe=()=>[2,3,4,5,6,7,8,9,10].map(q=>[q,mse(fit(q),train).toFixed(2),mse(fit(q),fresh).toFixed(2)]);
};
