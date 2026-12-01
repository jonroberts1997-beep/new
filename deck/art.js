// Hand-built SVG illustrations in the Radical Gardening palette.
// Every function returns { svg, w, h } where w/h is the viewBox size.
const P = {
  forest: "#2F4A2E", forest2: "#3E5F3B", sage: "#8FA67A", sageL: "#C9D4B5", sageXL: "#E3E8D6",
  clay: "#B5643C", clayL: "#D9A07A", clayXL: "#EED2BD", soil: "#6B4A33", soilD: "#4E3524",
  ochre: "#C9A23A", cream: "#F5F0E6", paper: "#FBF8F1", char: "#2B2B28", grey: "#8C877C",
};
const wrap = (w, h, body) => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>` });

// ---------- primitives ----------
function leaf(x, y, len, ang, fill = P.forest, vein = true) {
  const w = len * 0.36;
  return `<g transform="translate(${x},${y}) rotate(${ang})"><path d="M0,0 C${len * 0.3},${-w} ${len * 0.75},${-w} ${len},0 C${len * 0.75},${w} ${len * 0.3},${w} 0,0Z" fill="${fill}"/>${vein ? `<path d="M${len * 0.08},0 L${len * 0.85},0" stroke="${P.cream}" stroke-opacity=".45" stroke-width="${Math.max(1.5, len / 28)}" stroke-linecap="round"/>` : ""}</g>`;
}
function sprout(x, y, s = 1, col = P.forest) {
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 C0,-30 2,-55 0,-80" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>${leaf(0, -55, 48, -150, col)}${leaf(0, -70, 52, -30, P.sage)}${leaf(0, -80, 34, -95, col)}</g>`;
}
function soilMound(x, y, w, h, col = P.soil) {
  return `<path d="M${x},${y} Q${x + w / 2},${y - h} ${x + w},${y} Z" fill="${col}"/>`;
}
function tomato(cx, cy, r, col = P.clay) {
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/><circle cx="${cx - r * 0.35}" cy="${cy - r * 0.3}" r="${r * 0.18}" fill="#fff" fill-opacity=".25"/>${leaf(cx, cy - r * 0.85, r * 0.55, -160, P.forest, false)}${leaf(cx, cy - r * 0.85, r * 0.55, -20, P.forest, false)}${leaf(cx, cy - r * 0.85, r * 0.45, -90, P.forest2, false)}</g>`;
}
function carrot(x, y, s = 1, ang = 0) {
  return `<g transform="translate(${x},${y}) rotate(${ang}) scale(${s})"><path d="M-16,0 Q0,-6 16,0 L2,90 Q0,96 -2,90Z" fill="${P.clay}"/><path d="M-8,25 L4,27 M-6,50 L5,48" stroke="${P.soil}" stroke-width="3" stroke-linecap="round"/>${leaf(0, 0, 40, -115, P.forest, false)}${leaf(0, 0, 44, -75, P.sage, false)}${leaf(0, 0, 36, -95, P.forest2, false)}</g>`;
}
function bed(x, y, w, h, plants = 3, col = P.soil) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10, h / 4)}" fill="${col}"/>`;
  for (let i = 0; i < plants; i++) {
    const px = x + (w / plants) * (i + 0.5);
    s += `<circle cx="${px}" cy="${y + h / 2}" r="${Math.min(w / plants, h) * 0.32}" fill="${i % 2 ? P.sage : P.forest2}"/>`;
  }
  return s;
}
function conifer(x, y, h, col = P.forest) {
  const w = h * 0.5;
  return `<g><rect x="${x - h * 0.03}" y="${y - h * 0.15}" width="${h * 0.06}" height="${h * 0.15}" fill="${P.soil}"/><path d="M${x},${y - h} L${x + w * 0.35},${y - h * 0.62} L${x + w * 0.18},${y - h * 0.62} L${x + w * 0.5},${y - h * 0.15} L${x - w * 0.5},${y - h * 0.15} L${x - w * 0.18},${y - h * 0.62} L${x - w * 0.35},${y - h * 0.62}Z" fill="${col}"/></g>`;
}
function bag(x, y, w, h, label = true, col = P.clayL) {
  return `<g><path d="M${x},${y + h * 0.12} Q${x + w / 2},${y - h * 0.04} ${x + w},${y + h * 0.12} L${x + w * 0.96},${y + h} L${x + w * 0.04},${y + h}Z" fill="${col}"/>${label ? `<rect x="${x + w * 0.2}" y="${y + h * 0.38}" width="${w * 0.6}" height="${h * 0.3}" rx="6" fill="${P.paper}"/>${leaf(x + w * 0.32, y + h * 0.53, w * 0.36, 0, P.sage, false)}` : ""}</g>`;
}
function bottle(x, y, s = 1, col = P.sage) {
  return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-8" y="-70" width="16" height="16" rx="3" fill="${P.char}"/><path d="M-10,-55 L10,-55 L22,-35 L22,0 L-22,0 L-22,-35Z" fill="${col}"/><rect x="-14" y="-30" width="28" height="18" rx="3" fill="${P.paper}"/></g>`;
}
function person(x, y, s = 1, col = P.forest, head = P.clayL) {
  return `<g transform="translate(${x},${y}) scale(${s})"><circle cx="0" cy="-78" r="18" fill="${head}"/><path d="M-26,0 L-26,-38 Q-26,-56 0,-56 Q26,-56 26,-38 L26,0Z" fill="${col}"/></g>`;
}
function circleIcon(inner, bg = P.sageXL, r = 100) {
  return wrap(200, 200, `<circle cx="100" cy="100" r="${r}" fill="${bg}"/>${inner}`);
}

// ---------- illustrations ----------
const A = {};

A.sprig = () => wrap(300, 300, `<path d="M150,280 C150,200 150,140 150,60" stroke="${P.forest}" stroke-width="9" fill="none" stroke-linecap="round"/>${leaf(150, 230, 95, -150, P.sage)}${leaf(150, 190, 95, -30, P.forest)}${leaf(150, 140, 85, -155, P.forest)}${leaf(150, 105, 80, -25, P.sage)}${leaf(150, 62, 60, -90, P.forest2)}`);

A.sprigLight = () => wrap(300, 300, `<path d="M150,280 C150,200 150,140 150,60" stroke="${P.sageL}" stroke-width="9" fill="none" stroke-linecap="round"/>${leaf(150, 230, 95, -150, P.sage)}${leaf(150, 190, 95, -30, P.sageL)}${leaf(150, 140, 85, -155, P.sageL)}${leaf(150, 105, 80, -25, P.sage)}${leaf(150, 62, 60, -90, P.sageL)}`);

A.house = () => wrap(480, 360, `
  <ellipse cx="240" cy="330" rx="230" ry="22" fill="${P.sageL}"/>
  <rect x="110" y="160" width="260" height="170" fill="${P.paper}" stroke="${P.char}" stroke-width="6"/>
  <path d="M80,170 L240,50 L400,170Z" fill="${P.clay}"/>
  <rect x="215" y="235" width="50" height="95" fill="${P.forest}"/>
  <rect x="135" y="200" width="55" height="50" fill="${P.sageXL}" stroke="${P.char}" stroke-width="5"/>
  <rect x="290" y="200" width="55" height="50" fill="${P.sageXL}" stroke="${P.char}" stroke-width="5"/>
  <rect x="320" y="80" width="28" height="55" fill="${P.soilD}"/>
  <circle cx="60" cy="300" r="34" fill="${P.sage}"/><circle cx="420" cy="300" r="30" fill="${P.sage}"/>
  <rect x="0" y="318" width="480" height="14" rx="7" fill="${P.sage}"/>`);

A.handSoil = () => wrap(440, 360, `
  <path d="M60,200 Q70,330 220,330 Q370,330 380,200 Z" fill="${P.clayL}"/>
  <path d="M60,200 Q220,240 380,200" stroke="${P.clay}" stroke-width="6" fill="none"/>
  <path d="M85,205 Q220,120 355,205 Q220,250 85,205Z" fill="${P.soil}"/>
  <circle cx="160" cy="185" r="7" fill="${P.soilD}"/><circle cx="250" cy="178" r="9" fill="${P.soilD}"/><circle cx="300" cy="195" r="6" fill="${P.soilD}"/><circle cx="200" cy="200" r="5" fill="${P.soilD}"/>
  ${sprout(220, 180, 1.3)}
  <path d="M380,200 Q420,210 425,250 Q400,250 378,235" fill="${P.clayL}"/>`);

A.tomatoRoute = () => wrap(560, 300, `
  <path d="M90,150 C200,40 330,260 470,140" stroke="${P.grey}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" fill="none"/>
  <circle cx="70" cy="160" r="16" fill="${P.grey}"/>
  <rect x="400" y="80" width="140" height="130" rx="22" fill="${P.sageXL}" fill-opacity=".9" stroke="${P.grey}" stroke-width="4"/>
  ${tomato(470, 152, 44)}
  <path d="M410,95 L530,195 M420,200 L530,92" stroke="#fff" stroke-opacity=".7" stroke-width="5"/>
  <rect x="400" y="80" width="140" height="130" rx="22" fill="none" stroke="${P.grey}" stroke-width="4"/>`);

A.basket = () => wrap(460, 340, `
  ${tomato(150, 150, 46)}${tomato(240, 130, 40, "#A85735")}${carrot(320, 80, 1.1, 25)}
  <circle cx="300" cy="170" r="45" fill="${P.forest2}"/><circle cx="285" cy="160" r="22" fill="${P.sage}"/>
  <path d="M60,180 L400,180 L360,320 L100,320Z" fill="${P.clayL}"/>
  <path d="M80,220 L380,220 M90,260 L370,260 M100,295 L360,295" stroke="${P.clay}" stroke-width="7"/>
  <path d="M120,180 Q230,10 340,180" stroke="${P.clay}" stroke-width="12" fill="none"/>`);

A.groceryBasket = () => wrap(440, 340, `
  <rect x="90" y="60" width="70" height="120" rx="10" fill="${P.sageXL}" stroke="${P.grey}" stroke-width="4"/><rect x="100" y="90" width="50" height="30" fill="${P.grey}" fill-opacity=".5"/>
  <rect x="180" y="80" width="90" height="100" rx="8" fill="${P.clayXL}" stroke="${P.grey}" stroke-width="4"/>
  ${bottle(320, 180, 1.2, P.sageL)}
  <path d="M40,170 L400,170 L360,320 L80,320Z" fill="${P.grey}" fill-opacity=".35"/>
  <path d="M40,170 L400,170 L360,320 L80,320Z" fill="none" stroke="${P.char}" stroke-width="7" stroke-linejoin="round"/>
  <path d="M70,220 L370,220 M85,270 L355,270 M150,170 L160,320 M220,170 L220,320 M290,170 L280,320" stroke="${P.char}" stroke-width="5"/>`);

A.sproutQuestion = () => wrap(400, 360, `
  ${soilMound(60, 330, 280, 70)}
  ${sprout(200, 300, 1.7)}
  <text x="300" y="130" font-family="Lora" font-weight="700" font-size="120" fill="${P.clay}">?</text>`);

A.handsSeedling = () => wrap(440, 360, `
  ${soilMound(120, 250, 200, 60)}${sprout(220, 230, 1.6)}
  <path d="M40,250 Q60,330 170,330 L220,330 L220,250 Z" fill="${P.clayL}"/>
  <path d="M400,250 Q380,330 270,330 L220,330 L220,250 Z" fill="${P.clayL}"/>
  <path d="M40,250 L400,250" stroke="${P.clay}" stroke-width="6"/>
  <path d="M220,255 L220,328" stroke="${P.clay}" stroke-width="5"/>`);

A.wilted = () => wrap(460, 340, `
  <rect x="40" y="250" width="380" height="70" rx="14" fill="${P.soil}"/>
  <path d="M60,252 L400,252" stroke="${P.soilD}" stroke-width="5" stroke-dasharray="10 18"/>
  ${[110, 230, 350].map((x, i) => `<path d="M${x},252 C${x},210 ${x + 10},190 ${x + 40},${200 + i * 6}" stroke="${P.sage}" stroke-width="7" fill="none" stroke-linecap="round"/>${leaf(x + 38, 200 + i * 6, 38, 100, P.ochre, false)}${leaf(x + 4, 220, 32, 150, P.sageL, false)}`).join("")}
  <circle cx="380" cy="80" r="40" fill="${P.ochre}" fill-opacity=".6"/>`);

A.screens = () => wrap(520, 340, `
  ${[[40, 60, -6], [190, 30, 0], [340, 70, 6]].map(([x, y, r], i) => `<g transform="rotate(${r} ${x + 70} ${y + 110})"><rect x="${x}" y="${y}" width="140" height="230" rx="20" fill="${P.char}"/><rect x="${x + 10}" y="${y + 18}" width="120" height="180" rx="8" fill="${[P.sageXL, P.clayXL, P.sageL][i]}"/><path d="M${x + 58},${y + 85} L${x + 58},${y + 130} L${x + 92},${y + 107}Z" fill="${P.char}" fill-opacity=".6"/></g>`).join("")}
  <path d="M110,20 l-40,-10 m40,10 l-25,25" stroke="${P.clay}" stroke-width="7" stroke-linecap="round"/>
  <path d="M260,10 l0,-5" stroke="${P.clay}" stroke-width="7"/>
  <path d="M430,30 l40,-15 m-40,15 l30,25" stroke="${P.clay}" stroke-width="7" stroke-linecap="round"/>
  <text x="235" y="335" font-family="Lora" font-weight="700" font-size="56" fill="${P.clay}">? ? ?</text>`);

A.chaos = () => wrap(520, 340, `
  <rect x="0" y="40" width="520" height="290" rx="30" fill="${P.sageL}"/>
  <g transform="rotate(-12 120 120)">${bed(50, 90, 150, 45, 3)}</g>
  <g transform="rotate(8 360 110)">${bed(300, 80, 120, 40, 2)}</g>
  <g transform="rotate(20 220 230)">${bed(160, 210, 110, 36, 2)}</g>
  ${bag(360, 190, 80, 110)}${bag(60, 210, 70, 95, true, P.ochre)}
  ${bottle(300, 320, 1.1, P.clayL)}`);

A.weeds = () => wrap(480, 340, `
  <rect x="40" y="230" width="400" height="90" rx="14" fill="${P.soil}"/>
  ${Array.from({ length: 11 }, (_, i) => { const x = 60 + i * 36; const h = 70 + (i * 37) % 90; return `<path d="M${x},235 Q${x - 15},${235 - h / 2} ${x + 5},${235 - h}" stroke="${i % 2 ? P.sage : P.forest2}" stroke-width="7" fill="none" stroke-linecap="round"/>${leaf(x - 6, 235 - h / 2, 30, i % 2 ? 200 : -20, i % 2 ? P.sage : P.forest2, false)}`; }).join("")}
`);

A.mountains = () => wrap(560, 320, `
  <path d="M0,300 L130,120 L220,220 L330,70 L460,230 L520,170 L560,220 L560,300Z" fill="${P.sage}"/>
  <path d="M0,300 L90,210 L180,260 L300,170 L420,270 L560,240 L560,300Z" fill="${P.forest2}"/>
  <path d="M330,70 L300,110 L318,105 L330,120 L344,104 L360,112Z" fill="${P.paper}"/>
  ${conifer(80, 300, 70)}${conifer(110, 300, 55, P.forest2)}${conifer(480, 300, 65)}
  <circle cx="460" cy="70" r="34" fill="${P.ochre}" fill-opacity=".7"/>`);

A.frontLawn = () => wrap(560, 340, `
  <rect x="0" y="200" width="560" height="140" rx="20" fill="${P.sageL}"/>
  <rect x="330" y="80" width="190" height="130" fill="${P.paper}" stroke="${P.char}" stroke-width="5"/>
  <path d="M310,90 L425,10 L540,90Z" fill="${P.clay}"/>
  <rect x="405" y="140" width="40" height="70" fill="${P.forest}"/>
  ${bed(40, 225, 220, 34, 5)}${bed(40, 280, 220, 34, 5)}
  <path d="M30,215 L270,215 L270,325 L30,325Z" fill="none" stroke="${P.clay}" stroke-width="4" stroke-dasharray="10 10"/>`);

A.smallSprout = () => wrap(400, 340, `<rect x="0" y="250" width="400" height="90" rx="20" fill="${P.sageL}"/>${soilMound(130, 262, 140, 36)}${sprout(200, 250, 2)}`);

A.plot = (label) => wrap(400, 400, `
  <rect x="20" y="20" width="360" height="360" rx="18" fill="${P.sageL}"/>
  ${[0, 1, 2, 3, 4].map((i) => bed(55, 55 + i * 64, 290, 40, 6)).join("")}`);

A.grass = () => wrap(400, 400, `
  <rect x="20" y="20" width="360" height="360" rx="18" fill="${P.sage}"/>
  ${Array.from({ length: 48 }, (_, i) => { const x = 45 + (i % 8) * 45, y = 60 + Math.floor(i / 8) * 55; return `<path d="M${x},${y} l-6,-18 M${x},${y} l0,-22 M${x},${y} l7,-17" stroke="${P.forest2}" stroke-width="4" stroke-linecap="round"/>`; }).join("")}`);

A.blueprint = () => wrap(520, 360, `
  <rect x="30" y="30" width="460" height="300" rx="16" fill="${P.forest}"/>
  <rect x="55" y="55" width="410" height="250" rx="8" fill="none" stroke="${P.sageL}" stroke-width="3" stroke-dasharray="8 8"/>
  ${[0, 1, 2].map((i) => `<rect x="${85 + i * 130}" y="85" width="90" height="130" rx="8" fill="none" stroke="${P.paper}" stroke-width="5"/>${leaf(110 + i * 130, 150, 40, -30, P.sage, false)}`).join("")}
  <circle cx="400" cy="260" r="26" fill="none" stroke="${P.ochre}" stroke-width="5"/>
  <path d="M85,260 L340,260" stroke="${P.paper}" stroke-width="5" stroke-dasharray="14 10"/>`);

A.pile = () => wrap(520, 340, `
  ${bag(40, 160, 130, 170)}${bag(150, 120, 140, 210, true, P.ochre)}${bag(280, 170, 120, 160, true, P.clay)}
  ${bottle(430, 330, 1.4, P.sage)}${bottle(480, 330, 1.1, P.sageL)}
  <rect x="190" y="40" width="14" height="110" fill="${P.soilD}" transform="rotate(-20 197 95)"/><path d="M160,130 l50,0 l-6,50 l-38,0z" fill="${P.grey}" transform="rotate(-20 185 150)"/>
  <rect x="330" y="60" width="110" height="80" rx="10" fill="${P.char}"/><path d="M375,85 L375,115 L400,100Z" fill="${P.paper}"/>`);

A.forest = () => wrap(560, 340, `
  <rect x="0" y="280" width="560" height="60" rx="16" fill="${P.soil}"/>
  <path d="M0,290 Q140,262 280,288 Q420,262 560,290 L560,300 L0,300Z" fill="${P.clayL}"/>
  ${conifer(70, 290, 220, P.forest2)}${conifer(170, 290, 280)}${conifer(280, 290, 200, P.sage)}${conifer(380, 290, 260)}${conifer(480, 290, 210, P.forest2)}
  ${leaf(120, 300, 30, 20, P.ochre, false)}${leaf(330, 298, 28, -15, P.clay, false)}${leaf(440, 302, 26, 10, P.ochre, false)}`);

A.cover = () => circleIcon(`<rect x="40" y="110" width="120" height="50" rx="10" fill="${P.soil}"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${42 + i * 17}" y="${92 + (i % 3) * 5}" width="22" height="10" rx="4" fill="${P.ochre}" transform="rotate(${(i % 2 ? 1 : -1) * 15} ${52 + i * 17} 97)"/>`).join("")}`);
A.feed = () => circleIcon(`<path d="M50,150 L150,150 L135,80 L65,80Z" fill="${P.soil}"/>${leaf(70, 80, 40, -60, P.sage, false)}${leaf(110, 78, 34, -120, P.forest2, false)}<circle cx="100" cy="70" r="10" fill="${P.clay}"/><path d="M60,115 L140,115" stroke="${P.soilD}" stroke-width="5"/>`);
A.life = () => circleIcon(`<rect x="35" y="95" width="130" height="65" rx="14" fill="${P.soil}"/><path d="M55,130 Q75,110 95,130 T135,130 T150,122" stroke="${P.clayXL}" stroke-width="12" fill="none" stroke-linecap="round"/>${sprout(100, 95, 0.75)}`);

A.bucket = () => wrap(440, 380, `
  <path d="M110,60 Q220,-20 330,60" stroke="${P.char}" stroke-width="7" fill="none"/>
  <path d="M90,70 L350,70 L320,330 L120,330Z" fill="${P.sage}"/>
  <ellipse cx="220" cy="70" rx="130" ry="24" fill="${P.forest2}"/><ellipse cx="220" cy="74" rx="112" ry="16" fill="#7FA3B8" fill-opacity=".8"/>
  <circle cx="300" cy="250" r="14" fill="${P.char}"/>
  <path d="M310,255 Q360,280 360,330 Q360,350 345,355" stroke="#7FA3B8" stroke-width="12" fill="none" stroke-linecap="round"/>
  <ellipse cx="350" cy="365" rx="60" ry="10" fill="#7FA3B8" fill-opacity=".6"/>
  <path d="M120,120 L330,120 M125,200 L322,200" stroke="${P.forest2}" stroke-width="5" opacity=".4"/>`);

A.bags = () => wrap(480, 340, `${bag(30, 110, 140, 210)}${bag(170, 70, 150, 250, true, P.ochre)}${bag(310, 120, 140, 200, true, P.clay)}`);

A.clockJob = () => wrap(480, 340, `
  <circle cx="160" cy="170" r="130" fill="${P.paper}" stroke="${P.forest}" stroke-width="14"/>
  <path d="M160,170 L160,90 M160,170 L215,200" stroke="${P.char}" stroke-width="12" stroke-linecap="round"/>
  ${[0, 90, 180, 270].map((a) => `<rect x="155" y="52" width="10" height="22" fill="${P.forest}" transform="rotate(${a} 160 170)"/>`).join("")}
  ${bed(310, 210, 150, 50, 3)}${sprout(385, 205, 0.9)}`);

A.forestSmall = () => wrap(480, 340, `<rect x="0" y="270" width="480" height="70" rx="16" fill="${P.soil}"/>${conifer(90, 280, 220, P.forest2)}${conifer(200, 280, 260)}${conifer(320, 280, 200, P.sage)}${conifer(410, 280, 240)}`);

A.gardenCenter = () => wrap(560, 400, `
  <rect x="10" y="10" width="540" height="380" rx="26" fill="${P.sageL}"/>
  ${bed(40, 40, 210, 60, 4)}${bed(40, 130, 210, 60, 4)}${bed(40, 220, 210, 60, 4)}
  <path d="M290,50 Q350,-10 410,50 L410,140 L290,140Z" fill="${P.paper}" stroke="${P.forest}" stroke-width="5"/>${bed(300, 95, 100, 40, 2)}
  <path d="M440,40 L440,150 M520,40 L520,150 M440,60 L520,60 M440,95 L520,95 M440,130 L520,130" stroke="${P.soilD}" stroke-width="6"/>${leaf(455, 110, 40, -40, P.forest2, false)}${leaf(500, 75, 36, -150, P.sage, false)}
  <path d="M300,190 L400,190 L390,280 L310,280Z" fill="${P.soil}"/>${leaf(320, 190, 30, -60, P.sage, false)}${leaf(360, 190, 30, -120, P.ochre, false)}
  <rect x="430" y="190" width="100" height="90" fill="${P.clayL}"/><path d="M420,195 L480,160 L540,195Z" fill="${P.clay}"/>
  <path d="M40,330 L520,330" stroke="#7FA3B8" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 22"/>
  <path d="M30,300 L530,300" stroke="${P.clayXL}" stroke-width="14" stroke-linecap="round"/>`);

A.clock = () => circleIcon(`<circle cx="100" cy="100" r="55" fill="${P.paper}" stroke="${P.forest}" stroke-width="10"/><path d="M100,100 L100,65 M100,100 L125,112" stroke="${P.char}" stroke-width="9" stroke-linecap="round"/>`);
A.coin = () => circleIcon(`<circle cx="100" cy="100" r="55" fill="${P.ochre}"/><circle cx="100" cy="100" r="42" fill="none" stroke="${P.paper}" stroke-width="5"/><text x="100" y="122" text-anchor="middle" font-family="Lora" font-weight="700" font-size="62" fill="${P.paper}">$</text>`);
A.growUp = () => circleIcon(`<path d="M45,150 L80,120 L110,135 L155,75" stroke="${P.forest}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M135,70 L160,70 L160,95" stroke="${P.forest}" stroke-width="10" fill="none" stroke-linecap="round"/>${sprout(60, 160, 0.55, P.clay)}`);
A.heartCarrot = () => circleIcon(`<path d="M100,160 C30,115 40,55 80,55 C95,55 100,70 100,75 C100,70 105,55 120,55 C160,55 170,115 100,160Z" fill="${P.clay}"/>${leaf(100, 70, 38, -110, P.forest, false)}${leaf(100, 70, 38, -70, P.sage, false)}`);

A.layers = () => wrap(480, 360, `
  <rect x="40" y="250" width="400" height="90" rx="12" fill="${P.soilD}"/>
  <rect x="40" y="200" width="400" height="56" fill="#C8A77E"/>
  ${Array.from({ length: 14 }, (_, i) => `<rect x="${50 + i * 28}" y="${160 + (i % 3) * 8}" width="40" height="8" rx="4" fill="${P.soil}" transform="rotate(${(i % 2 ? 18 : -14)} ${70 + i * 28} 170)"/>`).join("")}
  <path d="M40,160 Q240,110 440,160 L440,145 Q240,60 40,145Z" fill="${P.soil}"/>
  ${sprout(150, 120, 0.9)}${sprout(320, 115, 1.0)}`);

A.houseFrame = () => wrap(480, 360, `
  <rect x="40" y="300" width="400" height="40" fill="${P.grey}"/>
  <path d="M80,300 L80,150 M400,300 L400,150 M80,150 L240,50 L400,150 M160,300 L160,100 M240,300 L240,50 M320,300 L320,100 M80,225 L400,225" stroke="${P.clayL}" stroke-width="10" stroke-linecap="round" fill="none"/>
  <rect x="330" y="230" width="70" height="60" rx="8" fill="${P.paper}" stroke="${P.clay}" stroke-width="5"/><rect x="345" y="210" width="40" height="22" rx="4" fill="${P.clay}"/>
  <text x="300" y="80" font-family="Lora" font-weight="700" font-size="80" fill="${P.clay}">?</text>`);

A.stones = () => wrap(520, 300, `
  <path d="M30,230 C150,150 300,290 490,180" stroke="${P.sageL}" stroke-width="60" fill="none" stroke-linecap="round"/>
  ${[[90, 200, "3"], [200, 215, "1"], [320, 225, "4"], [430, 195, "2"]].map(([x, y, n]) => `<ellipse cx="${x}" cy="${y}" rx="48" ry="34" fill="${P.paper}" stroke="${P.grey}" stroke-width="5"/><text x="${x}" y="${y + 17}" text-anchor="middle" font-family="Lato" font-weight="900" font-size="48" fill="${P.clay}">${n}</text>`).join("")}`);

A.notepad = () => wrap(400, 420, `
  <rect x="60" y="40" width="280" height="360" rx="14" fill="${P.paper}" stroke="${P.char}" stroke-width="6"/>
  ${[90, 120, 150, 180, 210, 240, 270, 300].map((x) => `<circle cx="${x}" cy="40" r="9" fill="${P.char}"/>`).join("")}
  ${[0, 1, 2, 3].map((i) => `<rect x="95" y="${105 + i * 75}" width="34" height="34" rx="6" fill="none" stroke="${P.forest}" stroke-width="5"/><path d="M101,${122 + i * 75} l9,9 l16,-18" stroke="${P.clay}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M150,${122 + i * 75} L${300 - i * 15},${122 + i * 75}" stroke="${P.grey}" stroke-width="8" stroke-linecap="round"/>`).join("")}
  <rect x="300" y="180" width="18" height="190" rx="4" fill="${P.ochre}" transform="rotate(25 310 275)"/>`);

// Roadmap step icons (to sit in circles)
A.stepDesign = () => circleIcon(`<rect x="45" y="50" width="110" height="100" rx="8" fill="${P.paper}"/><rect x="60" y="65" width="35" height="70" rx="4" fill="none" stroke="${P.forest}" stroke-width="5"/><rect x="105" y="65" width="35" height="70" rx="4" fill="none" stroke="${P.forest}" stroke-width="5"/><rect x="120" y="30" width="14" height="80" rx="3" fill="${P.ochre}" transform="rotate(35 127 70)"/>`, P.sageL);
A.stepBuild = () => circleIcon(`<rect x="40" y="120" width="120" height="40" fill="${P.soilD}"/><rect x="40" y="100" width="120" height="22" fill="#C8A77E"/><rect x="40" y="82" width="120" height="20" fill="${P.soil}"/><rect x="95" y="25" width="10" height="70" fill="${P.paper}"/><path d="M85,90 L115,90 L110,120 L90,120Z" fill="${P.paper}"/>`, P.sageL);
A.stepPlant = () => circleIcon(`${soilMound(45, 160, 110, 34)}${sprout(100, 150, 1.05)}`, P.sageL);
A.stepTend = () => circleIcon(`<path d="M55,95 L125,95 L120,155 L60,155Z" fill="${P.paper}"/><path d="M122,105 L165,70" stroke="${P.paper}" stroke-width="12" stroke-linecap="round"/><path d="M70,95 Q90,60 110,95" stroke="${P.paper}" stroke-width="8" fill="none"/>${[0, 1, 2].map((i) => `<circle cx="${170 + i * 4}" cy="${88 + i * 16}" r="5" fill="#7FA3B8"/>`).join("")}`, P.sageL);

A.thumbPlant = () => wrap(400, 340, `${soilMound(80, 320, 240, 60)}${sprout(200, 290, 2.1)}<circle cx="320" cy="80" r="40" fill="${P.ochre}" fill-opacity=".55"/>`);

A.cart = () => circleIcon(`<path d="M35,60 L60,60 L75,130 L150,130 L162,80 L65,80" stroke="${P.char}" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="85" cy="152" r="10" fill="${P.char}"/><circle cx="140" cy="152" r="10" fill="${P.char}"/><text x="112" y="122" text-anchor="middle" font-family="Lora" font-weight="700" font-size="38" fill="${P.clay}">?</text>`, P.clayXL);
A.steward = () => circleIcon(`${soilMound(40, 160, 120, 34)}${sprout(100, 150, 1.0)}<rect x="40" y="158" width="120" height="8" rx="4" fill="${P.soil}"/>`, P.sageL);

A.boxes = () => wrap(480, 340, `
  <rect x="40" y="170" width="170" height="150" fill="${P.clayL}"/><path d="M40,170 L125,200 L210,170" stroke="${P.clay}" stroke-width="6" fill="none"/>
  <rect x="190" y="210" width="140" height="110" fill="${P.clayXL}" stroke="${P.clayL}" stroke-width="5"/>
  <rect x="80" y="70" width="130" height="100" fill="${P.clayXL}" stroke="${P.clayL}" stroke-width="5"/>
  ${bed(350, 270, 110, 40, 2)}<path d="M350,250 L460,320 M460,250 L350,320" stroke="${P.clay}" stroke-width="7" stroke-linecap="round"/>`);

A.clayRoots = () => wrap(520, 340, `
  <rect x="20" y="80" width="480" height="240" rx="18" fill="#B98A5E"/>
  ${[[60, 140], [200, 210], [360, 150], [420, 260], [120, 270]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="14" fill="#A6774D"/>`).join("")}
  <path d="M120,80 C130,150 90,190 140,260 M140,180 C180,190 200,230 250,240 M330,80 C320,140 380,170 360,230 C350,270 400,290 440,300 M360,170 C410,160 440,190 470,170" stroke="${P.paper}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${[[100, 82], [140, 70], [330, 80], [370, 72], [250, 78]].map(([x, y], i) => `<path d="M${x},${y + 2} Q${x + 8},${y - 35} ${x + 20},${y - 60}" stroke="${P.forest2}" stroke-width="6" fill="none"/>${leaf(x + 12, y - 35, 34, i % 2 ? -150 : -30, i % 2 ? P.sage : P.forest2, false)}`).join("")}
  <circle cx="460" cy="40" r="14" fill="${P.char}"/><circle cx="480" cy="55" r="12" fill="${P.char}"/><circle cx="462" cy="62" r="12" fill="${P.forest}"/>`);

A.raceFlag = () => wrap(440, 360, `
  <rect x="20" y="300" width="400" height="40" rx="12" fill="${P.sageL}"/>
  <path d="M40,320 L400,320" stroke="${P.paper}" stroke-width="5" stroke-dasharray="20 14"/>
  <rect x="300" y="40" width="10" height="270" fill="${P.char}"/>
  ${Array.from({ length: 12 }, (_, i) => { const c = i % 4, r = Math.floor(i / 4); return `<rect x="${310 + c * 28}" y="${45 + r * 28}" width="28" height="28" fill="${(c + r) % 2 ? P.paper : P.char}"/>`; }).join("")}
  ${person(130, 300, 1.4, P.clay)}<path d="M110,230 L70,260 M150,230 L190,200" stroke="${P.clay}" stroke-width="14" stroke-linecap="round"/>`);

A.seedTable = () => wrap(600, 380, `
  <rect x="20" y="300" width="560" height="26" rx="6" fill="${P.soil}"/><rect x="60" y="326" width="22" height="54" fill="${P.soilD}"/><rect x="518" y="326" width="22" height="54" fill="${P.soilD}"/>
  ${[[60, 180, -18, P.clayL], [140, 160, 10, P.sageL], [230, 190, -6, P.ochre], [110, 220, 24, P.clayXL], [300, 170, 14, P.sage], [200, 240, -28, P.clay]].map(([x, y, r, c]) => `<g transform="rotate(${r} ${x + 45} ${y + 55})"><rect x="${x}" y="${y}" width="90" height="115" rx="6" fill="${c}"/><rect x="${x + 12}" y="${y + 12}" width="66" height="55" rx="4" fill="${P.paper}"/>${leaf(x + 22, y + 40, 46, -20, P.forest2, false)}</g>`).join("")}
  ${[[400, 250, 30], [430, 270, -15], [370, 280, 60]].map(([x, y, r]) => `<rect x="${x}" y="${y}" width="16" height="60" rx="3" fill="${P.paper}" stroke="${P.grey}" stroke-width="3" transform="rotate(${r} ${x} ${y})"/>`).join("")}
  <g transform="rotate(8 500 200)"><rect x="450" y="110" width="110" height="190" rx="16" fill="${P.char}"/><rect x="460" y="125" width="90" height="150" rx="6" fill="${P.sageXL}"/>${[0, 1, 2, 3].map((i) => `<rect x="468" y="${133 + i * 35}" width="74" height="28" rx="4" fill="${P.clayXL}"/><path d="M500,${140 + i * 35} l0,14 l12,-7z" fill="${P.char}"/>`).join("")}</g>`);

A.gift = () => wrap(440, 360, `
  <rect x="80" y="150" width="280" height="190" rx="10" fill="${P.forest}"/><rect x="60" y="110" width="320" height="60" rx="10" fill="${P.forest2}"/>
  <rect x="200" y="110" width="40" height="230" fill="${P.ochre}"/>
  <path d="M220,110 C150,40 110,90 150,110Z M220,110 C290,40 330,90 290,110Z" fill="${P.ochre}"/>
  ${sprout(330, 110, 0.9, P.sage)}`);

// stack icons
A.icMasterclass = () => circleIcon(`<rect x="40" y="55" width="120" height="85" rx="10" fill="${P.forest}"/><path d="M90,78 L90,118 L122,98Z" fill="${P.paper}"/><rect x="80" y="145" width="40" height="10" rx="3" fill="${P.forest}"/>`);
A.icReview = () => circleIcon(`${bed(40, 70, 90, 34, 3)}${bed(40, 115, 90, 34, 3)}<circle cx="125" cy="95" r="32" fill="${P.paper}" fill-opacity=".6" stroke="${P.clay}" stroke-width="10"/><path d="M148,118 L172,145" stroke="${P.clay}" stroke-width="14" stroke-linecap="round"/>`);
A.icLive = () => circleIcon(`<rect x="35" y="55" width="130" height="90" rx="10" fill="${P.forest}"/>${[[55, 70], [105, 70], [55, 108], [105, 108]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="42" height="30" rx="4" fill="${[P.sageL, P.clayL, P.sage, P.ochre][i]}"/>`).join("")}<circle cx="150" cy="55" r="12" fill="${P.clay}"/>`);
A.icCommunity = () => circleIcon(`${person(65, 150, 0.75, P.sage)}${person(135, 150, 0.75, P.clay)}${person(100, 160, 0.95, P.forest)}`);
A.icToolkit = () => circleIcon(`<rect x="40" y="80" width="120" height="75" rx="10" fill="${P.clay}"/><path d="M75,80 L75,62 Q75,55 82,55 L118,55 Q125,55 125,62 L125,80" stroke="${P.clay}" stroke-width="10" fill="none"/><rect x="40" y="105" width="120" height="10" fill="${P.soilD}" fill-opacity=".4"/>`);
A.icCalendar = () => circleIcon(`<rect x="45" y="55" width="110" height="100" rx="10" fill="${P.paper}" stroke="${P.forest}" stroke-width="6"/><rect x="45" y="55" width="110" height="26" rx="8" fill="${P.forest}"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${58 + (i % 3) * 30}" y="${90 + Math.floor(i / 3) * 21}" width="22" height="14" rx="3" fill="${i === 4 ? P.clay : P.sageL}"/>`).join("")}`);
A.icBeds = () => circleIcon(`<rect x="40" y="45" width="120" height="110" rx="10" fill="${P.sageL}"/>${bed(52, 57, 96, 22, 4)}${bed(52, 89, 96, 22, 4)}${bed(52, 121, 96, 22, 4)}`);
A.icLibrary = () => circleIcon(`${[[45, P.forest], [72, P.clay], [99, P.sage], [126, P.ochre]].map(([x, c], i) => `<rect x="${x}" y="${55 + (i % 2) * 10}" width="24" height="${95 - (i % 2) * 10}" rx="4" fill="${c}"/>`).join("")}<rect x="38" y="150" width="124" height="8" rx="3" fill="${P.soil}"/>`);
A.icRhythm = () => circleIcon(`<circle cx="100" cy="100" r="50" fill="none" stroke="${P.sage}" stroke-width="12"/><path d="M100,50 A50,50 0 0 1 150,100" stroke="${P.clay}" stroke-width="12" fill="none"/><circle cx="100" cy="100" r="18" fill="${P.ochre}"/>`);
A.icWorkbook = () => circleIcon(`<rect x="55" y="45" width="90" height="115" rx="8" fill="${P.forest}"/><rect x="70" y="62" width="60" height="40" rx="4" fill="${P.paper}"/>${leaf(78, 85, 40, -25, P.sage, false)}<path d="M70,120 L130,120 M70,138 L115,138" stroke="${P.sageL}" stroke-width="7" stroke-linecap="round"/>`);
A.icWins = () => circleIcon(`${[0, 1, 2].map((i) => `<circle cx="${58 + i * 42}" cy="100" r="18" fill="${P.forest}"/><path d="M${49 + i * 42},100 l7,7 l12,-13" stroke="${P.paper}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("")}`);
A.ic1on1 = () => circleIcon(`${person(70, 150, 0.8, P.forest)}${person(130, 150, 0.8, P.clay)}<rect x="60" y="150" width="80" height="12" rx="4" fill="${P.soil}"/>`);
A.icShield = () => wrap(360, 400, `<path d="M180,20 L320,70 L320,190 C320,290 250,350 180,380 C110,350 40,290 40,190 L40,70Z" fill="${P.forest}"/><path d="M180,55 L290,95 L290,190 C290,270 235,320 180,345 C125,320 70,270 70,190 L70,95Z" fill="none" stroke="${P.sageL}" stroke-width="6"/>${sprout(180, 290, 1.6, P.sageL)}`);
A.icChat = () => circleIcon(`<path d="M40,55 Q40,40 55,40 L145,40 Q160,40 160,55 L160,120 Q160,135 145,135 L85,135 L55,165 L60,135 L55,135 Q40,135 40,120Z" fill="${P.clay}"/><circle cx="72" cy="88" r="9" fill="${P.paper}"/><circle cx="100" cy="88" r="9" fill="${P.paper}"/><circle cx="128" cy="88" r="9" fill="${P.paper}"/>`, P.clayXL);
A.icSpace = () => circleIcon(`<rect x="50" y="50" width="100" height="100" rx="6" fill="${P.sageL}" stroke="${P.forest}" stroke-width="6" stroke-dasharray="12 8"/>${sprout(100, 140, 0.7)}`);
A.icSoil = () => circleIcon(`<rect x="40" y="70" width="120" height="25" fill="${P.soil}"/><rect x="40" y="95" width="120" height="25" fill="#C8A77E"/><rect x="40" y="120" width="120" height="30" rx="6" fill="${P.soilD}"/>${leaf(70, 70, 34, -60, P.forest2, false)}${leaf(120, 70, 34, -120, P.sage, false)}`);
A.icSeason = () => circleIcon(`<circle cx="100" cy="100" r="55" fill="${P.paper}"/><path d="M100,45 A55,55 0 0 1 155,100 L100,100Z" fill="${P.sage}"/><path d="M155,100 A55,55 0 0 1 100,155 L100,100Z" fill="${P.ochre}"/><path d="M100,155 A55,55 0 0 1 45,100 L100,100Z" fill="${P.clay}"/><path d="M45,100 A55,55 0 0 1 100,45 L100,100Z" fill="${P.sageL}"/>`);
A.icSupport = () => circleIcon(`${person(72, 150, 0.85, P.forest)}${person(128, 150, 0.85, P.clay)}<path d="M100,60 C80,40 60,60 100,85 C140,60 120,40 100,60Z" fill="${P.clay}"/>`);
A.icFamily = () => circleIcon(`${person(65, 155, 0.8, P.forest)}${person(140, 155, 0.8, P.clay)}${person(102, 160, 0.55, P.sage)}`);
A.icNeighbors = () => circleIcon(`<rect x="40" y="90" width="55" height="60" fill="${P.paper}"/><path d="M33,95 L67,65 L102,95Z" fill="${P.clay}"/>${person(140, 155, 0.8, P.forest)}<path d="M165,95 L180,70" stroke="${P.clayL}" stroke-width="10" stroke-linecap="round"/>`);
A.icBasket = () => circleIcon(`${tomato(80, 85, 22)}${carrot(120, 55, 0.6, 20)}<path d="M40,100 L160,100 L145,155 L55,155Z" fill="${P.clayL}"/><path d="M50,122 L150,122" stroke="${P.clay}" stroke-width="5"/>`);
A.icKid = () => circleIcon(`${person(100, 160, 0.9, P.sage)}${carrot(140, 85, 0.55, -20)}`);
A.icPlan = () => circleIcon(`<rect x="45" y="45" width="110" height="110" rx="8" fill="${P.forest}"/>${[0, 1, 2].map((i) => `<rect x="${58 + i * 33}" y="60" width="22" height="80" rx="3" fill="none" stroke="${P.paper}" stroke-width="4"/>`).join("")}`);
A.icRoad = () => circleIcon(`<path d="M40,150 C80,150 70,100 100,100 C130,100 120,50 160,50" stroke="${P.forest}" stroke-width="14" fill="none" stroke-linecap="round"/>${[[40, 150], [100, 100], [160, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="${P.clay}"/>`).join("")}`);
A.icFit = () => circleIcon(`<path d="M40,150 L160,150" stroke="${P.soil}" stroke-width="10" stroke-linecap="round"/>${conifer(70, 150, 70, P.forest2)}${person(130, 150, 0.75, P.clay)}`);
A.icHourglass = () => circleIcon(`<path d="M60,40 L140,40 L140,50 Q140,90 105,100 Q140,110 140,150 L140,160 L60,160 L60,150 Q60,110 95,100 Q60,90 60,50Z" fill="${P.paper}" stroke="${P.forest}" stroke-width="7"/><path d="M75,150 Q100,120 125,150Z" fill="${P.ochre}"/>`);
A.icLock = () => circleIcon(`<rect x="55" y="90" width="90" height="70" rx="10" fill="${P.clay}"/><path d="M75,90 L75,70 Q75,45 100,45 Q125,45 125,70 L125,90" stroke="${P.clay}" stroke-width="12" fill="none"/>`);
A.icLeafDesign = () => circleIcon(`${leaf(55, 130, 100, -45, P.forest)}`);
A.icNo = () => circleIcon(`<circle cx="100" cy="100" r="50" fill="none" stroke="${P.grey}" stroke-width="10"/><path d="M65,135 L135,65" stroke="${P.grey}" stroke-width="10"/>`, "#ECE7DC");
A.icYes = () => circleIcon(`<path d="M60,102 L88,130 L142,70" stroke="${P.paper}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, P.forest);
A.icPin = () => circleIcon(`<path d="M100,160 C60,110 55,95 55,80 A45,45 0 0 1 145,80 C145,95 140,110 100,160Z" fill="${P.clay}"/><circle cx="100" cy="80" r="16" fill="${P.paper}"/>`);
A.icMold = () => circleIcon(`<rect x="50" y="80" width="100" height="75" fill="${P.paper}"/><path d="M40,85 L100,40 L160,85Z" fill="${P.clay}"/>${[[70, 105], [95, 125], [125, 100], [115, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${P.grey}"/>`).join("")}`);
A.icHome = () => circleIcon(`<rect x="55" y="90" width="90" height="65" fill="${P.paper}"/><path d="M45,95 L100,50 L155,95Z" fill="${P.forest}"/>${bed(55, 158, 90, 14, 3)}`);

module.exports = { A, P };
