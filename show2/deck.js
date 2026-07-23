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

  const isTypingTarget = (el) => {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName;
    return tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
  };

  window.addEventListener("keydown", (e) => {
    if (isTypingTarget(e.target)) return;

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

  /* Response scenario dropdown — real API-shaped payloads */
  const responseScenarios = {
    200: {
      pill: "200 OK",
      hint: "تخصیص انجام شد · سفارش ثبت شد",
      json: `{
  "order_id": 42,
  "best_option": {
    "WarehouseID": 3,
    "name": "Tehran Central",
    "latitude": 35.6892,
    "longitude": 51.3890,
    "traffic_factor": 1.2,
    "distance": 12.45,
    "TotalCost": 62250.0,
    "EstimatedDeliveryTime": 0.25,
    "RouteOptimizationScore": 87.4
  },
  "alternative_options": [
    {
      "WarehouseID": 1,
      "name": "Karaj Hub",
      "distance": 48.2,
      "TotalCost": 241000.0,
      "EstimatedDeliveryTime": 0.96,
      "RouteOptimizationScore": 71.1
    }
  ],
  "items": [
    { "sku": "PS5", "quantity": 1 },
    { "sku": "HP01", "quantity": 2 }
  ],
  "priority": "fastest",
  "destination": {
    "latitude": 35.6892,
    "longitude": 51.3890
  }
}`,
    },
    404: {
      pill: "404 Not Found",
      hint: "هیچ انباری کل سفارش را ندارد",
      json: `{
  "error": "Not Found",
  "message": "No warehouse can fulfill this order."
}`,
    },
    409: {
      pill: "409 Conflict",
      hint: "موجودی موقع ثبت کافی نیست",
      json: `{
  "error": "Conflict",
  "message": "Insufficient stock for PS5 at warehouse Tehran Central."
}`,
    },
    422: {
      pill: "422 Unprocessable",
      hint: "داده ورودی نامعتبر است",
      json: `{
  "error": "Unprocessable Content",
  "message": "Invalid priority. Use fastest or cheapest."
}`,
    },
  };

  const responseSelect = document.getElementById("responseScenario");
  const responseBox = document.getElementById("responseBox");
  const responseJson = document.getElementById("responseJson");
  const responsePill = document.getElementById("responsePill");
  const responseHint = document.getElementById("responseHint");

  function applyResponseScenario(code) {
    const scenario = responseScenarios[code];
    if (!scenario || !responseBox) return;
    responseBox.dataset.status = code;
    responseJson.textContent = scenario.json;
    responsePill.textContent = scenario.pill;
    responseHint.textContent = scenario.hint;
  }

  if (responseSelect) {
    applyResponseScenario(responseSelect.value);
    responseSelect.addEventListener("change", () => {
      applyResponseScenario(responseSelect.value);
    });
    responseSelect.addEventListener("keydown", (e) => {
      e.stopPropagation();
    });
  }

  slides.forEach((slide) => slide.classList.remove("active", "leaving"));
  const fromHash = Number.parseInt(location.hash.replace("#", ""), 10);
  index = Number.isFinite(fromHash) ? clamp(fromHash - 1) : 0;
  slides[index].classList.add("active");
  updateChrome();
})();
