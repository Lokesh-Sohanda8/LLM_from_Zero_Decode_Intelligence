/* Small helpers shared by the interactive pieces. */
const WIDGETS = {};
const num = v => { const r = Math.round(v*100)/100; return (Object.is(r,-0)?0:r).toString().replace("-","−"); };
const par = v => v < 0 ? `(${num(v)})` : num(v);              // brackets round negatives, as in 3 × (−2)
const tint = (k,v) => `<span class="${k}">${v}</span>`;

function make(ns, tag, attrs={}, ...kids){
  const e = ns ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...kids); return e;
}
const h = (t,a,...k) => make(false,t,a,...k);
const s = (t,a,...k) => make(true,t,a,...k);
const btn = (label, onclick, quiet) => h("button", {type:"button", class:"btn"+(quiet?" quiet":""), onclick}, label);
const say = (cls="say") => h("p", {class:cls, "aria-live":"polite"});

function slider({label, min, max, step=1, value, kind="in", unit="", on}){
  const out = h("b", {}), input = h("input", {type:"range", min, max, step, value});
  const show = () => out.textContent = num(+input.value) + unit;
  input.addEventListener("input", () => { show(); on?.(+input.value); });
  show();
  return { el: h("label", {class:"slider "+kind}, h("span",{},label), input, out),
    get v(){ return +input.value; }, set v(x){ input.value = x; show(); }, set exact(x){ input.value = x; out.textContent = num(x)+unit; }, input };
}

/* A simple chart. x and y are [from, to]. */
function chart({x, y, w=600, ht=320, xt=[], yt=[], xl="", yl="", label=""}){
  const L=48, R=14, T=26, B=44;
  const X = v => L + (v-x[0])/(x[1]-x[0])*(w-L-R), Y = v => ht-B - (v-y[0])/(y[1]-y[0])*(ht-T-B);
  const svg = s("svg", {viewBox:`0 0 ${w} ${ht}`, role:"img", "aria-label":label});
  yt.forEach(t => svg.append(s("line",{class:"grid",x1:L,x2:w-R,y1:Y(t),y2:Y(t)}), s("text",{class:"tick",x:L-8,y:Y(t)+4,"text-anchor":"end"},num(t))));
  xt.forEach(t => svg.append(s("text",{class:"tick",x:X(t),y:ht-B+19,"text-anchor":"middle"},num(t))));
  const x0 = Math.max(x[0],Math.min(0,x[1])), y0 = Math.max(y[0],Math.min(0,y[1]));
  svg.append(s("line",{class:"axis",x1:L,x2:w-R,y1:Y(y0),y2:Y(y0)}), s("line",{class:"axis",x1:X(x0),x2:X(x0),y1:T,y2:ht-B}),
    s("text",{class:"tick",x:w-R,y:ht-4,"text-anchor":"end"},xl), s("text",{class:"tick",x:4,y:13},yl));
  const layer = s("g"); svg.append(layer);
  const path = (f, from=x[0], to=x[1], n=160) => { let d="", pen=false;
    for (let i=0;i<=n;i++){ const a=from+(to-from)*i/n, b=f(a);
      if (b<y[0]||b>y[1]||!isFinite(b)) { pen=false; continue; }
      d += (pen?"L":"M")+X(a).toFixed(1)+" "+Y(b).toFixed(1); pen=true; } return d; };
  return {svg, layer, X, Y, path};
}

/* A square map with arrows you can drag (or move with the arrow keys). */
function plane({range=4, points, on, labels=["",""], label}){
  const W=440, u=W/2/(range+.5), X=v=>W/2+v*u, Y=v=>W/2-v*u;
  const svg = s("svg",{viewBox:`0 0 ${W} ${W}`, "aria-label":label, role:"group", style:"max-width:26rem;margin:0 auto"});
  for(let i=-range;i<=range;i++) svg.append(s("line",{class:i?"grid":"axis",x1:X(i),x2:X(i),y1:Y(-range),y2:Y(range)}),s("line",{class:i?"grid":"axis",x1:X(-range),x2:X(range),y1:Y(i),y2:Y(i)}));
  svg.append(s("text",{class:"tick",x:X(range),y:Y(0)-8,"text-anchor":"end"},labels[0]), s("text",{class:"tick",x:X(0)+8,y:Y(range)+4},labels[1]));
  const clamp = v => Math.max(-range, Math.min(range, Math.round(v)));
  const draw = () => points.forEach(p => { p.line.setAttribute("x2",X(p.x)); p.line.setAttribute("y2",Y(p.y));
    p.g.setAttribute("transform",`translate(${X(p.x)} ${Y(p.y)})`); p.t.textContent = p.name;
    p.t.setAttribute("x", p.x>range-1 ? -14 : 14); p.t.setAttribute("text-anchor", p.x>range-1 ? "end":"start"); p.g.setAttribute("aria-label",`${p.name}: ${p.x}, ${p.y}`); });
  const move = (p,x,y) => { x=clamp(x); y=clamp(y); if (x===p.x&&y===p.y) return; p.x=x; p.y=y; p.moved?.(p); draw(); on(); };
  points.forEach(p => {
    p.line = s("line",{x1:X(0),y1:Y(0),stroke:`var(--${p.kind})`,"stroke-width":p.fixed?2:4,"stroke-linecap":"round",opacity:p.fixed?.55:1});
    p.t = s("text",{y:-12,"font-size":16,"font-weight":600});
    p.g = s("g",{class:p.fixed?"":"dot"}, s("circle",{r:p.fixed?5:22,fill:p.fixed?`var(--${p.kind})`:"transparent"}), p.fixed?"":s("circle",{r:9,fill:`var(--${p.kind})`}), p.t);
    if (!p.fixed) {
      p.g.setAttribute("tabindex",0); p.g.setAttribute("role","img");
      p.g.addEventListener("pointerdown", e => { p.g.setPointerCapture(e.pointerId); p.held=true; });
      p.g.addEventListener("pointermove", e => { if(!p.held) return; const r=svg.getBoundingClientRect(), k=W/r.width; move(p,((e.clientX-r.left)*k-W/2)/u,(W/2-(e.clientY-r.top)*k)/u); });
      ["pointerup","pointercancel"].forEach(n => p.g.addEventListener(n, () => p.held=false));
      p.g.addEventListener("keydown", e => { const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]; if(d){ e.preventDefault(); move(p,p.x+d[0],p.y+d[1]); } });
    }
    svg.append(p.line);
  });
  points.forEach(p => svg.append(p.g)); draw();
  return {svg, draw};
}

/* The taxi receipts used again and again in Parts 1 and 3. The hidden rule is: 3 to start + 2 per km. */
const TAXI = [[1,5],[2,7],[3,9],[4,11]];
