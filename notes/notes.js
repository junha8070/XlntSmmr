/* =========================================================
   공부 노트
   GitHub 저장소의 notes/<카테고리>/<노트>.md 를 자동으로 읽어서
   왼쪽 카테고리 · 가운데 목록 · 오른쪽 내용으로 보여 줘요.
   - 카테고리 이름 = 폴더 이름 그대로 (앞에 붙인 "01-" 같은 순서 번호는 화면에서 빠짐)
   - 노트 제목 = md 맨 위 front matter 의 title → 첫 번째 "# 제목" → 파일 이름
   ========================================================= */
(() => {
  const CFG = { owner: "junha8070", repo: "XlntSmmr", branch: "main", root: "notes" };
  const TREE_API = `https://api.github.com/repos/${CFG.owner}/${CFG.repo}/git/trees/${CFG.branch}?recursive=1`;
  const RAW = `https://raw.githubusercontent.com/${CFG.owner}/${CFG.repo}/${CFG.branch}/`;
  const REPO_URL = `https://github.com/${CFG.owner}/${CFG.repo}`;
  const CACHE_KEY = "xlnt-notes-tree-v1";
  const CACHE_MS = 60 * 1000;               // 1분 동안은 목록을 다시 받지 않음 (GitHub 요청 한도 아끼기)
  const SKIP_DIRS = new Set(["vendor", "assets", "images", "img"]);

  const $ = (id) => document.getElementById(id);
  const el = { cats: $("cats"), notes: $("notes"), view: $("view"), title: $("cat-title"), count: $("cat-count"), q: $("q"), back: $("back"), pane: document.querySelector(".nb-view") };

  const nfc = (s) => (s || "").normalize("NFC");
  const stripOrder = (s) => s.replace(/^\d+[\s._-]+/, "");
  const baseName = (f) => f.replace(/\.md$/i, "");
  const prettyFile = (f) => stripOrder(baseName(f)).replace(/[_-]+/g, " ").trim() || baseName(f);
  const byName = (a, b) => a.localeCompare(b, "ko", { numeric: true, sensitivity: "base" });
  const enc = (path) => path.split("/").map(encodeURIComponent).join("/");
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pageBase = new URL("../", location.href);            // 사이트 루트 (…/XlntSmmr/)

  let cats = [];            // [{ key, label, notes:[{ path, file, slug, title, date }] }]
  let pathMap = new Map();  // NFC 경로 → 저장소의 실제 경로 (옵시디언 ![[이미지]] 찾기용)
  let fromCache = false;
  let current = { cat: null, slug: null };
  const textCache = new Map();

  /* ---------- 1. 목록 읽기 ---------- */
  async function loadTree(force) {
    let cached = null;
    fromCache = false;
    try { cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
    if (!force && cached && Date.now() - cached.t < CACHE_MS) { fromCache = true; return cached.paths; }
    try {
      const r = await fetch(TREE_API, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) throw Object.assign(new Error("tree " + r.status), { status: r.status });
      const d = await r.json();
      const paths = (d.tree || []).filter((t) => t.type === "blob").map((t) => t.path);
      try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), paths })); } catch (e) {}
      return paths;
    } catch (err) {
      if (cached) return cached.paths;                         // 오래된 목록이라도 있으면 사용
      try {                                                    // 예비: notes/index.json 이 있으면 사용
        const r = await fetch("index.json", { cache: "no-cache" });
        if (r.ok) return (await r.json()).map((p) => `${CFG.root}/${p}`);
      } catch (e) {}
      throw err;
    }
  }

  function buildCats(paths) {
    pathMap = new Map(paths.map((p) => [nfc(p), p]));
    const map = new Map();
    for (const raw of paths) {
      const p = nfc(raw);
      const parts = p.split("/");
      if (parts.length !== 3 || parts[0] !== CFG.root) continue;
      const [, dir, file] = parts;
      if (!/\.md$/i.test(file) || /^[._]/.test(dir) || /^[._]/.test(file) || SKIP_DIRS.has(dir.toLowerCase())) continue;
      if (!map.has(dir)) map.set(dir, { key: dir, label: stripOrder(dir) || dir, notes: [] });
      map.get(dir).notes.push({ path: raw, file, slug: baseName(file), title: prettyFile(file), date: "" });
    }
    return [...map.values()]
      .map((c) => ({ ...c, notes: c.notes.sort((a, b) => byName(a.file, b.file)) }))
      .sort((a, b) => byName(a.key, b.key));
  }

  /* ---------- 2. md 읽기 ---------- */
  async function fetchText(path) {
    if (textCache.has(path)) return textCache.get(path);
    const tries = [new URL(enc(path), pageBase).href, RAW + enc(path)];
    let last;
    for (const u of tries) {
      try {
        const r = await fetch(u, { cache: "no-cache" });
        if (r.ok) { const t = await r.text(); textCache.set(path, t); return t; }
        last = new Error(String(r.status));
      } catch (e) { last = e; }
    }
    throw last;
  }

  function splitFrontMatter(text) {
    const src = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!m) return { meta: {}, body: src };
    const meta = {};
    m[1].split("\n").forEach((line) => {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    });
    return { meta, body: src.slice(m[0].length) };
  }

  /* 옵시디언 문법 지원: ![[이미지.png]], ![[이미지.png|300]], [[다른 노트]], [[다른 노트|보일 글자]] */
  function resolveFile(name, note) {
    const n = nfc(name.trim()).replace(/^\.?\//, "");
    const dir = nfc(note.path).split("/").slice(0, -1).join("/");
    for (const key of [`${dir}/${n}`, `${CFG.root}/${n}`]) if (pathMap.has(key)) return pathMap.get(key);
    for (const [k, v] of pathMap) if (k.startsWith(CFG.root + "/") && k.endsWith("/" + n)) return v;
    return null;
  }
  function findNote(name) {
    const n = nfc(name.trim()).replace(/\.md$/i, "");
    for (const c of cats) { const hit = c.notes.find((x) => nfc(x.slug) === n || nfc(x.title) === n); if (hit) return { c, hit }; }
    return null;
  }
  function convertWiki(body, note) {
    const parts = body.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~)/g);       // 코드 블록 안은 건드리지 않음
    return parts.map((chunk, i) => {
      if (i % 2) return chunk;
      chunk = chunk.replace(/!\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g, (m, name, opt) => {
        const raw = resolveFile(name, note);
        if (!raw) return m;
        const url = new URL(enc(raw), pageBase).href;
        const label = name.replace(/\.[a-z0-9]+$/i, "").trim();
        if (/\.md$/i.test(raw)) { const f = findNote(name); return f ? `[${label}](${hashOf(f.c.key, f.hit.slug)})` : m; }
        const w = opt && /^\s*\d+(x\d+)?\s*$/i.test(opt) ? parseInt(opt, 10) : 0;
        return w ? `<img src="${url}" alt="${escapeHtml(label)}" width="${w}">` : `![${label.replace(/[\[\]]/g, "")}](${url})`;
      });
      chunk = chunk.replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (m, name, text) => {
        const f = findNote(name);
        return f ? `[${(text || f.hit.title).trim()}](${hashOf(f.c.key, f.hit.slug)})` : (text || name);
      });
      return chunk;
    }).join("");
  }

  function titleOf(meta, body, fallback) {
    if (meta.title) return meta.title;
    const h = body.match(/^#\s+(.+?)\s*#*\s*$/m);
    return h ? h[1].replace(/[*_`]/g, "") : fallback;
  }

  // 목록에 보일 진짜 제목·날짜를 뒤에서 채워 넣기
  async function enrich(cat) {
    await Promise.all(cat.notes.map(async (n) => {
      if (n.enriched) return;
      try {
        const { meta, body } = splitFrontMatter(await fetchText(n.path));
        n.title = titleOf(meta, body, n.title);
        n.date = meta.date || "";
        n.enriched = true;
      } catch (e) {}
    }));
    if (current.cat === cat.key) renderList();
  }

  /* ---------- 3. 화면 그리기 ---------- */
  function renderCats() {
    el.cats.innerHTML = "";
    cats.forEach((c) => {
      const b = document.createElement("button");
      b.className = "cat"; b.type = "button";
      b.innerHTML = `<i></i><span>${escapeHtml(c.label)}</span><em>${c.notes.length}</em>`;
      if (c.key === current.cat) b.setAttribute("aria-current", "true");
      b.addEventListener("click", () => go(c.key));
      el.cats.appendChild(b);
    });
  }

  function renderList() {
    const cat = cats.find((c) => c.key === current.cat);
    el.notes.innerHTML = "";
    if (!cat) { el.title.textContent = "공부 노트"; el.count.textContent = ""; return; }
    el.title.textContent = cat.label;
    const q = el.q.value.trim().toLowerCase();
    const list = cat.notes.filter((n) => !q || n.title.toLowerCase().includes(q) || n.file.toLowerCase().includes(q));
    el.count.textContent = q ? `${list.length} / ${cat.notes.length}` : `${cat.notes.length}개`;
    if (!list.length) {
      el.notes.innerHTML = `<li class="note-empty">${q ? "검색 결과가 없어요." : "이 카테고리에는 아직 노트가 없어요."}</li>`;
      return;
    }
    list.forEach((n) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "note";
      a.href = hashOf(cat.key, n.slug);
      if (n.slug === current.slug) a.setAttribute("aria-current", "true");
      a.innerHTML = `<b>${escapeHtml(n.title)}</b><small>${n.date ? `<span>${escapeHtml(n.date)}</span>` : ""}<span>${escapeHtml(n.file)}</span></small>`;
      li.appendChild(a); el.notes.appendChild(li);
    });
  }

  function renderWelcome() {
    const total = cats.reduce((s, c) => s + c.notes.length, 0);
    const cat = cats.find((c) => c.key === current.cat);
    el.view.innerHTML = `
      <div class="welcome">
        <p class="label">// study notes</p>
        <h2>배운 걸 차곡차곡<em style="font-style:normal;color:var(--accent)">.</em></h2>
        <p>코틀린과 안드로이드를 공부하면서 알게 된 것들을 정리해 두는 곳이에요. ${cat ? `왼쪽에서 <b>${escapeHtml(cat.label)}</b> 노트를 골라 보세요.` : ""}</p>
        <div class="stats">
          <div class="stat"><b>${cats.length}</b><span>카테고리</span></div>
          <div class="stat"><b>${total}</b><span>노트</span></div>
        </div>
      </div>`;
    document.title = "공부 노트 · 황준하 (xlntsmmr)";
  }

  function renderState(title, msg, spin) {
    el.view.innerHTML = `<div class="state">${spin ? '<div class="spin"></div>' : ""}<b>${title}</b>${msg || ""}</div>`;
  }

  // 마크다운 안의 상대 경로(이미지·다른 노트 링크)를 고쳐 주기
  function makeParser(notePath) {
    const dirUrl = new URL(enc(notePath.split("/").slice(0, -1).join("/")) + "/", pageBase);
    const isRelative = (h) => h && !/^([a-z][a-z0-9+.-]*:|\/\/|#|\/)/i.test(h);
    return new marked.Marked({
      gfm: true, breaks: true,
      walkTokens(t) {
        if (t.type === "image" && isRelative(t.href)) t.href = new URL(t.href, dirUrl).href;
        if (t.type === "link" && isRelative(t.href)) {
          const abs = new URL(t.href, dirUrl);
          const rel = decodeURIComponent(abs.pathname).replace(decodeURIComponent(pageBase.pathname), "");
          const m = rel.match(new RegExp(`^${CFG.root}/([^/]+)/([^/]+)\\.md$`, "i"));
          t.href = m ? hashOf(nfc(m[1]), nfc(m[2])) : abs.href;
        }
      },
    });
  }

  async function renderNote(cat, note) {
    renderState("불러오는 중", "", true);
    try {
      const text = await fetchText(note.path);
      let { meta, body } = splitFrontMatter(text);
      note.title = titleOf(meta, body, note.title);
      note.date = meta.date || note.date;
      const md = makeParser(note.path);
      body = convertWiki(body, note);
      // 본문에 "# 제목"이 없으면 제목을 위에 붙여 줌
      const hasH1 = /^#\s+/m.test(body);
      const html = DOMPurify.sanitize(md.parse(hasH1 ? body : `# ${note.title}\n\n${body}`), { ADD_ATTR: ["target"] });
      const i = cat.notes.indexOf(note);
      const prev = cat.notes[i - 1], next = cat.notes[i + 1];
      el.view.innerHTML = `
        <div class="meta"><span class="chip g">${escapeHtml(cat.label)}</span>${note.date ? `<span>${escapeHtml(note.date)}</span>` : ""}
          <a href="${REPO_URL}/blob/${CFG.branch}/${enc(note.path)}" target="_blank" rel="noopener">GitHub에서 보기 ↗</a></div>
        <div class="md">${html}</div>
        <nav class="pager">
          ${prev ? `<a class="prev" href="${hashOf(cat.key, prev.slug)}"><span>← 이전</span><b>${escapeHtml(prev.title)}</b></a>` : ""}
          ${next ? `<a class="next" href="${hashOf(cat.key, next.slug)}"><span>다음 →</span><b>${escapeHtml(next.title)}</b></a>` : ""}
        </nav>`;
      decorate(el.view.querySelector(".md"));
      document.title = `${note.title} · 공부 노트`;
      el.pane.scrollTop = 0; if (matchMedia("(max-width:900px)").matches) window.scrollTo(0, 0);
      renderList();
    } catch (e) {
      renderState("노트를 불러오지 못했어요", `<br>방금 올린 노트라면 1~2분 뒤에 새로고침해 주세요.`);
    }
  }

  function decorate(root) {
    root.querySelectorAll("a[href^='http']").forEach((a) => {
      if (new URL(a.href).origin !== location.origin) { a.target = "_blank"; a.rel = "noopener"; }
    });
    root.querySelectorAll("pre > code").forEach((code) => {
      const lang = (code.className.match(/language-([\w+#-]+)/) || [])[1];
      try { if (window.hljs) hljs.highlightElement(code); } catch (e) {}
      const pre = code.parentElement;
      if (lang) { const s = document.createElement("span"); s.className = "lang"; s.textContent = lang; pre.appendChild(s); }
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "copy"; btn.textContent = "복사";
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(code.innerText); btn.textContent = "복사됨"; } catch (e) { btn.textContent = "실패"; }
        setTimeout(() => (btn.textContent = "복사"), 1400);
      });
      pre.appendChild(btn);
    });
  }

  /* ---------- 4. 주소(#/카테고리/노트) ---------- */
  function hashOf(cat, slug) { return "#/" + encodeURIComponent(cat) + (slug ? "/" + encodeURIComponent(slug) : ""); }
  function parseHash() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map((s) => { try { return nfc(decodeURIComponent(s)); } catch (e) { return s; } });
    return { cat: parts[0] || null, slug: parts[1] || null };
  }
  function go(catKey) { location.hash = hashOf(catKey); }

  let refreshed = false;
  async function refreshIfMissing(h) {
    if (refreshed || !fromCache) return false;
    const cat = cats.find((c) => c.key === h.cat);
    if (h.cat && cat && (!h.slug || cat.notes.some((n) => n.slug === h.slug))) return false;
    refreshed = true;
    try { cats = buildCats(await loadTree(true)); return true; } catch (e) { return false; }
  }

  async function route() {
    const h = parseHash();
    if ((h.cat || h.slug) && await refreshIfMissing(h)) current.cat = null;
    const cat = cats.find((c) => c.key === h.cat) || cats[0];
    if (!cat) return;
    const catChanged = current.cat !== cat.key;
    current.cat = cat.key;
    const note = h.slug ? cat.notes.find((n) => n.slug === h.slug) : null;
    current.slug = note ? note.slug : null;
    if (catChanged) { el.q.value = ""; enrich(cat); }
    renderCats(); renderList();
    document.body.classList.toggle("reading", !!note);
    if (note) renderNote(cat, note);
    else if (h.slug) renderState("노트를 찾을 수 없어요", "<br>파일 이름이 바뀌었거나 지워졌을 수 있어요.");
    else renderWelcome();
  }

  /* ---------- 5. 시작 ---------- */
  el.q.addEventListener("input", renderList);
  el.back.addEventListener("click", () => { location.hash = hashOf(current.cat); });
  window.addEventListener("hashchange", route);

  (async () => {
    renderState("노트 목록을 불러오는 중", "", true);
    try {
      cats = buildCats(await loadTree());
      if (!cats.length) {
        renderState("아직 노트가 없어요", `<br>저장소의 <code>notes/카테고리이름/</code> 폴더에 md 파일을 올리면 여기에 자동으로 나타나요.`);
        el.title.textContent = "공부 노트";
        return;
      }
      route();
    } catch (e) {
      const limited = e && (e.status === 403 || e.status === 429);
      renderState(limited ? "잠시 후 다시 열어 주세요" : "노트 목록을 불러오지 못했어요",
        limited ? "<br>GitHub 요청 한도(시간당 60회)를 잠깐 넘었어요. 몇 분 뒤 새로고침하면 다시 보여요." : "<br>인터넷 연결을 확인하고 새로고침해 주세요.");
    }
  })();
})();
