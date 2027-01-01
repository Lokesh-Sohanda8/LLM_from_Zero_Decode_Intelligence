/* The page shell: sidebar, lesson layout, progress, questions, glossary words, home page. */
{
  const BASE = document.body.dataset.root || "";                       // "../" for pages inside parts/
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const C = ["in", "wt", "vi", "out", "in", "vi", "wt", "out", "in", "vi"].map(c => `var(--${c})`);   // one color per part
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem("lfz2-" + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem("lfz2-" + k, JSON.stringify(v)) } catch { } } };
  const done = new Set(mem.get("done", []));
  /* Every lesson is its own page: attention/self-attention/ */
  const FILE = location.protocol === "file:" ? "index.html" : "";
  const partUrl = (p, name) => BASE + COURSE[p - 1].url + "/" + name + "/" + FILE;
  const lessonUrl = n => partUrl(LESSONS[n - 1].part, LESSONS[n - 1].slug), reviewUrl = p => partUrl(p, "quiz");
  const HOME = (BASE || "./") + FILE, GLOSS = BASE + "glossary/" + FILE, SHEET = BASE + "math-sheet/" + FILE;

  /* ---- one small picture for each part ---- */
  const c = (x, y, r, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${o}"/>`;
  const l = (a, b, d, e, w = 2, o = .6) => `<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" stroke="currentColor" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const r = (x, y, w, h, o = .2, q = 7) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="currentColor" fill-opacity="${o}" stroke="currentColor" stroke-width="1.5"/>`;
  const t = (x, y, s, z = 14, a = "middle") => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}">${s}</text>`;
  const net = (() => { const L = [[40, 70, 100], [30, 57, 84, 111], [50, 90]], X = [60, 120, 180]; let a = "", b = ""; L.forEach((ys, i) => ys.forEach((y, j) => { b += c(X[i], y, 7, i === 1 ? 1 : .75); (L[i + 1] || []).forEach((z, k) => a += l(X[i], y, X[i + 1], z, (i + j + k) % 3 ? 1 : 2.6, (i + j + k) % 3 ? .3 : .75)) })); return a + b })();
  const ART = [
    r(48, 34, 104, 40, .16, 14) + c(80, 54, 4.5) + c(100, 54, 4.5, .7) + c(120, 54, 4.5, .4) + r(108, 86, 84, 30, .4, 12) + l(122, 101, 176, 101, 3, .9),
    [70, 100, 130, 160].map(x => l(x, 20, x, 122, 1, .22)).join("") + [40, 70, 100].map(y => l(56, y, 190, y, 1, .22)).join("") + l(70, 122, 70, 18, 2, .6) + l(56, 110, 196, 110, 2, .6) + l(70, 110, 120, 38, 4, 1) + c(120, 38, 7) + l(70, 110, 168, 68, 4, .55) + c(168, 68, 7, .7),
    net,
    r(22, 54, 52, 32, .3) + t(48, 75, "un") + r(80, 54, 70, 32, .18) + t(115, 75, "believ") + r(156, 54, 62, 32, .3) + t(187, 75, "able") + t(48, 110, "403", 12) + t(115, 110, "9114", 12) + t(187, 110, "540", 12),
    [40, 80, 120, 160, 200].map((x, i) => c(x, 106, i === 3 ? 9 : 6, i === 3 ? 1 : .6)).join("") + [[40, 1.6, .4], [80, 5, 1], [120, 2, .5], [200, 1.4, .35]].map(([x, w, o]) => `<path d="M160 98 Q${(160 + x) / 2} ${98 - Math.abs(160 - x) * .95 - 14} ${x} 98" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${o}"/>`).join(""),
    [0, 1, 2, 3].map(i => r(62 + i * 7, 92 - i * 23, 104, 17, .12 + i * .13, 5)).join("") + l(48, 112, 48, 30, 2, .6) + `<path d="M42 38l6-9 6 9" fill="none" stroke="currentColor" stroke-width="2"/>`,
    [["mat", 96, 1], ["sofa", 52, .6], ["chair", 28, .4], ["roof", 12, .25]].map(([w, n, o], i) => t(78, 40 + i * 24, w, 13, "end") + `<rect x="90" y="${29 + i * 24}" width="${n}" height="13" rx="4" fill="currentColor" opacity="${o}"/>`).join(""),
    l(44, 20, 44, 116, 2, .5) + l(44, 116, 204, 116, 2, .5) + `<path d="M52 28C72 92 104 100 198 106" fill="none" stroke="currentColor" stroke-width="4"/>` + [[58, 45], [76, 75], [106, 94], [150, 102]].map(([x, y], i) => c(x, y, 6, 1 - i * .18)).join(""),
    l(120, 70, 62, 36, 2, .6) + l(120, 70, 180, 34, 2, .6) + l(120, 70, 64, 108, 2, .6) + l(120, 70, 182, 106, 2, .6) + c(120, 70, 19) + r(44, 22, 36, 28, .25) + r(162, 20, 36, 28, .25) + r(46, 94, 36, 28, .25) + r(164, 92, 36, 28, .25),
    r(46, 22, 148, 98, .1, 10) + l(46, 42, 194, 42, 1.5, .5) + c(58, 32, 3) + c(68, 32, 3, .6) + c(78, 32, 3, .3) + l(62, 60, 110, 60, 4, .9) + l(76, 76, 160, 76, 4, .55) + l(76, 92, 136, 92, 4, .75) + l(62, 108, 92, 108, 4, .4)
  ].map(x => `<svg viewBox="0 0 240 140" aria-hidden="true">${x}</svg>`);

    /* ---- links in the Connect menu: name, small text, address, color, icon ---- */
  const LINKS = [
    ["GitHub", "See the code", "https://github.com/Lokesh-Sohanda8/LLM_from_Zero_Decode_Intelligence", "vi", `<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>`],
    ["LinkedIn", "Connect with me", "https://www.linkedin.com/in/lokesh-sohanda/", "in", `<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>`],
    ["Instagram", "@think.with.tech", "https://www.instagram.com/think.with.tech/", "wt", `<g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="4.6"/></g><circle cx="17.6" cy="6.4" r="1.4"/>`],
    ["X (Twitter)", "@think_with_tech", "https://x.com/think_with_tech", "out", `<path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/>`]
  ];
  const CONNECT = `<details class="connect"><summary>Connect</summary><div class="menu"><b>Let’s connect</b><p>Found a mistake, have an idea, or want to build something together? Say hello.</p>${LINKS.map(([name, text, url, color, icon]) => `<a href="${url}" target="_blank" rel="noopener" style="--c:var(--${color})"><i><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg></i><span>${name}<small>${text}</small></span></a>`).join("")}</div></details>`;
  addEventListener("click", e => { const box = $(".connect"); if (!e.target.closest(".connect")) box.open = false });
  addEventListener("keydown", e => { if (e.key === "Escape") $(".connect").open = false });

  /* ---- sidebar ---- */
  const LOGO = `<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="var(--in)"/><g stroke="var(--btn-text)" stroke-width="2"><path d="M9 10L17 17M9 24L17 17M17 17H26"/></g><g fill="var(--btn-text)"><circle cx="9" cy="10" r="3"/><circle cx="9" cy="24" r="3"/><circle cx="17" cy="17" r="3"/><circle cx="26" cy="17" r="3"/></g></svg>`;
  document.body.insertAdjacentHTML("afterbegin", `<div id="flow"></div><aside class="rail"><header><a class="brand" href="${HOME}">${LOGO}LLM From Zero</a><div class="got"><i></i><span></span></div></header>
<nav aria-label="Lessons">${COURSE.map((p, i) => `<details data-p="${p.n}" style="--c:${C[i]}"><summary><span class="badge">${p.n}</span>${p.title}</summary><ol>${p.lessons.map(x => `<li><a data-l="${x.n}" href="${lessonUrl(x.n)}"><b>${x.n}</b>${x.title}</a></li>`).join("")}<li><a data-rv="${p.n}" href="${reviewUrl(p.n)}"><b>?</b>Part review</a></li></ol></details>`).join("")}</nav>
<footer><a data-go="glossary" href="${GLOSS}">Glossary</a><a data-go="math" href="${SHEET}">Math sheet</a></footer></aside><div class="topnav"><button class="hide" type="button"></button>${CONNECT}</div>`);
  const small = () => innerWidth <= 900, hide = $(".hide"), label = () => hide.textContent = small() ? "Lessons" : document.body.classList.contains("focus") ? "Show lessons" : "Hide lessons";
  if (mem.get("focus", false) && !small()) document.body.classList.add("focus");
  hide.onclick = () => { const on = document.body.classList.toggle(small() ? "open" : "focus"); if (!small()) mem.set("focus", on); label() }; addEventListener("resize", label); label();
  addEventListener("click", e => { if (document.body.classList.contains("open") && !e.target.closest(".rail,.hide") || e.target.closest(".rail a")) document.body.classList.remove("open") });
  addEventListener("keydown", e => { if (e.key === "Escape") { document.body.classList.remove("open"); pop?.remove() } });

  /* ---- home page cards ---- */
  if ($("#map")) {
    const LEVEL = [["Beginner", "No math or coding needed at the start", 0, 4], ["Core", "How an LLM really works", 4, 7], ["Intermediate", "Train, use and build one", 7, 10]];
    $("#map").innerHTML = LEVEL.map(([n, s, a, b]) => `<div class="level">${n}<small>${s}</small></div><div class="cards ${b - a === 4 ? "four" : ""}">${COURSE.slice(a, b).map((p, i) =>
      `<a class="card" style="--c:${C[a + i]}" href="${lessonUrl(p.lessons[0].n)}"><div class="art">${ART[a + i]}</div><div class="t"><small data-count="${p.n}"></small><h3>${p.title}</h3><p>${p.about}</p></div></a>`).join("")}</div>`).join("");
    const last = mem.get("last", 0), b = $("#start"); b.href = lessonUrl(last || 1); if (last > 1) b.textContent = `Continue lesson ${last}`;
    $("#skip").href = lessonUrl(18); $("#see").onclick = () => $("#course").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  }

  /* ---- dress each lesson: header, icons, "on this page", next button ---- */
  const MARK = { "The question": "?", "The problem": "?", "Why this matters": "?", "Explained three ways": "3", "Try it": "▶", "With small numbers": "12", "The math": "Σ", "Quick check": "✓", "How a real LLM is different": "≠", "You can now explain": "✓" };
  const TINT = { "Try it": "var(--in)", "The math": "var(--wt)", "With small numbers": "var(--wt)", "Quick check": "var(--out)", "You can now explain": "var(--out)", "The problem": "var(--bad)", "The question": "var(--bad)", "Why this matters": "var(--bad)" };
  $$(".lesson").forEach(sec => {
    const rv = sec.id.startsWith("review"), n = rv ? 0 : +sec.id.split("-")[1], p = COURSE[(rv ? +sec.id.split("-")[1] : LESSONS[n - 1].part) - 1], h1 = $("h1", sec), lead = $(".lead", sec);
    sec.classList.add("view"); sec.style.setProperty("--c", C[p.n - 1]); sec.dataset.part = p.n; h1.remove(); lead.remove();
    const read = document.createElement("div"); read.className = "read"; read.append(...sec.childNodes);
    $$("h2", read).forEach((h, i) => { h.id = `${sec.id}-s${i}`; const m = document.createElement("span"); m.className = "badge"; m.setAttribute("aria-hidden", "true"); m.style.setProperty("--c", TINT[h.textContent] || "var(--vi)"); m.textContent = MARK[h.textContent] || "!"; h.prepend(m) });
    $$(".like", read).forEach(q => q.innerHTML = `<span class="badge" aria-hidden="true">≈</span><span><strong>Think of it like this</strong>${q.innerHTML}</span>`);
    $$(".three", read).forEach(d => [["Aa", "var(--in)"], ["fx", "var(--wt)"], ["◎", "var(--out)"]].forEach(([m, k], i) => { const x = d.children[i]; x.style.setProperty("--c", k); x.insertAdjacentHTML("afterbegin", `<span class="badge" aria-hidden="true">${m}</span>`) }));
    sec.innerHTML = `<div class="top"><div class="wrap"><div class="intro"><p class="eyebrow">Part ${p.n}, ${rv ? "review" : "lesson " + n}</p></div><div class="art">${ART[p.n - 1]}</div></div></div><div class="page"></div>`;
    $(".intro", sec).append(h1, lead); h1.tabIndex = -1;
    $(".intro", sec).insertAdjacentHTML("beforeend", `<div class="pills">${p.lessons.map(q => `<a data-l="${q.n}" href="${lessonUrl(q.n)}" title="${q.title}" aria-label="Lesson ${q.n}: ${q.title}" ${q.n === n ? 'aria-current="page"' : ""}>${q.n}</a>`).join("")}<a href="${reviewUrl(p.n)}" title="Part review" aria-label="Part review" ${rv ? 'aria-current="page"' : ""}>Quiz</a></div>`);
    const toc = document.createElement("aside"); toc.className = "toc";
    toc.innerHTML = (rv ? "" : `<b>On this page</b>`) + (rv ? "" : $$("h2", read).map(h => `<a href="#${h.id}">${h.lastChild.textContent}</a>`).join(""));
    if (rv) toc.style.border = 0;
    toc.onclick = e => { const a = e.target.closest("a"); if (a) { e.preventDefault(); document.getElementById(a.hash.slice(1)).scrollIntoView({ behavior: calm ? "auto" : "smooth" }) } };
    const nx = LESSONS[n], go = (href, s, t, b = "Continue") => read.insertAdjacentHTML("beforeend", `<a class="next" href="${href}"><span><small>${s}</small><b>${t}</b></span><span class="btn">${b}</span></a>`);
    if (rv) { const q = COURSE[p.n]; q ? go(lessonUrl(q.lessons[0].n), `Next, Part ${q.n}`, q.title) : go(HOME, "You finished the course", "Back to the start", "Home") }
    else nx && nx.part === p.n ? go(lessonUrl(nx.n), `Next, lesson ${nx.n}`, nx.title) : go(reviewUrl(p.n), "Next", `Part ${p.n} review`);
    $(".page", sec).append(read, toc);
  });

  /* ---- show one lesson at a time ---- */
  const views = $$(".view"); let view;
  const marks = () => {
    $$("[data-l]").forEach(a => a.classList.toggle("done", done.has(+a.dataset.l))); $(".got span").textContent = `${done.size} of ${LESSONS.length} done`; $(".got i").style.setProperty("--w", done.size / LESSONS.length * 100 + "%");
    $$("[data-count]").forEach(e => { const p = COURSE[e.dataset.count - 1], k = p.lessons.filter(x => done.has(x.n)).length; e.textContent = `Part ${p.n}, ` + (k ? `${k} of ${p.lessons.length} done` : `${p.lessons.length} lessons`) })
  };
  const flow = () => {
    const d = document.documentElement; $("#flow").style.transform = `scaleX(${d.scrollTop / Math.max(1, d.scrollHeight - innerHeight)})`;
    if (view?.classList.contains("lesson")) { let at = 0; $$(".read h2", view).forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) at = i }); $$(".toc a", view).forEach((a, i) => a.classList.toggle("at", i === at)) }
  };
  const show = first => {
    view = views[0]; views.forEach(v => v.classList.toggle("show", v === view));
    const [kind, k] = view.id.split("-"), n = kind === "lesson" ? +k : 0, part = +view.dataset.part || 1;
    $$(".rail a").forEach(a => { const on = n ? +a.dataset.l === n : kind === "review" ? a.dataset.rv === k : a.dataset.go === kind; on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current") });
    $$(".rail details").forEach(d => d.open = +d.dataset.p === part); $('.rail nav [aria-current]')?.scrollIntoView({ block: "nearest" });
    if (n) mem.set("last", n); const h = $("h1", view); document.title = kind === "home" ? "LLM From Zero" : `${h.textContent} | LLM From Zero`;
    scrollTo(0, 0); if (!first) h.focus({ preventScroll: true }); pop?.remove(); marks(); flow(); view.dispatchEvent(new Event("shown"))
  };
  addEventListener("scroll", flow, { passive: true }); addEventListener("hashchange", () => show(false));

  /* ---- questions: <div class="check" data-a="index of the right answer" data-why="..."> ---- */
  const burst = b => {
    if (calm) return; const q = b.getBoundingClientRect(); for (let i = 0; i < 22; i++) {
      const s = document.createElement("i"); s.className = "spark"; s.style.cssText = `left:${q.left + 30}px;top:${q.top + q.height / 2}px;background:${C[i % 4]}`; document.body.append(s); const a = -Math.PI * Math.random(), d = 50 + Math.random() * 110;
      s.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 50}px) rotate(${Math.random() * 500}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => s.remove()
    }
  };
  $$(".check").forEach(k => {
    const o = $$("button", k), w = document.createElement("p"), pg = k.closest(".lesson"); let tries = 0; w.className = "why"; w.setAttribute("aria-live", "polite"); k.append(w);
    o.forEach((b, i) => b.onclick = () => {
      tries++; if (i !== +k.dataset.a) { b.classList.add("wrong"); b.disabled = true; w.textContent = "Not that one. Have another go."; return }
      b.classList.add("right"); o.forEach(z => z.disabled = true); w.innerHTML = k.dataset.why; burst(b); k.dataset.score = tries === 1 ? 1 : 0;
      if (pg.id.startsWith("lesson")) { done.add(+pg.id.split("-")[1]); mem.set("done", [...done]); marks() }
      else { const all = $$(".check", pg), got = all.filter(q => q.dataset.score); if (got.length === all.length) $(".score", pg).textContent = `You got ${got.filter(q => q.dataset.score === "1").length} of ${all.length} right first time.` }
    })
  });

  /* ---- dotted-underline words: <button class="term" data-t="Glossary name"> ---- */
  let pop; document.addEventListener("click", e => {
    const b = e.target.closest(".term"), same = pop?.isConnected && pop.from === b; pop?.remove(); if (!b || same) return;
    pop = document.createElement("div"); pop.className = "pop"; pop.from = b; pop.setAttribute("role", "status"); pop.textContent = GLOSSARY[b.dataset.t][0]; document.body.append(pop); const q = b.getBoundingClientRect(); pop.style.top = q.bottom + scrollY + 6 + "px"; pop.style.left = Math.max(12, Math.min(q.left, innerWidth - pop.offsetWidth - 12)) + "px"
  });

  /* ---- glossary page, and lesson links on the math sheet ---- */
  const words = $("#words"); if (words) {
    const draw = q => {
      const hit = Object.entries(GLOSSARY).sort((a, b) => a[0].localeCompare(b[0])).filter(([k, v]) => (k + v[0]).toLowerCase().includes(q));
      words.innerHTML = hit.map(([k, [d, n]]) => `<div><dt>${k}</dt><dd>${d} <a href="${lessonUrl(n)}">Lesson ${n}</a></dd></div>`).join("") || `<div><dd>No word matches that. Try a shorter search.</dd></div>`
    }; $("#find").oninput = e => draw(e.target.value.trim().toLowerCase()); draw("")
  }
  $$("[data-lesson]").forEach(a => a.href = lessonUrl(a.dataset.lesson));

  /* ---- start the interactive pieces: <div class="try" data-widget="name"> ---- */
  $$("[data-widget]").forEach(e => WIDGETS[e.dataset.widget](e));
  show(true);
}
