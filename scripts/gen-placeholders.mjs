import fs from "node:fs";
import path from "node:path";

const ROOT = "D:\\RF_v3\\public\\images";

const BLACK = "#000000";
const WHITE = "#FFFFFF";
const BEIGE = "#F5F1EA";

function svg(rects, { w = 800, h = 800, viewBox = `0 0 ${w} ${h}` } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}" role="img" aria-label="placeholder">${rects.join("")}</svg>`;
}

function rect({ x = 0, y = 0, w, h, fill = BEIGE, rx = 0 }) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${rx ? ` rx="${rx}"` : ""} />`;
}

function text({ x, y, fill = BLACK, size = 32, anchor = "middle", weight = "bold", content }) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-family="Georgia, serif" font-weight="${weight}" text-anchor="${anchor}">${content}</text>`;
}

function line({ x1, y1, x2, y2, stroke = BLACK, strokeWidth = 2 }) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" />`;
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
  console.log("wrote", file, content.length, "bytes");
}

// --- Product placeholders (20) ---
const productWords = [
  ["Premium", "Shirt"],
  ["Casual", "Tee"],
  ["Kurta", "Set"],
  ["Denim", "Jeans"],
  ["Linen", "Shirt"],
  ["Cotton", "Top"],
  ["Wool", "Sweater"],
  ["Chino", "Pants"],
  ["Kids", "Tee"],
  ["Inner", "Wear"],
  ["Festive", "Wear"],
  ["Summer", "Dress"],
  ["Winter", "Coat"],
  ["Party", "Wear"],
  ["Office", "Wear"],
  ["Ethnic", "Wear"],
  ["Night", "Wear"],
  ["Beach", "Wear"],
  ["Sports", "Wear"],
  ["Formal", "Shirt"],
];
for (let i = 1; i <= 20; i++) {
  const [a, b] = productWords[(i - 1) % productWords.length];
  const rects = [
    rect({ w: 800, h: 800 }),
    rect({ x: 60, y: 60, w: 680, h: 520, fill: WHITE, rx: 20 }),
    rect({ x: 60, y: 600, w: 680, h: 140, fill: BEIGE, rx: 0 }),
    text({ x: 400, y: 290, size: 46, content: a }),
    text({ x: 400, y: 360, size: 46, content: b }),
    line({ x1: 300, y1: 460, x2: 500, y2: 460 }),
  ];
  write(path.join(ROOT, `products/p${i.toString().padStart(2, "0")}.svg`), svg(rects));
}

// --- Category placeholders (4) ---
const cats = [
  { slug: "mens-wear", label: "Men's Wear", sub: "Shirts • Tees • Jeans" },
  { slug: "womens-wear", label: "Women's Wear", sub: "Kurtas • Tops • Dresses" },
  { slug: "kids-wear", label: "Kids Wear", sub: "Tees • Dresses • Sets" },
  { slug: "inner-wear", label: "Inner Wear", sub: "Comfort essentials" },
];
for (const c of cats) {
  const rects = [
    rect({ w: 600, h: 400 }),
    rect({ x: 40, y: 40, w: 520, h: 260, fill: WHITE, rx: 16 }),
    text({ x: 300, y: 160, size: 40, content: c.label }),
    text({ x: 300, y: 210, size: 20, fill: "#555", content: c.sub }),
  ];
  write(path.join(ROOT, `categories/${c.slug}.svg`), svg(rects, { w: 600, h: 400 }));
}

// --- Hero placeholder ---
const heroRects = [
  rect({ w: 1600, h: 700 }),
  rect({ x: 120, y: 120, w: 1360, h: 460, fill: WHITE, rx: 24 }),
  text({ x: 800, y: 300, size: 64, content: "RANJFASHION" }),
  text({ x: 800, y: 380, size: 28, fill: "#555", content: "Style That Defines You." }),
];
write(path.join(ROOT, "hero/hero.svg"), svg(heroRects, { w: 1600, h: 700 }));

// --- About placeholder ---
const aboutRects = [
  rect({ w: 900, h: 600 }),
  rect({ x: 60, y: 60, w: 780, h: 480, fill: WHITE, rx: 20 }),
  text({ x: 450, y: 260, size: 44, content: "RANJFASHION" }),
  text({ x: 450, y: 320, size: 24, fill: "#555", content: "Home-based clothing, Palitana, Gujarat" }),
];
write(path.join(ROOT, "about.svg"), svg(aboutRects, { w: 900, h: 600 }));

// --- Logo placeholder (typography-only, referenced in CSS) ---
write(
  path.join(ROOT, "logo.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="60" viewBox="0 0 260 60" role="img" aria-label="RANJFASHION"><text x="130" y="40" fill="#000" font-size="36" font-family="Georgia,serif" font-weight="bold" text-anchor="middle">RANJFASHION</text></svg>`
);

console.log("done");
