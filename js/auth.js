// Тіркелу және авторизация
document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);
  const loginForm = $("loginForm"), registerForm = $("registerForm");
  const next = new URLSearchParams(location.search).get("next");
  // Тек өз сайтымыздың беттеріне қайта бағыттаймыз (open redirect-тен қорғау)
  const safeNext = next && /^[a-z]+\.html$/.test(next) ? next : "account.html";

  if (Auth.current()) { location.href = "account.html"; return; }

  // Қойындылар
  document.querySelectorAll(".tabs button").forEach(btn => btn.addEventListener("click", () => {
    const isLogin = btn.dataset.tab === "login";
    document.querySelectorAll(".tabs button").forEach(b => { b.classList.toggle("active", b === btn); b.setAttribute("aria-selected", b === btn); });
    loginForm.classList.toggle("hidden", !isLogin);
    registerForm.classList.toggle("hidden", isLogin);
  }));
  if (location.hash === "#register") document.querySelector('[data-tab="register"]').click();

  // Құпиясөзді көрсету/жасыру
  document.querySelectorAll(".pass-toggle").forEach(b => b.addEventListener("click", () => {
    const input = b.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
    b.innerHTML = icon(input.type === "password" ? "eye" : "eye-off");
  }));

  // Құпиясөз күші
  $("rPass").addEventListener("input", () => {
    const s = passwordStrength($("rPass").value);
    const colors = ["#B3261E", "#B3261E", "#D9822B", "#D9A441", "#2E7D4F", "#2E7D4F"];
    const words = ["Өте әлсіз", "Әлсіз", "Орташа", "Жақсы", "Күшті", "Өте күшті"];
    $("strengthBar").style.width = (s / 5 * 100) + "%";
    $("strengthBar").style.background = colors[s];
    $("strengthText").textContent = "Құпиясөз күші: " + words[s];
  });

  // ---- Тіркелу ----
  const regRules = [
    [$("rName"), () => Validate.name($("rName").value)],
    [$("rEmail"), () => {
      const err = Validate.email($("rEmail").value);
      if (err) return err;
      const exists = Store.get("users", []).some(u => u.email === $("rEmail").value.trim().toLowerCase());
      return exists ? "Бұл email бұрын тіркелген" : "";
    }],
    [$("rPhone"), () => Validate.phone($("rPhone").value)],
    [$("rPass"), () => Validate.password($("rPass").value)],
    [$("rPass2"), () => $("rPass2").value === $("rPass").value && $("rPass2").value ? "" : "Құпиясөздер сәйкес емес"]
  ];
  regRules.forEach(([el, rule]) => el.addEventListener("blur", () => setFieldState(el, rule())));

  registerForm.addEventListener("submit", async e => {
    e.preventDefault();
    let ok = regRules.map(([el, rule]) => setFieldState(el, rule())).every(Boolean);
    $("rAgreeErr").textContent = $("rAgree").checked ? "" : "Келісім белгісін қойыңыз";
    if (!$("rAgree").checked) ok = false;
    if (!ok) { $("registerMsg").innerHTML = `<div class="alert err">Өрістерді тексеріңіз.</div>`; return; }

    const salt = randomSalt();
    const user = {
      name: $("rName").value.trim(),
      email: $("rEmail").value.trim().toLowerCase(),
      phone: normalizePhone($("rPhone").value),
      salt,
      hash: await hashPassword($("rPass").value, salt), // құпиясөздің өзі сақталмайды
      created: new Date().toISOString()
    };
    const users = Store.get("users", []);
    users.push(user);
    Store.set("users", users);
    Auth.start(user.email);
    mergeGuestFavorites(user.email);
    $("registerMsg").innerHTML = `<div class="alert ok">Тіркелу сәтті өтті! Бағытталуда...</div>`;
    setTimeout(() => location.href = safeNext, 900);
  });

  // ---- Кіру ----
  loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("lEmail").value.trim().toLowerCase();
    const pass = $("lPass").value;
    const out = $("loginMsg");
    const okEmail = setFieldState($("lEmail"), Validate.email(email));
    const okPass = setFieldState($("lPass"), pass ? "" : "Құпиясөзді енгізіңіз");
    if (!okEmail || !okPass) return;

    const locked = Auth.isLocked(email);
    if (locked) {
      const min = Math.ceil((locked - Date.now()) / 60000);
      out.innerHTML = `<div class="alert err">Тым көп қате әрекет. ${min} минуттан кейін қайталаңыз.</div>`;
      return;
    }
    const user = Store.get("users", []).find(u => u.email === email);
    const hash = user ? await hashPassword(pass, user.salt) : null;
    if (!user || hash !== user.hash) {
      const a = Auth.registerFail(email);
      // Қай өріс қате екенін айтпаймыз — бұл да қорғаныс шарасы
      out.innerHTML = `<div class="alert err">Email немесе құпиясөз қате.${a.lockedUntil ? " Аккаунт 5 минутқа бұғатталды." : ` Қалған әрекет: ${5 - a.count}`}</div>`;
      return;
    }
    Auth.clearFails(email);
    Auth.start(email);
    mergeGuestFavorites(email);
    out.innerHTML = `<div class="alert ok">Сәтті кірдіңіз!</div>`;
    setTimeout(() => location.href = safeNext, 600);
  });
});
