// Radical Gardening illustration set: clean monoline icons on soft sage medallions.
// One stroke weight, rounded caps, forest green line, sage tints, a single clay accent.
// Every function returns { svg, w, h } (viewBox size).
const P = {
  forest: "#2F4A2E", sage: "#8FA67A", sageL: "#C9D4B5", sageXL: "#E3E8D6",
  clay: "#B5643C", clayXL: "#EED2BD", soil: "#8A6A4F", paper: "#FBF8F1", grey: "#9C978C", cream: "#F5F0E6",
};
const SW = 5.5;
const wrap = (w, h, body) => ({ w, h, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>` });
const L = (d, c = P.forest, w = SW, extra = "") => `<path d="${d}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const F = (d, c = P.sageL, o = 1) => `<path d="${d}" fill="${c}" fill-opacity="${o}" stroke="none"/>`;
const C = (cx, cy, r, c = P.forest, w = SW, fill = "none") => `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
const dot = (cx, cy, r, c = P.forest) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" stroke="none"/>`;
const medal = (inner, bg = P.sageXL) => wrap(200, 200, `<circle cx="100" cy="100" r="98" fill="${bg}" stroke="none"/>${inner}`);

// ---------- reusable motifs ----------
const leafShape = (x, y, s, rot) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${F("M0,0 C10,-14 30,-18 46,-14 C40,2 22,10 0,0Z", P.sageL)}${L("M0,0 C10,-14 30,-18 46,-14 C40,2 22,10 0,0Z")}${L("M4,-2 L34,-10", P.forest, SW * 0.7)}</g>`;
const sprout = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${L("M0,0 L0,-42")}${F("M0,-20 C-6,-34 -22,-40 -36,-38 C-34,-24 -20,-16 0,-20Z")}${L("M0,-20 C-6,-34 -22,-40 -36,-38 C-34,-24 -20,-16 0,-20Z")}${F("M0,-30 C4,-46 20,-56 38,-54 C36,-38 20,-28 0,-30Z")}${L("M0,-30 C4,-46 20,-56 38,-54 C36,-38 20,-28 0,-30Z")}</g>`;
const ground = (x1, x2, y) => L(`M${x1},${y} L${x2},${y}`, P.soil);
const conifer = (x, y, h) => { const w = h * 0.55; return `${F(`M${x},${y - h} L${x + w / 2},${y - h * 0.18} L${x - w / 2},${y - h * 0.18}Z`, P.sageL)}${L(`M${x},${y - h} L${x + w * 0.32},${y - h * 0.58} L${x + w * 0.18},${y - h * 0.58} L${x + w / 2},${y - h * 0.18} L${x - w / 2},${y - h * 0.18} L${x - w * 0.18},${y - h * 0.58} L${x - w * 0.32},${y - h * 0.58}Z M${x},${y - h * 0.18} L${x},${y}`)}`; };
const person = (x, y, s = 1, c = P.forest) => `<g transform="translate(${x},${y}) scale(${s})">${C(0, -46, 12, c)}${L("M-22,0 C-22,-20 -12,-28 0,-28 C12,-28 22,-20 22,0", c)}</g>`;
const bagShape = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${F("M-18,-40 L18,-40 L22,0 L-22,0Z", P.sageL)}${L("M-18,-40 L18,-40 L22,0 L-22,0Z M-18,-40 L-12,-48 L12,-48 L18,-40")}${L("M-8,-20 L8,-20", P.clay)}</g>`;
const bedRect = (x, y, w, h) => `${F(`M${x},${y} h${w} v${h} h-${w}Z`, P.sageL)}${L(`M${x},${y} h${w} v${h} h-${w}Z`)}`;
const play = (cx, cy, s = 1) => `${F(`M${cx - 8 * s},${cy - 11 * s} L${cx + 12 * s},${cy} L${cx - 8 * s},${cy + 11 * s}Z`, P.clay)}`;
const tomato = (cx, cy, r) => `${F(`M${cx},${cy - r} a${r},${r} 0 1,0 0.1,0Z`, P.clayXL)}${C(cx, cy, r, P.clay)}${L(`M${cx - r * 0.4},${cy - r * 0.95} L${cx},${cy - r * 0.6} L${cx + r * 0.4},${cy - r * 0.95} M${cx},${cy - r * 0.6} L${cx},${cy - r * 1.25}`)}`;

const A = {};
// ---------- dividers ----------
const branch = (c1, c2) => {
  const lf = (x, y, rot, s = 1) => `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})">${F("M0,0 C14,-18 40,-24 62,-18 C54,4 28,14 0,0Z", c2, 0.35)}${L("M0,0 C14,-18 40,-24 62,-18 C54,4 28,14 0,0Z", c1, 4)}${L("M6,-3 L46,-13", c1, 3)}</g>`;
  return wrap(300, 400, `${L("M150,390 C148,300 152,200 150,40", c1, 4.5)}${lf(150, 330, -150)}${lf(150, 290, -30)}${lf(150, 230, -152, 0.95)}${lf(150, 190, -28, 0.9)}${lf(150, 135, -150, 0.8)}${lf(150, 100, -32, 0.75)}${lf(150, 48, -90, 0.6)}`);
};
A.sprig = () => branch(P.forest, P.sage);
A.sprigLight = () => branch(P.sageL, P.sageL);

// ---------- icons (medallions) ----------
A.sproutM = () => medal(`${ground(55, 145, 148)}${sprout(100, 146, 1.4)}`);
A.stepPlant = A.sproutM; A.smallSprout = A.sproutM; A.steward = A.sproutM;
A.thumbPlant = () => medal(`${ground(55, 145, 148)}${sprout(100, 146, 1.4)}${C(150, 58, 12, P.clay)}${L("M150,36 L150,30 M172,58 L178,58 M166,42 L170,38", P.clay)}`);
A.handsSeedling = A.thumbPlant;
A.handSoil = () => medal(`${F("M46,112 L154,112 C150,146 128,162 100,162 C72,162 50,146 46,112Z", P.sageL)}${L("M46,112 L154,112 C150,146 128,162 100,162 C72,162 50,146 46,112Z")}${F("M58,112 C72,96 128,96 142,112Z", P.soil, 0.55)}${L("M58,112 C72,96 128,96 142,112", P.soil)}${sprout(100, 102, 1.05)}`);
A.house = () => medal(`${F("M64,94 L100,62 L136,94 L136,148 L64,148Z", P.paper)}${L("M50,104 L100,60 L150,104 M64,94 L64,148 L136,148 L136,94")}${L("M90,148 L90,120 L110,120 L110,148", P.clay)}${ground(40, 160, 148)}`);
A.icHome = A.house;
A.tomatoRoute = () => medal(`${dot(48, 138, 7, P.grey)}${L("M56,134 C84,104 92,150 120,118", P.grey, 4, 'stroke-dasharray="2 10"')}${F("M112,62 h56 v64 h-56Z", P.paper)}${L("M112,62 h56 v64 h-56Z", P.grey, 4)}${tomato(140, 98, 18)}`);
A.groceryBasket = () => medal(`${L("M40,62 L58,62 L72,128 L146,128 L158,80 L64,80")}${C(82, 148, 8)}${C(138, 148, 8)}${L("M104,94 L118,114 M118,94 L104,114", P.clay)}`);
A.cart = A.groceryBasket;
A.sproutQuestion = () => medal(`${ground(45, 135, 150)}${sprout(90, 148, 1.3)}${L("M132,58 C132,44 158,44 158,60 C158,72 146,74 146,88", P.clay)}${dot(146, 102, 4.5, P.clay)}`);
A.wilted = () => medal(`${ground(50, 150, 150)}${L("M100,150 C100,112 104,96 126,92")}${F("M126,92 C140,96 146,110 142,124 C130,118 124,106 126,92Z", P.clayXL)}${L("M126,92 C140,96 146,110 142,124 C130,118 124,106 126,92Z", P.clay)}${F("M100,124 C88,122 76,130 72,142 C86,144 96,136 100,124Z", P.clayXL)}${L("M100,124 C88,122 76,130 72,142 C86,144 96,136 100,124Z", P.clay)}`);
A.screens = () => medal(`${L("M48,62 h40 v76 h-40Z", P.sage)}${L("M112,62 h40 v76 h-40Z", P.sage)}${F("M74,48 h52 v104 h-52Z", P.paper)}${L("M74,48 h52 v104 h-52Z")}${play(101, 98, 1.1)}${L("M94,140 L106,140")}`);
A.chaos = () => medal(`${L("M45,150 L155,150 M45,150 L45,50")}${[[58, 60], [78, 22], [98, 74], [118, 8], [138, 48]].map(([x, h]) => `${F(`M${x},150 v-${h + 10} h12 v${h + 10}Z`, P.sageL)}${L(`M${x},150 v-${h + 10} h12 v${h + 10}`)}`).join("")}`);
A.weeds = () => medal(`${ground(45, 155, 150)}${[[62, 70], [80, 96], [100, 80], [120, 104], [138, 72]].map(([x, h], i) => L(`M${x},150 C${x + (i % 2 ? 10 : -10)},${150 - h / 2} ${x + (i % 2 ? -6 : 8)},${150 - h * 0.8} ${x + (i % 2 ? 6 : -4)},${150 - h}`, i % 2 ? P.sage : P.forest)).join("")}`);
A.frontLawn = () => medal(`${L("M110,96 L136,72 L162,96 M118,90 L118,130 L154,130 L154,90")}${bedRect(40, 104, 58, 14)}${bedRect(40, 126, 58, 14)}${ground(30, 170, 148)}`);
A.plot = () => medal(`${L("M46,46 h108 v108 h-108Z", P.sage, 4, 'stroke-dasharray="6 8"')}${[0, 1, 2, 3].map((i) => bedRect(58, 58 + i * 23, 84, 13)).join("")}`);
A.icSpace = () => medal(`${L("M54,54 h92 v92 h-92Z", P.sage, 4.5, 'stroke-dasharray="6 8"')}${sprout(100, 136, 1.15)}`);
A.blueprint = () => medal(`${F("M48,56 h104 v88 h-104Z", P.paper)}${L("M48,56 h104 v88 h-104Z")}${[0, 1, 2].map((i) => L(`M${62 + i * 28},70 h18 v46 h-18Z`, P.sage)).join("")}${L("M62,130 L130,130", P.clay, 4, 'stroke-dasharray="6 7"')}${C(140, 130, 6, P.clay, 4)}`);
A.icPlan = A.blueprint;
A.pile = () => medal(`${bagShape(68, 150, 1.05)}${bagShape(102, 150, 1.25)}${bagShape(136, 150, 1.05)}${L("M150,52 L150,76 M138,64 L162,64", P.clay)}`);
A.bags = A.pile;
A.forest = () => medal(`${conifer(70, 150, 66)}${conifer(102, 150, 92)}${conifer(134, 150, 72)}${ground(40, 160, 150)}`);
A.forestSmall = A.forest;
A.cover = () => medal(`${F("M46,112 h108 v38 h-108Z", P.soil, 0.35)}${L("M46,112 h108 v38 h-108Z", P.soil)}${[52, 72, 92, 112, 132].map((x, i) => L(`M${x},${104 - (i % 2) * 6} l16,${(i % 2) * 6 - 4}`, P.clay)).join("")}${L("M60,92 l14,-6 M100,88 l14,4", P.clay)}`);
A.feed = () => medal(`${L("M56,84 h88 l-8,66 h-72Z")}${L("M52,84 h96")}${leafShape(76, 76, 0.75, -60)}${leafShape(104, 74, 0.7, -120)}${L("M72,108 h56 M76,128 h48", P.sage)}`);
A.life = () => medal(`${F("M42,104 h116 v46 h-116Z", P.soil, 0.3)}${L("M42,104 h116 v46 h-116Z", P.soil)}${L("M58,130 C70,118 82,142 96,130 C108,120 118,140 132,128", P.clay)}${sprout(100, 102, 0.85)}`);
A.clock = () => medal(`${F("M100,48 a52,52 0 1,0 0.1,0Z", P.paper)}${C(100, 100, 52)}${L("M100,100 L100,70 M100,100 L122,112")}${dot(100, 100, 5)}`);
A.clockJob = A.clock;
A.coin = () => medal(`${C(100, 100, 50)}${C(100, 100, 38, P.sage, 3.5)}${L("M114,82 C110,74 88,72 88,86 C88,100 114,96 114,112 C114,126 90,126 86,118 M100,66 L100,134", P.clay)}`);
A.growUp = () => medal(`${L("M48,150 L48,50 M48,150 L152,150", P.sage)}${L("M60,132 L88,108 L110,118 L146,74", P.forest)}${L("M126,72 L146,72 L146,92", P.forest)}${dot(88, 108, 5, P.clay)}${dot(110, 118, 5, P.clay)}`);
A.heartCarrot = () => medal(`${F("M100,152 C56,124 46,96 60,76 C72,60 94,64 100,80 C106,64 128,60 140,76 C154,96 144,124 100,152Z", P.clayXL)}${L("M100,152 C56,124 46,96 60,76 C72,60 94,64 100,80 C106,64 128,60 140,76 C154,96 144,124 100,152Z", P.clay)}${leafShape(100, 74, 0.6, -100)}`);
A.bucket = () => medal(`${L("M60,64 C70,40 130,40 140,64")}${F("M58,70 L142,70 L132,150 L68,150Z", P.sageL)}${L("M58,70 L142,70 L132,150 L68,150Z")}${C(118, 126, 5, P.clay, 4)}${L("M122,132 C130,140 132,150 130,162", "#6E95A8")}`);
A.layers = () => wrap(240, 220, `${F("M20,160 h200 v40 h-200Z", P.soil, 0.55)}${L("M20,160 h200 v40 h-200Z", P.soil)}${F("M20,132 h200 v28 h-200Z", "#D9C3A0")}${L("M20,132 h200", P.soil, 4)}${Array.from({ length: 12 }, (_, i) => L(`M${28 + i * 16},${124 - (i % 2) * 4} l14,${(i % 2) * 8 - 4}`, P.soil, 4)).join("")}${F("M20,116 C80,92 160,92 220,116 L220,118 L20,118Z", P.soil, 0.35)}${L("M20,116 C80,92 160,92 220,116", P.soil)}${sprout(84, 104, 1.1)}${sprout(156, 104, 1.1)}`);
A.houseFrame = () => medal(`${L("M48,104 L100,60 L152,104 M60,94 L60,148 L140,148 L140,94", P.sage, 4.5, 'stroke-dasharray="6 8"')}${L("M40,148 L160,148", P.forest, 7)}${L("M112,122 h26 v12 h-26Z M125,134 L125,150", P.clay)}`);
A.stones = () => wrap(320, 140, `${L("M30,90 C90,40 150,130 290,60", P.sageL, 10)}${[[60, 74, "3"], [126, 92, "1"], [196, 88, "4"], [262, 62, "2"]].map(([x, y, n]) => `${C(x, y, 24, P.forest, 4.5, P.paper)}<text x="${x}" y="${y + 10}" text-anchor="middle" font-family="Lato" font-weight="700" font-size="28" fill="${P.clay}">${n}</text>`).join("")}`);
A.notepad = () => medal(`${F("M60,44 h80 v116 h-80Z", P.paper)}${L("M60,44 h80 v116 h-80Z M82,38 h36 v14 h-36Z")}${[0, 1, 2, 3].map((i) => `${L(`M72,${74 + i * 22} l6,6 l10,-12`, P.clay, 4.5)}${L(`M98,${76 + i * 22} L128,${76 + i * 22}`, P.sage, 4.5)}`).join("")}`);
A.stepDesign = () => medal(`${F("M50,56 h84 v88 h-84Z", P.paper)}${L("M50,56 h84 v88 h-84Z")}${L("M64,70 h22 v60 h-22Z M98,70 h22 v60 h-22Z", P.sage, 4.5)}${L("M150,52 L118,128 L114,146 L126,134 L158,58Z", P.clay, 4.5)}`, P.sageL);
A.stepBuild = () => medal(`${L("M44,150 L156,150", P.soil)}${F("M48,124 h104 v26 h-104Z", P.soil, 0.35)}${L("M100,40 L100,104")}${L("M86,40 L114,40")}${F("M84,104 h32 l-4,26 h-24Z", P.paper)}${L("M84,104 h32 l-4,26 h-24Z")}`, P.sageL);
A.stepTend = () => medal(`${F("M58,92 h60 l-6,56 h-48Z", P.paper)}${L("M58,92 h60 l-6,56 h-48Z")}${L("M118,104 L152,78 M146,72 L160,84")}${L("M70,92 C72,70 104,70 106,92")}${[0, 1, 2].map((i) => dot(160 + i * 2, 96 + i * 14, 3.5, "#6E95A8")).join("")}`, P.sageL);
A.icMold = () => medal(`${L("M50,104 L100,60 L150,104 M62,94 L62,148 L138,148 L138,94")}${[[82, 112], [104, 126], [120, 106], [94, 138]].map(([x, y]) => dot(x, y, 6, P.grey)).join("")}`);
A.clayRoots = () => medal(`${F("M40,80 h120 v70 h-120Z", "#D9C3A0", 0.7)}${L("M40,80 h120 v70 h-120Z", P.soil)}${L("M70,80 C74,104 60,118 72,140 M72,108 C88,112 96,124 112,126 M128,80 C122,100 140,112 134,132", P.clay, 4)}${sprout(70, 80, 0.7)}${sprout(128, 80, 0.7)}`);
A.icSoil = () => medal(`${F("M46,86 h108 v22 h-108Z", P.soil, 0.25)}${F("M46,108 h108 v20 h-108Z", "#D9C3A0")}${F("M46,128 h108 v22 h-108Z", P.soil, 0.55)}${L("M46,86 h108 v64 h-108Z M46,108 h108 M46,128 h108", P.soil)}${sprout(100, 86, 0.8)}`);
A.icSeason = () => medal(`${C(100, 100, 50)}${L("M100,50 L100,150 M50,100 L150,100", P.sage, 4)}${leafShape(66, 86, 0.5, -30)}${C(128, 72, 10, P.clay, 4)}${L("M120,124 l16,16 M136,124 l-16,16", P.sage, 4)}${dot(72, 128, 5, P.clay)}`);
A.icSupport = () => medal(`${person(74, 150, 1.1)}${person(126, 150, 1.1, P.clay)}${F("M100,78 C92,68 80,72 82,82 C84,90 100,98 100,98 C100,98 116,90 118,82 C120,72 108,68 100,78Z", P.clay)}`);
A.icFamily = () => medal(`${person(68, 150, 1.05)}${person(132, 150, 1.05)}${person(100, 152, 0.7, P.clay)}`);
A.icCommunity = A.icFamily;
A.icKid = () => medal(`${person(84, 152, 0.9, P.clay)}${L("M122,70 L140,132", P.clay)}${leafShape(122, 70, 0.55, -110)}${leafShape(122, 70, 0.5, -60)}`);
A.icNeighbors = () => medal(`${L("M40,106 L70,80 L100,106 M50,98 L50,148 L90,148 L90,98")}${person(138, 150, 1)}${L("M158,108 L170,84", P.forest)}`);
A.icBasket = () => medal(`${tomato(82, 86, 16)}${leafShape(108, 92, 0.8, -70)}${F("M46,104 h108 l-12,48 h-84Z", P.paper)}${L("M46,104 h108 l-12,48 h-84Z M58,124 h84")}`);
A.basket = A.icBasket;
A.icLeafDesign = () => medal(`${leafShape(56, 140, 2.0, -45)}`);
A.icPin = () => medal(`${F("M100,154 C76,124 62,104 62,84 a38,38 0 0,1 76,0 C138,104 124,124 100,154Z", P.clayXL)}${L("M100,154 C76,124 62,104 62,84 a38,38 0 0,1 76,0 C138,104 124,124 100,154Z", P.clay)}${C(100, 84, 12, P.clay)}`);
A.icRoad = () => medal(`${L("M44,150 C90,150 70,100 100,100 C130,100 110,50 156,50", P.sage, 8)}${[[44, 150], [100, 100], [156, 50]].map(([x, y]) => C(x, y, 9, P.forest, 4.5, P.paper)).join("")}`);
A.icFit = () => medal(`${ground(44, 156, 150)}${conifer(76, 150, 70)}${person(128, 150, 0.95, P.clay)}`);
A.raceFlag = () => medal(`${L("M70,154 L70,48")}${F("M70,50 h64 v42 h-64Z", P.paper)}${L("M70,50 h64 v42 h-64Z")}${F("M70,50 h16 v14 h-16Z M102,50 h16 v14 h-16Z M86,64 h16 v14 h-16Z M118,64 h16 v14 h-16Z M70,78 h16 v14 h-16Z M102,78 h16 v14 h-16Z", P.forest)}${L("M44,154 L160,154", P.clay, 4.5, 'stroke-dasharray="10 10"')}`);
A.icBeds = () => medal(`${[0, 1, 2].map((i) => bedRect(54, 56 + i * 32, 92, 18)).join("")}`);
A.icCalendar = () => medal(`${F("M50,58 h100 v90 h-100Z", P.paper)}${L("M50,58 h100 v90 h-100Z M50,80 h100 M74,48 v18 M126,48 v18")}${Array.from({ length: 9 }, (_, i) => dot(72 + (i % 3) * 28, 98 + Math.floor(i / 3) * 18, 4.5, i === 4 ? P.clay : P.sage)).join("")}`);
A.gift = () => medal(`${F("M52,92 h96 v58 h-96Z", P.paper)}${L("M52,92 h96 v58 h-96Z M46,76 h108 v16 h-108Z M100,76 L100,150")}${L("M100,76 C84,52 64,62 76,76 M100,76 C116,52 136,62 124,76", P.clay)}`);
A.icMasterclass = () => medal(`${F("M44,58 h112 v72 h-112Z", P.paper)}${L("M44,58 h112 v72 h-112Z M84,148 h32 M100,130 v18")}${play(102, 94, 1.3)}`);
A.icReview = () => medal(`${bedRect(46, 66, 70, 16)}${bedRect(46, 96, 70, 16)}${C(118, 96, 26, P.clay)}${L("M136,114 L158,136", P.clay, 7)}`);
A.icLive = () => medal(`${F("M42,56 h116 v80 h-116Z", P.paper)}${L("M42,56 h116 v80 h-116Z M42,96 h116 M100,56 v80")}${person(71, 92, 0.55)}${person(129, 92, 0.55, P.clay)}${person(71, 132, 0.55, P.clay)}${person(129, 132, 0.55)}${dot(150, 64, 4, P.clay)}`);
A.icToolkit = () => medal(`${F("M44,80 h112 v66 h-112Z", P.paper)}${L("M44,80 h112 v66 h-112Z M78,80 v-14 h44 v14 M44,106 h112")}${L("M92,100 h16 v12 h-16Z", P.clay, 4.5)}`);
A.icLibrary = () => medal(`${[[52, 0], [74, 8], [96, 0], [118, -6]].map(([x, t], i) => `${F(`M${x},${150} v-${86 + t} h18 v${86 + t}Z`, i === 2 ? P.clayXL : P.sageL)}${L(`M${x},${150} v-${86 + t} h18 v${86 + t}`, i === 2 ? P.clay : P.forest, 4.5)}`).join("")}${L("M44,150 L156,150")}`);
A.icRhythm = () => medal(`${L("M100,50 A50,50 0 1,1 52,88", P.forest)}${L("M44,70 L52,90 L72,82", P.forest)}${leafShape(84, 112, 0.7, -40)}`);
A.icWorkbook = () => medal(`${F("M60,46 h80 v108 h-80Z", P.paper)}${L("M60,46 h80 v108 h-80Z M72,46 v108")}${leafShape(88, 96, 0.8, -35)}${L("M86,130 h40", P.sage, 4.5)}`);
A.icWins = () => medal(`${[0, 1, 2].map((i) => `${C(58 + i * 42, 100, 17, P.forest, 4.5, i === 2 ? P.sageL : P.paper)}${L(`M${50 + i * 42},100 l6,6 l12,-12`, P.clay, 4.5)}`).join("")}`);
A.ic1on1 = () => medal(`${person(66, 138, 1)}${person(134, 138, 1, P.clay)}${L("M50,140 L150,140 M66,140 L66,158 M134,140 L134,158")}`);
A.icHourglass = () => medal(`${L("M64,46 h72 M64,154 h72 M72,46 C72,84 100,90 100,100 C100,110 72,116 72,154 M128,46 C128,84 100,90 100,100 C100,110 128,116 128,154")}${F("M80,152 C84,132 116,132 120,152Z", P.clay, 0.7)}`);
A.icYes = () => medal(`${L("M62,102 L88,128 L140,72", P.paper, 12)}`, P.forest);
A.icNo = () => medal(`${C(100, 100, 46, P.grey)}${L("M68,132 L132,68", P.grey)}`, "#ECE7DC");
A.icShield = () => wrap(200, 220, `${F("M100,12 L180,42 L180,110 C180,166 140,196 100,210 C60,196 20,166 20,110 L20,42Z", P.sageXL)}${L("M100,12 L180,42 L180,110 C180,166 140,196 100,210 C60,196 20,166 20,110 L20,42Z")}${sprout(100, 168, 1.6)}`);
A.icChat = () => medal(`${F("M46,56 h108 v68 h-58 l-26,24 v-24 h-24Z", P.paper)}${L("M46,56 h108 v68 h-58 l-26,24 v-24 h-24Z", P.clay)}${dot(76, 90, 6, P.clay)}${dot(100, 90, 6, P.clay)}${dot(124, 90, 6, P.clay)}`, P.clayXL);
A.seedTable = () => medal(`${[[52, 64, -12], [82, 54, 6], [64, 90, 14]].map(([x, y, r]) => `<g transform="rotate(${r} ${x + 20} ${y + 26})">${F(`M${x},${y} h40 v52 h-40Z`, P.paper)}${L(`M${x},${y} h40 v52 h-40Z`)}${leafShape(x + 8, y + 26, 0.45, -25)}</g>`).join("")}${F("M120,60 h36 v70 h-36Z", P.paper)}${L("M120,60 h36 v70 h-36Z")}${play(139, 92, 0.8)}${L("M40,152 L160,152", P.soil)}`);
A.gardenCenter = () => wrap(300, 200, `${F("M8,8 h284 v184 h-284Z", P.sageXL)}${L("M8,8 h284 v184 h-284Z", P.sage, 3.5)}${[0, 1, 2].map((i) => bedRect(24, 26 + i * 44, 110, 26)).join("")}${L("M152,20 L152,180", P.clayXL, 10)}${F("M172,70 C172,36 232,36 232,70Z", P.paper)}${L("M172,70 C172,36 232,36 232,70 Z", P.forest, 4.5)}${L("M250,26 L250,82 M276,26 L276,82 M250,42 L276,42 M250,62 L276,62", P.forest, 4)}${C(200, 128, 22, P.soil, 4.5)}${leafShape(190, 130, 0.45, -40)}${L("M246,110 h36 v38 h-36Z M240,112 L264,96 L288,112", P.forest, 4)}${L("M24,170 L134,170", "#6E95A8", 4, 'stroke-dasharray="4 8"')}`);

module.exports = { A, P };
