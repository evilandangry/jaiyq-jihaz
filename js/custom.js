// Жеке тапсырыс калькуляторы
document.addEventListener("DOMContentLoaded", () => {
  const BASE = { wardrobe: 55000, kitchen: 90000, table: 30000, shelf: 20000 };          // негізгі баға
  const PER_M2 = { wardrobe: 95000, kitchen: 160000, table: 120000, shelf: 60000 };      // 1 м² алдыңғы бет үшін
  const MAT_K = { ldsp: 0.7, pine: 0.9, oak: 1.25, walnut: 1.6 };
  const NAMES = { wardrobe: "Шкаф", kitchen: "Ас үй гарнитуры", table: "Үстел", shelf: "Сөре" };

  const form = document.getElementById("calcForm");
  const w = document.getElementById("cWidth"), h = document.getElementById("cHeight"), d = document.getElementById("cDepth");
  // Материал — ағаш үлгілері (radio)
  const mat = { get value() { return form.querySelector('input[name="material"]:checked').value; } };
  const totalEl = document.getElementById("total"), list = document.getElementById("breakdown"), daysEl = document.getElementById("days");
  let lastCalc = null;

  function checkSize(input) {
    const v = +input.value, min = +input.min, max = +input.max;
    const ok = input.value !== "" && Number.isFinite(v) && v >= min && v <= max;
    return setFieldState(input, ok ? "" : `${min}–${max} см аралығында болуы керек`);
  }

  function calc() {
    const valid = [w, h, d].map(checkSize).every(Boolean);
    if (!valid) { totalEl.textContent = "—"; list.innerHTML = ""; lastCalc = null; return; }
    const type = form.querySelector('input[name="type"]:checked').value;
    const area = (+w.value / 100) * (+h.value / 100);
    const depthK = 1 + Math.max(0, (+d.value - 50)) / 100;  // тереңірек болса — материал көбірек
    const body = Math.round((BASE[type] + area * PER_M2[type] * depthK) * MAT_K[mat.value] / 1000) * 1000;
    const opts = [...form.querySelectorAll('.check input[type="checkbox"]:checked')]
      .map(c => ({ name: c.parentElement.textContent.split("(")[0].trim(), price: +c.dataset.price }));
    const total = body + opts.reduce((s, o) => s + o.price, 0);
    const days = Math.min(30, 10 + Math.round(area * 4) + (mat.value === "walnut" ? 5 : 0));

    list.innerHTML = `<li><span>${NAMES[type]}, ${MATERIALS[mat.value]}</span><b>${formatPrice(body)}</b></li>` +
      opts.map(o => `<li><span>${escapeHTML(o.name)}</span><b>${o.price ? formatPrice(o.price) : "тегін"}</b></li>`).join("") +
      `<li><span>Өлшемі</span><b>${w.value}×${h.value}×${d.value} см</b></li>`;
    totalEl.textContent = formatPrice(total);
    daysEl.textContent = `${days} күн`;
    lastCalc = { type: NAMES[type], total, size: `${w.value}×${h.value}×${d.value}`, material: mat.value };
  }

  form.addEventListener("input", calc);
  form.addEventListener("change", calc);
  calc();

  document.getElementById("orderBtn").addEventListener("click", () => {
    const msg = document.getElementById("orderMsg");
    calc();
    if (!lastCalc) { msg.innerHTML = `<div class="alert err">Өлшемдерді дұрыс енгізіңіз.</div>`; return; }
    const user = Auth.current();
    if (!user) { msg.innerHTML = `<div class="alert err">Тапсырыс беру үшін <a href="auth.html?next=custom.html">жүйеге кіріңіз</a>.</div>`; return; }
    const orders = Store.get("orders", []);
    orders.push({
      id: Date.now(), email: user.email,
      title: `${lastCalc.type} (${MATERIALS[lastCalc.material]}, ${lastCalc.size} см) — жеке тапсырыс`,
      note: document.getElementById("cNote").value.trim().slice(0, 500),
      total: lastCalc.total, date: new Date().toISOString(), status: "Өлшеу күтілуде"
    });
    Store.set("orders", orders);
    msg.innerHTML = `<div class="alert ok">Өтінім қабылданды! Шебер өлшеуге келу уақытын келісу үшін хабарласады.</div>`;
  });
});
