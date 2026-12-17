// Жайық Жиһаз — барлық беттерге ортақ скрипт

function toast(message) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.textContent = message;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// Таңдаулылар: әр пайдаланушыға (немесе қонаққа) бөлек
function favKey() {
  const u = Auth.current();
  return "favorites_" + (u ? u.email : "guest");
}
function getFavorites() { return Store.get(favKey(), []); }
function toggleFavorite(id) {
  const favs = getFavorites();
  const i = favs.indexOf(id);
  if (i === -1) favs.push(id); else favs.splice(i, 1);
  Store.set(favKey(), favs);
  updateFavBadge();
  return i === -1;
}
// ТҮЗЕТУ №4: қонақ ретінде қосқан таңдаулылар кіргеннен кейін жоғалмауы керек
function mergeGuestFavorites(email) {
  const guest = Store.get("favorites_guest", []);
  if (!guest.length) return;
  const mine = Store.get("favorites_" + email, []);
  Store.set("favorites_" + email, [...new Set([...mine, ...guest])]);
  Store.remove("favorites_guest");
}
function updateFavBadge() {
  const badge = document.getElementById("favCount");
  if (!badge) return;
  const n = getFavorites().length;
  badge.textContent = n;
  badge.classList.toggle("hidden", n === 0);
}

// Тақырыпшадағы пайдаланушы күйі
function renderUserState() {
  const box = document.getElementById("userBox");
  if (!box) return;
  const user = Auth.current();
  box.textContent = "";
  const a = document.createElement("a");
  a.className = "icon-btn";
  if (user) {
    a.href = "account.html";
    a.title = "Жеке кабинет";
    a.innerHTML = icon("user");
    const name = document.createElement("span");
    name.className = "user-chip";
    name.textContent = user.name.split(" ")[0]; // textContent — XSS қаупінсіз
    a.appendChild(name);
  } else {
    a.href = "auth.html";
    a.innerHTML = icon("user") + '<span class="user-chip">Кіру</span>';
  }
  box.appendChild(a);
}

// Жалпы іздеу (тақырыпшадағы іздеу батырмасы)
function highlight(text, q) {
  const safe = escapeHTML(text);
  if (!q) return safe;
  const re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
  return safe.replace(re, "<mark>$1</mark>");
}

function openSearch() {
  const panel = document.createElement("div");
  panel.className = "search-panel";
  panel.innerHTML = `
    <div class="search-box" role="dialog" aria-modal="true" aria-label="Сайт бойынша іздеу">
      <label for="globalSearch" class="sr-only">Іздеу</label>
      <input id="globalSearch" type="search" placeholder="Мысалы: диван, емен, үстел..." autocomplete="off">
      <ul class="search-results" id="searchResults"></ul>
    </div>`;
  document.body.appendChild(panel);
  const input = panel.querySelector("input");
  const list = panel.querySelector("#searchResults");
  input.focus();

  const close = () => { panel.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  panel.addEventListener("click", e => { if (e.target === panel) close(); });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    list.innerHTML = "";
    if (q.length < 2) return;
    const products = PRODUCTS.filter(p =>
      (p.name + " " + p.desc + " " + CATEGORIES[p.category] + " " + MATERIALS[p.material]).toLowerCase().includes(q));
    const pages = PAGES.filter(p => (p.title + " " + p.text).toLowerCase().includes(q));
    if (!products.length && !pages.length) {
      list.innerHTML = '<li class="empty">Ештеңе табылмады</li>';
      return;
    }
    products.slice(0, 6).forEach(p => {
      list.insertAdjacentHTML("beforeend",
        `<li><a href="catalog.html?id=${p.id}"><img src="${p.img}" alt=""><span>${highlight(p.name, q)}<small>${CATEGORIES[p.category]} · ${formatPrice(p.price)}</small></span></a></li>`);
    });
    pages.forEach(p => {
      list.insertAdjacentHTML("beforeend",
        `<li><a href="${p.url}">${icon("file", "res-ico")}<span>${highlight(p.title, q)}<small>Сайт беті</small></span></a></li>`);
    });
  });

  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && input.value.trim()) {
      location.href = "catalog.html?q=" + encodeURIComponent(input.value.trim());
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Мобильді мәзір
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.innerHTML = icon(open ? "x" : "menu");
    });
  }

  // Белсенді бет сілтемесі
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach(a => {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  // Іздеу
  const sBtn = document.getElementById("searchBtn");
  if (sBtn) sBtn.addEventListener("click", openSearch);

  renderUserState();
  updateFavBadge();

  // Жоғары қайту батырмасы
  const top = document.createElement("button");
  top.className = "to-top";
  top.setAttribute("aria-label", "Жоғары қайту");
  top.innerHTML = icon("arrow-up");
  document.body.appendChild(top);
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  window.addEventListener("scroll", () => top.classList.toggle("show", window.scrollY > 500), { passive: true });

  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
});

// ===== Анимациялар: сөзбен шығатын тақырып, айналдырғанда көріну =====
document.addEventListener("DOMContentLoaded", () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero тақырыбын сөздерге бөліп, кезекпен шығару
  document.querySelectorAll("h1.split").forEach(h => {
    let i = 0;
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part.trim()) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.className = "w";
            s.style.setProperty("--i", i++);
            s.textContent = part;
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else wrap(n);
      });
    };
    wrap(h);
    requestAnimationFrame(() => h.classList.add("go"));
  });

  if (reduce || !("IntersectionObserver" in window)) return;

  // Айналдырғанда пайда болатын элементтер; тордағыларға кезек кідірісі
  const groups = [".section-head", ".cat-tile", ".feature", ".steps li", ".process figure", ".styles a",
                  ".price-list li", ".timeline li", ".member", ".about-grid > img", ".guitar > img", ".video-wrap video", ".slider"];
  const items = document.querySelectorAll(groups.join(","));
  items.forEach(el => {
    const sibs = [...el.parentElement.children];
    el.style.setProperty("--d", (sibs.indexOf(el) % 6) * 70 + "ms");
    el.classList.add("reveal");
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  items.forEach(el => io.observe(el));

  // Каталог карточкалары JS арқылы салынады — оларды да бақылау
  const grids = document.querySelectorAll("#productGrid, #popular");
  grids.forEach(g => new MutationObserver(() => {
    g.querySelectorAll(".card:not(.reveal)").forEach((c, k) => {
      c.style.setProperty("--d", (k % 4) * 70 + "ms");
      c.classList.add("reveal");
      io.observe(c);
    });
  }).observe(g, { childList: true }));
  grids.forEach(g => g.querySelectorAll(".card").forEach(c => { c.classList.add("reveal"); io.observe(c); }));
});

// ===== Жаңа жылдық безендіру: гирлянда, ойыншықтар, қар =====
document.addEventListener("DOMContentLoaded", () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Тақырыпша астындағы гирлянда — бір тұтас сым, шамдар сымның ең төменгі нүктесіне ілінеді
  // ТҮЗЕТУ №9: бұрын сым мен шамдар бөлек салынып, шамдар ауада қалқып тұрды
  const header = document.querySelector(".site-header");
  const SAG = 12;          // сымның салбырауы, px
  const anchorsAt = [];    // сымның бекітілген нүктелері (ойыншықтарды ілу үшін)
  function drawGarland() {
    if (!header) return;
    header.querySelector(".garland")?.remove();
    const w = document.documentElement.clientWidth;
    const step = w < 600 ? 64 : 84;
    const n = Math.ceil(w / step) + 1;
    const colors = ["#E8B04A", "#C8453A", "#5E9A6B", "#F3E6CF"];
    let d = "M0 2", bulbs = "";
    anchorsAt.length = 0;
    for (let i = 0; i < n; i++) {
      const x0 = i * step, x1 = x0 + step, mid = x0 + step / 2;
      d += ` Q${mid} ${2 + SAG * 2} ${x1} 2`;
      anchorsAt.push(x1);
      // Квадраттық қисықтың ортасы — y = 2 + SAG (дәл сымның үстінде)
      const y = 2 + SAG;
      const c = colors[i % colors.length];
      bulbs += `<g class="bulb" style="--c:${c};animation-delay:${(i % 4) * 0.45}s" transform="translate(${mid} ${y})">
        <rect x="-2.5" y="-1" width="5" height="4" rx="1" fill="#3B2A1E"/>
        <ellipse cx="0" cy="8" rx="4" ry="6" fill="${c}"/></g>`;
    }
    const svg = `<svg class="garland" aria-hidden="true" width="${w}" height="${2 + SAG + 18}" viewBox="0 0 ${w} ${2 + SAG + 18}">
      <path d="${d}" fill="none" stroke="#3B2A1E" stroke-width="1.3"/>${bulbs}</svg>`;
    header.insertAdjacentHTML("beforeend", svg);
  }
  drawGarland();
  let gt; addEventListener("resize", () => { clearTimeout(gt); gt = setTimeout(() => { drawGarland(); hangHero(); }, 200); });

  // 2. Ілулі ойыншықтар: жіптің басы гирлянда сымының бекітілген нүктесінде
  const bauble = (left, len, color, delay) =>
    `<span class="bauble" style="left:${left}px;--len:${len}px;--c:${color};animation-delay:${delay}s"><i></i></span>`;
  function hangHero() {
    const hero = document.querySelector(".hero");
    if (!hero || !anchorsAt.length) return;
    hero.querySelectorAll(".bauble").forEach(b => b.remove());
    const w = document.documentElement.clientWidth;
    // гирляндадағы бекіту нүктелерінен экранның оң жағындағы үшеуін таңдаймыз
    const picks = anchorsAt.filter(x => x > w * 0.5 && x < w - 30);
    const sel = [picks[0], picks[Math.floor(picks.length / 2)], picks[picks.length - 1]].filter(Boolean);
    const lens = [70, 130, 46], cols = ["#C8453A", "#E8B04A", "#5E9A6B"];
    hero.insertAdjacentHTML("afterbegin", sel.map((x, k) => bauble(x, lens[k], cols[k], k * .5)).join(""));
  }
  hangHero();
  // Ішкі беттердің тақырыбында да — сол бекіту нүктелерінен
  document.querySelectorAll(".page-head").forEach(h => {
    const w = document.documentElement.clientWidth;
    const picks = anchorsAt.filter(x => x > w * 0.62 && x < w - 30);
    const sel = [picks[0], picks[Math.floor(picks.length / 2)], picks[picks.length - 1]].filter(Boolean);
    h.insertAdjacentHTML("beforeend", sel.map((x, k) => bauble(x, [44, 86, 30][k], ["#C8453A", "#E8B04A", "#5E9A6B"][k], k * .4)).join(""));
  });

  // 3. Қардың қалпағы — жүгірткі жол мен төменгі бөлімнің үстінде
  document.querySelectorAll(".marquee, .site-footer").forEach(el => {
    const cap = document.createElement("div");
    cap.className = "snowcap";
    cap.setAttribute("aria-hidden", "true");
    el.appendChild(cap);
  });

  // 4. Жауып тұрған қар (canvas). Батырмамен өшіруге болады, таңдау сақталады
  const btn = document.getElementById("snowBtn");
  let on = Store.get("snow", !reduce);
  let canvas, ctx, flakes = [], raf;
  function start() {
    canvas = document.createElement("canvas");
    canvas.className = "snowfall";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
    resize(); addEventListener("resize", resize);
    const count = Math.min(90, Math.round(innerWidth / 16));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 2.2 + .8, s: Math.random() * .6 + .3, d: Math.random() * Math.PI * 2
    }));
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255, 255, 255, .85)";
      flakes.forEach(f => {
        f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .35;
        if (f.y > canvas.height + 4) { f.y = -4; f.x = Math.random() * canvas.width; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
  }
  function stop() { cancelAnimationFrame(raf); if (canvas) canvas.remove(); canvas = null; }
  function apply() {
    on ? start() : stop();
    if (btn) { btn.setAttribute("aria-pressed", on); btn.classList.toggle("off", !on); }
  }
  if (btn) btn.addEventListener("click", () => { on = !on; Store.set("snow", on); if (!on) stop(); apply(); });
  apply();
});
