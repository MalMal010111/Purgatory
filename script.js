// =====================================================
// SETTINGS BEHAVIOURS
// =====================================================
const CONFIG = {
  // The No button's text changes each time it escapes (cycles through this list)
  noTexts: ["Gake batle", "Have you eaten yet?", "Kante ware goeng? ", "O tla batliwa kana", "You're being mean again ", "Pretty please?", "ware o funny akre?", 
            "I will make your laptop explode rn", "ke ipolaye?"
  ],

  // Yes button grows a little each time No is hovered
  yesGrowsWhenNoIsHovered: true,
  yesGrowStep: 0.07,
  yesMaxScale: 1.6,

  // Yes scene
  walkSeconds: 6,        // how long the bunny walks (the CSS reads this too)
  flowerCount: 14,       // how many flowers sprout
  flowerColors: ["#ff6f91", "#ffc75f", "#ff9671", "#c34a9a", "#b39cd0", "#ffffff", "#f9a8d4"],
  flowerStartPercent: 30, // flowers appear between these two points (% of screen width)
  flowerEndPercent: 94,
  petalCount: 28,         // petals that fall once the bunny arrives
  petalColors: ["#ffb3c6", "#ff8fab", "#ffd6e0", "#ffffff", "#ffc8dd"],
};

// =====================================================
// Grab the elements
// =====================================================
const card = document.getElementById("card");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const noSlot = document.getElementById("noSlot");
const scene = document.getElementById("scene");
const flowersBox = document.getElementById("flowers");
const petalsBox = document.getElementById("petals");
const bunny = document.getElementById("bunny");
const finalBox = document.getElementById("final");
const replayBtn = document.getElementById("replayBtn");

const rand = (min, max) => Math.random() * (max - min) + min;

// =====================================================
// THE NO BUTTON: runs away as soon as you go near it
// =====================================================
let noIsFloating = false;
let noCount = 0;
let yesScale = 1;

function floatNoButton() {
  if (noIsFloating) return;
  noIsFloating = true;

  // Keep its spot in the layout so nothing jumps
  const r = noBtn.getBoundingClientRect();
  noSlot.style.width = r.width + "px";
  noSlot.style.height = r.height + "px";

  // Move the button to <body>. The card has a blur effect, and elements with
  // that effect trap "position: fixed" children, so it must live outside the card.
  noBtn.style.left = r.left + "px";
  noBtn.style.top = r.top + "px";
  noBtn.classList.add("is-floating");
  document.body.appendChild(noBtn);
}

function overlaps(a, b, margin = 20) {
  return !(
    a.right + margin < b.left ||
    a.left - margin > b.right ||
    a.bottom + margin < b.top ||
    a.top - margin > b.bottom
  );
}

function dodge() {
  floatNoButton();

  noCount++;
  noBtn.textContent = CONFIG.noTexts[noCount % CONFIG.noTexts.length];

  if (CONFIG.yesGrowsWhenNoIsHovered) {
    yesScale = Math.min(yesScale + CONFIG.yesGrowStep, CONFIG.yesMaxScale);
    yesBtn.style.scale = yesScale; // "scale" is separate from the pulse animation
  }

  const pad = 16;
  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  const maxX = window.innerWidth - w - pad;
  const maxY = window.innerHeight - h - pad;
  const current = noBtn.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();

  let x, y, box;
  let tries = 0;
  do {
    x = rand(pad, Math.max(pad, maxX));
    y = rand(pad, Math.max(pad, maxY));
    box = { left: x, top: y, right: x + w, bottom: y + h };
    tries++;
    // Try to land far from where it was, and not on top of the Yes button
  } while (
    tries < 40 &&
    (overlaps(box, yesRect) || Math.hypot(x - current.left, y - current.top) < 200)
  );

  noBtn.style.left = x + "px";
  noBtn.style.top = y + "px";
}

// Mouse, touch, keyboard: all of them make it run
noBtn.addEventListener("pointerenter", dodge);
noBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); dodge(); });
noBtn.addEventListener("focus", dodge);
noBtn.addEventListener("click", (e) => { e.preventDefault(); dodge(); });

// Keep it on screen if the window is resized
window.addEventListener("resize", () => {
  if (!noIsFloating) return;
  const maxX = window.innerWidth - noBtn.offsetWidth - 16;
  const maxY = window.innerHeight - noBtn.offsetHeight - 16;
  noBtn.style.left = Math.min(parseFloat(noBtn.style.left), maxX) + "px";
  noBtn.style.top = Math.min(parseFloat(noBtn.style.top), maxY) + "px";
});

// =====================================================
// THE YES SCENE: bunny walks toward sprouting flowers
// =====================================================
function flowerSVG(color) {
  // Edit this to change the flower shape. Petals are 6 ellipses around the centre.
  let petals = "";
  for (let i = 0; i < 6; i++) {
    petals += `<ellipse cx="0" cy="-13" rx="8" ry="13" fill="${color}" transform="rotate(${i * 60})"/>`;
  }
  return `
    <svg viewBox="0 0 60 170" xmlns="http://www.w3.org/2000/svg">
      <path class="stem" pathLength="100" d="M30 170 C 27 130, 35 100, 30 64"/>
      <g transform="translate(21 122) rotate(-30)"><ellipse class="leaf-shape" rx="10" ry="4.5"/></g>
      <g transform="translate(39 100) rotate(30)"><ellipse class="leaf-shape" rx="10" ry="4.5"/></g>
      <g transform="translate(30 52)">
        <g class="bloom">
          ${petals}
          <circle r="7" fill="#ffd23f"/>
        </g>
      </g>
    </svg>`;
}

function buildFlowers() {
  flowersBox.innerHTML = "";
  const { flowerCount, flowerStartPercent: start, flowerEndPercent: end, walkSeconds } = CONFIG;

  for (let i = 0; i < flowerCount; i++) {
    const t = flowerCount === 1 ? 0 : i / (flowerCount - 1);
    const left = start + t * (end - start) + rand(-1.5, 1.5);

    // Flowers further right sprout later, so they appear just ahead of the bunny
    const delay = 0.8 + t * (walkSeconds - 1.3) + rand(0, 0.3);

    const el = document.createElement("div");
    el.className = "flower";
    el.style.left = left + "%";
    el.style.width = rand(46, 80) + "px";
    el.style.setProperty("--d", delay.toFixed(2) + "s");
    el.innerHTML = flowerSVG(CONFIG.flowerColors[i % CONFIG.flowerColors.length]);
    flowersBox.appendChild(el);
  }
}

function rainPetals() {
  petalsBox.innerHTML = "";
  for (let i = 0; i < CONFIG.petalCount; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = rand(0, 100) + "%";
    p.style.background = CONFIG.petalColors[i % CONFIG.petalColors.length];
    p.style.animationDuration = rand(6, 11) + "s";
    p.style.animationDelay = rand(0, 6) + "s";
    p.style.setProperty("--drift", rand(-120, 120) + "px");
    petalsBox.appendChild(p);
  }
}

function startCelebration() {
  noBtn.style.display = "none";
  card.classList.add("hidden");

  buildFlowers();
  scene.style.setProperty("--walk", CONFIG.walkSeconds + "s");
  scene.classList.add("active");
  scene.setAttribute("aria-hidden", "false");

  // When the bunny stops walking, it sits down and the message + petals appear
  bunny.addEventListener(
    "animationend",
    (e) => {
      if (e.animationName !== "walk") return;
      bunny.classList.add("arrived");
      setTimeout(() => {
        finalBox.classList.add("show");
        rainPetals();
      }, 1200);
    },
    { once: true }
  );
}

yesBtn.addEventListener("click", startCelebration);
replayBtn.addEventListener("click", () => location.reload());
