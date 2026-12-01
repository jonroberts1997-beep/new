// Radical Gardening webinar deck builder
// node build.js  ->  Radical-Gardening-Webinar.pptx
const path = require("path");
const NM = process.env.NODE_MODS || "";
const pptxgen = require(path.join(NM, "pptxgenjs"));
const sharp = require(path.join(NM, "sharp"));
const fs = require("fs");
const { A } = require("./art.js");

const W = 13.333, H = 7.5, M = 0.75;
const C = {
  cream: "F5F0E6", paper: "FBF8F1", forest: "2F4A2E", forest2: "3E5F3B", sage: "8FA67A", sageL: "C9D4B5",
  sageXL: "E3E8D6", clay: "B5643C", clayD: "97492A", clayL: "D9A07A", clayXL: "EED2BD", char: "2B2B28", grey: "5C5850", ochre: "C9A23A", video: "34352F",
};
const HF = "Lora", BF = "Lato";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "How to Build a Garden That Feeds Your Family in One Season";
pres.author = "Radical Gardening";
pres.company = "Radical Gardening";
pres.theme = { headFontFace: HF, bodyFontFace: BF };

const BADGE = "assets/badge.png", WORDMARK = "assets/wordmark.png", QR = "assets/qr.png";
const CTA_TEXT = "Join at skool.com/radicalgardening";

function ctaObjs(dark) {
  return [
    { rect: { x: 2.92, y: 6.78, w: 7.5, h: 0.56, fill: { color: dark ? C.cream : C.forest }, rectRadius: 0.28 } },
    { text: { text: CTA_TEXT, options: { x: 2.92, y: 6.78, w: 7.5, h: 0.56, fontFace: BF, fontSize: 28, bold: true, color: dark ? C.forest : C.cream, align: "center", valign: "middle", margin: 0 } } },
  ];
}
const badge = { image: { path: BADGE, x: 12.2, y: 0.32, w: 0.8, h: 0.8 } };
pres.defineSlideMaster({ title: "TITLE", background: { color: C.cream }, objects: [] });
pres.defineSlideMaster({ title: "CONTENT", background: { color: C.cream }, objects: [badge] });
pres.defineSlideMaster({ title: "CONTENT_CTA", background: { color: C.cream }, objects: [badge] });
pres.defineSlideMaster({ title: "DIVIDER", background: { color: C.forest }, objects: [badge] });
pres.defineSlideMaster({ title: "DIVIDER_CTA", background: { color: C.forest }, objects: [badge] });
function fixRect(o) {
  if (o.rect) return { rect: { x: o.rect.x, y: o.rect.y, w: o.rect.w, h: o.rect.h, fill: o.rect.fill } };
  return o;
}

let CTA = false; // flips on at price reveal
const bottom = () => (CTA ? 6.55 : 6.95);
const tasks = [];
let section = null;

function newSlide(kind = "content") {
  const master = kind === "title" ? "TITLE" : kind === "divider" ? (CTA ? "DIVIDER_CTA" : "DIVIDER") : CTA ? "CONTENT_CTA" : "CONTENT";
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (CTA && kind !== "title") {
    // rounded CTA pill drawn on the slide (layouts can't do rounded corners reliably)
    const dark = kind === "divider";
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 2.92, y: 6.78, w: 7.5, h: 0.56, fill: { color: dark ? C.cream : C.forest }, rectRadius: 0.28, line: { color: dark ? C.cream : C.forest }, objectName: "CTA bar" });
    s.addText(CTA_TEXT, { x: 2.92, y: 6.78, w: 7.5, h: 0.56, fontFace: BF, fontSize: 28, bold: true, color: dark ? C.forest : C.cream, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "CTA text" });
  }
  return s;
}
function sec(t) { section = t; pres.addSection({ title: t }); }

// ---------- art rendering ----------
async function artData(name, args = []) {
  const a = A[name](...args);
  const px = 1400;
  const buf = await sharp(Buffer.from(a.svg)).resize({ width: px }).png().toBuffer();
  return { data: "image/png;base64," + buf.toString("base64"), ratio: a.w / a.h };
}
function art(s, name, x, y, w, h, args = [], alignV = "middle") {
  tasks.push(
    artData(name, args).then(({ data, ratio }) => {
      let iw = w, ih = w / ratio;
      if (ih > h) { ih = h; iw = h * ratio; }
      const ix = x + (w - iw) / 2;
      const iy = alignV === "top" ? y : alignV === "bottom" ? y + h - ih : y + (h - ih) / 2;
      s.addImage({ data, x: ix, y: iy, w: iw, h: ih, altText: name, objectName: "Illustration " + name });
    })
  );
}
// NOTE: images are added after text, so make sure art never overlaps text.

// ---------- text helpers ----------
function T(s, text, o) {
  s.addText(text, Object.assign({ fontFace: BF, fontSize: 28, color: C.char, margin: 0, valign: "top", isTextBox: true, fit: "none", paraSpaceAfter: 0 }, o));
}
function title(s, text, o = {}) {
  T(s, text, Object.assign({ x: M, y: 0.4, w: 11.1, h: 1.3, fontFace: HF, fontSize: 44, bold: true, color: C.forest, valign: "middle" }, o));
}
function card(s, x, y, w, h, fill = C.sageXL, line) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, rectRadius: 0.18, line: line ? { color: line, width: 2 } : { color: fill } });
}
function chat(s, text, x, y, w) {
  w = Math.min(11.8, 1.35 + text.length * 0.19);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.72, fill: { color: C.clayXL }, rectRadius: 0.36, line: { color: C.clayXL } });
  art(s, "icChat", x + 0.1, y + 0.06, 0.6, 0.6);
  T(s, text, { x: x + 0.8, y, w: w - 1.0, h: 0.72, bold: true, color: C.clayD, valign: "middle" });
}
function placeholder(s, label, x, y, w, h, sub) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: C.paper }, rectRadius: 0.15, line: { color: C.clay, width: 3, dashType: "dash" } });
  T(s, [{ text: label, options: { bold: true, color: C.clayD, breakLine: !!sub } }, ...(sub ? [{ text: sub, options: { color: C.grey } }] : [])],
    { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: h - 0.4, align: "center", valign: "middle" });
}
function video(s, x, y, w) {
  const h = (w * 9) / 16;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: C.video }, rectRadius: 0.12, line: { color: C.ochre, width: 3, dashType: "dash" }, objectName: "VIDEO CLIP HERE" });
  s.addShape(pres.shapes.OVAL, { x: x + w / 2 - 0.5, y: y + h / 2 - 0.95, w: 1.0, h: 1.0, fill: { color: C.cream } });
  s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: x + w / 2 - 0.17, y: y + h / 2 - 0.73, w: 0.46, h: 0.42, fill: { color: C.video }, rotate: 90 });
  T(s, "VIDEO CLIP HERE", { x, y: y + h / 2 + 0.25, w, h: 0.55, bold: true, color: C.cream, align: "center", valign: "middle" });
  return h;
}
function dot(s, x, y, col = C.forest, d = 0.2) { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: col }, line: { color: col } }); }
const notes = (s, n) => s.addNotes(n.trim());

// ---------- slide types ----------
function statement({ t, sub, artName, args, left = false, notes: n, size = 48, kicker }) {
  const s = newSlide();
  const tx = left ? 5.35 : M, ax = left ? M : 8.2;
  const b = bottom();
  const tr = [{ text: t, options: {} }];
  if (kicker) tr.unshift({ text: kicker, options: { fontFace: BF, fontSize: 28, color: C.clayD, breakLine: true } });
  T(s, tr, { x: tx, y: 0.95, w: 7.2, h: 3.45, fontFace: HF, fontSize: size, bold: true, color: C.forest, valign: "bottom", paraSpaceAfter: 6 });
  if (sub) T(s, sub, { x: tx, y: 4.65, w: 7.2, h: b - 4.65 - 0.1, color: C.char });
  const asz = Math.min(3.7, b - 1.6 - 0.3);
  art(s, artName, ax + (4.4 - asz) / 2, 1.6 + (b - 1.6 - 0.3 - asz) / 2, asz, asz, args || []);
  notes(s, n);
  return s;
}
function mantra({ t, sub, artName = "sprig", notes: n, size = 50 }) {
  const s = newSlide();
  art(s, artName, (W - 4.0) / 2, 0.7, 4.0, 1.95);
  T(s, t, { x: 1.0, y: 2.85, w: W - 2.0, h: 2.35, fontFace: HF, fontSize: size, bold: true, color: C.forest, align: "center", valign: "middle" });
  if (sub) T(s, sub, { x: 1.4, y: 5.35, w: W - 2.8, h: 1.0, color: C.grey, align: "center" });
  notes(s, n);
  return s;
}
function cards({ t, items, notes: n, y0 = 2.05, h, cols, iconSize = 1.1, headSize = 32 }) {
  const s = newSlide();
  title(s, t);
  cols = cols || items.length;
  const rows = Math.ceil(items.length / cols);
  const gap = 0.35, cw = (W - 2 * M - gap * (cols - 1)) / cols;
  const avail = bottom() - y0 - 0.15;
  let ch = h || (avail - gap * (rows - 1)) / rows;
  if (!h && !items.some((it) => it.b) && cols > 2) ch = Math.min(ch, rows > 1 ? 2.1 : 3.3);
  if (!h && rows === 1 && cols <= 2) ch = Math.min(ch, 2.6);
  items.forEach((it, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    const x = M + c * (cw + gap), y = y0 + r * (ch + gap);
    card(s, x, y, cw, ch, it.fill || C.sageXL);
    let ty = y + 0.3;
    if (it.ic && cols > 2) { art(s, it.ic, x + 0.3, y + 0.3, iconSize, iconSize); ty = y + 0.3 + iconSize + 0.2; }
    const tx = it.ic && cols <= 2 ? x + 0.3 + iconSize + 0.3 : x + 0.3;
    if (it.ic && cols <= 2) art(s, it.ic, x + 0.3, y + (ch - iconSize) / 2, iconSize, iconSize);
    const tw = x + cw - 0.3 - tx;
    const runs = [];
    if (it.h) runs.push({ text: it.h, options: { fontFace: HF, fontSize: headSize, bold: true, color: it.hc || C.forest, breakLine: !!it.b } });
    if (it.b) runs.push({ text: it.b, options: { color: C.char } });
    T(s, runs, { x: tx, y: cols <= 2 ? y + 0.2 : ty, w: tw, h: cols <= 2 ? ch - 0.4 : y + ch - ty - 0.2, valign: cols <= 2 ? "middle" : "top", paraSpaceAfter: 6 });
  });
  notes(s, n);
  return s;
}
function stats({ t, tiles, notes: n, ph, y0 = 2.1 }) {
  const s = newSlide();
  title(s, t);
  const areaW = ph ? 6.4 : W - 2 * M;
  const gap = 0.3;
  const vertical = !!ph;
  const b = bottom();
  if (vertical) {
    const th = (b - y0 - 0.15 - gap * (tiles.length - 1)) / tiles.length;
    tiles.forEach((tl, i) => {
      const y = y0 + i * (th + gap);
      card(s, M, y, areaW, th);
      T(s, [{ text: tl.big, options: { fontFace: HF, fontSize: 40, bold: true, color: C.clayD } }], { x: M + 0.3, y, w: 3.3, h: th, valign: "middle" });
      T(s, tl.label, { x: M + 3.7, y, w: areaW - 3.9, h: th, valign: "middle" });
    });
    placeholder(s, ph[0], 7.55, y0, W - M - 7.55, b - y0 - 0.15, ph[1]);
  } else {
    const tw = (areaW - gap * (tiles.length - 1)) / tiles.length;
    const th = Math.min(3.6, b - y0 - 0.3);
    tiles.forEach((tl, i) => {
      const x = M + i * (tw + gap);
      card(s, x, y0 + 0.2, tw, th);
      if (tl.ic) art(s, tl.ic, x + (tw - 1.0) / 2, y0 + 0.45, 1.0, 1.0);
      const top = tl.ic ? y0 + 1.6 : y0 + 0.6;
      T(s, tl.big, { x: x + 0.2, y: top, w: tw - 0.4, h: 0.95, fontFace: HF, fontSize: tl.size || 48, bold: true, color: C.clayD, align: "center", valign: "middle" });
      T(s, tl.label, { x: x + 0.25, y: top + 1.0, w: tw - 0.5, h: y0 + 0.2 + th - (top + 1.0) - 0.15, align: "center" });
    });
  }
  notes(s, n);
  return s;
}
function photos({ t, boxes, notes: n, strip }) {
  const s = newSlide();
  title(s, t);
  const b = bottom() - (strip ? 0.95 : 0.15);
  const gap = 0.4, bw = (W - 2 * M - gap * (boxes.length - 1)) / boxes.length;
  boxes.forEach((bx, i) => placeholder(s, bx[0], M + i * (bw + gap), 2.0, bw, b - 2.0, bx[1]));
  if (strip) T(s, strip, { x: M, y: b + 0.2, w: W - 2 * M, h: 0.6, bold: true, color: C.forest, align: "center", valign: "middle" });
  notes(s, n);
  return s;
}
function quote({ q, name, detail, notes: n, size = 36, vid = true, artName, close }) {
  const s = newSlide();
  const qw = vid ? 6.2 : 11.0;
  T(s, "“", { x: M - 0.05, y: 0.35, w: 1.2, h: 1.3, fontFace: HF, fontSize: 110, bold: true, color: C.ochre });
  T(s, q, { x: M, y: 1.55, w: qw, h: 3.75, fontFace: HF, fontSize: size, italic: true, color: C.forest, valign: "middle" });
  T(s, [{ text: name, options: { bold: true, color: C.clayD, breakLine: !!detail } }, ...(detail ? [{ text: detail, options: { color: C.grey } }] : [])], { x: M, y: 5.45, w: qw, h: 1.0 });
  if (vid) video(s, 7.4, 1.75, 5.2);
  if (close) {
    T(s, "Imagine that was you.", { x: 7.4, y: 4.95, w: 5.2, h: 0.6, fontFace: HF, fontSize: 30, italic: true, color: C.forest, valign: "middle" });
    chat(s, "Type \u201Cyes\u201D", 7.4, 5.7);
  }
  if (artName && !vid) art(s, artName, 9.6, 4.6, 3.0, 2.0);
  notes(s, n);
  return s;
}
function divider({ kicker, t, sub, notes: n, size = 64 }) {
  const s = newSlide("divider");
  if (kicker) T(s, kicker, { x: M, y: 1.55, w: 8.0, h: 0.55, bold: true, color: C.sageL, charSpacing: 1 });
  T(s, t, { x: M, y: 2.15, w: 8.4, h: 2.3, fontFace: HF, fontSize: size, bold: true, color: C.cream, valign: "middle" });
  if (sub) T(s, sub, { x: M, y: 4.6, w: 7.8, h: 1.8, color: C.sageXL });
  art(s, "sprigLight", 9.0, 1.4, 3.6, 4.9);
  notes(s, n);
  return s;
}
function chain({ t, steps, notes: n, artName }) {
  const s = newSlide();
  title(s, t);
  const k = steps.length, gap = 0.55;
  const cw = (W - 2 * M - gap * (k - 1)) / k;
  const y = 2.2, ch = bottom() - y - 0.3;
  steps.forEach((st, i) => {
    const x = M + i * (cw + gap);
    card(s, x, y, cw, ch, i === k - 1 ? C.forest : C.sageXL);
    if (st.ic) art(s, st.ic, x + (cw - 1.2) / 2, y + 0.3, 1.2, 1.2);
    T(s, [{ text: st.h, options: { fontFace: HF, fontSize: 32, bold: true, color: i === k - 1 ? C.cream : C.forest, breakLine: !!st.b } }, ...(st.b ? [{ text: st.b, options: { color: i === k - 1 ? C.sageXL : C.char } }] : [])],
      { x: x + 0.3, y: y + (st.ic ? 1.7 : 0.4), w: cw - 0.6, h: ch - (st.ic ? 1.9 : 0.6), align: "center", paraSpaceAfter: 6 });
    if (i < k - 1) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + cw + 0.08, y: y + ch / 2 - 0.2, w: 0.4, h: 0.4, fill: { color: C.clay }, line: { color: C.clay } });
  });
  notes(s, n);
  return s;
}

// =====================================================================
async function build() {
  // ---------------- WELCOME ----------------
  sec("Welcome");
  {
    const s = newSlide("title");
    s.addImage({ path: BADGE, x: 0.85, y: 1.55, w: 4.1, h: 4.1, altText: "Radical Gardening logo" });
    s.addImage({ path: WORDMARK, x: 5.55, y: 0.75, w: 6.6, h: 6.6 * 591 / 1957, altText: "Radical Gardening wordmark" });
    T(s, "How to Build a Garden That Feeds Your Family in One Season", { x: 5.55, y: 3.0, w: 7.1, h: 2.45, fontFace: HF, fontSize: 46, bold: true, color: C.forest, valign: "middle" });
    T(s, [{ text: "Free live workshop", options: { breakLine: true } }, { text: "Wednesdays, 7 PM ET" }], { x: 5.55, y: 5.6, w: 7.1, h: 1.0, color: C.clayD, bold: true });
    notes(s, "Title slide: How to Build a Garden That Feeds Your Family in One Season. Free live workshop, Wednesdays at 7 PM ET.\n\n(Title on screen while people arrive.)");
  }
  {
    const s = newSlide();
    title(s, "Welcome");
    T(s, "Dozens of gardens and farms. Two years growing all my own vegetables. This year, from scratch:", { x: M, y: 1.65, w: 6.4, h: 1.4, color: C.char });
    const tiles = [["1,200 lbs", "of food"], ["~5 hrs", "of work a week"], ["All year", "it has fed me"]];
    tiles.forEach(([big, lab], i) => {
      const y = 3.45 + i * 1.15;
      card(s, M, y, 6.4, 1.0);
      T(s, big, { x: M + 0.3, y, w: 3.0, h: 1.0, fontFace: HF, fontSize: 40, bold: true, color: C.clayD, valign: "middle" });
      T(s, lab, { x: M + 3.4, y, w: 2.9, h: 1.0, valign: "middle" });
    });
    placeholder(s, "[PHOTO: this year's garden]", 7.55, 1.65, 5.05, 5.1, "Your garden, full season");
    notes(s, "Welcome + Intro\n\nProof: Welcome & I have worked on dozens of gardens and farms studying the best ways to grow your own food and in result have grown all my own vegetables in small scale home gardens for the last 2 years. This year I started from scratch and built this garden that has fed me all year, 1200lbs of food, in about 5 hours of work a week.");
  }
  {
    const s = newSlide();
    title(s, "What we're going to cover");
    const K = [["icPlan", "1. The Plan", "You don't need more. You need a plan."], ["icRoad", "2. The Roadmap", "Four steps, in order, built so you can't mess it up."], ["icFit", "3. The Fit", "Start where you are, with what you have."]];
    K.forEach(([ic, h, b], i) => {
      const y = 1.85 + i * 1.36;
      card(s, M, y, 11.85, 1.18);
      art(s, ic, M + 0.25, y + 0.14, 0.9, 0.9);
      T(s, h, { x: M + 1.4, y, w: 3.9, h: 1.18, fontFace: HF, fontSize: 32, bold: true, color: C.forest, valign: "middle" });
      T(s, b, { x: M + 5.4, y, w: 6.25, h: 1.18, valign: "middle" });
    });
    T(s, "A plan, a roadmap, and a fit for your real life.", { x: M, y: 5.95, w: 11.85, h: 0.75, fontFace: HF, fontSize: 34, italic: true, color: C.clayD, align: "center", valign: "middle" });
    notes(s, "Expectations and the promise.\n\n\"In 90 minutes you'll see the 3 keys to a garden that feeds a family, and the plan I used to turn a weed patch into over 1,200 pounds of food.\"\n\nKey 1: The Plan. You don't need more. You need a plan for the yard you already have. A natural garden, built from a clear plan (the Garden Blueprint), beats more videos, products and hacks.\nKey 2: The Roadmap. Four steps in the right order: Design, Build, Plant, Tend. Each step is set up so it's hard to mess up. The garden is the right size, forgiving when you miss a week or make a mistake, and scheduled so you always know the next move.\nKey 3: Start Where You Are, With What You Have. You don't need more time, more space or more money. Your garden fits the time, space, soil and budget you have right now.\n\nOne line to say it all: \"A plan, a roadmap, and a fit for your real life.\"");
  }
  cards({ t: "What you get tonight", cols: 2, items: [
    { ic: "icRoad", h: "If it's a fit", b: "At the end: how to work with me." },
    { ic: "icPlan", h: "Either way", b: "You still leave with a solid plan." }],
    notes: "Say what tonight is. \"At the end I'll show you how to work with me if it's a fit. If it isn't, you still leave with a solid plan.\"" });
  {
    const s = statement({ t: "Give me the next hour. No other tabs.", sub: " ", artName: "clock",
      notes: "Ask for the commitment. \"Give me the next hour with no other tabs and full attention. Type 'fair' if that works for you.\"" });
    chat(s, "Type “fair” in the chat", M, 4.75, 6.2);
  }
  {
    const s = newSlide();
    title(s, "Live-only bonus: stay to the end");
    card(s, M, 2.05, 5.75, 3.4); card(s, M + 6.05, 2.05, 5.75, 3.4);
    art(s, "icWorkbook", M + 0.35, 2.35, 1.3, 1.3); art(s, "icChat", M + 6.4, 2.35, 1.3, 1.3);
    T(s, [{ text: "The workbook", options: { fontFace: HF, fontSize: 32, bold: true, color: C.forest, breakLine: true } }, { text: "The whole process, written out" }], { x: M + 0.35, y: 3.85, w: 5.0, h: 1.45 });
    T(s, [{ text: "Live Q&A with me", options: { fontFace: HF, fontSize: 32, bold: true, color: C.forest, breakLine: true } }, { text: "Bring your questions" }], { x: M + 6.4, y: 3.85, w: 5.0, h: 1.45 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.8, w: 5.2, h: 0.8, fill: { color: C.clay }, rectRadius: 0.4, line: { color: C.clay } });
    T(s, "Not on the replay", { x: M, y: 5.8, w: 5.2, h: 0.8, bold: true, color: C.paper, align: "center", valign: "middle" });
    notes(s, "Live-only bonus. \"Stay to the end and you'll get the workbook that outlines this whole process and a live Q&A with me. The replay won't have either.\"");
  }
  {
    const s = newSlide();
    title(s, "Where are you starting?");
    const opts = [["1", "Starting from scratch"], ["2", "Tried and got stuck"], ["3", "Already grow, want to improve"]];
    const cw = 3.7;
    opts.forEach(([n, txt], i) => {
      const x = M + i * (cw + 0.35);
      card(s, x, 2.0, cw, 3.45);
      s.addShape(pres.shapes.OVAL, { x: x + (cw - 1.3) / 2, y: 2.3, w: 1.3, h: 1.3, fill: { color: C.forest } });
      T(s, n, { x: x + (cw - 1.3) / 2, y: 2.3, w: 1.3, h: 1.3, fontFace: HF, fontSize: 54, bold: true, color: C.cream, align: "center", valign: "middle" });
      T(s, txt, { x: x + 0.3, y: 3.8, w: cw - 0.6, h: 1.5, fontFace: HF, fontSize: 32, bold: true, color: C.forest, align: "center" });
    });
    chat(s, "Type 1, 2 or 3 in the chat", M, 5.85, 6.4);
    notes(s, "Poll. \"Type 1 if you're just starting from scratch, 2 if you've tried and got stuck, 3 if you already grow and want to improve.\" Read a few answers aloud, then tell each group what they'll get tonight.");
  }

  // ---------------- ORIGIN STORY ----------------
  sec("Origin story");
  divider({ kicker: "", size: 50, t: "The Path to a Garden That Feeds Your Family", sub: "How it all started",
    notes: `Bridge. "To show you why I believe in this so much, I need to tell you how it started."

Origin story: the epiphany bridge (0:05 to 0:17, 12 minutes)
This story has one job: make them feel why you believe the Big Domino. Russell's rule is emotion first. Go back to when you were a normal person, before you were obsessed, and tell the moment that changed you. Leave out the technical talk. Some people will be ready to buy by the end of this story alone. They need to see themselves in this story

The big domino: A natural garden that feeds itself, built from a plan, is the key to food you trust and health. The Garden Blueprint is how you get it.
A natural kitchen garden, built from a plan for your own yard, is the key to food you trust and a healthy life / family that feels secure, and it's only available through a clear system with someone guiding you: the Garden Blueprint."
First-person version (what they say to themselves)
"A natural kitchen garden, built from a plan for my own yard, is the key to growing food I trust and a healthy life + feeling secure, and the garden Blueprint with a guide is the way to get there."` });
  statement({ t: "Where I started", sub: "Suburbs north of Chicago. McDonald's, mac and cheese, hot dogs. Nobody in my family grew anything. First in my family to go to college.", artName: "house", size: 48,
    notes: "Normal human. I grew up in the suburbs north of Chicago. Nobody in my family grew anything. I grew up on McDonald's, mac and cheese and hot dogs. I was the first person in my family to go to college, and I was always a little bit of a black sheep." });
  statement({ t: "A handful of soil changed everything", sub: "A tomato wrapped in plastic, traveling 3,000 miles to me. I couldn't trust what I was eating. What's the solution?", artName: "handSoil", left: true, size: 44,
    notes: `The awareness. At school, I met the campus garden coordinator. He walked me out to the garden, knelt down, and put a handful of soil in my hand. Then he told me what we're doing to it. How the food system destroys the soil, how much energy it burns, and how a tomato ends up wrapped in plastic after traveling 3,000 miles to get to me.
And I felt sick.
Every time I walked into a grocery store, I felt like I was part of the problem. I couldn't trust what I was putting in my body. I felt overwhelmed and a little helpless with this huge system that has so much power over me\u2026
That lit a fire in me, and one question: what's the solution?

The journey.
I decided that if I couldn't trust the food system, I had to take my power back and learn to grow food myself. In a way that works with the earth and with our health. That became my mission. I saw the challenge and the ultimate solution.` });
  cards({ t: "Then I hit the wall", cols: 2, headSize: 30, items: [
    { ic: "wilted", h: "A complete failure", b: "Mom's backyard. Nothing grew." },
    { ic: "screens", h: "Videos disagreed", b: "More learning, more confusion." },
    { ic: "chaos", h: "Hit or miss", b: "Some weeks a harvest, some nothing." },
    { ic: "weeds", h: "Left it to weeds", b: "Maybe I wasn't cut out for it." }],
    notes: `The wall. I went home for summer break and started a garden in my mom's backyard. It was a complete failure. Nothing grew. The plants were stunted. And I felt like I was letting myself down.
So I did what everyone does. I watched the videos. I read the books. I tried what worked for one person, then the opposite thing a different person swore by. Every video had a different answer, and the more I learned, the more confused I got.
I didn't know where to start, so I'd start something new. A new random bed and throw some seeds in hoping for the best. A new method. Tilling, fertilizer, more products. Some weeks I'd get a small harvest, and some weeks I'd have nothing. I never knew which it would be.

It was honestly a frustrating place to be. I thought maybe I just wasn't cut out for it. All that time and money, and I still wasn't feeding myself. I remember looking over the garden wondering what went wrong, and then I just let it go to weeds and abandoned it because I didn't know the next step.` });
  chain({ t: "Years of learning", steps: [
    { ic: "icPin", h: "Campus garden", b: "Years under my mentor" }, { ic: "icRoad", h: "Farms", b: "In many states" }, { ic: "icHome", h: "Asheville", b: "Moving to a farm" }],
    notes: "The Journey Cont. After that season I quickly saw I could spend literally years trying to figure this out and still might not have success. So I went and studied under that mentor at the campus garden for years, and then worked on farms in many states learning the best systems for organic gardening and farming.\n\nThat journey took me to moving to a farm in Asheville." });
  {
    const s = newSlide();
    title(s, "Sound familiar?");
    const qs = ["\u201CI don't think I can do this.\u201D", "\u201CI need more time.\u201D", "\u201CI need more space.\u201D", "\u201CI don't know where to start.\u201D"];
    qs.forEach((q, i) => {
      const x = M + (i % 2) * 6.05, y = 2.0 + Math.floor(i / 2) * 2.35;
      s.addShape(pres.shapes.WEDGE_ROUND_RECT_CALLOUT || "wedgeRoundRectCallout", { x, y, w: 5.6, h: 1.75, fill: { color: i % 3 === 0 ? C.sageXL : C.clayXL }, line: { color: i % 3 === 0 ? C.sageXL : C.clayXL } });
      T(s, q, { x: x + 0.3, y, w: 5.0, h: 1.75, fontFace: HF, fontSize: 32, italic: true, color: C.forest, valign: "middle", align: "center" });
    });
    notes(s, "The epiphany.\n\nFriends started asking me to help them start gardens at their homes. And I noticed something. Everyone had the same thoughts I'd had when I started.\n\"I don't think I can do this.\"\n\"I need more time.\"\n\"I need more space.\"\n\"I don't know where to start.\"");
  }
  statement({ t: "I didn't need more. I needed to start with what I had.", sub: "You don't need a homestead. You need a clear system, in the right order, rooted in nature, built around your life.", artName: "frontLawn", left: true, size: 40,
    notes: `One day I was standing in a friend's front lawn, planning their garden. And it hit me.
Not everyone needs to buy land. Not everyone needs to work on a farm. You don't need a homestead.
I'd spent years believing I needed more. More videos. More tilling and fertilizer. More space. More time. More money. I thought I'd have to buy a farm and quit my job to achieve this goal.
I didn't need more. I needed to start with what I had. And so did my friend. It was never another tip or hack. It was a clear system, in the right order, rooted in nature, built around my life, my goals and my space. And a regular lawn can grow an insane amount of food.` });
  {
    const s = newSlide();
    title(s, "So I set out to prove it: the 50 by 50");
    art(s, "plot", M, 2.0, 3.9, 4.5);
    card(s, 5.0, 2.0, 3.55, 4.5); card(s, 8.85, 2.0, 3.75, 4.5, C.forest);
    T(s, [{ text: "Year 1", options: { fontFace: HF, fontSize: 36, bold: true, color: C.clayD, breakLine: true } }, { text: "Okay. Hard lesson: way too much compost." }], { x: 5.3, y: 2.3, w: 3.0, h: 3.9, paraSpaceAfter: 10 });
    T(s, [{ text: "Year 2", options: { fontFace: HF, fontSize: 36, bold: true, color: C.cream, breakLine: true } }, { text: "Fixed it. Grew most of my own produce.", options: { color: C.cream } }], { x: 9.15, y: 2.3, w: 3.2, h: 3.9, paraSpaceAfter: 10 });
    notes(s, "The plan..proof. So I made it my goal to prove it. That small gardens, easy to manage, can grow the healthiest food there is, regenerate the soil, and fit into a real life.\nI started with a 50 by 50 foot plot. The first year was okay, and I learned a hard lesson: you can over-fertilize and there was way too much compost added to the garden. The next year I fixed it. I grew most of my own produce for the year, and I was eating meals where I'd grown every ingredient. Crazy.");
  }
  stats({ t: "Then I moved, and started from scratch", tiles: [
    { ic: "icSpace", big: "40 \u00D7 40", label: "feet of plain grass", size: 44 }, { ic: "coin", big: "< $500", label: "to build", size: 44 },
    { ic: "clock", big: "5\u20138 hrs", label: "a week", size: 44 }, { ic: "icBasket", big: "1,200+", label: "lbs in the first season", size: 44 }],
    notes: "Then I moved, and I put the whole system to the test from scratch.\nA 40 by 40 foot patch of plain grass. Under $500. About 5 to 8 hours a week. Natural methods only.\nIt grew over 1,200 pounds of food. In its first season, it grew more than I'd grown in the last two years. And I did it while working full time and teaching others the same thing." });
  photos({ t: "Before and after", boxes: [["[BEFORE PHOTO]", "Plain grass"], ["[AFTER PHOTO]", "Full garden"]], notes: "[Before and after photos.]" });
  cards({ t: "Now I know exactly what to do. I see that life for you.", cols: 2, headSize: 30, items: [
    { ic: "icBasket", h: "A backyard that feeds your family" }, { ic: "icKid", h: "Kids who know where food comes from" },
    { ic: "icNeighbors", h: "Neighbors asking what you're doing" }, { ic: "growUp", h: "A system that gets easier every year" }],
    notes: "The transformation. Now I walk outside and I know exactly what to do. My food comes from my yard. I know where it came from. I feel calm, capable, and secure.\nAnd I see that same life for you: a backyard that feeds your family, kids who know where their food comes from, neighbors asking what you're doing, and a system that gets easier every year.\nSomebody walked me out to a garden and put soil in my hand, and it changed my life. I want to be that for you." });
  mantra({ t: "A natural garden at home is the key to food you trust, good health and peace of mind.", sub: "The step-by-step Garden Blueprint is how you build it.", artName: "blueprint", size: 38,
    notes: "The Big Domino, on a slide, said plainly.\n\n\"A natural garden at home is the key to food you trust, good health and peace of mind.\"\n\"And the step by step Garden Blueprint is how you build it.\"" });

  // ---------------- KEY 1 ----------------
  sec("Key 1: The Garden Blueprint");
  divider({ kicker: "KEY 1", t: "The Garden Blueprint", sub: "How to turn a plain lawn into a kitchen garden that feeds your family",
    notes: `Secret 1: the Vehicle (0:17 to 0:31, 14 minutes)
Framework name: The Garden Blueprint. Headline: How to turn a plain lawn into a kitchen garden that feeds your family, (The what)

PRESENTER NOTES (no slide):
The belief to break: "The fastest way to a garden that feeds my family is more: more videos, soil, beds, plants, time or space." The belief to install: The fastest way is a plan built for my yard, in the right order, on a garden that builds itself.
Remember what the vehicle is. It is not your program. It is the road: a natural kitchen garden built from a plan, instead of random tips, more products, or a giant homestead. Your program is the best way to travel that road, and that comes later.` });
  statement({ t: "I thought the answer was more", sub: "More compost. More fertilizer. More tools, videos, beds.", artName: "pile",
    notes: "1. Story (about 2 minutes): how you learned it.\nWhen I started gardening, I thought the answer was more. More compost. More fertilizer. More tools, more videos, more beds. Every time something went wrong, I added something." });
  statement({ t: "An old-growth forest", kicker: "Olympic National Park", sub: "Nobody tilled it. Nobody bought a bag. Richer every year.", artName: "forest", left: true,
    notes: "For years I worked on farms in different states, and every place had different soil and a different climate. I kept starting over. And I kept noticing the same thing.\nThis experience actually happened to me standing in an old growth forest in olympic national park. I saw that\nNobody tilled it. Nobody bought a bag of anything. And it got richer every year." });
  cards({ t: "Nature doesn't add more", cols: 3, iconSize: 1.4, items: [
    { ic: "cover", h: "It covers the soil" }, { ic: "feed", h: "It feeds the soil" }, { ic: "life", h: "It lets life do the work" }],
    notes: "That's when it hit me. Nature isn't trying to add more. It covers the soil, it feeds the soil, and it lets life do the work. It's abundant because it follows a pattern, and is smart. not because someone is pushing it." });
  mantra({ t: "Less, done right, beat more.", sub: "Year one on the 50 by 50: too much compost hurt the garden.", artName: "feed",
    notes: "I had proof of this in my own garden. My first year on the 50 by 50, I added way too much compost, because I thought more would be better. It wasn't. It hurt the garden. Less, done right, beat more." });
  {
    const s = newSlide();
    title(s, "A new question");
    card(s, M, 2.1, 5.6, 3.9, "ECE7DC"); card(s, 7.0, 2.1, 5.6, 3.9, C.forest);
    art(s, "icNo", M + 0.35, 2.4, 1.1, 1.1); art(s, "icYes", 7.35, 2.4, 1.1, 1.1);
    T(s, [{ text: "Stopped asking", options: { color: C.grey, breakLine: true } }, { text: "“What else do I add?”", options: { fontFace: HF, fontSize: 36, bold: true, color: C.grey } }], { x: M + 0.35, y: 3.75, w: 5.0, h: 2.0 });
    T(s, [{ text: "Started asking", options: { color: C.sageXL, breakLine: true } }, { text: "“What would nature do?”", options: { fontFace: HF, fontSize: 36, bold: true, color: C.cream } }], { x: 7.35, y: 3.75, w: 5.0, h: 2.0 });
    notes(s, "So I stopped asking, 'What else do I add?' and started asking, 'What would nature do?'");
  }
  chain({ t: "One pattern. It worked in every yard.", steps: [
    { ic: "icPlan", h: "A plan" }, { ic: "icSoil", h: "Living soil" }, { ic: "icLeafDesign", h: "A natural system" }],
    notes: "Then I started gardens from scratch, over and over, in different places and different soil. And every time, I used the same pattern: a plan, living soil, and a natural system. It worked in every yard. That pattern became my process.\nThat's what I'm going to show you tonight." });

  // Old way vs new way chart (2 slides)
  const rows = [
    ["Information", "Random tips that contradict each other", "One clear plan built for your land"],
    ["Layout", "Beds wherever, bare soil between rows", "Wide permanent beds, never stepped on"],
    ["Soil", "Tilled, bagged, rebought each spring", "Living soil, better every year"],
    ["Season", "Plant in spring, one harvest, done", "Year-round rhythm, food every month"],
    ["Pests", "Spray after the damage is done", "Healthy soil and a weekly check"],
    ["Year over year", "Start over every spring", "Builds on itself, gets easier"],
    ["Help", "Afraid to ask, guessing alone", "Ask anything, get answers"],
  ];
  const fullRows = `Information: Old way: Random tips and videos that contradict each other. New way: One clear plan built for your land.
Layout: Old way: Beds wherever there's room, or long rows with bare soil between. New way: Wide permanent beds that never get stepped on.
Soil: Old way: Tilled, bagged, and rebought each spring. New way: Living soil that gets better every year.
Season: Old way: Plant in spring, a big summer harvest, then done. New way: A year-round rhythm: your own seeds, planting in waves on a calendar, something ready every month.
Pests: Old way: Spray after the damage is done. New way: Healthy soil and plants, and a quick weekly check, so problems stay small.
Year over year: Old way: Start over every spring. New way: It builds on itself and gets easier.
Help: Old way: Afraid to ask, guessing alone. New way: Ask anything, and get answers when you need them.`.split("\n");
  [[0, 4], [4, 7]].forEach(([a, b], pi) => {
    const s = newSlide();
    title(s, pi === 0 ? "Old way vs new way" : "Old way vs new way, continued");
    const x0 = M, c0 = 2.55, c1 = 4.45, c2 = 4.45, g = 0.15;
    const hy = 1.85, hh = 0.62;
    T(s, "Old way: more", { x: x0 + c0 + g, y: hy, w: c1, h: hh, bold: true, color: C.grey, align: "center", valign: "middle" });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0 + c0 + c1 + 2 * g, y: hy, w: c2, h: hh, fill: { color: C.forest }, rectRadius: 0.12, line: { color: C.forest } });
    T(s, "New way: natural garden", { x: x0 + c0 + c1 + 2 * g, y: hy, w: c2, h: hh, bold: true, color: C.cream, align: "center", valign: "middle" });
    const rh = 1.0, rg = 0.14;
    rows.slice(a, b).forEach((r, i) => {
      const y = hy + hh + 0.18 + i * (rh + rg);
      T(s, r[0], { x: x0, y, w: c0, h: rh, fontFace: HF, fontSize: 30, bold: true, color: C.forest, valign: "middle" });
      card(s, x0 + c0 + g, y, c1, rh, "ECE7DC");
      T(s, r[1], { x: x0 + c0 + g + 0.2, y, w: c1 - 0.4, h: rh, color: C.grey, valign: "middle" });
      card(s, x0 + c0 + c1 + 2 * g, y, c2, rh, C.sageXL);
      T(s, r[2], { x: x0 + c0 + c1 + 2 * g + 0.2, y, w: c2 - 0.4, h: rh, color: C.char, bold: true, valign: "middle" });
    });
    notes(s, (pi === 0 ? "Header above the table:\n2. Strategy (about 8 minutes): show the whole picture\nStart with the old way against the new way.\n\nOld way: more | New way: natural garden system\n\n" : "") + fullRows.slice(a, b).join("\n"));
  });
  statement({ t: "Fix the hole, not the water", sub: "The hole is not having a plan.", artName: "bucket",
    notes: "Then the bucket with a hole: pouring more water in does not fix a bucket. Fixing the hole does. The hole is not having a plan. Can use these description below to expand on the old way" });
  statement({ t: "If more stuff were the answer, it would have worked by now.", artName: "bags", left: true, size: 44,
    notes: "\"How many times have you bought a new bag of soil, a new fertilizer, a new product that was supposed to fix it? If more stuff were the answer, the stuff would have worked by now.\"" });
  statement({ t: "The best gardens: full-time jobs and a plan", sub: "Not the people with the most free time.", artName: "clockJob",
    notes: "Time (optional, only if you want a third):\n\"The people with the most free time aren't the ones with the best gardens. Some of the best ones I've seen belong to people with full-time jobs and a plan.\"" });
  statement({ t: "Hundreds of videos. The worst garden.", sub: "If more information were the answer, I'd have had the best garden in the country.", artName: "screens", left: true,
    notes: "Videos (your story): \"I watched hundreds of gardening videos. Every one had a different answer, and the more I watched, the more confused I got. If more information were the answer, I'd have had the best garden in the country. I had the worst.\"" });
  statement({ t: "Nobody feeds a forest", sub: "Regenerative: it gets better every year, instead of wearing out.", artName: "forestSmall", size: 52,
    notes: "What this creates is the system: It is a natural garden that feeds itself year after year. Here's what I mean by a natural garden. It works like a forest. Nobody feeds a forest, and it gets richer every year. We build a small version of that in your yard. That's what 'regenerative' means: it gets better every year, instead of wearing out." });
  {
    const s = newSlide();
    title(s, "The natural garden system");
    const y = 1.8, h = 4.0;
    card(s, M, y, 2.95, h); card(s, 9.4, y, 3.2, h, C.forest);
    T(s, [{ text: "In", options: { fontFace: HF, fontSize: 34, bold: true, color: C.clayD, breakLine: true } }, { text: "Seeds", options: { breakLine: true } }, { text: "Compost and mulch", options: { breakLine: true } }, { text: "Pollinator plants" }], { x: M + 0.25, y: y + 0.2, w: 2.5, h: h - 0.4, paraSpaceAfter: 8 });
    T(s, [{ text: "Out", options: { fontFace: HF, fontSize: 34, bold: true, color: C.ochre, breakLine: true } }, ...["Food", "Living soil", "Healthy ecosystem", "Confidence", "Connection", "Life itself"].map((t, i, arr) => ({ text: t, options: { color: C.cream, breakLine: i < arr.length - 1 } }))], { x: 9.65, y: y + 0.15, w: 2.85, h: h - 0.25, paraSpaceAfter: 0, lineSpacingMultiple: 0.92 });
    art(s, "gardenCenter", 4.1, y, 4.9, 3.1);
    T(s, "Beds, paths, water, compost, trellis, hoop beds, tools", { x: 4.0, y: y + 3.1, w: 5.1, h: 0.9, fontSize: 28, bold: true, color: C.forest, align: "center", valign: "middle" });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 3.74, y: y + 1.35, w: 0.32, h: 0.45, fill: { color: C.clay }, line: { color: C.clay } });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 9.04, y: y + 1.35, w: 0.32, h: 0.45, fill: { color: C.clay }, line: { color: C.clay } });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 6.05, w: 11.85, h: 0.75, fill: { color: C.clayXL }, rectRadius: 0.37, line: { color: C.clayXL } });
    T(s, "↺  The loop: scraps and spent crops go back to compost", { x: M, y: 6.05, w: 11.85, h: 0.75, bold: true, color: C.clayD, align: "center", valign: "middle" });
    notes(s, "The natural garden system. This is the vehicle. One slide\nIn: seeds, compost and mulch, pollinator plants.\nThe garden: beds, paths, water, compost, trellis, hoop beds, tool storage\nOut: food, living soil, a healthy ecosystem, confidence, connection, life itself\nThe loop: scraps and spent crops go back to compost, so it feeds itself.\nSay: \"A natural garden is a small ecosystem. You feed it, it feeds you, and every season it needs less from you.\"");
  }
  const why = [
    ["Less work, every year", "Mulched, living soil stays covered: water less, pull fewer weeds.", "clock",
      "Three reasons this vehicle is the best one:\nLess work, every year. Mulched, living soil stays covered, so you water less and pull fewer weeds. Say: \"In my 40 by 40, I spend about 5 to 8 hours a week, and most of that is harvesting and planting, not hauling water or fighting weeds.\""],
    ["Costs less every year", "Built for under $500. Year two: just some seeds.", "coin",
      "Costs less every year. \"I built the 40 by 40 for under $500. Now I don't buy bagged soil or fertilizer. My compost and mulch make it.\" Nothing in year two besides some seeds"],
    ["Gets better and easier every year", "The soil keeps improving, so the garden needs less from me.", "growUp",
      "Gets better and easier every year. \"The first year was the hardest, and I made a mistake. I added too much compost. The second year I fixed it, and I grew most of my own produce. The soil keeps improving, so the garden needs less from me each season.\""],
    ["More nutritious food you trust", "No synthetic sprays. Picked and eaten the same day.", "heartCarrot",
      "More nutritious Food you trust: \"I know exactly what went into it. No synthetic sprays, and I know where it came from. It's picked and eaten the same day.\"\n\nSupporting points (for the talking, not the slide)\nMore resilient to weather: \"Covered, living soil holds water longer in a dry spell and drains better in heavy rain. [Add a real example from your garden, such as a hot dry stretch or a big storm and what happened.] A bare tilled bed can't do that.\"\nThe ecosystem improves: \"Every year there are more pollinators and more soil life. [outline note unfinished]"],
  ];
  why.forEach(([h, b, ic, n], i) => statement({ kicker: `WHY A NATURAL GARDEN  ·  ${i + 1} OF 4`, t: h, sub: b, artName: ic, left: i % 2 === 1, notes: n }));

  photos({ t: "My 40 by 40", boxes: [["[BEFORE PHOTO]", "Plain grass"], ["[AFTER PHOTO]", "The garden"]], strip: "Under $500  ·  1,200+ lbs of food  ·  5–8 hours a week",
    notes: "4. Proof (about 3 minutes)\n\nStep 1: Your own garden (about 45 seconds).\n\"Here's my 40 by 40. Plain grass. Under $500. Over 1,200 pounds of food, on about 5 to 8 hours a week.\"\nSlides: before and after photos, then the harvest log." });
  stats({ t: "5,000 servings so far this year", ph: ["[HARVEST LOG]", "Screenshot or photo"], tiles: [
    { big: "1,200+", label: "pounds of food" }, { big: "5,000", label: "servings of vegetables" }, { big: "Family of 4", label: "covered for most of a year" }],
    notes: "This is 5000 Servings of vegetables so far throughout the year\n\"Enough fresh produce to cover a family of four's daily servings for most of a year.\"" });
  statement({ t: "Josh: 60+ years of gardening", sub: "Washington. California. 35 years near Monterey Bay. Lately: “dismal.”", artName: "wilted",
    notes: "Step 2: Josh (about 90 seconds).\nSet it up: \"Josh has gardened for more than 60 years. Washington, California, 35 years near Monterey Bay. If anyone should have this figured out, it's him. But for the last two or three years, his vegetable garden was, in his words, dismal.\"" });
  quote({ q: "Everybody you go to at different nurseries would all have a different answer, and I didn't know where to go.", name: "Josh", detail: "Weeds, plants not thriving, small tomatoes", vid: false, artName: "weeds",
    notes: "Then tell the problem in his words, so they see their own situation:\n\"Everybody you go to at different nurseries would all have a different answer, and I didn't know where to go.\"\nWeeds he couldn't keep up with, plants that weren't thriving, tomatoes that stayed small." });
  {
    const s = newSlide();
    title(s, "Not more. A system.");
    art(s, "layers", M, 1.95, 5.4, 4.1);
    const L = [["No tilling", C.sageXL], ["Cardboard and twigs down", C.sageXL], ["Then compost", C.sageXL], ["4 small raised beds, 4 ft × 1 ft", C.forest]];
    L.forEach(([t, f], i) => {
      const y = 1.95 + i * 1.12;
      card(s, 6.6, y, 6.0, 0.92, f);
      T(s, t, { x: 6.9, y, w: 5.5, h: 0.92, bold: true, color: f === C.forest ? C.cream : C.forest, valign: "middle" });
    });
    notes(s, "Then the turn: \"He tried something different. Not more. A system. No tilling. Cardboard and twigs down, then compost. Four small raised beds, 4 feet long and 1 foot wide (about 1.2 m by 0.3 m).\"");
  }
  quote({ q: "Hands down a difference from within the first month.", name: "Josh", detail: "“A harvest with squash in five weeks, that's incredible.”", size: 40,
    notes: "Then the result, in his words (play 30 to 40 seconds of the clip):\n\"Hands down a difference from within the first month.\"\n\"The plants were already spilling out of the raised beds and had fruit.\"\n\"A harvest with squash in five weeks, that's incredible.\"\n\"It's night and day. Those plants are huge already.\"" });
  mantra({ t: "“How simple it was.”", sub: "What surprised a 60-year gardener most. The missing piece was a system.", artName: "stepPlant", size: 54,
    notes: "What surprised him most: \"How simple it was.\"\nFinish: \"That's a 60-year gardener. Not a beginner. The missing piece was never more experience. It was a system.\"" });
  mantra({ t: "A plan beats more of anything.", sub: "Two gardeners. Two different states. Same lesson.", artName: "blueprint",
    notes: "Step 3: Tie it together (about 30 seconds).\n\"Same lesson, two different gardeners, two different states. A plan beats more of anything.\"" });
  {
    const s = statement({ t: "Does it make sense that the missing piece has been a plan?", sub: " ", artName: "icPlan", size: 44,
      notes: "Trial close: Buy NOW \"Are you getting this? \"Does it make sense that the missing piece has been a plan? \"Type yes in the chat\"" });
    chat(s, "Type “yes” in the chat", M, 4.75, 6.2);
  }

  // ---------------- KEY 2 ----------------
  sec("Key 2: The Garden Roadmap");
  divider({ kicker: "KEY 2", t: "The Garden Roadmap", sub: "How to grow a garden you can actually keep up, even if you've never had a green thumb",
    notes: `Secret 2: Internal belief (0:31 to 0:45, 14 minutes)
Framework name: The Garden Roadmap ; 4-simple Steps Headline: How to grow a garden you can actually keep up, even if you've never had a green thumb.
Belief to break: "I'm not a garden person. I'll mess it up. I can't stick with it."
Belief to install: "I don't need talent. I need a process that is easy to follow and hard to mess up."

So now you have an idea of what we are actually creating together. And here are the steps to building it so that it is so simple your kids could do it!` });
  statement({ t: "Paint colors before the foundation?", sub: "Friends asked what to plant before anything else.", artName: "houseFrame",
    notes: "1. Story (3 minutes): how I created the process\nAfter I figured out that nature doesn't need more, I had a new problem. I knew what I believed, but I didn't have a way to show others. I just had it in my head.\nFriends kept asking me for help. So I'd walk into their yards, and they would immediately ask me what crops to plant or where to get seeds. Thats like asking your home builder what color they are going to paint the walls when they haven't even laid out the foundation." });
  statement({ t: "Right things, wrong order", sub: "Nobody had told them the order.", artName: "stones", left: true,
    notes: "Then I started to notice something. When I helped a friend with one piece, they'd get stuck on the next. They'd build a great bed in the wrong spot. Or they'd build the soil and then plant everything in one weekend and drown in tomatoes in August, or run out of food in June.\nI realized the problem wasn't that they didn't try hard enough. They were doing the right things in the wrong order. Nobody had told them the order." });
  statement({ t: "Not tips. Steps.", sub: "Everything I do to start a garden from scratch, in order.", artName: "notepad", size: 56,
    notes: "So I sat down and wrote out everything I do when I start a garden from scratch, in the order I do it. Not tips. Steps. I quickly wrote everything down on a notepad\nI was surprised. It all boiled down to four steps. A simple roadmap. Design it. Build the soil. Plant it. Tend it. Every garden I'd done in every state followed the same four steps. The only thing that changed was the yard." });

  const STEPS = [["Design", "Right size", "stepDesign"], ["Build", "Forgiving", "stepBuild"], ["Plant", "Scheduled", "stepPlant"], ["Tend", "Weekly rhythm", "stepTend"]];
  function roadmap(s, y, size, active) {
    const span = W - 2 * M, step = span / 4;
    s.addShape(pres.shapes.LINE, { x: M + step / 2, y: y + size / 2, w: step * 3, h: 0, line: { color: C.sageL, width: 10, dashType: "solid" } });
    STEPS.forEach(([n, k, ic], i) => {
      const cx = M + step * i + step / 2;
      const on = active === undefined || active === i;
      s.addShape(pres.shapes.OVAL, { x: cx - size / 2 - 0.08, y: y - 0.08, w: size + 0.16, h: size + 0.16, fill: { color: on ? C.forest : C.cream }, line: { color: on ? C.forest : C.sageL, width: 3 } });
      art(s, ic, cx - size / 2, y, size, size);
      if (active === undefined) {
        T(s, `${i + 1}. ${n}`, { x: cx - step / 2, y: y + size + 0.25, w: step, h: 0.7, fontFace: HF, fontSize: 36, bold: true, color: C.forest, align: "center" });
        T(s, k, { x: cx - step / 2, y: y + size + 0.95, w: step, h: 0.6, color: C.clayD, bold: true, align: "center" });
      } else {
        T(s, n, { x: cx - step / 2, y: y + size + 0.12, w: step, h: 0.5, bold: true, color: on ? C.forest : "8C877C", align: "center" });
      }
    });
  }
  {
    const s = newSlide();
    title(s, "The Garden Roadmap: 4 simple steps");
    roadmap(s, 2.2, 2.1);
    notes(s, "Then I put it to the test and have gotten crazy results and been teaching dozens of others how to do the same thing.\nUnder $500. About 5 to 8 hours a week. Over 1,200 pounds of food.\nThat's how the Garden Roadmap was born. Not from a theory. From writing down what actually worked, in order, and testing it. Now lets get into each step and what makes it really hard to fail following this plan\n\n2. Strategy (6 minutes): the roadmap, and why each step makes failure unlikely\nShow one slide per step. For each: the job, the belief it breaks, and why. No how-to.");
  }
  const stepSlides = [
    { t: "Step 1: Design. Right size, right spot.", belief: "“I don't know where to start.”", smash: "Its job: pick the right size for your garden, in the right location, from the start.", chatT: "Type: hours a week you really have",
      n: "Step 1: Design (Right Size)\nName and job: \"Step one is Design. Its job is to pick the right size for your garden and pick it in the right location to begin with.\nBelief: \"If you're thinking, 'I can't stick with this,' or I don't know where to start\nSmash: \"A garden fails when it's bigger than your life. Design sizes it to the hours you really have. A small garden you keep beats a big one you quit. And you're not behind. Fall and winter are design season, so starting now means you're on time with steps. This is where you start.\nChat prompt \"Type how many hours a week you really have for a garden. Just an estimate..\nCheck: Would that save you a season?" },
    { t: "Step 2: Build. Living soil, set up once.", belief: "“I'll mess it up.”", smash: "It's forgiving. A mistake doesn't wreck the garden.", chatT: "Type: one thing you'd want in your garden",
      n: "Step 2: Build (Forgiving)\nName and job: \"Step two is Build. Its job is to build living soil right where you'll grow, and set up your beds and infrastructure once.\"\nBelief: \"If you're thinking, 'I'll mess it up,' or 'I already failed once'...\" I cant do it\nSmash: \"Once you understand the process, this is so simple I have literally taught kids at school gardens how to do this. The way we build this is that it's forgiving. Mulch, living soil a mistake does not wreck the garden\nChat prompt: Type one thing you'd want in your garden. A bed, a seating area, a compost pile, trellises, etc.\nCheck: Thumbs up if you felt that?" },
    { t: "Step 3: Plant. What, when and where.", belief: "“I'll start strong, then fizzle.”", smash: "Not a character flaw. A memory problem. The plan tells you when.", chatT: "Type: the vegetable you'd love to pick",
      n: "Step 3: Plant (Scheduled)\nName and job: \"Step three is Plant. Its job is to know what to plant, when and where, so something is ready every week for you throughout the year.\nBelief: \"If you're thinking, 'I know what to do but I don't do it,' or 'I'll start strong and then fizzle'...\"\nSmash: \"That's not a character flaw. It's a memory problem. The plan tells you what to plant and when, so you don't need motivation. Plant on a schedule and something is ready every week, instead of everything at once or nothing.\"\nChat Prompt: Type the vegetable you'd most love to walk outside and pick.\nCheck: \"Can you see how that works in your yard?" },
    { t: "Step 4: Tend. A weekly rhythm.", belief: "“It always falls apart by August.”", smash: "Small weekly habits, like your grocery run, hold up in the heat.", chatT: "Type “yes” if a weekly habit sounds doable",
      n: "Step 4: Tend (Scheduled)\nName and job: \"Step four is Tend. Its job is a weekly rhythm for pests, harvests and soil, so the garden gets better each year.\"\nBelief: \"If you're thinking, 'It always falls apart by August'...\" I can't commit\nSmash: August is when the weekend-warrior approach breaks. A weekly rhythm of small habits holds up when the heat hits. The key here is easy built in consistency. Like how you go to the store and pick up items and shop every week.\n: 'yes' if a weekly habit like grocery sounds doable.\"\nCheck: Are you getting this?" },
  ];
  stepSlides.forEach((st, i) => {
    const s = newSlide();
    title(s, st.t, { fontSize: 44 });
    roadmap(s, 1.85, 0.95, i);
    card(s, M, 3.5, 4.4, 2.35, C.clayXL);
    T(s, [{ text: "If you're thinking", options: { color: C.clayD, bold: true, breakLine: true } }, { text: st.belief, options: { fontFace: HF, fontSize: 32, italic: true, color: C.char } }], { x: M + 0.3, y: 3.7, w: 3.85, h: 2.0 });
    T(s, st.smash, { x: 5.55, y: 3.5, w: 7.0, h: 2.35, fontFace: HF, fontSize: 38, bold: true, color: C.forest, valign: "middle" });
    chat(s, st.chatT, M, 6.1, 7.6);
    notes(s, st.n);
  });
  {
    const s = newSlide();
    title(s, "In stages, never all at once");
    const cols = ["Fall", "Winter", "Early spring", "Summer"];
    const x0 = 2.75, cw = (W - M - x0) / 4, y0 = 1.95;
    cols.forEach((c, i) => {
      card(s, x0 + i * cw + 0.05, y0, cw - 0.1, 0.65, i % 2 ? C.sageL : C.sageXL);
      T(s, c, { x: x0 + i * cw, y: y0, w: cw, h: 0.65, bold: true, color: C.forest, align: "center", valign: "middle" });
    });
    const bars = [["Design", 0, 2, C.forest, "Fall and winter"], ["Build", 1, 1, C.soilBar || "6B4A33", "Winter"], ["Plant", 1.5, 1.5, C.clay, "Late winter, early spring"], ["Tend", 0, 4, C.sage, "Every week"]];
    bars.forEach(([n, st, len, col, lab], i) => {
      const y = y0 + 0.95 + i * 1.02;
      T(s, n, { x: M, y, w: 1.9, h: 0.8, fontFace: HF, fontSize: 32, bold: true, color: C.forest, valign: "middle" });
      const bh = n === "Plant" ? 0.9 : 0.7, by = n === "Plant" ? y - 0.02 : y + 0.05; const _bh = 0;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0 + st * cw + 0.05, y: by, w: len * cw - 0.1, h: bh, fill: { color: col }, rectRadius: 0.2, line: { color: col } });
      T(s, lab, { x: x0 + st * cw + 0.25, y: by, w: len * cw - 0.45, h: bh, bold: true, color: col === C.sage ? C.char : C.cream, valign: "middle" });
    });
    notes(s, "Then the big idea: \"You do it in stages, over time, never all at once.\" Show a simple timeline: Design in fall and winter, Build in winter, Plant in late winter early spring on the calendar, Tend every week. \"That's what makes it manageable.\"");
  }
  statement({ t: "There is no such thing as a green thumb", sub: "A dead plant usually means a missing step, not a missing gift.", artName: "thumbPlant", size: 46,
    notes: "There is no such thing as a green thumb: \"A dead plant usually means a missing step, not a missing gift.\" Show your what went wrong and which step was skipped table." });
  {
    const s = newSlide();
    title(s, "Which one sounds like you? Type 1–4");
    const R = [["Plants died or never thrived", "Design", "wrong spot, wrong plan"], ["Weeds and watering took over", "Build", "no mulch, no living soil"], ["Everything at once, or not at all", "Plant", "no plan for timing"], ["Fell apart by August, or pests", "Tend", "no weekly rhythm"]];
    T(s, "What went wrong", { x: M + 0.95, y: 1.8, w: 6.0, h: 0.5, bold: true, color: C.grey });
    T(s, "Which step was skipped", { x: 7.65, y: 1.8, w: 5.0, h: 0.5, bold: true, color: C.grey });
    R.forEach(([w, st, why], i) => {
      const y = 2.4 + i * 1.12;
      s.addShape(pres.shapes.OVAL, { x: M, y: y + 0.15, w: 0.7, h: 0.7, fill: { color: C.clay }, line: { color: C.clay } });
      T(s, String(i + 1), { x: M, y: y + 0.15, w: 0.7, h: 0.7, fontFace: HF, fontSize: 30, bold: true, color: C.paper, align: "center", valign: "middle" });
      card(s, M + 0.95, y, 6.35, 1.0, "ECE7DC");
      T(s, w, { x: M + 1.2, y, w: 6.0, h: 1.0, valign: "middle" });
      card(s, 7.65, y, 4.95, 1.0, C.sageXL);
      T(s, [{ text: st + "  ", options: { fontFace: HF, bold: true, color: C.forest } }, { text: why, options: { color: C.char } }], { x: 7.85, y, w: 4.65, h: 1.0, valign: "middle", fontSize: 28 });
    });
    notes(s, "What went wrong | Which step was skipped\nPlants died or never thrived | Design (wrong spot, wrong plan)\nWeeds and watering took over | Build (no mulch, no living soil)\nEverything came in at once, or not at all | Plant (no plan for timing)\nIt fell apart by August or got destroyed by pests | Tend (no weekly rhythm)\n\nLook at this list. Which one sounds most like your last garden or a fear that kept you from starting? Type 1, 2, 3 or 4.\"");
  }
  mantra({ t: "It's almost never the person. It's one missing step.", artName: "stones", size: 46,
    notes: "Then read a few answers and say: \"See? It's almost never the person. It's one missing step.\"" });
  {
    const s = newSlide();
    title(s, "From guessing to growing");
    card(s, M, 1.95, 5.5, 4.6, "ECE7DC"); card(s, 7.1, 1.95, 5.5, 4.6, C.forest);
    art(s, "cart", M + 0.3, 2.2, 1.2, 1.2); art(s, "steward", 7.4, 2.2, 1.2, 1.2);
    T(s, "Grocery Store Gardener", { x: M + 1.7, y: 2.2, w: 3.6, h: 1.2, fontFace: HF, fontSize: 30, bold: true, color: C.grey, valign: "middle" });
    T(s, "Backyard Steward", { x: 8.8, y: 2.2, w: 3.6, h: 1.2, fontFace: HF, fontSize: 32, bold: true, color: C.cream, valign: "middle" });
    T(s, ["Guessing", "Rebuying", "Ripping it out every fall"].map((t, i, a) => ({ text: t, options: { bullet: { indent: 22 }, breakLine: i < a.length - 1 } })), { x: M + 0.35, y: 3.75, w: 4.9, h: 2.6, color: C.grey, paraSpaceAfter: 8 });
    T(s, ["A plan", "Living soil", "A few focused hours", "Food every week"].map((t, i, a) => ({ text: t, options: { bullet: { indent: 22 }, breakLine: i < a.length - 1 } })), { x: 7.45, y: 3.75, w: 4.9, h: 2.6, color: C.cream, paraSpaceAfter: 8 });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.35, y: 4.0, w: 0.6, h: 0.6, fill: { color: C.clay }, line: { color: C.clay } });
    notes(s, "Identity slide: from the Grocery Store Gardener (guessing, rebuying, ripping it out every fall) to the Backyard Steward (a plan, living soil, a few focused hours, food every week).");
  }
  {
    const s = newSlide();
    title(s, "Alyssa: from house plants to the outdoors");
    T(s, [{ text: "Pests. Weather. Conditions.", options: { fontFace: HF, fontSize: 34, bold: true, color: C.forest, breakLine: true } }, { text: "She wanted to feed her family, and didn't know if she could." }], { x: M, y: 2.1, w: 5.6, h: 3.0, paraSpaceAfter: 12 });
    placeholder(s, "[PHOTO: Alyssa's side-yard garden]", 6.7, 1.95, 5.9, 4.6, "By the street, where everyone can see it");
    notes(s, "4. Proof (3 minutes): Alyssa, then you\nSet up: \"Alyssa had grown house plants. Going outside was different: pests, weather, conditions. She wanted to feed her family and didn't know if she could.\"\nThen the process: \"She followed the Blueprint. She built her garden in her side yard, right by the street, where everyone can see it.\"");
  }
  quote({ q: "There is a way to do it, and a way to do it right.", name: "Alyssa", detail: "Followed the Blueprint", size: 42,
    notes: "Play 30 to 40 seconds of her clip:\n\"There is a way to do it, and a way to do it right.\"\nFinish: \"She didn't need to be a garden person. She needed a process she could try, fix and try again.\"" });
  stats({ t: "Same process, my yard", ph: ["[PHOTO: harvesting abundance]", "Your harvest photo"], tiles: [
    { big: "40 × 40", label: "feet" }, { big: "5–8 hrs", label: "a week" }, { big: "1,200+", label: "pounds of food" }],
    notes: "Then your own garden: \"Same process, my yard. 40 by 40 feet, 5 to 8 hours a week, over 1,200 pounds.\"\nShes harvesting abundance" });
  {
    const s = newSlide();
    title(s, "Could you stick with it?");
    const items = [["stepDesign", "Sized to your week"], ["stepPlant", "Tells you what to do next"], ["stepBuild", "Forgives your mistakes"]];
    items.forEach(([ic, t], i) => {
      const x = M + i * 4.05;
      card(s, x, 2.0, 3.75, 2.9);
      art(s, ic, x + (3.75 - 1.2) / 2, 2.25, 1.2, 1.2);
      T(s, t, { x: x + 0.25, y: 3.6, w: 3.25, h: 1.2, fontFace: HF, fontSize: 30, bold: true, color: C.forest, align: "center" });
    });
    chat(s, "Type “I can do this” in the chat", M, 5.4, 7.4);
    notes(s, "Trial close: \"If your garden was sized to your week, told you what to do next, and forgave your mistakes, could you stick with it? Type 'I can do this' in the chat.\"");
  }

  // ---------------- KEY 3 ----------------
  sec("Key 3: Start where you are");
  divider({ kicker: "KEY 3", size: 52, t: "Start where you are, with what you have", sub: "Your time, space, soil, budget and season become part of the plan",
    notes: `Secret 3: External belief (0:45 to 0:59, 14 minutes)
Framework name: Start where you are, with what you have. Headline: How to know where and when to start, so your time, space, soil, budget and season become part of the plan instead of the reason you can't.
The belief to break: "It's the right plan and maybe I could do it, but I don't have the time, the space, the soil or the money, or it's the wrong time of year., my partner wont support me, HOA)` });
  {
    const s = newSlide();
    title(s, "The places changed. The system didn't.");
    const st = ["Washington", "Colorado", "California", "Wisconsin", "North Carolina"];
    const step = (W - 2 * M) / 5;
    s.addShape(pres.shapes.LINE, { x: M + step / 2, y: 2.85, w: step * 4, h: 0, line: { color: C.sageL, width: 8, dashType: "dash" } });
    st.forEach((n, i) => {
      const cx = M + step * i + step / 2;
      art(s, "icPin", cx - 0.65, 2.2, 1.3, 1.3);
      T(s, n, { x: cx - step / 2 + 0.05, y: 3.6, w: step - 0.1, h: 1.0, fontFace: HF, fontSize: 28, bold: true, color: C.forest, align: "center" });
    });
    card(s, M, 4.95, 11.85, 1.6, C.clayXL);
    T(s, "Short seasons. Heat. Drought. Rocky soil. Compacted clay. Bermuda grass.", { x: M + 0.4, y: 4.95, w: 11.05, h: 1.6, color: C.clayD, bold: true, align: "center", valign: "middle" });
    notes(s, "1. Story (about 2 minutes): conditions kept changing, the system did not\n\nI've built gardens in Washington, Colorado, California, Wisconsin and North Carolina. Every place threw something different at me. Short seasons. Heat. Drought. Rocky soil. Compacted clay. Bermuda grass. The places kept changing. The system that worked didn't.");
  }
  chain({ t: "Starting over from scratch", steps: [
    { ic: "icHome", h: "Left my garden", b: "The 50 by 50 I'd just built" }, { ic: "icMold", h: "A rental full of mold", b: "Had to move again" }, { ic: "clock", h: "Spring coming", b: "No home. No place to garden." }],
    notes: "Remember the 50 by 50 garden I told you about? I built that on a friend's land, where I was living and working full time, building out his homestead. That garden fed me all year.\nBut I wanted to help people build gardens like this full time, which is what I'm doing now. My friend wanted me to stay and keep working for him. We saw it differently, and we decided to part ways.\nThat meant leaving the garden I'd just spent a whole season building, and starting from scratch.\nI quickly found a place nearby to rent. It turned out to be infested with mold, and I had to move again. So there I was, spring coming, no home, and no place to garden. Most people would have said, 'Maybe next year.'" });
  {
    const s = newSlide();
    title(s, "Instead of “maybe next year”");
    card(s, M, 1.95, 7.2, 2.25, C.paper, C.sageL);
    s.addShape(pres.shapes.OVAL, { x: M + 0.35, y: 2.2, w: 0.9, h: 0.9, fill: { color: C.sage }, line: { color: C.sage } });
    T(s, [{ text: "My post", options: { bold: true, color: C.grey, breakLine: true } }, { text: "Does anyone have garden space?", options: { fontFace: HF, fontSize: 34, bold: true, color: C.forest } }], { x: M + 1.5, y: 2.15, w: 5.5, h: 1.9 });
    card(s, 2.6, 4.45, 7.2, 1.9, C.sageXL);
    s.addShape(pres.shapes.OVAL, { x: 2.95, y: 4.7, w: 0.9, h: 0.9, fill: { color: C.clayL }, line: { color: C.clayL } });
    T(s, [{ text: "Someone answered", options: { bold: true, color: C.grey, breakLine: true } }, { text: "15 minutes down the road", options: { fontFace: HF, fontSize: 34, bold: true, color: C.forest } }], { x: 4.1, y: 4.6, w: 5.5, h: 1.6 });
    art(s, "icPin", 10.3, 3.6, 2.2, 2.2);
    notes(s, "Instead, I posted on Facebook: does anyone have garden space? Someone answered. Fifteen minutes down the road.");
  }
  statement({ t: "Clay, bindweed and blackberry", sub: "I picked the roots out by hand, while working full time.", artName: "clayRoots", left: true,
    notes: "The lot was clay, full of bindweed and blackberry. I picked the roots out by hand. And I was doing it while working full time, teaching others how to do exactly this." });
  {
    const s = newSlide();
    title(s, "I didn't have the space, the time or the money");
    ["icSpace", "clock", "coin"].forEach((ic, i) => {
      const x = M + i * 2.2;
      card(s, x, 2.0, 1.95, 2.0, "ECE7DC");
      art(s, ic, x + 0.38, 2.2, 1.2, 1.2);
      T(s, ["No space", "No time", "No money"][i], { x: x + 0.05, y: 3.38, w: 1.85, h: 0.55, fontSize: 28, bold: true, color: C.grey, align: "center" });
    });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 7.35, y: 2.75, w: 0.6, h: 0.6, fill: { color: C.clay }, line: { color: C.clay } });
    card(s, 8.2, 2.0, 4.4, 2.0, C.forest);
    T(s, [{ text: "But I had a system", options: { color: C.sageXL, breakLine: true } }, { text: "1,200+ lbs", options: { fontFace: HF, fontSize: 48, bold: true, color: C.cream } }], { x: 8.45, y: 2.1, w: 3.95, h: 1.8, valign: "middle", align: "center" });
    T(s, "If I can do it with all that, you can do it in your lawn.", { x: M, y: 4.55, w: 11.85, h: 1.6, fontFace: HF, fontSize: 40, bold: true, color: C.forest, align: "center", valign: "middle" });
    notes(s, "I didn't have the space. I didn't have the time. I didn't have the money. But I had a system. I followed it step by step, and I grew over 1,200 pounds of food.\nIf I can do it with all that, you can do it in your lawn");
  }
  cards({ t: "Your situation becomes part of the plan", cols: 3, iconSize: 1.15, headSize: 34, items: [
    { ic: "clock", h: "Time" }, { ic: "icSpace", h: "Space" }, { ic: "icSoil", h: "Soil" }, { ic: "coin", h: "Money" }, { ic: "icSeason", h: "Season" }, { ic: "icSupport", h: "Support" }].map((x) => ({ ...x })),
    notes: "2. Strategy (about 6 minutes): six conditions, six fits\nCondition | What they say | The fit | Proof" });
  const conds = [
    ["Time", "clock", "“I am very, very busy.”", "Designed around your schedule: 2–5 hours a week.", "My 40 by 40 on 5 hours a week",
      "Time\nWhat they say: \"I am very, very busy.\" \"It takes me two hours every morning to hand water.\"\nThe fit: Design the garden around your schedule. 2-5 hours a week. Mulched, living soil holds water.\nProof: Your 40 by 40 on 5 hours a week"],
    ["Space", "icSpace", "“I need more space.”", "10 by 10 ft or even less. A regular backyard is enough if it's planned.", "[Client small-garden photos]",
      "Space\nWhat they say: \"I need more space.\"\nThe fit: 10x10 or more. A regular backyard is enough if every square foot is planned.\nProof: Clients small gardens"],
    ["Soil", "icSoil", "“Compacted clay.” “Poisoned ground.”", "Build living soil in place, starting from any soil.", "Teena: contaminated soil",
      "Soil\nWhat they say: \"Compacted clay.\" \"Poisoned ground.\"\nThe fit: Build living soil in place, starting from any soil.\nProof: Teena Contaminated Soil"],
    ["Money", "coin", "“I've wasted $600 to $700 on stuff that died.”", "Knowing what to do costs less than stuff. You keep the skill.", "Built for under $500",
      "Money\nWhat they say: I don't have the money for this. Or \"I've wasted $600 to $700 on soil, products and plants that died.\"\nThe fit: Knowing what to do costs less than stuff. You keep the skill.\nProof: Built for under $500"],
    ["Season", "icSeason", "“I'll start in spring.”", "Spring is for planting. Fall and winter: design and soil.", "Leaves are free now. Seeds start in January.",
      "Season\nWhat they say: \"I'll start in spring.\"\nThe fit: Spring is for planting. Fall and winter are for design and soil.\nProof: Leaves are free right now, seeds start in January"],
    ["Support", "icSupport", "“My spouse isn't on board.” “HOA.” “I rent.”", "Tidy, small and planned. Start small and visible; let results convince.", "[Real client: skeptical partner, HOA or rental]",
      "Support\nWhat they say: \"My spouse isn't on board.\" \"My HOA won't allow it.\" \"I rent.\" \"The neighbors will complain.\"\nThe fit: A natural garden looks tidy, small and planned, not wild. Start small and visible, and let the results do the convincing.\nProof: [Real client who started with a skeptical partner, HOA or rental, and how it went]"],
  ];
  conds.forEach(([name, ic, say, fit, proof, n], i) => {
    const s = newSlide();
    art(s, ic, M, 0.5, 1.1, 1.1);
    title(s, name, { x: M + 1.35, w: 9.5 });
    T(s, `CONDITION ${i + 1} OF 6`, { x: M + 1.35, y: 1.55, w: 6, h: 0.45, fontSize: 28, bold: true, color: C.grey });
    const cw = 3.75, g = 0.3, y = 2.25, h = 4.35;
    const isPh = proof.startsWith("[");
    [["Situation", say, "ECE7DC", C.grey, true], ["The fit", fit, C.forest, C.cream, false], ["Example", proof, isPh ? C.paper : C.sageXL, isPh ? C.clayD : C.forest, false]].forEach(([lab, body, f, col, it], j) => {
      const x = M + j * (cw + g);
      card(s, x, y, cw, h, f, j === 2 && isPh ? C.clay : undefined);
      T(s, lab, { x: x + 0.3, y: y + 0.25, w: cw - 0.6, h: 0.5, bold: true, color: j === 1 ? C.sageL : C.clayD });
      T(s, body, { x: x + 0.3, y: y + 0.9, w: cw - 0.6, h: h - 1.1, color: col, italic: it, bold: j > 0, fontFace: j === 0 ? HF : BF });
    });
    notes(s, n);
  });
  statement({ t: "The real problem: tips, not a system", sub: "Not knowing where to begin. That has a fix.", artName: "blueprint",
    notes: "Those are just your conditions. I had all of them: the clay, the weeds, the move, no time, no money. They weren't what stopped me. What stops most people is something else. They're gardening with tips, not a system built for their land. So nothing sticks. Or they just don't know where to begin. That's the real problem, and it has a fix." });
  cards({ t: "If that were the problem…", cols: 3, headSize: 30, items: [
    { ic: "icSoil", h: "Clay?", b: "Nobody on clay could grow food." }, { ic: "clock", h: "Your schedule?", b: "Nobody with a job would have a garden." }, { ic: "icSeason", h: "Spring?", b: "Last spring would have gone great." }],
    notes: "Logic traps, one per condition: if clay were the problem, nobody on clay could grow food. If your schedule were the problem, nobody with a job would have a garden. If spring were the right time to start, last spring would have gone great." });
  statement({ t: "You don't start training on race day", sub: "Spring is race day. Fall and winter are training.", artName: "raceFlag", left: true,
    notes: "Analogy for the season: you do not start training on race day. Spring is race day. Fall and winter are training." });
  {
    const s = newSlide();
    title(s, "Teena: Montana");
    ["Short season", "Contaminated ground", "Hand watering"].forEach((t, i) => {
      const y = 2.0 + i * 1.05;
      card(s, M, y, 5.4, 0.85, C.clayXL);
      T(s, t, { x: M + 0.3, y, w: 4.9, h: 0.85, bold: true, color: C.clayD, valign: "middle" });
    });
    placeholder(s, "[TEENA'S RESULT]", M, 5.25, 5.4, 1.3);
    placeholder(s, "[PHOTO: Teena's garden]", 6.6, 2.0, 6.0, 4.55);
    notes(s, "4. Proof (about 4 minutes) and it isnt just me\n\nAnd one client who beat a condition. Teena (Montana, short season, contaminated ground, hand watering) Teenas a good example.");
  }
  chain({ t: "Rebecca: a school teacher with no time", steps: [
    { ic: "clock", h: "1–2 hours", b: "a week to start" }, { ic: "icBeds", h: "Doubled", b: "her garden beds" }, { ic: "icKid", h: "Gardening", b: "with her students" }],
    notes: "Let me tell you about Rebecca. She's a school teacher. Her days are full, and she had a long list of reasons she didn't have time to garden.\nShe started at one or two hours a week. Then she saw it working, and she wanted more. She doubled her garden beds. And now she's gardening with her students at school.\nHere's what she said about it.\"" });
  quote({ q: "If you maybe aren't carving out the time, this will help, because you will make time. You'll have it on your calendar. I'd wanted this for years, so the time is now.", name: "Rebecca", detail: "School teacher", size: 30,
    notes: "If you maybe aren't carving out the time, this will help, because you will make time. You'll have it on your calendar. I'd wanted this for years, so the time is now." });
  {
    const s = mantra({ t: "She didn't find extra time. She made time for something that was working.", artName: "icCalendar", size: 42,
      notes: "\"Rebecca didn't find extra time. She made time for something that was working.\"\n\nTrial close: Buy NOW \"Are you getting this?" });
  }
  statement({ t: "How do I do this in my own yard?", sub: "Can I show you how I help people do it?", artName: "frontLawn",
    notes: "Bridge to the offer: \"So that's the plan, the roadmap to success and how you can start where you are at now. You may be thinking, how do I do this in my own yard? Can I show you how I help people do it?" });

  // ---------------- RECAP & OFFER ----------------
  sec("Recap and offer");
  {
    const s = newSlide("divider");
    T(s, "Tonight we covered three things", { x: M, y: 0.45, w: 11.1, h: 1.2, fontFace: HF, fontSize: 48, bold: true, color: C.cream, valign: "middle" });
    const K = [["icPlan", "1. The Plan", "Not more. A plan for the yard you have."], ["icRoad", "2. The Roadmap", "Right-sized, scheduled, forgiving."], ["icFit", "3. The Fit", "Start where you are, with what you have."]];
    const cw = (W - 2 * M - 0.7) / 3;
    K.forEach(([ic, h, b], i) => {
      const x = M + i * (cw + 0.35);
      card(s, x, 2.0, cw, 4.6, C.forest2);
      art(s, ic, x + 0.35, 2.3, 1.1, 1.1);
      T(s, [{ text: h, options: { fontFace: HF, fontSize: 34, bold: true, color: C.cream, breakLine: true } }, { text: b, options: { color: C.sageXL } }], { x: x + 0.35, y: 3.6, w: cw - 0.7, h: 2.85, paraSpaceAfter: 8 });
    });
    notes(s, `Recap, stack and close (0:59 to 1:20, then Q&A)
This section follows Russell's stack training. Six rules drive everything below:
Restack as you go, so the last thing they remember is the whole offer, not the last bonus.
Assume the sale. Say "when you join," never "if."
Make it feel free. Show what the membership replaces, so it reads as a swap, not a cost.
Plant a limit early, release it late, as long as it is real.
Push the risk out with the guarantee, and take the pressure off you: it is about them, not about you.
Most sales happen after the price, so keep selling through the Q&A.

Step 1. Recap slide (0:59 to 1:01)\n\nTonight we covered three things.\nThe plan: you don't need more, you need a plan for the yard you already have.\nThe Roadmap: a step by step garden that is right-sized, scheduled and forgiving, so it's hard to mess up.\nAnd the fit: starting where you are, with the time, space, soil and budget you have right now.\"`);
  }
  statement({ t: "Picture next fall", sub: "You know exactly what to do. Food from your yard. Your kids out there with you.", artName: "basket",
    notes: "Toward pleasure: \"Picture next fall. You're walking outside knowing exactly what to do. There's food on the table from your own yard, and your kids are out there with you.\"" });
  statement({ t: "Or another season of guessing", sub: "Another $200 to $700 on stuff that doesn't last. Ripped out in the fall.", artName: "bags", left: true,
    notes: "Away from pain: \"Or picture the other version. Another season of guessing, another $200 to $700 on plants, soil and products that don't last, and everything ripped out in the fall.\"" });
  mantra({ t: "Even imperfect, a garden with a plan beats another year of guessing.", artName: "sprig", size: 44,
    notes: "\"And here's the good news. Even if you do this imperfectly, a garden with a plan beats another year of guessing.\"" });
  {
    const s = newSlide();
    title(s, "Feeling a little like this?");
    art(s, "seedTable", 5.6, 1.7, 7.0, 4.6);
    T(s, "Seed packets, plant tags and a phone full of garden videos.", { x: M, y: 2.0, w: 4.6, h: 2.6 });
    chat(s, "Type “yes”", M, 5.0, 3.6);
    notes(s, "Step 2. Transition and permission (1:01 to 1:03)\n\"Let me ask you a question real quick.\" Show a slide of a table covered in seed packets, plant tags and a phone full of garden videos.\n\"We've gone for about an hour. How many of you feel a little like this right now? Type 'yes' in the chat.\"");
  }
  {
    const s = statement({ t: "I want you to leave inspired, with a plan", sub: "Can I take about 10 minutes to show you how it works?", artName: "handsSeedling",
      notes: "I packed a lot in. I don't want you to leave overwhelmed. I want you to leave inspired with a plan.\nYou now know what a natural garden is, the four steps, and why you can do it. What you don't have yet is someone walking through it detail by detail with you. I can't do that in 90 minutes, so I put together a way to do it together.\nAre you okay if I spend about 10 minutes showing you how it works? Type 'yes' if so.\"" });
    chat(s, "Type “yes”", M, 5.95, 3.6);
  }
  statement({ t: "When you join Radical Gardening, this is what you get", artName: "gift", size: 46,
    notes: "Step 3. Language rules from here on\nSay \"when you join\" or \"when you invest,\" never \"if.\"\nSay \"free\" for everything that comes on top of the membership.\nAsk \"are you getting this?\" after every piece. Russell asks 35 to 40 times in an offer.\n\nStep 4. Build the stack, one piece at a time (1:03 to 1:12)\nFor each piece: name it, say what it does in one sentence, name the worry it answers, give 15 seconds of proof, ask a trial close, then restack. Spend about a minute per piece. Do not go lesson by lesson through the curriculum. If you do, it sounds like signing up for school and they stop wanting it.\n\n\"When you join the Radical Gardening, this is what you get.\"" });

  function restackSlide(t, items, total, n) {
    const s = newSlide();
    title(s, t);
    items.forEach(([ic, tx], i) => {
      const y = 1.85 + i * 0.86;
      art(s, ic, M, y, 0.72, 0.72);
      T(s, tx, { x: M + 1.0, y, w: 6.9, h: 0.72, fontSize: 30, bold: true, color: C.forest, valign: "middle" });
    });
    card(s, 8.6, 2.3, 4.0, 2.9, C.forest);
    T(s, [{ text: "Total value so far", options: { color: C.sageXL, breakLine: true } }, { text: total, options: { fontFace: HF, fontSize: 56, bold: true, color: C.cream } }], { x: 8.8, y: 2.4, w: 3.6, h: 2.7, align: "center", valign: "middle" });
    notes(s, n);
  }
  const STACK = [["icMasterclass", "Masterclass"], ["icReview", "Design review"], ["icLive", "Weekly live calls"], ["icCommunity", "Daily community"], ["icToolkit", "Garden Toolkit"]];
  function stackSlide({ kicker, name, line, value, ic, list, cur, total, photo, notes: n, extra }) {
    const s = newSlide();
    art(s, ic, M, 0.55, 1.2, 1.2);
    T(s, kicker, { x: M + 1.45, y: 0.8, w: 4.6, h: 0.7, bold: true, color: C.clayD, valign: "middle" });
    T(s, name, { x: M, y: 1.8, w: 5.85, h: 1.85, fontFace: HF, fontSize: 40, bold: true, color: C.forest, valign: "bottom" });
    T(s, line, { x: M, y: 3.8, w: 5.85, h: 1.55 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.6, w: 3.2, h: 0.85, fill: { color: C.clay }, rectRadius: 0.42, line: { color: C.clay } });
    T(s, value, { x: M, y: 5.6, w: 3.2, h: 0.85, fontFace: HF, fontSize: 34, bold: true, color: C.paper, align: "center", valign: "middle" });
    if (extra) extra(s);
    placeholder(s, photo, 6.95, 1.35, 5.65, 3.45, "Photo or screenshot");
    const cy = 5.05, ch = 1.5;
    card(s, 6.95, cy, 5.65, ch, C.sageXL);
    T(s, "What you get", { x: 7.2, y: cy + 0.12, w: 3.0, h: 0.5, bold: true, color: C.grey });
    list.forEach(([lic], k) => {
      const ix = 7.2 + k * 0.62, iy = cy + 0.72;
      if (k === cur) s.addShape(pres.shapes.OVAL, { x: ix - 0.05, y: iy - 0.05, w: 0.6, h: 0.6, fill: { color: C.clayXL }, line: { color: C.clay, width: 2.5 } });
      art(s, lic, ix, iy, 0.5, 0.5);
    });
    T(s, [{ text: "Total value", options: { color: C.grey, breakLine: true } }, { text: total, options: { fontFace: HF, fontSize: 40, bold: true, color: C.forest } }], { x: 10.2, y: cy + 0.1, w: 2.25, h: ch - 0.2, align: "right", valign: "middle" });
    notes(s, n);
    return s;
  }
  stackSlide({ kicker: "INCLUDED  ·  1 OF 5", photo: "[PHOTO: Masterclass lesson]", name: "The Garden Blueprint Masterclass", line: "Step-by-step lessons for Design, Build, Plant, Tend, in the right order.", value: "$497 value", ic: "icMasterclass", list: STACK.slice(0, 1), cur: 0, total: "$497",
    notes: "1. The Garden Blueprint Masterclass ($497)\n\"Step-by-step lessons for the four steps, Design, Build, Plant, Tend, in the right order, so you always know your next move.\"\n\nTrial close: \"Are you getting this?\"" });
  stackSlide({ kicker: "INCLUDED  ·  2 OF 5", photo: "[PHOTO: a design review post]", name: "The design review", line: "Post photos and videos of your yard. I give feedback so it fits your land.", value: "$297 value", ic: "icReview", list: STACK.slice(0, 2), cur: 1, total: "$794",
    notes: "2. The design review ($297)\n\"You send me photos, videos of your lawn, post them in the community, and I give you feedback so your design fits your land, not someone else's.\"\n\nPlant the limit (piece 2): say it plainly so they notice it. \"In the membership, I review your yard in the community. You post it and I give you feedback.\" You will release this limit in the bonus, so only plant one you can really release. Do not give everyone a live 1:1 call in the core stack, or there is nothing left to release.\n\nRestack: \"That means you get the Garden Blueprint and the design review. Now, what else do you need to be successful? I want to make sure you have no excuses.\" Voice the answer yourself (\"Oh, what about...?\"), then introduce the next piece as the answer.\n\nTrial close: \"If you had a design for your yard before you dug, would that save you a season? Type yes.\"" });
  stackSlide({ kicker: "INCLUDED  ·  3 OF 5", photo: "[PHOTO: a live group call]", name: "Weekly live group call", line: "Every week, live. Ask me anything and see other people's gardens.", value: "$997 value", ic: "icLive", list: STACK.slice(0, 3), cur: 2, total: "$1,791",
    notes: "3. Weekly live group call ($997)\n\"Every week we get on a live call together. You ask me anything, and you see other people's yards and gardens.\"\n\nRestack: \"That means you get the Garden Blueprint, the design review and the weekly live calls. Now, what else do you need to be successful?\"\n\nTrial close: \"Does that make sense?\"" });
  quote({ close: true, q: "I look back at my yard and I could not be any prouder!", name: "Natalia", detail: "“I can't believe how much I've learned in this program I can take with me anywhere”", size: 40,
    notes: "Proof block, story 1 of 3. Toward pleasure: Natalia\n\"I look back at my yard and I could not be any prouder!\" and \"I cant believe how much I've learned in this program I can take with me anywhere\"\n\nTrial close: \"Imagine that was you. Type yes if you want that.\"" });
  quote({ close: true, q: "I was incredibly overwhelmed. Jonathan helped me break it down and digest it one step at a time. I wouldn't have gotten there without him.", name: "Jessica", size: 32,
    notes: "Proof block, story 2 of 3. Away from pain: Jessica\n\"I was incredibly overwhelmed. Jonathan helped me break it down and digest it one step at a time. I wouldn't have gotten there without him\"\n\nTrial close: \"Imagine that was you. Type yes if you want that.\"" });
  quote({ close: true, q: "It already feels rewarding.", name: "Massimo", detail: "Broadforking compacted sand, and eating the early harvests", size: 44,
    notes: "Proof block, story 3 of 3. Time, space or money: Massimo\nBroadforking compacted sand, \"it already feels rewarding,\" and eating the early harvests\n\nTrial close: \"Imagine that was you. Type yes if you want that.\"" });
  restackSlide("So far, you get…", [["icMasterclass", "The Garden Blueprint Masterclass"], ["icReview", "The design review"], ["icLive", "The weekly live calls"]], "$1,791",
    "Restack: \"That means you get the Garden Blueprint, the design review and the weekly live calls. Now, what else do you need to be successful? I want to make sure you have no excuses.\" Voice the answer yourself (\"Oh, what about...?\"), then introduce the next piece as the answer.");
  stackSlide({ kicker: "INCLUDED  ·  4 OF 5", photo: "[PHOTO: the community feed]", name: "The community, with me answering daily", line: "I'm in there every day, so you're never stuck waiting for the next call.", value: "$697 value", ic: "icCommunity", list: STACK.slice(0, 4), cur: 3, total: "$2,488",
    notes: "4. The community, with me answering daily ($697)\n\"The community is its own thing. I'm in there every day answering your questions, so you're never stuck waiting for the next call.\"\n\nTrial close: \"If someone answered your questions every day, would you stick with it? Type 'yes.'\"" });
  {
    const s = newSlide();
    art(s, "icToolkit", M, 0.55, 1.3, 1.3);
    T(s, "INCLUDED  ·  5 OF 5", { x: M + 1.55, y: 0.6, w: 6, h: 0.5, bold: true, color: C.clayD });
    T(s, "The Garden Toolkit", { x: M + 1.55, y: 1.05, w: 6.4, h: 0.8, fontFace: HF, fontSize: 44, bold: true, color: C.forest, valign: "middle" });
    const tools = [["icCalendar", "Seasonal Planting Calendar", "$47"], ["icBeds", "Crop Planning tool", "$47"], ["icLibrary", "Crop Library", "$47"], ["icRhythm", "Seasonal Rhythm Guide", "$67"]];
    const cw = 2.75, g = 0.28, y = 2.05, h = 3.45;
    tools.forEach(([ic, n, v], i) => {
      const x = M + i * (cw + g);
      card(s, x, y, cw, h);
      art(s, ic, x + (cw - 1.1) / 2, y + 0.2, 1.1, 1.1);
      T(s, n, { x: x + 0.2, y: y + 1.4, w: cw - 0.4, h: 1.35, fontFace: HF, fontSize: 28, bold: true, color: C.forest, align: "center" });
      T(s, [{ text: v, options: { strike: "sngStrike", color: C.grey } }, { text: "  FREE", options: { bold: true, color: C.clayD } }], { x: x + 0.1, y: y + h - 0.62, w: cw - 0.2, h: 0.5, align: "center" });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.75, y: 0.5, w: 3.0, h: 1.2, fill: { color: C.clay }, rectRadius: 0.15, line: { color: C.paper, width: 3 }, rotate: -6 });
    T(s, "FREE", { x: 8.75, y: 0.5, w: 3.0, h: 1.2, fontFace: HF, fontSize: 66, bold: true, color: C.paper, align: "center", valign: "middle", rotate: -6 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.7, w: 11.85, h: 0.85, fill: { color: C.forest }, rectRadius: 0.15, line: { color: C.forest } });
    T(s, [{ text: "Total value so far:  ", options: { color: C.sageXL } }, { text: "$2,696", options: { fontFace: HF, fontSize: 36, bold: true, color: C.cream } }], { x: M, y: 5.7, w: 11.85, h: 0.85, align: "center", valign: "middle" });
    notes(s, "5. The Garden Toolkit: four separate tools, one slide, all free\n\"Four tools, and you get all of them free. The Seasonal Planting Calendar ($47) tells you what to plant and when. The Crop Planning tool ($47) lays out your beds. The Crop Library ($47) has the how-to for each crop. The Seasonal Rhythm Guide ($67) shows what to do each month.\"\n\nToolkit slide: keep the four tools separate, each with its own line and its own honest value, all on one slide with FREE across it. Say them in one breath, about 8 seconds. Do not teach any of them. Ask \"Are you getting this?\" and move on.\n\nAfter piece 5: \"That means you get the Blueprint, the design review, the weekly live calls, the community where I answer every day, and the four tools in the Garden Toolkit.\"\n\nTrial close: \"Would it help to know exactly what to plant each month? Yes or yes?\"");
  }
  {
    const s = newSlide();
    title(s, "What you can stop paying for");
    const R = [["$200–$700 a year", "on plants, soil and products that don't last"], ["Every spring", "rebuying bagged soil and starts"], ["About $2,000", "for an online permaculture course"], ["$200", "to hire someone to design it"], ["Late nights", "in the video rabbit hole"]];
    R.forEach(([a, b], i) => {
      const y = 1.85 + i * 0.78;
      card(s, M, y, 11.85, 0.66, i % 2 ? C.cream : "ECE7DC");
      T(s, a, { x: M + 0.3, y, w: 3.7, h: 0.66, fontFace: HF, bold: true, color: C.clayD, valign: "middle", strike: "sngStrike" });
      T(s, b, { x: M + 4.1, y, w: 7.6, h: 0.66, valign: "middle" });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 5.9, w: 11.85, h: 0.8, fill: { color: C.forest }, rectRadius: 0.15, line: { color: C.forest } });
    T(s, "And you grow thousands of dollars of food", { x: M, y: 5.9, w: 11.85, h: 0.8, fontFace: HF, fontSize: 32, bold: true, color: C.cream, align: "center", valign: "middle" });
    notes(s, "Show what it replaces (do this once, after piece 5): \"Let me show you what you can stop paying for. Most people spend $200 to $700 a year on plants, soil and products that don't last. You can stop rebuying bagged soil and starts every spring. You can skip the next course or class [an online permaculture course costs about $2,000]. You can skip hiring someone to design it for you [a design consult is $200]. And you can stop the late-night video rabbit hole. This isn't an extra cost. It replaces money you're already spending.\"\n\nAlso add the costs savings: you are going to grow more thousands of dollars of food");
  }
  {
    const s = newSlide();
    title(s, "So the membership is…");
    const items = [["icMasterclass", "The Garden Blueprint Masterclass"], ["icReview", "The design review"], ["icLive", "The weekly live calls"], ["icCommunity", "The community, with me answering daily"], ["icToolkit", "The Garden Toolkit"]];
    items.forEach(([ic, t], i) => {
      const y = 1.85 + i * 0.86;
      art(s, ic, M, y, 0.72, 0.72);
      T(s, t, { x: M + 1.0, y, w: 6.9, h: 0.72, fontSize: 30, bold: true, color: C.forest, valign: "middle" });
    });
    card(s, 8.6, 2.3, 4.0, 2.9, C.forest);
    T(s, [{ text: "Total value", options: { color: C.sageXL, breakLine: true } }, { text: "$2,696", options: { fontFace: HF, fontSize: 56, bold: true, color: C.cream } }], { x: 8.8, y: 2.4, w: 3.6, h: 2.7, align: "center", valign: "middle" });
    notes(s, "Restack the whole thing once more. \"So the membership is the Blueprint, the design review, the weekly live calls, the community with me answering daily, and the Garden Toolkit.\"\n\nTrial closes (use two or three between pieces):\n\"If you had a design for your yard before you dug, would that save you a season? Type yes.\"\n\"If someone answered your questions every day, would you stick with it? Type 'yes.'\"\n\"Would it help to know exactly what to plant each month? Yes or yes?\"\n\"Are you getting this?\"\nRussell asks 35 to 40 trial closes across the offer. Add one after every piece, every story and every restack: \"Does that make sense?\" \"Type yes if you want that.\" \"Are you with me?\"");
  }
  const BON = [["gift", "Membership"], ["icWorkbook", "Workbook"], ["icWins", "Your First Week"], ["ic1on1", "1:1 planning"]];
  stackSlide({ kicker: "BONUS 1", photo: "[PHOTO: workbook cover]", name: "The Garden Blueprint Workbook", line: "The workbook I promised at the start. It walks you through the whole process.", value: "$47 value", ic: "icWorkbook", list: BON.slice(0, 2), cur: 1, total: "$2,743",
    notes: "Step 6. Bonuses (1:12 to 1:13)\nThese are the \"no-brainer\" layer.\n\nThe Garden Blueprint Workbook ($47): The workbook you teased at the start. It walks them through the whole process." });
  stackSlide({ kicker: "BONUS 2", photo: "[PHOTO: yard walk video still]", name: "Your First Week: 3 Quick Wins", line: "Yard walk video, intake and a kickoff call, delivered the day you join.", value: "$97 value", ic: "icWins", list: BON.slice(0, 3), cur: 2, total: "$2,840",
    extra: (s) => { s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 4.1, y: 5.6, w: 2.65, h: 0.85, fill: { color: C.paper }, rectRadius: 0.1, line: { color: C.clay, width: 2, dashType: "dash" } }); T(s, "[Turnaround?]", { x: 4.1, y: 5.6, w: 2.65, h: 0.85, bold: true, color: C.clayD, align: "center", valign: "middle" }); },

    notes: "Your First Week: 3 Quick Wins ($97): Yard walk video, intake and a short kickoff call booked. Delivered the day they join.\n\nSpeed: Speed outsells size. Tie one bonus to something that happens right away: \"The moment you join, you get Your First Week. By tomorrow you can have your yard walk filmed and posted, and you'll have feedback on it [confirm your real turnaround].\"" });
  stackSlide({ kicker: "BONUS 3", photo: "[PHOTO: a 1:1 planning session]", name: "1:1 planning session with me", line: "For annual members. Capped at 5 people.", value: "$197 value", ic: "ic1on1", list: BON, cur: 3, total: "$3,037",
    notes: "Annual members: 1:1 planning session with you ($197). Releases the limit from piece 2. Cap it at 5." });
  stats({ t: "Total value: more than $3,000", tiles: [
    { ic: "icLive", big: "$2,488", label: "The four core pieces", size: 44 },
    { ic: "icToolkit", big: "$208", label: "The Garden Toolkit, free", size: 44 },
    { ic: "gift", big: "$341", label: "The three bonuses", size: 44 }],
    notes: "Step 7. Total value, then the if-then questions (1:13 to 1:15)\nAnchor to what you really sold: \"So when you add up the Blueprint, the design review, the weekly live calls, the community, the four Toolkit tools and the bonuses, you're looking at more than $3000 value.\n\nThen slow down. Do not panic and discount. Ask the three questions, one per belief. This is Russell's if-then move: the answer is always yes." });
  const ifs = [
    ["THE PLAN", "…a plan built for your yard, so this was the last year you start over", "icPlan",
      "Vehicle: \"If all this did was give you a specific plan built for your yard, so this was the last year you start over, would it be worth that?\""],
    ["THE ROADMAP", "…the confidence you can do this, with a garden that forgives mistakes", "icRoad",
      "Internal: \"If all this did was give you the step by step confidence that you can do this, and a garden that forgives a missed week or a mistake, would it be worth that?\""],
    ["THE FIT", "…fit your time, space and budget, so you grew real food this year", "icFit",
      "External: \"If all this did was fit your time, your space and your budget, so you grew real food this year and stopped buying stuff that doesn't last, would it be worth that?\""],
  ];
  ifs.forEach(([k, q, ic, n]) => {
    const s = newSlide();
    art(s, ic, M, 0.55, 1.2, 1.2);
    T(s, "IF ALL THIS DID WAS GIVE YOU…  ·  " + k, { x: M + 1.45, y: 0.85, w: 10, h: 0.6, bold: true, color: C.clayD, valign: "middle" });
    T(s, q, { x: M, y: 2.0, w: 11.6, h: 2.6, fontFace: HF, fontSize: 44, bold: true, color: C.forest, valign: "middle" });
    T(s, "Would it be worth it?", { x: M, y: 4.85, w: 11.6, h: 0.8, fontFace: HF, fontSize: 40, italic: true, color: C.clayD });
    notes(s, n);
  });
  mantra({ t: "Three times you said it's worth it.", sub: "So I'm not going to charge you that.", artName: "icYes", size: 50,
    notes: "After the third yes: \"Three times you told me it's worth it. So I'm not going to charge you that.\"" });
  {
    const s = newSlide();
    title(s, "Pick dinner for your family for the next 10 years");
    card(s, M, 2.0, 5.5, 4.3, C.forest);
    T(s, [{ text: "I grew over", options: { color: C.sageXL, breakLine: true } }, { text: "$4,000", options: { fontFace: HF, fontSize: 80, bold: true, color: C.cream, breakLine: true } }, { text: "of food this year", options: { color: C.sageXL } }], { x: M + 0.3, y: 2.1, w: 4.9, h: 4.1, align: "center", valign: "middle" });
    art(s, "basket", 6.7, 1.9, 3.0, 2.6);
    T(s, "That's not a cost. It's an investment.", { x: 6.6, y: 4.6, w: 6.0, h: 1.7, fontFace: HF, fontSize: 40, bold: true, color: C.forest, valign: "middle" });
    notes(s, "One garden, one question: \"What would it be worth to walk outside and pick dinner for your family, for the next 10 years? I grew over $4000 of food this year... That's not a cost. It's an investment.\"");
  }
  {
    const s = newSlide();
    title(s, "When I priced this, I had two choices");
    card(s, M, 2.0, 5.6, 4.4, "ECE7DC"); card(s, 7.0, 2.0, 5.6, 4.4, C.forest);
    art(s, "icNo", M + 0.35, 2.3, 1.1, 1.1); art(s, "icYes", 7.35, 2.3, 1.1, 1.1);
    T(s, [{ text: "Cheap and gone", options: { fontFace: HF, fontSize: 38, bold: true, color: C.grey, breakLine: true } }, { text: "As many people as possible. Then I can't show up for you.", options: { color: C.grey } }], { x: M + 0.35, y: 3.6, w: 4.9, h: 2.6, paraSpaceAfter: 8 });
    T(s, [{ text: "Fair and here", options: { fontFace: HF, fontSize: 38, bold: true, color: C.cream, breakLine: true } }, { text: "So I keep showing up, every day, every week.", options: { color: C.sageXL } }], { x: 7.35, y: 3.6, w: 4.9, h: 2.6, paraSpaceAfter: 8 });
    notes(s, "When I priced this, I had two choices. Choice one: make it as cheap as I can and let in as many people as I can. The problem is, then I can't afford to be in the community every day or on a live call every week for all of you. Programs priced that way fade out, and the people inside are left on their own. I don't want that. I want to be here for the long haul. Choice two: charge a fair price, so I can keep showing up, keep answering your questions, and put more of my time and attention toward helping guarantee your success. I picked choice two. Would you rather I be cheap and gone, or fair and here next year?");
  }

  // ---------- PRICE REVEAL (CTA bar from here on) ----------
  CTA = true;
  {
    const s = newSlide();
    T(s, "Because you stayed for the whole workshop", { x: M, y: 0.65, w: 11.1, h: 0.7, bold: true, color: C.clayD, align: "center", valign: "middle" });
    card(s, 3.17, 1.6, 7.0, 3.55, C.forest);
    T(s, "$997", { x: 3.17, y: 1.7, w: 7.0, h: 2.2, fontFace: HF, fontSize: 130, bold: true, color: C.cream, align: "center", valign: "middle" });
    T(s, "One payment", { x: 3.17, y: 3.95, w: 7.0, h: 0.8, fontFace: HF, fontSize: 36, color: C.sageXL, align: "center", valign: "middle" });
    T(s, "Access to everything we talked about today, for the full year", { x: 1.5, y: 5.35, w: 10.33, h: 1.1, align: "center", valign: "middle", bold: true, color: C.forest });
    notes(s, "Step 8. Price reveal and justification (1:15 to 1:16)\nGive a reason for the price, then show it. Put the link on every slide from here on.\n\"Because you stayed with me for this whole workshop, I want to do something special. one payment of $997, access to everything we talked about today for the full year.");
  }
  cards({ t: "Now, let me put that in perspective", cols: 3, headSize: 40, y0: 1.95, items: [
    { h: "~$2,000", b: "Online permaculture course. Theory, not step by step." },
    { h: "$200", b: "One design consult visit with me." },
    { h: "$1,500", b: "The full program, sold on a call, per year." }].map((x) => ({ ...x, hc: C.clayD })),
    notes: "Justify it: Now let me put that in perspective.\nOne: If you wanted to learn to design a garden through a well-known online permaculture course, that costs about 2k. That teaches you theory. It doesn't actually teach you how to grow food step by step\nTwo: A garden design consultation with me is $200 for one visit. In here you get custom support for the long haul.\nThree: People are already paying The full program has been $1,500 a year, sold on a call. You get the same core for $997" });
  {
    const s = newSlide();
    title(s, "You have two choices");
    card(s, M, 2.0, 5.6, 4.2, "ECE7DC"); card(s, 7.0, 2.0, 5.6, 4.2, C.forest);
    T(s, [{ text: "Option 1", options: { bold: true, color: C.grey, breakLine: true } }, { text: "Do nothing, and nothing changes.", options: { fontFace: HF, fontSize: 36, bold: true, color: C.grey } }], { x: M + 0.35, y: 2.3, w: 4.9, h: 3.6, valign: "middle", paraSpaceAfter: 10 });
    T(s, [{ text: "Option 2", options: { bold: true, color: C.sageXL, breakLine: true } }, { text: "Take a small risk. I'll carry the rest with you.", options: { fontFace: HF, fontSize: 36, bold: true, color: C.cream } }], { x: 7.35, y: 2.3, w: 4.9, h: 3.6, valign: "middle", paraSpaceAfter: 10 });
    notes(s, "Step 9. Two choices, then the guarantee (1:16 to 1:18)\n\"You have two choices. Option one, you do nothing, and nothing changes. We just spent 90 minutes together, you know a plan and support is what's been missing, and if you're here tonight, something needs to change. Option two, you take a small risk and try it, and I'll carry the rest of it with you.\"");
  }
  statement({ t: "Do the work. Follow the steps.", kicker: "THE GUARANTEE", sub: "If you don't grow your own food and have success, you don't pay.", artName: "icShield", size: 48,
    notes: "The guarantee (pick one and put the terms in the agreement):\nYour guarantee \"Do the work, follow the steps and if you don't grow your own food and have success. You dont pay." });
  mantra({ t: "In 90 days, you'll know.", sub: "All you decide tonight: might this work? If so, start.", artName: "icCalendar", size: 54,
    notes: "Push the decision out: \"You don't have to decide tonight whether this will change your life. All you have to decide is: do I think this might work? If so, start. In 90 days, you'll know.\"" });
  mantra({ t: "My life won't change. Yours might.", sub: "I'll be out in my garden either way.", artName: "stepPlant", size: 54,
    notes: "Take it off you: \"Whether you join or not, my life won't change. I'm going to be out in my garden either way. But yours might.\"" });
  cards({ t: "Why now", cols: 3, headSize: 30, items: [
    { ic: "icSeason", h: "Design season", b: "Fall and winter. Starting now means ready for spring." },
    { ic: "icHourglass", h: "Tonight only", b: "The live-only bonuses close tonight." },
    { ic: "ic1on1", h: "Capped at 5", b: "The 1:1 planning session is my time." }],
    notes: "Point to the real urgency, nothing fake:\nFall and winter are design season. Starting now means being ready for spring.\nThe live-only bonuses close at tonight\nThe 1:1 planning session is capped at 5 people because it's your time." });
  statement({ t: "The first 5 annual members tonight", kicker: "REMEMBER THE DESIGN REVIEW?", sub: "I'll sit down with you 1:1 and plan your garden with you.", artName: "ic1on1", left: true,
    notes: "Release the limit here, after the guarantee and right before the link: \"Remember when I said I review your yard in the community? For the first 5 people who join on the annual plan tonight, I'm going to do something more. I'll sit down with you 1:1 and plan your garden with you. Everyone else still gets the design review. But for these first 5, it's personal.\"" });
  {
    const s = newSlide();
    title(s, "How to join, right now");
    const st = ["Open a new tab", "Go to skool.com/ radicalgardening", "Pick the plan and pay"];
    st.forEach((t, i) => {
      const y = 1.95 + i * 1.5;
      s.addShape(pres.shapes.OVAL, { x: M, y: y + 0.15, w: 0.95, h: 0.95, fill: { color: C.forest }, line: { color: C.forest } });
      T(s, String(i + 1), { x: M, y: y + 0.15, w: 0.95, h: 0.95, fontFace: HF, fontSize: 40, bold: true, color: C.cream, align: "center", valign: "middle" });
      T(s, t, { x: M + 1.25, y, w: 4.9, h: 1.25, fontFace: HF, fontSize: 32, bold: true, color: C.forest, valign: "middle" });
    });
    placeholder(s, "[SCREENSHOT: Skool join page]", 7.1, 1.95, 5.5, 4.4, "Show what the page looks like");
    notes(s, "Step 10. Release and call to action (1:18 to 1:20)\n\"If you already know you're in, now is the time. Open a new tab and go to skool.com/radicalgardening. Pick the plan and pay. If you're one of the first 5 annual members, you get the 1:1 planning session on top.\nShow what the page looks like, so no one gets stuck:");
  }
  {
    const s = newSlide();
    title(s, "When you join today, you get");
    const L = ["The Garden Blueprint Masterclass", "The design review", "Weekly live calls", "Community, answered daily", "The 4 Garden Toolkit tools", "The bonuses, plus 1:1 for the first 5"];
    L.forEach((t, i) => {
      const y = 1.85 + i * 0.73;
      dot(s, M + 0.05, y + 0.22, C.clay, 0.24);
      T(s, t, { x: M + 0.5, y, w: 6.8, h: 0.68, valign: "middle", bold: i === 5 });
    });
    card(s, 8.3, 1.85, 4.3, 4.45, C.forest);
    T(s, [{ text: "Value: more than $3,000", options: { color: C.sageXL, breakLine: true } }, { text: "$997", options: { fontFace: HF, fontSize: 80, bold: true, color: C.cream, breakLine: true } }, { text: "for the year", options: { color: C.sageXL } }], { x: 8.5, y: 1.95, w: 3.9, h: 4.25, align: "center", valign: "middle", paraSpaceAfter: 6 });
    notes(s, "Step 11. Final restack and handoff (1:20)\n\"One last time. When you join today, you get the Garden Blueprint, the design review, the weekly live calls, the community where I answer your questions every day, and the four tools in the Garden Toolkit. Plus the bonuses, and for the first 5 annual members, the 1:1 planning session. Total value more than $3000. You start for $997 for the year. Go to skool.com/radicalgardening. If you know you're in, don't wait. Sign up now and ask your questions after.\"");
  }

  // ---------------- Q&A ----------------
  sec("Q&A");
  divider({ kicker: "Q&A", t: "Your questions", sub: "Join now, and ask your questions after",
    notes: "\"I'll answer questions for the next while. If I don't get to yours, message me at [email].\"\n\nStep 12. Run the Q&A as a second close\nRussell says most of his sales happen after the price. So the Q&A is not an afterthought.\nDo not read the live chat questions unfiltered. One heckler can wreck your energy. Write 15 to 20 questions ahead of time, drawn from the objections below, and click through them.\nEach answer destroys one false belief, then ends with the call to action and the link. Answer, link, answer, link.\nHave a teammate answer the chat while you speak.\nKeep your energy up. People match your energy. Do not drop it at the end.\nLeave the offer on screen after the last question. Sales keep trickling in for a long time." });
  {
    const s = newSlide();
    title(s, "Question");
    placeholder(s, "[QUESTION HERE]", M, 1.85, 7.4, 3.3, "Duplicate this slide for each question");
    placeholder(s, "[COUNTDOWN TIMER HERE]", 8.55, 1.85, 4.05, 1.65, "30:00, add in Canva");
    s.addImage({ path: QR, x: 9.4, y: 3.7, w: 2.35, h: 2.35, altText: "QR code to skool.com/radicalgardening" });
    T(s, [{ text: "$997 for the full year", options: { fontFace: HF, fontSize: 34, bold: true, color: C.forest, breakLine: true } }, { text: "Questions after? Message me at [email]", options: { color: C.grey } }], { x: M, y: 5.35, w: 7.4, h: 1.2 });
    notes(s, "Q&A question template. Duplicate this slide for each pre-written question.\nEach answer destroys one false belief, then ends with the call to action and the link. Answer, link, answer, link.");
  }
  {
    const s = newSlide();
    T(s, "Join Radical Gardening", { x: M, y: 0.4, w: 7.3, h: 0.95, fontFace: HF, fontSize: 44, bold: true, color: C.forest, valign: "middle" });
    const L = ["Garden Blueprint Masterclass", "Design review", "Weekly live calls", "Community, answered daily", "4 Garden Toolkit tools, free", "Bonuses + 1:1 for the first 5"];
    L.forEach((t, i) => {
      const y = 1.45 + i * 0.52;
      dot(s, M + 0.05, y + 0.15, C.clay, 0.22);
      T(s, t, { x: M + 0.45, y, w: 6.8, h: 0.5, valign: "middle" });
    });
    T(s, [{ text: "$997 ", options: { fontFace: HF, fontSize: 44, bold: true, color: C.clayD } }, { text: "for the full year", options: { color: C.char } }], { x: M, y: 4.6, w: 7.3, h: 0.8, valign: "middle" });
    T(s, "skool.com/radicalgardening", { x: M, y: 5.5, w: 9.3, h: 0.95, fontFace: HF, fontSize: 46, bold: true, color: C.forest, valign: "middle" });
    placeholder(s, "[COUNTDOWN TIMER HERE]", 8.3, 1.35, 4.3, 1.6, "30:00, add in Canva");
    s.addImage({ path: QR, x: 10.25, y: 3.15, w: 2.3, h: 2.3, altText: "QR code to skool.com/radicalgardening" });
    T(s, "Scan to join", { x: 10.05, y: 5.5, w: 2.7, h: 0.5, bold: true, color: C.forest, align: "center", valign: "middle" });
    notes(s, "Keep the offer slide on screen for the whole Q&A with the link big, and a real countdown to the live-only bonus deadline. Do not run a clock for something that does not actually end.\n\n\"When you join today, you get the Garden Blueprint, the design review, the weekly live calls, the community where I answer your questions every day, and the four tools in the Garden Toolkit. Plus the bonuses, and for the first 5 annual members, the 1:1 planning session. Total value more than $3000. You start for $997 for the year. Go to skool.com/radicalgardening.\"\n\n\"If I don't get to yours, message me at [email].\"");
  }

  await Promise.all(tasks);
  const out = process.argv[2] || "Radical-Gardening-Webinar.pptx";
  await pres.writeFile({ fileName: out });
  console.log("wrote", out, "slides:", pres.slides.length);
}
build().catch((e) => { console.error(e); process.exit(1); });
