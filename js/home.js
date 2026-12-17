// Басты бет: танымал өнімдер, санауыштар, пікірлер слайдері
document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("popular");
  [1, 9, 13, 5].forEach(id => {
    const p = PRODUCTS.find(x => x.id === id);
    box.insertAdjacentHTML("beforeend", `
      <article class="card">
        <div class="card-img"><img src="${p.img}" alt="${escapeHTML(p.name)}" loading="lazy" width="400" height="300"></div>
        <div class="card-body">
          <div class="card-meta"><span class="tag">${CATEGORIES[p.category]}</span><span class="tag">${MATERIALS[p.material]}</span></div>
          <h3>${escapeHTML(p.name)}</h3>
          <p class="price">${formatPrice(p.price)}</p>
          <a class="btn small ghost" href="catalog.html?id=${p.id}">Толығырақ</a>
        </div>
      </article>`);
  });

  // Сандарды анимациямен санау (бет экранға шыққанда)
  const counters = document.querySelectorAll("[data-count]");
  const run = el => {
    const target = +el.dataset.count;
    const start = performance.now();
    const step = now => {
      const k = Math.min((now - start) / 1200, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString("ru-RU").replace(/,/g, " ");
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
    }));
    counters.forEach(c => io.observe(c));
  } else counters.forEach(run);

  // Пікірлер слайдері: 5 секунд сайын автоматты ауысады
  const slider = document.getElementById("slider");
  const slides = slider.querySelectorAll(".slide");
  const dots = slider.querySelector(".dots");
  let current = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `${i + 1}-пікір`);
    b.addEventListener("click", () => { show(i); restart(); });
    dots.appendChild(b);
  });
  function show(i) {
    slides[current].classList.remove("active");
    dots.children[current].classList.remove("active");
    current = (i + slides.length) % slides.length;
    slides[current].classList.add("active");
    dots.children[current].classList.add("active");
  }
  function restart() { clearInterval(timer); timer = setInterval(() => show(current + 1), 5000); }
  show(0); restart();
  slider.addEventListener("mouseenter", () => clearInterval(timer));
  slider.addEventListener("mouseleave", restart);
});
