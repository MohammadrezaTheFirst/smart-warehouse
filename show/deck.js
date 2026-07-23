(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progress = document.getElementById("progress");
  const counter = document.getElementById("counter");
  const prevBar = document.getElementById("prevBar");
  const nextBar = document.getElementById("nextBar");

  const total = slides.length;
  let index = 0;
  let animating = false;

  const clamp = (n) => Math.max(0, Math.min(total - 1, n));

  function updateChrome() {
    const pct = ((index + 1) / total) * 100;
    progress.style.width = `${pct}%`;
    counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

    const atStart = index === 0;
    const atEnd = index === total - 1;
    prevBar.disabled = atStart;
    nextBar.disabled = atEnd;

    history.replaceState(null, "", `#${index + 1}`);
  }

  function render(nextIndex) {
    if (animating || nextIndex === index) return;
    animating = true;

    const current = slides[index];
    const next = slides[nextIndex];

    current.classList.remove("active");
    current.classList.add("leaving");
    next.classList.add("active");

    index = nextIndex;
    updateChrome();

    window.setTimeout(() => {
      current.classList.remove("leaving");
      animating = false;
    }, 360);
  }

  function go(delta) {
    const next = clamp(index + delta);
    if (next !== index) render(next);
  }

  prevBar.addEventListener("click", () => go(-1));
  nextBar.addEventListener("click", () => go(1));

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
      e.preventDefault();
      go(1);
    }
    if (["ArrowRight", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
      e.preventDefault();
      go(-1);
    }
    if (e.key === "Home") {
      e.preventDefault();
      render(0);
    }
    if (e.key === "End") {
      e.preventDefault();
      render(total - 1);
    }
  });

  let touchX = null;
  window.addEventListener(
    "touchstart",
    (e) => {
      touchX = e.changedTouches[0].screenX;
    },
    { passive: true },
  );
  window.addEventListener(
    "touchend",
    (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].screenX - touchX;
      if (Math.abs(dx) > 50) {
        if (dx < 0) go(1);
        else go(-1);
      }
      touchX = null;
    },
    { passive: true },
  );

  slides.forEach((slide) => slide.classList.remove("active", "leaving"));
  const fromHash = Number.parseInt(location.hash.replace("#", ""), 10);
  index = Number.isFinite(fromHash) ? clamp(fromHash - 1) : 0;
  slides[index].classList.add("active");
  updateChrome();
})();
