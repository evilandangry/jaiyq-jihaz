// Жеке тапсырыс: қойындылар, мүсін және музыкалық аспап конфигураторлары
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const checked = (form, name) => form.querySelector(`input[name="${name}"]:checked`);
  const label = input => input.closest("label").querySelector("span").childNodes[1].textContent.trim();

  // ---- Қойындылар (?tab=statue | instrument) ----
  const tabs = document.querySelectorAll(".order-tabs button");
  function openTab(name) {
    tabs.forEach(b => { const on = b.dataset.tab === name; b.classList.toggle("active", on); b.setAttribute("aria-selected", on); });
    document.querySelectorAll("[data-pane]").forEach(p => p.classList.toggle("hidden", p.dataset.pane !== name));
    history.replaceState(null, "", name === "furniture" ? "custom.html" : "custom.html?tab=" + name);
  }
  tabs.forEach(b => b.addEventListener("click", () => openTab(b.dataset.tab)));
  const startTab = new URLSearchParams(location.search).get("tab");
  if (["statue", "instrument"].includes(startTab)) openTab(startTab);

  // Ортақ: тапсырысты сақтау
  function saveOrder(title, total, note, status, out) {
    const user = Auth.current();
    if (!user) {
      out.innerHTML = `<div class="alert err">Тапсырыс беру үшін <a href="auth.html?next=custom.html">жүйеге кіріңіз</a>.</div>`;
      return;
    }
    const orders = Store.get("orders", []);
    orders.push({ id: Date.now(), email: user.email, title, note: note.slice(0, 500), total, date: new Date().toISOString(), status });
    Store.set("orders", orders);
    out.innerHTML = `<div class="alert ok">Тапсырыс қабылданды! Шебер эскизді келісу үшін хабарласады. <a href="account.html">Кабинетте көру</a></div>`;
  }
  const row = (name, price) => `<li><span>${escapeHTML(name)}</span><b>${typeof price === "number" ? formatPrice(price) : price}</b></li>`;

  // ================= Мүсін =================
  const sf = $("statueForm");
  const SUBJECT = { horse: ["Тұлпар", 30000], eagle: ["Бүркіт", 38000], portrait: ["Портрет", 55000], idea: ["Өз идеяңыз", 40000] };
  const S_WOOD = { linden: 1, pine: 1.1, oak: 1.35, walnut: 1.6 };
  const FINISH = { natural: ["Табиғи", 0], oil: ["Майлау", 4000], lacquer: ["Лак", 7000], tone: ["Тонировка + лак", 11000] };
  let statue = null;

  function calcStatue() {
    const size = +$("sSize").value;
    $("sSizeVal").textContent = size + " см";
    const subj = checked(sf, "subject").value, wood = checked(sf, "sWood");
    // Баға биіктікке қарай өседі: үлкен мүсінге ағаш та, уақыт та көп кетеді
    const base = Math.round(SUBJECT[subj][1] * Math.pow(size / 25, 1.4) * S_WOOD[wood.value] / 1000) * 1000;
    const fin = FINISH[$("sFinish").value];
    const orn = $("sOrnament").checked ? 12000 : 0, stand = $("sBase").checked ? 8000 : 0;
    const total = base + fin[1] + orn + stand;
    $("sBreakdown").innerHTML = row(`${SUBJECT[subj][0]}, ${label(wood)}, ${size} см`, base) + row(fin[0], fin[1] || "тегін") +
      (orn ? row("Ою-өрнек", orn) : "") + (stand ? row("Жазуы бар тұғыр", stand) : "");
    $("sTotal").textContent = formatPrice(total);
    const days = Math.round(7 + size / 3 + (subj === "portrait" ? 7 : 0) + (orn ? 3 : 0));
    $("sDays").textContent = `${days} күн`;
    statue = { title: `Мүсін: ${SUBJECT[subj][0]} (${label(wood)}, ${size} см)`, total, subj };
  }
  sf.addEventListener("input", calcStatue);
  sf.addEventListener("change", calcStatue);
  calcStatue();

  // Үлгі суреті: тек сурет, 5 МБ-тан аспайды
  $("sPhoto").addEventListener("change", () => {
    const f = $("sPhoto").files[0];
    let err = "";
    if (f && !f.type.startsWith("image/")) err = "Тек сурет файлын таңдаңыз";
    else if (f && f.size > 5 * 1024 * 1024) err = "Сурет 5 МБ-тан аспауы керек";
    setFieldState($("sPhoto"), err);
    if (err) $("sPhoto").value = "";
  });

  $("sOrderBtn").addEventListener("click", () => {
    calcStatue();
    const needsText = statue.subj === "portrait" || statue.subj === "idea";
    const note = $("sNote").value.trim();
    if (needsText && note.length < 10 && !$("sPhoto").files.length) {
      setFieldState($("sNote"), "Портрет немесе өз идеяңыз үшін сипаттама (кемінде 10 таңба) немесе сурет қажет");
      $("sNote").focus();
      return;
    }
    setFieldState($("sNote"), "");
    const photo = $("sPhoto").files[0] ? ` · Сурет: ${$("sPhoto").files[0].name}` : "";
    saveOrder(statue.title, statue.total, note + photo, "Эскиз дайындалуда", $("sOrderMsg"));
  });

  // ================= Музыкалық аспап =================
  const inf = $("instForm");
  const INST = {
    dombyra:  { name: "Домбыра",               price: 85000,  days: "4–6 апта" },
    qobyz:    { name: "Қобыз",                 price: 140000, days: "6–8 апта" },
    sherter:  { name: "Шертер",                price: 110000, days: "5–7 апта" },
    acoustic: { name: "Акустикалық гитара",    price: 290000, days: "8–10 апта" },
    electric: { name: "Электрогитара",         price: 330000, days: "8–12 апта" }
  };
  const TOP = { spruce: 1.15, pine: 1, linden: 0.95 };
  const BODY = { maple: 1, walnut: 1.15, mahogany: 1.25 };
  const ORN = { none: ["Ою-өрнексіз", 0], burn: ["Күйдіріп салған ою", 15000], inlay: ["Инкрустация", 45000], bone: ["Сүйек инкрустациясы", 80000] };
  let instrument = null;

  function calcInstrument() {
    const type = checked(inf, "inst").value, top = checked(inf, "top"), body = checked(inf, "body");
    const isGuitar = type === "acoustic" || type === "electric";
    // Электрогитарада қақпақ жоқ, ал пикап тек гитара мен домбыраға мағыналы
    inf.querySelectorAll('input[name="top"]').forEach(i => { i.disabled = type === "electric"; });
    top.closest("fieldset").classList.toggle("muted", type === "electric");
    const pick = $("iPickup");
    pick.disabled = type === "electric" || type === "qobyz";
    // ТҮЗЕТУ №7: электрогитарада автоматты қойылған белгі басқа аспапқа ауысқанда алынады
    if (pick.disabled) { pick.checked = type === "electric"; pick.dataset.auto = "1"; }
    else if (pick.dataset.auto) { pick.checked = false; delete pick.dataset.auto; }

    const base = Math.round(INST[type].price * (type === "electric" ? 1 : TOP[top.value]) * BODY[body.value] / 1000) * 1000;
    const orn = ORN[$("iOrnament").value];
    const extras = [];
    if ($("iCase").checked) extras.push(["Қатты қап", 25000]);
    if ($("iPickup").checked && type !== "electric") extras.push(["Пикап", 30000]);
    if ($("iLeft").checked) extras.push(["Солақайға арналған", "тегін"]);
    const total = base + orn[1] + extras.reduce((s, e) => s + (typeof e[1] === "number" ? e[1] : 0), 0);

    const woods = type === "electric" ? label(body) : `${label(top)} / ${label(body)}`;
    $("iBreakdown").innerHTML = row(`${INST[type].name}, ${woods}`, base) + (orn[1] ? row(orn[0], orn[1]) : "") +
      extras.map(e => row(e[0], e[1])).join("");
    $("iTotal").textContent = formatPrice(total);
    $("iDays").textContent = INST[type].days;
    instrument = { title: `Аспап: ${INST[type].name} (${woods}, ${orn[0].toLowerCase()})`, total, isGuitar };
  }
  inf.addEventListener("input", calcInstrument);
  inf.addEventListener("change", calcInstrument);
  calcInstrument();

  $("iOrderBtn").addEventListener("click", () => {
    calcInstrument();
    saveOrder(instrument.title, instrument.total, $("iNote").value.trim(), "Шебермен келісу", $("iOrderMsg"));
  });
});
