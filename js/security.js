// Жайық Жиһаз — деректерді сақтау, валидация және қауіпсіздік
// Барлық деректер LocalStorage ішінде "jj_" префиксімен сақталады.

const Store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem("jj_" + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      // Бүлінген дерек бетті құлатпауы керек
      console.warn("LocalStorage оқу қатесі:", key, e);
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem("jj_" + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn("LocalStorage жазу қатесі:", key, e);
      return false;
    }
  },
  remove(key) { localStorage.removeItem("jj_" + key); },
  allKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("jj_")) keys.push(k);
    }
    return keys;
  }
};

// ----- XSS-тен қорғау: пайдаланушы мәтінін HTML ретінде шығармау -----
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// ----- Валидация ережелері -----
const Validate = {
  name(v) {
    v = v.trim();
    if (!v) return "Атыңызды енгізіңіз";
    if (v.length < 2) return "Кемінде 2 әріп болуы керек";
    if (!/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі\s-]+$/.test(v)) return "Тек әріптер қолданылады";
    return "";
  },
  email(v) {
    v = v.trim();
    if (!v) return "Email енгізіңіз";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Email форматы дұрыс емес (мысалы: name@mail.kz)";
    return "";
  },
  phone(v) {
    const digits = v.replace(/\D/g, "");
    if (!digits) return "Телефон нөмірін енгізіңіз";
    if (!/^(7|8)7\d{9}$/.test(digits)) return "Формат: +7 7XX XXX XX XX";
    return "";
  },
  password(v) {
    if (v.length < 8) return "Кемінде 8 таңба";
    if (!/[a-zа-яәғқңөұүһі]/.test(v)) return "Кемінде бір кіші әріп қажет";
    if (!/[A-ZА-ЯӘҒҚҢӨҰҮҺІ]/.test(v)) return "Кемінде бір бас әріп қажет";
    if (!/\d/.test(v)) return "Кемінде бір сан қажет";
    return "";
  },
  text(v, min) {
    v = v.trim();
    if (v.length < min) return `Кемінде ${min} таңба жазыңыз`;
    return "";
  }
};

function passwordStrength(v) {
  let score = 0;
  if (v.length >= 8) score++;
  if (v.length >= 12) score++;
  if (/[a-zа-я]/.test(v) && /[A-ZА-Я]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-zА-Яа-я0-9]/.test(v)) score++;
  return score; // 0..5
}

function normalizePhone(v) {
  const d = v.replace(/\D/g, "").replace(/^8/, "7");
  return d.length === 11 ? `+${d[0]} ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}` : v;
}

// Өріске қате көрсету
function setFieldState(input, message) {
  const field = input.closest(".field");
  const err = field && field.querySelector(".error-text");
  if (field) {
    field.classList.toggle("invalid", !!message);
    field.classList.toggle("valid", !message);
  }
  if (err) err.textContent = message || "";
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

// ----- Құпиясөзді хэштеу (SHA-256 + тұз). Құпиясөз ашық күйде сақталмайды -----
function randomSalt() {
  const arr = new Uint8Array(16);
  (window.crypto || window.msCrypto).getRandomValues(arr);
  return Array.from(arr, b => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  const data = salt + ":" + password;
  if (window.crypto && crypto.subtle && window.isSecureContext !== false) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256Fallback(data);
}

// crypto.subtle жоқ ортаға арналған қарапайым SHA-256
function sha256Fallback(ascii) {
  const bytes = new TextEncoder().encode(ascii);
  const K = [1116352408,1899447441,-1245643825,-373957723,961987163,1508970993,-1841331548,-1424204075,-670586216,310598401,607225278,1426881987,1925078388,-2132889090,-1680079193,-1046744716,-459576895,-272742522,264347078,604807628,770255983,1249150122,1555081692,1996064986,-1740746414,-1473132947,-1341970488,-1084653625,-958395405,-710438585,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,-2117940946,-1838011259,-1564481375,-1474664885,-1035236496,-949202525,-778901479,-694614492,-200395387,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,-2067236844,-1933114872,-1866530822,-1538233109,-1090935817,-965641998];
  let H = [1779033703,-1150833019,1013904242,-1521486534,1359893119,-1694144372,528734635,1541459225];
  const l = bytes.length, withPad = ((l + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(withPad); m.set(bytes); m[l] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(withPad - 4, l * 8);
  const w = new Int32Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let i = 0; i < withPad; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = dv.getInt32(i + t * 4);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(w[t-15], 7) ^ rotr(w[t-15], 18) ^ (w[t-15] >>> 3);
      const s1 = rotr(w[t-2], 17) ^ rotr(w[t-2], 19) ^ (w[t-2] >>> 10);
      w[t] = (w[t-16] + s0 + w[t-7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const mj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H = H.map((v, idx) => (v + [a, b, c, d, e, f, g, h][idx]) | 0);
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, "0")).join("");
}

// ----- Сессия: sessionStorage, 30 минуттан кейін автоматты түрде аяқталады -----
const SESSION_MINUTES = 30;
const Auth = {
  current() {
    try {
      const s = JSON.parse(sessionStorage.getItem("jj_session") || "null");
      if (!s) return null;
      if (Date.now() > s.expires) { this.logout(); return null; }
      const user = Store.get("users", []).find(u => u.email === s.email);
      if (!user) { this.logout(); return null; }
      // белсенділік кезінде сессияны ұзарту
      s.expires = Date.now() + SESSION_MINUTES * 60000;
      sessionStorage.setItem("jj_session", JSON.stringify(s));
      return user;
    } catch (e) { return null; }
  },
  start(email) {
    sessionStorage.setItem("jj_session", JSON.stringify({ email, expires: Date.now() + SESSION_MINUTES * 60000 }));
  },
  logout() { sessionStorage.removeItem("jj_session"); },

  // Құпиясөзді 5 рет қате енгізсе — 5 минутқа бұғаттау
  isLocked(email) {
    const a = Store.get("attempts", {})[email];
    return a && a.lockedUntil && Date.now() < a.lockedUntil ? a.lockedUntil : 0;
  },
  registerFail(email) {
    const all = Store.get("attempts", {});
    const a = all[email] || { count: 0 };
    a.count++;
    if (a.count >= 5) { a.lockedUntil = Date.now() + 5 * 60000; a.count = 0; }
    all[email] = a; Store.set("attempts", all);
    return a;
  },
  clearFails(email) {
    const all = Store.get("attempts", {});
    delete all[email]; Store.set("attempts", all);
  }
};
