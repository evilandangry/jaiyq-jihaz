// Каталог: іздеу, сүзгілеу, сұрыптау, таңдаулылар, өнім терезесі
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("productGrid");
  const info = document.getElementById("resultInfo");
  const q = document.getElementById("q");
  const material = document.getElementById("material");
  const maxPrice = document.getElementById("maxPrice");
  const priceVal = document.getElementById("priceVal");
  const sort = document.getElementById("sort");
  const style = document.getElementById("style");
  const chips = document.querySelectorAll(".chip");
  let category = "";

  // URL параметрлері: ?q=, ?cat=, ?fav=1, ?id=
  const params = new URLSearchParams(location.search);
  if (params.get("q")) q.value = params.get("q");
  if (params.get("cat") && CATEGORIES[params.get("cat")]) category = params.get("cat");
  if (params.get("style") && STYLES[params.get("style")]) style.value = params.get("style");
  if (params.get("fav")) category = "fav";
  chips.forEach(c => c.classList.toggle("active", c.dataset.cat === category));

  function render() {
    priceVal.textContent = formatPrice(+maxPrice.value);
    const text = q.value.trim().toLowerCase();
    const favs = getFavorites();
    let list = PRODUCTS.filter(p => {
      if (category === "fav" && !favs.includes(p.id)) return false;
      if (category && category !== "fav" && p.category !== category) return false;
      if (material.value && p.material !== material.value) return false;
      if (style.value && p.style !== style.value) return false;
      if (p.price > +maxPrice.value) return false;
      if (text && !(p.name + " " + p.desc + " " + MATERIALS[p.material] + " " + (STYLES[p.style] || "")).toLowerCase().includes(text)) return false;
      return true;
    });
    if (sort.value === "cheap") list.sort((a, b) => a.price - b.price);
    if (sort.value === "expensive") list.sort((a, b) => b.price - a.price);
    if (sort.value === "name") list.sort((a, b) => a.name.localeCompare(b.name, "kk"));

    info.textContent = `Табылды: ${list.length} өнім`;
    if (!list.length) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1">Сүзгіге сай өнім табылмады.<br><button class="btn small ghost" id="resetBtn" style="margin-top:12px">Сүзгілерді тазалау</button></div>`;
      document.getElementById("resetBtn").addEventListener("click", reset);
      return;
    }
    grid.innerHTML = list.map(p => `
      <article class="card">
        <div class="card-img">
          <img src="${p.img}" alt="${escapeHTML(p.name)}" loading="lazy" width="400" height="300">
          <button class="fav-btn ${favs.includes(p.id) ? "on" : ""}" data-fav="${p.id}" aria-label="Таңдаулыларға қосу" aria-pressed="${favs.includes(p.id)}">${icon("heart")}</button>
        </div>
        <div class="card-body">
          <div class="card-meta"><span class="tag">${CATEGORIES[p.category]}</span><span class="tag">${MATERIALS[p.material]}</span>${p.style ? `<span class="tag">${STYLES[p.style]}</span>` : ""}</div>
          <h3>${highlight(p.name, text)}</h3>
          <p class="hint" style="margin:0">${escapeHTML(p.desc)}</p>
          <p class="price">${formatPrice(p.price)}</p>
          <div class="card-actions"><button class="btn small" data-open="${p.id}">Толығырақ</button></div>
        </div>
      </article>`).join("");
  }

  function reset() {
    q.value = ""; material.value = ""; style.value = ""; maxPrice.value = maxPrice.max; sort.value = "popular"; category = "";
    chips.forEach(c => c.classList.toggle("active", c.dataset.cat === ""));
    render();
  }

  grid.addEventListener("click", e => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const added = toggleFavorite(+fav.dataset.fav);
      toast(added ? "Таңдаулыларға қосылды" : "Таңдаулылардан алынды");
      render();
      return;
    }
    const open = e.target.closest("[data-open]");
    if (open) openModal(+open.dataset.open);
  });

  chips.forEach(c => c.addEventListener("click", () => {
    category = c.dataset.cat;
    chips.forEach(x => x.classList.toggle("active", x === c));
    render();
  }));
  [q, material, style, maxPrice, sort].forEach(el => el.addEventListener("input", render));

  function openModal(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const m = document.createElement("div");
    m.className = "modal";
    m.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="mTitle">
        <button class="modal-close" aria-label="Жабу">${icon("x")}</button>
        <div class="card-img"><img src="${p.img}" alt="${escapeHTML(p.name)}"></div>
        <div class="modal-content">
          <div class="card-meta"><span class="tag">${CATEGORIES[p.category]}</span><span class="tag">${MATERIALS[p.material]}</span></div>
          <h2 id="mTitle">${escapeHTML(p.name)}</h2>
          <p>${escapeHTML(p.desc)}</p>
          <p class="hint">Дайындау мерзімі: ${{ instruments: "1–3 ай", carving: "1–2 апта", trees: "бүгін немесе ертең жеткізіледі" }[p.category] || "3–7 күн"} · Кепілдік: ${["carving", "trees"].includes(p.category) ? "—" : "3 жыл"}</p>
          <p class="price">${formatPrice(p.price)}</p>
          <div class="field"><label for="qty">Саны</label><input id="qty" type="number" min="1" max="20" value="1"></div>
          <button class="btn" id="buyBtn">Тапсырыс беру</button>
          <div id="buyMsg" aria-live="polite"></div>
        </div>
      </div>`;
    document.body.appendChild(m);
    const close = () => { m.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = e => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    m.addEventListener("click", e => { if (e.target === m) close(); });
    m.querySelector(".modal-close").addEventListener("click", close);
    m.querySelector(".modal-close").focus();

    m.querySelector("#buyBtn").addEventListener("click", () => {
      const user = Auth.current();
      const msg = m.querySelector("#buyMsg");
      if (!user) {
        msg.innerHTML = `<div class="alert err">Тапсырыс беру үшін <a href="auth.html?next=catalog.html">жүйеге кіріңіз</a>.</div>`;
        return;
      }
      const qty = Math.round(+m.querySelector("#qty").value);
      if (!(qty >= 1 && qty <= 20)) {
        msg.innerHTML = `<div class="alert err">Саны 1-ден 20-ға дейін болуы керек.</div>`;
        return;
      }
      const orders = Store.get("orders", []);
      orders.push({ id: Date.now(), email: user.email, title: `${p.name} × ${qty}`, total: p.price * qty, date: new Date().toISOString(), status: "Қаралуда" });
      Store.set("orders", orders);
      msg.innerHTML = `<div class="alert ok">Тапсырыс қабылданды! Менеджер сізге хабарласады. <a href="account.html">Кабинетте көру</a></div>`;
    });
  }

  render();
  if (params.get("id")) openModal(+params.get("id"));
});
