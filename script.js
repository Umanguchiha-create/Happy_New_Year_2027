const blessings = [
  "May this new year bring good health, peaceful mornings, big milestones, and endless laughter into your home.",
  "Wishing every room in your house prosperity, protection, and moments you will remember forever.",
  "Here is to fresh starts, stronger bonds, answered prayers, and bright days ahead for everyone close to you.",
  "May 2027 fill your calendar with safe travels, steady growth, and reasons to smile every single day."
];

const messageEl = document.getElementById("message");
const toastEl = document.getElementById("toast");
const wishBtn = document.getElementById("wishBtn");
const copyBtn = document.getElementById("copyBtn");
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

let wishIndex = 0;
let particles = [];
let width = 0;
let height = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} [count]
 */
function spawnBurst(x, y, count = 34) {
  const palette = ["#ff5e7e", "#ffbe55", "#38e8ff", "#c77dff", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const speed = 1.6 + Math.random() * 4.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.014 + Math.random() * 0.016,
      size: 2 + Math.random() * 2.8,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

wishBtn.addEventListener("click", (e) => {
  wishIndex = (wishIndex + 1) % blessings.length;
  messageEl.classList.add("swap");
  setTimeout(() => {
    messageEl.textContent = blessings[wishIndex];
    messageEl.classList.remove("swap");
  }, 180);
  spawnBurst(e.clientX || width / 2, e.clientY || height / 2, 42);
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    toastEl.textContent = "Link copied — ready to send to friends & family.";
  } catch {
    toastEl.textContent = "Copy the URL from Chrome's address bar.";
  }
  setTimeout(() => {
    toastEl.textContent = "";
  }, 2600);
});

window.addEventListener("pointermove", (e) => {
  const mx = ((e.clientX / width) * 100).toFixed(1) + "%";
  const my = ((e.clientY / height) * 100).toFixed(1) + "%";
  document.body.style.setProperty("--mx", mx);
  document.body.style.setProperty("--my", my);
});

window.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("button")) {
    spawnBurst(e.clientX, e.clientY, 24);
  }
});

/** @param {number} time */
function animate(time) {
  ctx.clearRect(0, 0, width, height);

  // Subtle ambient colour-mix drift on the background
  const driftX = (50 + Math.sin(time * 0.00045) * 28).toFixed(1) + "%";
  const driftY = (30 + Math.cos(time * 0.00035) * 20).toFixed(1) + "%";
  if (!document.body.dataset.touched) {
    document.body.style.setProperty("--mx", driftX);
    document.body.style.setProperty("--my", driftY);
  }

  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.055;
    p.vx *= 0.985;
    p.life -= p.decay;

    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}

window.addEventListener("pointermove", () => {
  document.body.dataset.touched = "1";
}, { once: true });

window.addEventListener("resize", resize);
resize();
spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 50);
requestAnimationFrame(animate);
