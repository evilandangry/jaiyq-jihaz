// Кері байланыс формасы: валидация және LocalStorage-ке сақтау
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const f = id => document.getElementById(id);
  const name = f("fName"), phone = f("fPhone"), email = f("fEmail"), topic = f("fTopic"), msg = f("fMsg"), agree = f("fAgree");

  // Тіркелген пайдаланушының деректерін автоматты толтыру
  // ?topic=instrument — аспаптар бөлімінен келгенде тақырыпты автоматты таңдау
  const t = new URLSearchParams(location.search).get("topic");
  if (t === "instrument") topic.value = "Аспап жөндеу немесе баптау";
  if (t === "instrument-custom") topic.value = "Жеке аспап жасату";

  const user = Auth.current();
  if (user) { name.value = user.name; email.value = user.email; phone.value = user.phone; }

  const rules = [
    [name, () => Validate.name(name.value)],
    [phone, () => Validate.phone(phone.value)],
    [email, () => Validate.email(email.value)],
    [topic, () => topic.value ? "" : "Тақырыпты таңдаңыз"],
    [msg, () => Validate.text(msg.value, 10)]
  ];
  rules.forEach(([el, rule]) => {
    el.addEventListener("blur", () => setFieldState(el, rule()));
    el.addEventListener("input", () => { if (el.closest(".field").classList.contains("invalid")) setFieldState(el, rule()); });
  });
  phone.addEventListener("blur", () => { if (!Validate.phone(phone.value)) phone.value = normalizePhone(phone.value); });
  msg.addEventListener("input", () => f("msgCount").textContent = `${msg.value.length} / 1000`);

  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = rules.map(([el, rule]) => setFieldState(el, rule())).every(Boolean);
    f("agreeErr").textContent = agree.checked ? "" : "Келісім белгісін қойыңыз";
    if (!agree.checked) ok = false;
    const out = f("formMsg");
    if (!ok) {
      out.innerHTML = `<div class="alert err">Қызыл белгіленген өрістерді тексеріңіз.</div>`;
      form.querySelector(".invalid input, .invalid select, .invalid textarea")?.focus();
      return;
    }
    const messages = Store.get("messages", []);
    messages.push({
      id: Date.now(), name: name.value.trim(), phone: normalizePhone(phone.value), email: email.value.trim().toLowerCase(),
      topic: topic.value, text: msg.value.trim(), date: new Date().toISOString()
    });
    Store.set("messages", messages);
    form.reset();
    f("msgCount").textContent = "0 / 1000";
    form.querySelectorAll(".field").forEach(x => x.classList.remove("valid", "invalid"));
    out.innerHTML = `<div class="alert ok">Рахмет! Хабарламаңыз жіберілді. Жақын арада жауап береміз.</div>`;
  });
});
