/* The moving network on the home page. The percentages are real counts from ten sample sentences. */
if (document.querySelector("#machine")) {
  const READ = ["the cat sat on the mat","the cat sat on the sofa","the cat sat on the mat and slept","the cat slept on the sofa","the cat ran to the door",
    "the dog sat on the mat","the dog slept on the mat","the dog ran to the park","the dog ran to the door and barked","the boy sat on the chair"];
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const seen={},key=w=>w.slice(-2).join(" ");
  READ.forEach(q=>{const w=(q+" .").split(" ");for(let i=2;i<w.length;i++){const k=w[i-2]+" "+w[i-1];(seen[k]??={})[w[i]]=(seen[k][w[i]]||0)+1}});
  const opts=w=>{const o=seen[key(w)]||{},n=Object.values(o).reduce((a,b)=>a+b,0);return Object.entries(o).map(([k,v])=>[k,v/n]).sort((a,b)=>b[1]-a[1])};
  const svg=document.querySelector("#machine"),said=document.querySelector(".said"),play=document.querySelector("#play"),X=[212,300,388],N=[5,6,5],ys=(n,g)=>[...Array(n)].map((_,i)=>150+(i-(n-1)/2)*g);
  const node=N.map((n,i)=>ys(n,46).map(y=>({x:X[i],y})));let words,edges,dots,p=0,last=0,on=!calm,st=0,timer,cur;
  const wt=(a,b)=>{const v=Math.sin(a*12.9+b*78.2)*43758.5;return v-Math.floor(v)};
  const build=()=>{svg.innerHTML="";edges=[];cur=opts(words);const inn=words.slice(-5),iy=ys(inn.length,46),oy=ys(cur.length,64);
    const cols=[inn.map((w,i)=>({x:120,y:iy[i]})),...node,cur.map((o,i)=>({x:460,y:oy[i]}))],E=s("g"),D=s("g"),K=s("g");
    for(let k=0;k<4;k++)cols[k].forEach((a,i)=>cols[k+1].forEach((b,j)=>{const w=wt(k*7+i+words.length,j+k*3),e=s("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:"var(--wt)","stroke-width":.5+w*1.8,opacity:.1+w*.16});E.append(e);edges.push({e,k,a,b,w})}));
    dots=edges.filter(e=>e.w>.6).map(e=>({...e,c:s("circle",{r:3.2,fill:e.k===0?"var(--in)":e.k===3?"var(--out)":"var(--wt)",opacity:0})}));dots.forEach(d=>D.append(d.c));
    cols.slice(1,4).flat().forEach(q=>{q.c=s("circle",{cx:q.x,cy:q.y,r:11,fill:"var(--raised)",stroke:"var(--wt)","stroke-width":2});K.append(q.c)});
    inn.forEach((w,i)=>K.append(s("rect",{x:14,y:iy[i]-17,width:106,height:34,rx:9,fill:"var(--raised)",stroke:"var(--in)","stroke-width":1.5}),s("text",{x:67,y:iy[i]+5,"text-anchor":"middle","font-size":15},w)));
    cur.forEach(([w,q],i)=>{const g=s("g",{class:"opt",tabindex:0,role:"button","aria-label":`Choose ${w==="."?"stop":w}, ${Math.round(q*100)} percent`},s("rect",{x:460,y:oy[i]-24,width:142,height:48,rx:10,fill:"var(--raised)",stroke:"var(--line)","stroke-width":1.5}),s("rect",{x:472,y:oy[i]+10,width:118,height:5,rx:2.5,fill:"var(--line)"}),s("rect",{x:472,y:oy[i]+10,width:118*q,height:5,rx:2.5,fill:"var(--out)"}),s("text",{x:472,y:oy[i]+1,"font-size":15},w==="."?"(stop)":w),s("text",{x:590,y:oy[i]+1,"font-size":13,"text-anchor":"end",style:"fill:var(--dim)"},Math.round(q*100)+"%"));
      const go=()=>choose(i);g.addEventListener("click",go);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}});K.append(g);cur[i].g=g});
    svg.append(E,D,K);const tx=words.join(" ").replace(" .",".");said.innerHTML=tx[0].toUpperCase()+tx.slice(1)+(words.at(-1)==="."?"":' <span class="caret"></span>')};
  const start=()=>{words=[["the","cat"],["the","dog"]][st++%2].slice();build();p=0};
  const choose=i=>{clearTimeout(timer);timer=0;const w=cur[i][0];cur[i].g.firstChild.setAttribute("stroke","var(--out)");cur[i].g.firstChild.setAttribute("stroke-width",3);
    timer=setTimeout(()=>{timer=0;words.push(w);if(w==="."){const x=words.join(" ").replace(" .",".");said.textContent=x[0].toUpperCase()+x.slice(1);timer=setTimeout(()=>{timer=0;start()},1800)}else{build();p=0}},calm?0:650)};
  const pick=()=>{let q=Math.random();for(let i=0;i<cur.length;i++)if((q-=cur[i][1])<=0)return choose(i);choose(0)};
  const tick=now=>{requestAnimationFrame(tick);const dt=Math.min(50,now-last);last=now;if(!on||timer||!svg.getClientRects().length||document.hidden||scrollY>innerHeight)return;
    p+=dt/520;dots.forEach(d=>{const q=p-d.k-d.w*.15;const v=q>0&&q<1;d.c.setAttribute("opacity",v?1:0);if(v){d.c.setAttribute("cx",d.a.x+(d.b.x-d.a.x)*q);d.c.setAttribute("cy",d.a.y+(d.b.y-d.a.y)*q)}});
    node.forEach((col,k)=>{const h=Math.max(0,1-Math.abs(p-k-1.05)*1.6);col.forEach((q,i)=>{q.c.setAttribute("fill",h>.15&&wt(k+words.length,i)>.35?`color-mix(in srgb,var(--wt) ${Math.round(h*90)}%,var(--raised))`:"var(--raised)")})});
    if(p>4.3)pick()};
  const lb=()=>play.textContent=calm?"Next word":on?"Pause":"Play";
  play.onclick=()=>{if(calm)return pick();on=!on;lb()};lb();start();requestAnimationFrame(tick);
}
