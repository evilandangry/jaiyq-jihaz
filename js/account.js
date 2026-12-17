// Жеке кабинет
document.addEventListener("DOMContentLoaded", () => {
  const user = Auth.current();
  if (!user) { location.href = "auth.html?next=account.html"; return; }
  const $ = id => document.getElementById(id);
  $("accName").textContent = user.name;
  $("accAvatar").textContent = user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  // Бөлімдерді ауыстыру
  const buttons = document.querySelectorAll(".side-menu [data-sec]");
  buttons.forEach(b => b.addEventListener("click", () => {
    buttons.forEach(x => x.classList.toggle("active", x === b));
    document.querySelectorAll("[data-panel]").forEach(p => p.classList.toggle("hidden", p.dataset.panel !== b.dataset.sec));
  }));

  const fmtDate = iso => new Date(iso).toLocaleDateString("ru-RU");

  function renderOrders() {
    const orders = Store.get("orders", []).filter(o => o.email === user.email).reverse();
    $("ordersBox").innerHTML = orders.length ? `
      <div style="overflow-x:auto"><table class="table"><thead><tr><th>Күні</th><th>Тапсырыс</th><th>Сомасы</th><th>Күйі</th><th></th></tr></thead><tbody>
      ${orders.map(o => `<tr><td>${fmtDate(o.date)}</td><td>${escapeHTML(o.title)}</td><td>${formatPrice(o.total)}</td><td><span class="status">${escapeHTML(o.status)}</span></td>
      <td><button class="btn small ghost" data-cancel="${o.id}">Бас тарту</button></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="empty">Әзірге тапсырыс жоқ. <a href="catalog.html">Каталогқа өту</a></p>`;
  }
  $("ordersBox").addEventListener("click", e => {
    const b = e.target.closest("[data-cancel]");
    if (!b || !confirm("Тапсырыстан бас тартасыз ба?")) return;
    Store.set("orders", Store.get("orders", []).filter(o => o.id !== +b.dataset.cancel));
    renderOrders();
    toast("Тапсырыс жойылды");
  });

  function renderFavs() {
    const favs = getFavorites();
    const list = PRODUCTS.filter(p => favs.includes(p.id));
    $("favBox").innerHTML = list.length ? list.map(p => `
      <article class="card"><div class="card-img"><img src="${p.img}" alt="${escapeHTML(p.name)}"></div>
      <div class="card-body"><h3>${escapeHTML(p.name)}</h3><p class="price">${formatPrice(p.price)}</p>
      <a class="btn small ghost" href="catalog.html?id=${p.id}">Ашу</a></div></article>`).join("")
      : `<p class="empty" style="grid-column:1/-1">Таңдаулылар бос. Каталогта жүрек белгісін басыңыз.</p>`;
  }

  function renderMessages() {
    const msgs = Store.get("messages", []).filter(m => m.email === user.email).reverse();
    $("msgBox").innerHTML = msgs.length ? msgs.map(m => `
      <div class="msg-item"><b>${escapeHTML(m.topic)}</b> <span class="hint">· ${fmtDate(m.date)}</span><p style="margin:8px 0 0">${escapeHTML(m.text)}</p></div>`).join("")
      : `<p class="empty">Хабарлама жоқ. <a href="contact.html">Бізге жазу</a></p>`;
  }

  // Профиль
  $("pName").value = user.name; $("pPhone").value = user.phone; $("pEmail").value = user.email;
  $("profileForm").addEventListener("submit", e => {
    e.preventDefault();
    const ok = [setFieldState($("pName"), Validate.name($("pName").value)), setFieldState($("pPhone"), Validate.phone($("pPhone").value))].every(Boolean);
    if (!ok) return;
    const users = Store.get("users", []);
    const u = users.find(x => x.email === user.email);
    u.name = $("pName").value.trim(); u.phone = normalizePhone($("pPhone").value);
    Store.set("users", users);
    $("accName").textContent = u.name;
    renderUserState();
    toast("Профиль сақталды");
  });

  $("passForm").addEventListener("submit", async e => {
    e.preventDefault();
    const users = Store.get("users", []);
    const u = users.find(x => x.email === user.email);
    const oldOk = (await hashPassword($("oldPass").value, u.salt)) === u.hash;
    const a = setFieldState($("oldPass"), oldOk ? "" : "Қазіргі құпиясөз қате");
    const b = setFieldState($("newPass"), Validate.password($("newPass").value));
    if (!a || !b) return;
    u.salt = randomSalt();
    u.hash = await hashPassword($("newPass").value, u.salt);
    Store.set("users", users);
    e.target.reset();
    toast("Құпиясөз өзгертілді");
  });

  $("deleteBtn").addEventListener("click", () => {
    if (!confirm("Аккаунтты біржола жоясыз ба? Бұл әрекетті қайтару мүмкін емес.")) return;
    Store.set("users", Store.get("users", []).filter(u => u.email !== user.email));
    Store.set("orders", Store.get("orders", []).filter(o => o.email !== user.email));
    Store.remove("favorites_" + user.email);
    Auth.logout();
    location.href = "index.html";
  });

  $("logoutBtn").addEventListener("click", () => { Auth.logout(); location.href = "index.html"; });

  // ---- Резервтік көшірме ----
  const showLast = () => {
    const last = Store.get("lastBackup", null);
    $("lastBackup").textContent = last ? "Соңғы көшірме: " + new Date(last).toLocaleString("ru-RU") : "Әзірге көшірме жасалмаған.";
  };
  $("exportBtn").addEventListener("click", () => {
    const data = {};
    Store.allKeys().forEach(k => { if (k !== "jj_lastBackup") data[k] = JSON.parse(localStorage.getItem(k)); });
    const backup = { app: "jaiyq-jihaz", version: 1, created: new Date().toISOString(), data };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `jaiyq-jihaz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    Store.set("lastBackup", backup.created);
    showLast();
    $("backupMsg").innerHTML = `<div class="alert ok">Көшірме файлы жүктелді.</div>`;
  });
  $("importFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("backupMsg").innerHTML = `<div class="alert err">Файл тым үлкен (2 МБ-тан аспауы керек).</div>`; return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(reader.result);
        if (backup.app !== "jaiyq-jihaz" || typeof backup.data !== "object") throw new Error("format");
        // Тек біздің кілттерді қалпына келтіреміз
        Object.entries(backup.data).forEach(([k, v]) => { if (k.startsWith("jj_")) localStorage.setItem(k, JSON.stringify(v)); });
        $("backupMsg").innerHTML = `<div class="alert ok">Деректер қалпына келтірілді. Бет жаңартылуда...</div>`;
        setTimeout(() => location.reload(), 1000);
      } catch (err) {
        $("backupMsg").innerHTML = `<div class="alert err">Файл дұрыс емес: бұл Жайық Жиһаз көшірмесі емес.</div>`;
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  renderOrders(); renderFavs(); renderMessages(); showLast();
});
