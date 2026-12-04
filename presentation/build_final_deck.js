// Builds the final presentation (Saturday 5 December, group 4).
// Numbers come from results/key_numbers.json, results/network_structure.json
// (src/13_network_structure.py) and app/dist/results.json.
//   NODE_PATH=<dir with node_modules> node presentation/build_final_deck.js <apply_theme.js> <output.pptx>
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.argv[2]);

const ROOT = path.resolve(__dirname, "..");
const K = JSON.parse(fs.readFileSync(path.join(ROOT, "results/key_numbers.json"), "utf8"));
const NSX = JSON.parse(fs.readFileSync(path.join(ROOT, "results/network_structure.json"), "utf8"));
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "app/dist/results.json"), "utf8"));
const OUT = process.argv[3] || path.join(__dirname, "Final_Presentation.pptx");
const SCRIPT_OUT = OUT.replace(/\.pptx$/, "_speaker_script.md");
const ASSET = name => path.join(__dirname, "assets", name);

const THEME = {
  name: "Conflict Network",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B2130", lt1: "FFFFFF", dk2: "525B6E", lt2: "F1F3F7",
    accent1: "D1462F", accent2: "2F5D8C", accent3: "8A94A8", accent4: "C98415", accent5: "2E7D5B", accent6: "6B4F9A",
    hlink: "2F5D8C", folHlink: "6B4F9A",
  },
};
const HEX = THEME.colors;
const NEG = HEX.accent1, OTH = HEX.accent2, GREY = HEX.accent3, GRIDC = "E3E7EE", AXISC = "525B6E";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = "Conflict Between Online Communities";
pres.subject = "AIM608 Network Semantics project, group 4";
pres.author = "Soham, Ansh, Ridwan, Kkshiteej";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333, M = 0.6;

const PEOPLE = {
  Soham: { colour: C.accent2, hex: HEX.accent2, part: 1, topic: "The question, the data and the network" },
  Ansh: { colour: C.accent5, hex: HEX.accent5, part: 2, topic: "Who fights, and how the network holds together" },
  Ridwan: { colour: C.accent6, hex: HEX.accent6, part: 3, topic: "Does conflict repeat, whom does it target, and what does it say" },
  Kkshiteej: { colour: C.accent4, hex: HEX.accent4, part: 4, topic: "Live demo and what we found" },
};

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  objects: [
    { text: { text: "Conflict Between Online Communities · Group 4 · AIM608", options: { x: M, y: 7.0, w: 7, h: 0.3, fontSize: 10, color: C.text2, margin: 0 } } },
    { placeholder: { options: { name: "title", type: "title", x: M, y: 0.4, w: 9.6, h: 0.9, fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: W - M - 0.6, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.text2, align: "right" },
});
pres.defineSlideMaster({
  title: "DIVIDER",
  background: { color: HEX.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 1.6, y: 3.0, w: 10.5, h: 1.3, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 1.6, y: 4.35, w: 10.5, h: 1.0, fontSize: 20, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({ title: "DARK", background: { color: HEX.dk1 }, objects: [] });

// ---------- Helpers ----------
let shapeId = 0;
const nm = base => `${base}-${++shapeId}`;
function text(slide, value, opts) {
  slide.addText(value, { isTextBox: true, fontSize: 15, color: C.text1, margin: 0, valign: "top", objectName: nm("text"), ...opts });
}
function badge(slide, who) {
  const p = PEOPLE[who];
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: W - M - 2.3, y: 0.6, w: 2.3, h: 0.5, rectRadius: 0.25, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: nm("presenter-pill") });
  slide.addShape(pres.shapes.OVAL, { x: W - M - 2.23, y: 0.66, w: 0.38, h: 0.38, fill: { color: p.colour }, line: { color: p.colour }, objectName: nm("presenter-dot") });
  text(slide, who[0], { x: W - M - 2.23, y: 0.66, w: 0.38, h: 0.38, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
  text(slide, who, { x: W - M - 1.75, y: 0.6, w: 1.6, h: 0.5, fontSize: 14, color: C.text1, valign: "middle" });
}
const SCRIPT = [];
let slideNo = 0;
function content(title, who) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section(who) });
  slideNo++;
  s.addText(title, { placeholder: "title" });
  badge(s, who);
  s._meta = { title, who };
  return s;
}
function section(who) { return `${PEOPLE[who].part} · ${who}`; }
function card(slide, x, y, w, h, fill = C.background2) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill }, objectName: nm("card") });
}
function bigStat(slide, x, y, w, value, label, colour = C.text1, size = 34, labelH = 0.75) {
  text(slide, value, { x, y, w, h: 0.62, fontFace: THEME.headFontFace, fontSize: size, bold: true, color: colour, valign: "bottom" });
  text(slide, label, { x, y: y + 0.66, w, h: labelH, fontSize: 14, color: C.text2 });
}
function numberDot(slide, x, y, n, colour = C.accent2, d = 0.5) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: colour }, line: { color: colour }, objectName: nm("num") });
  text(slide, String(n), { x, y, w: d, h: d, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
}
function line(slide, x1, y1, x2, y2, colour, width = 2.5, dash = "solid", arrowEnd = false) {
  slide.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(0.001, Math.abs(x2 - x1)), h: Math.max(0.001, Math.abs(y2 - y1)),
    flipH: x2 < x1, flipV: y2 < y1, line: { color: colour, width, dashType: dash, ...(arrowEnd ? { endArrowType: "triangle" } : {}) }, objectName: nm("edge"),
  });
}
function triangle(slide, cx, cy, size, signs, labels = ["", "", ""], dark = false) {
  const pts = [[cx, cy - size * 0.55], [cx - size * 0.6, cy + size * 0.45], [cx + size * 0.6, cy + size * 0.45]];
  [[0, 1], [1, 2], [2, 0]].forEach(([a, b], i) => line(slide, pts[a][0], pts[a][1], pts[b][0], pts[b][1], signs[i] ? NEG : (dark ? "8FB3DB" : OTH), 3, signs[i] ? "dash" : "solid"));
  const r = size * 0.13;
  pts.forEach(([x, y], i) => {
    slide.addShape(pres.shapes.OVAL, { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fill: { color: C.background1 }, line: { color: C.text1, width: 1.5 }, objectName: nm("node") });
    if (labels[i]) text(slide, labels[i], { x: x - r, y: y - r, w: 2 * r, h: 2 * r, fontSize: 12, bold: true, align: "center", valign: "middle" });
  });
}
function bullets(items, opts = {}) {
  return items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, ...opts } }));
}
const chartText = { catAxisLabelColor: AXISC, valAxisLabelColor: AXISC, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
  catAxisLabelFontSize: 12, valAxisLabelFontSize: 12, dataLabelFontFace: "+mn-lt", dataLabelFontSize: 12, dataLabelColor: "1B2130",
  legendFontFace: "+mn-lt", legendFontSize: 12, legendColor: AXISC, titleFontFace: "+mn-lt", titleFontSize: 14, titleColor: "1B2130",
  valGridLine: { color: GRIDC, size: 1 }, catGridLine: { style: "none" }, catAxisLineColor: "B8C0CC", valAxisLineShow: false,
  catAxisTitleColor: AXISC, valAxisTitleColor: AXISC, catAxisTitleFontSize: 12, valAxisTitleFontSize: 12,
  catAxisTitleFontFace: "+mn-lt", valAxisTitleFontFace: "+mn-lt" };

// Speaker notes: exactly what to say, then likely questions.
function notes(slide, n) {
  const head = `${n.who.toUpperCase()}  ·  about ${n.time}`;
  const body = [head, "", "WHAT TO SAY:", n.say.trim(), ""];
  if (n.qa && n.qa.length) {
    body.push("IF SOMEONE ASKS:");
    n.qa.forEach(([q, a]) => body.push(`Q: ${q}`, `A: ${a}`, ""));
  }
  slide.addNotes(body.join("\n").trim());
  SCRIPT.push({ n: slideNo, title: slide._meta ? slide._meta.title : n.title, who: n.who, time: n.time, say: n.say.trim(), qa: n.qa || [] });
}

["Soham", "Ansh", "Ridwan", "Kkshiteej"].forEach(w => pres.addSection({ title: section(w) }));
const pct = (x, d = 1) => `${(100 * x).toFixed(d)}%`;
const int = n => Math.round(n).toLocaleString("en-US");

// ---------- Numbers ----------
const B = K.build, NS = K.node_stats, BAL = K.balance, REP = K.repeat, RV = K.repeat_by_volume;
const COM = K.communities, CO = K.course, LANG = K.language, DIST = K.distance.all_links.target_rank.groups;
const any = BAL.any_negative, maj = BAL.majority_negative;
const zb = r => (r.balanced_fraction - r.null_balanced_fraction_mean) / r.null_balanced_fraction_std;
const zbs = r => (r.balanced_fraction - r.sender_conditioned.null_balanced_fraction_mean) / r.sender_conditioned.null_balanced_fraction_std;
const DEG = NSX.degree, PATHS = NSX.paths, CL = NSX.clustering, COMP = NSX.components, PR = NSX.pagerank, ROB = NSX.robustness;
const selSeed = COM.structural.selected_seed;
const selRun = COM.structural.runs.find(r => r.seed === selSeed);

// =====================================================================
// TITLE (Soham)
// =====================================================================
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: section("Soham") });
  slideNo++;
  s._meta = { title: "Title", who: "Soham" };
  text(s, "AIM608 · Network Semantics · Group 4", { x: M + 0.2, y: 0.9, w: 7, h: 0.4, fontSize: 16, color: C.accent4, bold: true });
  text(s, "Conflict Between Online Communities", { x: M + 0.2, y: 1.45, w: 7.4, h: 1.9, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.background1 });
  text(s, "What happens when one Reddit community attacks another, seen as a signed, directed network",
    { x: M + 0.2, y: 3.45, w: 7.0, h: 0.95, fontSize: 19, color: C.background2 });
  const order = ["Soham", "Ansh", "Ridwan", "Kkshiteej"];
  order.forEach((who, i) => {
    const y = 4.65 + i * 0.5;
    s.addShape(pres.shapes.OVAL, { x: M + 0.2, y: y + 0.04, w: 0.34, h: 0.34, fill: { color: PEOPLE[who].colour }, line: { color: PEOPLE[who].colour }, objectName: nm("who-dot") });
    text(s, String(i + 1), { x: M + 0.2, y: y + 0.04, w: 0.34, h: 0.34, fontSize: 12, bold: true, color: C.background1, align: "center", valign: "middle" });
    text(s, [{ text: who, options: { bold: true, color: C.background1 } }, { text: `  ${PEOPLE[who].topic}`, options: { color: C.background2 } }],
      { x: M + 0.7, y, w: 7.2, h: 0.42, fontSize: 15, valign: "middle" });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.4, y: 1.0, w: 4.3, h: 5.3, rectRadius: 0.15, fill: { color: "273046" }, line: { color: "273046" }, objectName: nm("tri-card") });
  triangle(s, 10.55, 3.35, 3.0, [false, true, true], ["A", "B", "C"], true);
  line(s, 8.85, 5.4, 9.3, 5.4, "8FB3DB", 3);
  text(s, "neutral or positive link", { x: 9.45, y: 5.26, w: 3, h: 0.28, fontSize: 13, color: C.background2, valign: "middle" });
  line(s, 8.85, 5.8, 9.3, 5.8, NEG, 3, "dash");
  text(s, "negative link", { x: 9.45, y: 5.66, w: 3, h: 0.28, fontSize: 13, color: C.background2, valign: "middle" });
  text(s, "Data: SNAP Reddit Hyperlink Network, Dec 2013 – Apr 2017", { x: M + 0.2, y: 6.85, w: 8, h: 0.3, fontSize: 12, color: GREY });
  notes(s, {
    who: "Soham", time: "0:40",
    say: `Good morning everyone. We are group 4, and our project is "Conflict Between Online Communities".

I'm Soham, and with me are Ansh, Ridwan and Kkshiteej.

In simple words: Reddit communities link to each other all the time, and sometimes that link is an attack. We turned all of those links into one big network and asked what conflict between communities looks like.

[Point at the list] We'll go one by one. I'll explain the problem, the data and how we built the network. Ansh will show who sends the negativity and how the network holds together. Ridwan will show whether conflict repeats and what it looks like. And Kkshiteej will do a live demo of the website we built and wrap up with our findings.`,
    qa: [["Which group / project is this?", "Group 4, project 'Conflict between online communities', mentor Ashashree."]],
  });
}

// =====================================================================
// PART 1 · SOHAM
// =====================================================================
function divider(who, line2, sayText, time = "0:10") {
  const s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: section(who) });
  slideNo++;
  s._meta = { title: `Part ${PEOPLE[who].part}: ${who}`, who };
  s.addText(`Part ${PEOPLE[who].part} · ${who}`, { placeholder: "title" });
  s.addText(line2, { placeholder: "body" });
  s.addShape(pres.shapes.OVAL, { x: 1.6, y: 2.2, w: 0.7, h: 0.7, fill: { color: PEOPLE[who].colour }, line: { color: PEOPLE[who].colour }, objectName: nm("divider-dot") });
  text(s, who[0], { x: 1.6, y: 2.2, w: 0.7, h: 0.7, fontSize: 22, bold: true, color: C.background1, align: "center", valign: "middle" });
  notes(s, { who, time, say: sayText });
  return s;
}

divider("Soham", PEOPLE.Soham.topic, `[No need to stop here. Just say:] Let me start with the problem we set out to study.`, "0:05");

{
  const s = content("The problem: when one community attacks another", "Soham");
  text(s, [
    { text: "Reddit is made of tens of thousands of communities (subreddits). A post in one often links to another.", options: { breakLine: true } },
    { text: " ", options: { breakLine: true, fontSize: 8 } },
    { text: `About 1 in 10 of those links is negative: `, options: { bold: true } },
    { text: "one community pointing at another to mock or criticise it. Earlier work showed these links can send waves of angry users into the target community (Kumar et al., 2018).", options: { breakLine: true } },
    { text: " ", options: { breakLine: true, fontSize: 8 } },
    { text: "Our goal: ", options: { bold: true } },
    { text: "treat this as a network and understand where conflict comes from, where it goes, and whether it comes back." },
  ], { x: M, y: 1.65, w: 4.6, h: 4.9, fontSize: 16 });
  const qs = [
    ["Who sends the negativity?", "Is it spread out, or a few troublemakers?"],
    ["What does the network look like?", "Hubs, distances, centrality, communities, robustness"],
    ["Does balance theory hold?", "\"The enemy of my enemy is my friend\""],
    ["Does conflict repeat, and whom does it hit?", "Same pairs again? Strangers or neighbours? What words?"],
  ];
  qs.forEach(([q, d], i) => {
    const x = 5.6 + (i % 2) * 3.65, y = 1.65 + Math.floor(i / 2) * 2.5;
    card(s, x, y, 3.4, 2.25);
    numberDot(s, x + 0.25, y + 0.25, i + 1, C.accent1, 0.45);
    text(s, q, { x: x + 0.85, y: y + 0.2, w: 2.35, h: 0.95, fontFace: THEME.headFontFace, fontSize: 16, bold: true, valign: "middle" });
    text(s, d, { x: x + 0.25, y: y + 1.25, w: 2.95, h: 0.85, fontSize: 14, color: C.text2 });
  });
  notes(s, {
    who: "Soham", time: "1:00",
    say: `So, the problem.

Reddit is made of tens of thousands of communities called subreddits. They don't live alone. A post in one subreddit very often links to another subreddit. Most of these links are harmless, like "hey, look at this thread". But about one in ten is negative: one community pointing at another one to make fun of it or criticise it.

Why does that matter? An earlier Stanford study by Kumar and others showed that these negative links can send a crowd of angry users into the target community. People call that "brigading". So conflict between communities is a real problem for moderators.

Our idea was: if we treat all of this as a network, can we understand where conflict comes from, where it goes, and whether it keeps coming back?

[Point at the four cards] We broke that into four questions. One: is negativity spread out, or is it a few troublemakers? Two: what does the network itself look like? Three: does the old idea "the enemy of my enemy is my friend" hold here? And four: does conflict repeat, who gets targeted, and what does the language look like?`,
    qa: [["Why is this a network question and not just text classification?", "Because our questions are about structure: who links to whom, hubs, triangles, repeated pairs and communities. The text is only one part."],
      ["What exactly is 'brigading'?", "When users from one community follow a link and flood another community with comments or votes. Kumar et al. measured this in the same dataset."]],
  });
}

{
  const s = content("Our network: subreddits are nodes, hyperlinks are signed edges", "Soham");
  // Diagram
  card(s, M, 1.6, 5.6, 4.0);
  const node = (x, y, label, fill) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.0, h: 0.55, rectRadius: 0.27, fill: { color: fill }, line: { color: fill }, objectName: nm("node") });
    text(s, label, { x, y, w: 2.0, h: 0.55, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
  };
  node(M + 0.3, 2.0, "r/subredditdrama", C.text1);
  node(M + 3.3, 3.35, "r/askreddit", C.text1);
  node(M + 0.3, 4.7, "r/bestof", C.text1);
  line(s, M + 2.3, 2.4, M + 3.45, 3.35, NEG, 3, "dash", true);
  line(s, M + 2.3, 4.85, M + 3.45, 3.9, OTH, 3, "solid", true);
  text(s, "−1 (negative)", { x: M + 2.95, y: 2.3, w: 1.6, h: 0.3, fontSize: 13, color: C.accent1, bold: true });
  text(s, "+1 (neutral/positive)", { x: M + 2.95, y: 4.55, w: 2.3, h: 0.3, fontSize: 13, color: C.accent2, bold: true });
  text(s, "Example only", { x: M + 3.3, y: 5.15, w: 2.0, h: 0.3, fontSize: 11, color: C.text2, italic: true, align: "right" });
  // Definitions
  const defs = [
    ["Node", `a subreddit · ${int(B.subreddit_nodes)}`],
    ["Edge", `a hyperlink from a post in A to subreddit B · ${int(B.hyperlink_rows)} links on ${int(B.directed_pairs)} pairs`],
    ["Direction", "who links to whom: sender → target"],
    ["Sign", `−1 negative or +1 neutral/positive · ${pct(B.negative_link_share, 2)} negative`],
    ["Weight and time", `number of links on a pair, each with a timestamp · ${K.time.months} months`],
  ];
  defs.forEach(([k, v], i) => {
    const y = 1.6 + i * 0.6;
    text(s, k, { x: 6.6, y, w: 1.75, h: 0.5, fontSize: 15, bold: true, color: C.accent2, valign: "middle" });
    text(s, v, { x: 8.35, y, w: 4.4, h: 0.5, fontSize: 14, valign: "middle" });
  });
  text(s, "Why this model?", { x: 6.6, y: 4.75, w: 6, h: 0.4, fontFace: THEME.headFontFace, fontSize: 18, bold: true });
  text(s, bullets([
    "Direction separates attackers from targets",
    "Signs let us test balance theory",
    "Counts and dates let us ask if conflict repeats",
  ]), { x: 6.6, y: 5.2, w: 6.1, h: 1.3, fontSize: 15, paraSpaceAfter: 3 });
  text(s, `Extra data on each node and edge: 86 text features per link (word counts, LIWC, VADER) and a 300-number "shared users" embedding for ${int(B.embedding_rows)} subreddits.`,
    { x: M, y: 5.8, w: 5.6, h: 0.9, fontSize: 13, color: C.text2 });
  notes(s, {
    who: "Soham", time: "1:20",
    say: `Now, how did we turn this into a network?

[Point at the definitions] A node is a subreddit. There are about 67,000 of them. An edge is a hyperlink: a post in subreddit A that links to subreddit B. There are about 858,000 links, sitting on about 340,000 different sender-target pairs.

Every edge has a direction, so we know who is the sender and who is the target. Every edge also has a sign: minus one if it is negative, plus one if it is neutral or positive. About 9.6% are negative. These labels were made by a sentiment classifier from the dataset authors, not by us. And every link has a date, over 41 months, from the end of 2013 to April 2017.

[Point at the diagram] For example, if r/subredditdrama links to a thread on r/askreddit to make fun of it, that's a red, negative arrow.

Why this model? Because direction lets us separate attackers from targets. The sign lets us test balance theory. And because we keep the counts and dates, we can ask whether conflict repeats.

We also have extra information: 86 text features for each link, like how many angry words it has, and an embedding for each subreddit based on which users post there. Ridwan will use those later.`,
    qa: [["Why not an undirected graph?", "Then we couldn't tell the attacker from the target, and most of our questions are about that difference. We do use the undirected version for paths, clustering and communities."],
      ["Why do you count 67,180 nodes when SNAP says 55,863?", "We count every subreddit name that appears in either file. That matches the Netzschleuder copy of the same data."],
      ["Who decided what is negative?", "The dataset authors trained a sentiment classifier. So all our results are about classifier-labelled negativity."]],
  });
}

{
  const s = content("Method: one pipeline from raw files to results", "Soham");
  const steps = [
    ["Check and build", "Audit all 858,488 rows, merge title and body posts, build the pair table and graph"],
    ["Measure it", "Degree, paths, centrality, communities, balance, robustness, embeddings"],
    ["Test vs chance", "Shuffle the signs 500 to 1,000 times and compare like with like"],
    ["Share it", "Figures, one results file, and the Conflict Atlas website"],
  ];
  const bw = 2.72, gap = 0.4;
  steps.forEach(([t, d], i) => {
    const x = M + i * (bw + gap);
    card(s, x, 1.65, bw, 2.75);
    numberDot(s, x + 0.25, 1.85, i + 1, C.accent2, 0.45);
    text(s, t, { x: x + 0.25, y: 2.4, w: bw - 0.5, h: 0.4, fontFace: THEME.headFontFace, fontSize: 17, bold: true });
    text(s, d, { x: x + 0.25, y: 2.9, w: bw - 0.5, h: 1.4, fontSize: 14, color: C.text2 });
    if (i < steps.length - 1) line(s, x + bw + 0.06, 3.0, x + bw + gap - 0.06, 3.0, AXISC, 2, "solid", true);
  });
  text(s, "Choices we made along the way", { x: M, y: 4.75, w: 8, h: 0.4, fontFace: THEME.headFontFace, fontSize: 18, bold: true });
  const ch = [
    ["Keep every link", "A pair linked 50 times counts 50 times for volume, but once for structure"],
    ["Always compare with a random version", "Shuffle the signs but keep the network fixed, so we know what 'normal' looks like"],
    ["Fixed random seeds", "Seed 42 everywhere, so every number on these slides can be reproduced"],
  ];
  ch.forEach(([t, d], i) => {
    const x = M + i * 4.1;
    text(s, t, { x, y: 5.2, w: 3.8, h: 0.4, fontSize: 15, bold: true, color: C.accent2 });
    text(s, d, { x, y: 5.6, w: 3.8, h: 0.95, fontSize: 14, color: C.text2 });
  });
  notes(s, {
    who: "Soham", time: "0:50",
    say: `Here's how we built it, in four steps.

[Point left to right] First, we checked the raw files: every one of the 858,000 rows, and we merged the links from post titles and post bodies. Then we built a table of sender-target pairs and a graph.

Second, we measured the network: degree, paths, centrality, communities, balance, robustness and embeddings.

Third, and this is important for us: we always compare with chance. We shuffle the signs hundreds of times while keeping the network fixed, and check if the real network is different from those random versions.

And fourth, we share it: figures, one results file, and a website Kkshiteej will show you.

[Point at the bottom] A few choices we made: we keep every link, we always compare with a random version, and we fixed the random seed so anyone can reproduce our numbers.`,
    qa: [["What exactly is a null model / shuffle?", "We keep the same network and the same number of negative links, but put the negative labels on random edges. If the real network looks the same as the shuffled ones, the pattern is just chance."],
      ["How long does it take to run?", "Each heavy script runs in under two minutes on a laptop."]],
  });
}

{
  const s = content("Degree distribution: most subreddits are tiny, a few are huge hubs", "Soham");
  const bins = DEG.out_bins.filter(b => b.bin !== "0").map(b => b.bin);
  const allBins = DEG.in_bins.filter(b => b.bin !== "0").map(b => b.bin);
  const labels = allBins.length >= bins.length ? allBins : bins;
  const get = (arr, l) => { const f = arr.find(b => b.bin === l); return f ? f.count : 0.5; };
  s.addChart(pres.charts.BAR, [
    { name: "In-degree (links received from)", labels, values: labels.map(l => get(DEG.in_bins, l)) },
    { name: "Out-degree (links sent to)", labels, values: labels.map(l => get(DEG.out_bins, l)) },
  ], { x: M, y: 1.55, w: 7.6, h: 5.15, barDir: "col", barGapWidthPct: 40, chartColors: [OTH, GREY],
    valAxisLogScaleBase: 10, valAxisMinVal: 1, valAxisLabelFormatCode: "#,##0",
    showLegend: true, legendPos: "t", showTitle: true, title: "How many subreddits have each degree (log scale)",
    showCatAxisTitle: true, catAxisTitle: "Number of distinct neighbours", showValAxisTitle: true, valAxisTitle: "Number of subreddits",
    ...chartText, objectName: "degree-chart" });
  card(s, 8.55, 1.6, 4.2, 1.6);
  bigStat(s, 8.85, 1.65, 3.7, String(DEG.median_total), "median number of neighbours: half of all subreddits touch just one other", C.text1, 32, 0.8);
  card(s, 8.55, 3.35, 4.2, 1.6);
  bigStat(s, 8.85, 3.4, 3.7, int(DEG.max_in), `subreddits link to r/askreddit; r/bestof links out to ${int(DEG.max_out)}`, C.accent2, 32, 0.8);
  card(s, 8.55, 5.1, 4.2, 1.6);
  bigStat(s, 8.85, 5.15, 3.7, `≈ ${DEG.alpha_total.toFixed(1)}`, `power-law exponent of the tail; hubs link to small subreddits (r = ${DEG.assortativity_undirected.toFixed(2)})`, C.text1, 32, 0.8);
  notes(s, {
    who: "Soham", time: "1:10",
    say: `Now the first piece of network analysis: the degree distribution. Degree here means how many different subreddits you are connected to.

[Point at the chart] The bars show how many subreddits have each degree, and the y-axis is on a log scale. You can see the bars drop steadily as degree grows. That straight-ish drop on a log scale is what we call a heavy tail.

[Point at the cards] In plain words: the typical subreddit is tiny. The median is one, so half of all subreddits are connected to just one other subreddit. But a few are giant hubs: more than 5,400 subreddits link to r/askreddit, and r/bestof links out to over 3,000.

If we fit a power law to the tail, the exponent is about 1.9, which is close to what you see in many real-world networks. We also found the network is disassortative: hubs mostly connect to small subreddits, not to each other.

What does this tell us about conflict? Since a handful of nodes have most of the connections, we should expect a handful of nodes to matter a lot for conflict too. Ansh will show that this is exactly what happens.`,
    qa: [["Is it really a power law?", "We only did a quick fit with Clauset's method above degree 10, giving about 1.9 to 2.0. We'd call it heavy-tailed; we didn't run a formal test against other distributions."],
      ["What about the subreddits with degree zero?", `They have no outgoing (${pct(DEG.share_out_zero, 0)}) or no incoming (${pct(DEG.share_in_zero, 0)}) links. A log axis can't show zero, so they are left off the chart.`],
      ["Which degree is this?", "Distinct neighbours, not number of links. A pair linked 100 times counts once here."]],
  });
}

{
  const s = content("Paths and clustering: a small world, about 4 steps apart", "Soham");
  const dd = PATHS.distance_distribution;
  const ks = Object.keys(dd).map(Number).filter(k => k <= 8);
  s.addChart(pres.charts.BAR, [{ name: "Share of pairs", labels: ks.map(String), values: ks.map(k => +(100 * dd[k]).toFixed(1)) }],
    { x: M, y: 1.55, w: 6.4, h: 5.15, barDir: "col", barGapWidthPct: 35, chartColors: [OTH], showValue: true, dataLabelPosition: "outEnd",
      dataLabelFormatCode: '0.0"%"', valAxisLabelFormatCode: '0"%"', valAxisMinVal: 0, valAxisMaxVal: 55, valAxisMajorUnit: 10, showLegend: false,
      showTitle: true, title: "Shortest-path length between two random subreddits",
      showCatAxisTitle: true, catAxisTitle: "Steps", ...chartText, objectName: "path-chart" });
  const stats = [
    [PATHS.mean_shortest_path.toFixed(2), `average steps between two subreddits (a random network this size: ${PATHS.random_graph_expected_path.toFixed(1)})`, C.accent2],
    [String(PATHS.effective_diameter_90), `steps cover 90% of all pairs; longest path we found: ${PATHS.max_distance_seen}`, C.text1],
    [pct(COMP.largest_weak_share), `of subreddits are in one connected piece; ${pct(COMP.largest_strong_share, 0)} can reach each other following arrows`, C.text1],
    [`≈ ${Math.round(CL.transitivity_global / CL.random_graph_expected / 100) * 100}×`, `more triangles than a random network (clustering ${CL.transitivity_global.toFixed(3)} vs ${CL.random_graph_expected.toFixed(5)})`, C.accent1],
  ];
  stats.forEach(([v, l, col], i) => {
    const x = 7.35 + (i % 2) * 2.75, y = 1.6 + Math.floor(i / 2) * 2.6;
    card(s, x, y, 2.55, 2.4);
    bigStat(s, x + 0.2, y + 0.1, 2.15, v, l, col, 30, 1.5);
  });
  notes(s, {
    who: "Soham", time: "1:10",
    say: `Next: paths, distances and clustering.

[Point at the chart] We took a thousand random subreddits and measured the shortest path from each of them to every other subreddit. Almost all pairs are 3 or 4 steps apart.

[Point at the cards] On average it's about 3.7 steps. A random network of the same size would need about 5. 90% of all pairs are within 5 steps, and the longest path we found is 14 steps. So the effective diameter is 5. And almost 98% of subreddits sit in one big connected piece.

The other thing is clustering. Our network has around 400 times more triangles than a random network with the same number of edges. Short paths plus lots of triangles is what we call a "small world".

Why does this matter for conflict? Short paths mean any community is only a few hops from any other, so conflict has easy routes to travel. And all those triangles are what lets Ansh test balance theory later.

That's my part. Now Ansh will show you who is sending all this negativity.`,
    qa: [["How did you get the diameter for 65,000 nodes?", "We ran breadth-first search from 1,000 random sources and also a 'double sweep' from the farthest node. So 14 is the longest path we found, a lower bound for the exact diameter."],
      ["Directed or undirected paths?", `These are undirected. Following arrows only, inside the strongly connected core, the average is ${PATHS.directed_scc_mean_path.toFixed(1)} steps.`],
      ["Where does the 'random network' number come from?", "For a random graph, average path ≈ ln(n) / ln(average degree), using our n and average degree."]],
  });
}

// =====================================================================
// PART 2 · ANSH
// =====================================================================
divider("Ansh", PEOPLE.Ansh.topic, `Thanks, Soham. I'll start with the first question: who is actually sending the negative links?`, "0:05");

{
  const s = content("A tiny group sends most of the negativity", "Ansh");
  const nc = SITE.lorenz.negative_out.curve, ac = SITE.lorenz.all_out.curve;
  const step = 4;
  const xs = [], yn = [], ya = [], ye = [];
  for (let i = 0; i < nc.length; i += step) { xs.push(+(100 * nc[i][0]).toFixed(2)); yn.push(+(100 * nc[i][1]).toFixed(2)); ya.push(+(100 * ac[i][1]).toFixed(2)); ye.push(+(100 * nc[i][0]).toFixed(2)); }
  if (xs[xs.length - 1] !== 100) { xs.push(100); yn.push(100); ya.push(100); ye.push(100); }
  s.addChart(pres.charts.SCATTER, [
    { name: "X", values: xs },
    { name: "Negative links sent", values: yn },
    { name: "All links sent", values: ya },
    { name: "Perfect equality", values: ye },
  ], { x: M, y: 1.55, w: 6.6, h: 5.15, chartColors: [NEG, OTH, GREY], lineSize: 3, lineDataSymbol: "none",
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisMajorUnit: 25, catAxisMinVal: 0, catAxisMaxVal: 100, catAxisMajorUnit: 25,
    valAxisLabelFormatCode: '0"%"', catAxisLabelFormatCode: '0"%"', showLegend: true, legendPos: "t",
    showTitle: true, title: "Lorenz curve: subreddits ranked from fewest to most links sent",
    showValAxisTitle: true, valAxisTitle: "Share of links", showCatAxisTitle: true, catAxisTitle: "Share of subreddits", ...chartText, objectName: "lorenz-chart" });
  const T = NS.neg_out.top, A = NS.total_out.top;
  card(s, 7.55, 1.6, 5.2, 1.55);
  bigStat(s, 7.85, 1.65, 4.6, `${T["0.1%"].nodes} subreddits`, `the top 0.1% send ${pct(T["0.1%"].share)} of all negative links`, C.accent1, 30);
  card(s, 7.55, 3.3, 5.2, 1.55);
  bigStat(s, 7.85, 3.35, 4.6, pct(T["1.0%"].share, 2), `of negative links come from the top 1%; for all links it's ${pct(A["1.0%"].share)}`, C.text1, 30);
  card(s, 7.55, 5.0, 5.2, 1.7);
  const top = NSX.top_negative_senders.slice(0, 3);
  text(s, "Biggest senders", { x: 7.85, y: 5.1, w: 4.6, h: 0.35, fontSize: 15, bold: true });
  text(s, top.map(t => `r/${t.name}  ${int(t.neg_out)}`).join("   ·   "), { x: 7.85, y: 5.5, w: 4.7, h: 0.5, fontSize: 14, color: C.text2 });
  text(s, `Gini: ${NS.neg_out.gini.toFixed(3)} for negative links vs ${NS.total_out.gini.toFixed(3)} for all links`, { x: 7.85, y: 6.05, w: 4.7, h: 0.5, fontSize: 14, color: C.text2 });
  notes(s, {
    who: "Ansh", time: "1:10",
    say: `This is a Lorenz curve. We line up all 67,000 subreddits from the one that sends the fewest links to the one that sends the most, and add up their share as we go.

If everyone sent the same amount, you'd get the grey diagonal. The further the curve sags below it, the more unequal it is.

[Point at the blue line] Blue is all links. It's already unequal, which fits what Soham showed: a few hubs do most of the linking.

[Point at the red line] But red, the negative links, is even more extreme. It stays flat near zero and then shoots up right at the end.

[Point at the cards] In numbers: just 68 subreddits, that's the top 0.1%, send half of all negative links. The top 1% send almost 79% of negative links, but only 52% of ordinary links. So it's not just "busy subreddits link more". Negativity is extra concentrated. The Gini coefficient is 0.98, where 1 would mean one subreddit sends everything.

And who are they? r/subredditdrama, r/bestof and r/drama: communities whose whole purpose is pointing at things happening elsewhere on Reddit.`,
    qa: [["Isn't this just because big subreddits link more?", "That's why we compare with all links. The top 1% send 52% of all links but 79% of negative links, so negativity is more concentrated than general activity."],
      ["What is a Gini coefficient?", "A number from 0 (everyone equal) to 1 (one node has everything). It's twice the area between the Lorenz curve and the diagonal."]],
  });
}

{
  const s = content("Centrality: popular hubs get attacked, attackers are bridges", "Ansh");
  const rows = [[
    { text: "#", options: { bold: true, color: C.background1, fill: { color: C.text1 } } },
    { text: "PageRank on all links", options: { bold: true, color: C.background1, fill: { color: C.accent2 } } },
    { text: "PageRank on negative links", options: { bold: true, color: C.background1, fill: { color: C.accent1 } } },
  ]];
  const negSet = new Set(PR.top_negative.map(r => r.name));
  for (let i = 0; i < 8; i++) {
    const a = PR.top_all[i].name, b = PR.top_negative[i].name;
    rows.push([String(i + 1), `r/${a}`, `r/${b}`]);
  }
  s.addTable(rows, { x: M, y: 1.6, w: 6.3, colW: [0.5, 2.9, 2.9], rowH: 0.42, fontSize: 14, fontFace: "Calibri", color: C.text1,
    border: { type: "solid", pt: 0.75, color: "D5DAE3" }, valign: "middle", margin: [3, 6, 3, 6], objectName: "pagerank-table" });
  text(s, `${PR.top10_overlap} of the top 10 are the same in both lists: the most central subreddits are also the most attacked.`, { x: M, y: 5.5, w: 6.3, h: 0.6, fontSize: 14, color: C.text2 });
  const b = CO.betweenness;
  card(s, 7.3, 1.6, 5.45, 2.35);
  bigStat(s, 7.6, 1.65, 4.9, pct(PR.top1pct_all_share_of_negative_received, 0), "of all negative links land on the top 1% of subreddits by PageRank. Being popular makes you a target.", C.accent1, 34, 1.2);
  card(s, 7.3, 4.1, 5.45, 2.6);
  text(s, "Betweenness: who sits on the shortest paths", { x: 7.6, y: 4.2, w: 5, h: 0.4, fontSize: 15, bold: true });
  text(s, [
    { text: `${b.source.top_median_external_neighbours}`, options: { bold: true, color: C.accent6, fontSize: 24 } },
    { text: `  neighbours outside their own community for the median top-1% sender (other subreddits: ${b.source.others_median_external_neighbours})`, options: { breakLine: true } },
    { text: `${b.target.top_median_external_neighbours}`, options: { bold: true, color: C.accent6, fontSize: 24 } },
    { text: "  for the median top-1% target", options: { breakLine: true } },
    { text: `Negative volume vs betweenness: Spearman ${b.source.spearman.toFixed(2)} (sending), ${b.target.spearman.toFixed(2)} (receiving)`, options: { color: C.text2 } },
  ], { x: 7.6, y: 4.65, w: 4.95, h: 2.0, fontSize: 14, paraSpaceAfter: 4 });
  notes(s, {
    who: "Ansh", time: "1:10",
    say: `Next, centrality: which subreddits are the most important?

We used PageRank, the same idea Google used for web pages. A subreddit is important if important subreddits link to it.

[Point at the table] On the left is PageRank using all links. On the right, PageRank using only negative links, so it's basically "who is the most important target of attacks". The two lists are almost the same: 8 of the top 10 match. r/askreddit, r/pics, r/funny, r/videos, r/worldnews.

[Point at the red number] In fact, the top 1% of subreddits by PageRank receive 69% of all negative links. So being popular makes you a target.

[Point at the bottom card] We also used betweenness centrality, which measures how often a subreddit sits on the shortest path between two others. The heaviest senders and the heaviest targets have high betweenness. The typical top sender is connected to 56 subreddits outside its own community. For a normal subreddit that number is zero. So the attackers act like bridges between different parts of Reddit.`,
    qa: [["Why PageRank and not just in-degree?", "PageRank also counts who links to you. A link from a big hub counts more than one from a tiny subreddit. Here they mostly agree."],
      ["How did you compute betweenness on 67,000 nodes?", "We estimated it from 256 random starting nodes and scaled it up. Exact betweenness would be too slow."]],
  });
}

{
  const s = content("Robustness: remove the hubs and the network falls apart", "Ansh");
  const labels = ROB.map(r => `${+(100 * r.removed_share).toFixed(2)}%`);
  s.addChart(pres.charts.LINE, [
    { name: "Remove random subreddits", labels, values: ROB.map(r => +(100 * r.random).toFixed(1)) },
    { name: "Remove biggest hubs (degree)", labels, values: ROB.map(r => +(100 * r.degree).toFixed(1)) },
    { name: "Remove most negative subreddits", labels, values: ROB.map(r => +(100 * r.negative_activity).toFixed(1)) },
  ], { x: M, y: 1.55, w: 7.4, h: 5.15, chartColors: [GREY, OTH, NEG], lineSize: 3, lineDataSymbolSize: 7,
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisMajorUnit: 25, valAxisLabelFormatCode: '0"%"', showLegend: true, legendPos: "t",
    showTitle: true, title: "Share of subreddits still in the giant connected piece",
    showCatAxisTitle: true, catAxisTitle: "Share of subreddits removed", ...chartText, objectName: "robustness-chart" });
  const at = f => ROB.find(r => Math.abs(r.removed_share - f) < 1e-9);
  const nr = f => NSX.negativity_removal.find(r => Math.abs(r.removed_share - f) < 1e-9);
  card(s, 8.35, 1.6, 4.4, 1.6);
  bigStat(s, 8.65, 1.65, 3.9, pct(at(0.1).random, 0), "still connected after removing a random 10%", C.text1, 30);
  card(s, 8.35, 3.35, 4.4, 1.6);
  bigStat(s, 8.65, 3.4, 3.9, pct(at(0.1).degree, 1), "left if we remove the top 10% hubs instead", C.accent2, 30);
  card(s, 8.35, 5.1, 4.4, 1.6);
  bigStat(s, 8.65, 5.15, 3.9, pct(1 - nr(0.01).negative_links_left, 0), "of all negative links disappear if the top 1% of senders go quiet", C.accent1, 30);
  notes(s, {
    who: "Ansh", time: "1:00",
    say: `Now robustness: what happens if we start deleting subreddits?

[Point at the grey line] If we remove subreddits at random, the network barely notices. Even after removing 10%, 84% of subreddits are still connected in one piece.

[Point at the blue line] But if we remove the biggest hubs first, it collapses fast. Remove just 1% and the giant piece drops to 63%. Remove 10% and it's basically gone: less than 1% left.

This is the classic result for hub-based networks: very robust to random failure, very fragile to targeted attack. The red line, where we remove the most negative subreddits first, is in between, because many conflict-heavy subreddits are also hubs.

[Point at the red card] And here's the practical side. If the top 1% of negative senders simply stopped, 79% of all negative links would disappear. So moderation aimed at a few communities could remove most of the conflict, while the rest of the network would stay connected.`,
    qa: [["Is that realistic? You can't delete subreddits.", "Reddit actually banned some of these communities later. But we treat it as a 'what if' to show how much the structure depends on a few nodes."],
      ["Why does 'remove most negative' fall more slowly than 'remove hubs'?", "Some heavy negative subreddits, like small drama communities, are not the biggest hubs, so removing them disconnects less."]],
  });
}

{
  const s = content("Communities: conflict crosses group borders a little more", "Ansh");
  const sl = COM.structural_links;
  s.addChart(pres.charts.BAR, [
    { name: "Observed", labels: ["Negative links", "Other links"], values: [+(100 * sl.negative.within_fraction).toFixed(1), +(100 * sl.neutral_or_positive.within_fraction).toFixed(1)] },
    { name: "Expected by chance (1,000 shuffles)", labels: ["Negative links", "Other links"], values: [+(100 * sl.negative.null_mean).toFixed(1), +(100 * sl.neutral_or_positive.null_mean).toFixed(1)] },
  ], { x: M, y: 1.55, w: 5.6, h: 5.15, barDir: "col", barGapWidthPct: 50, chartColors: [NEG, GREY], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: '0.0"%"', valAxisMinVal: 50, valAxisMaxVal: 70, valAxisMajorUnit: 5, valAxisLabelFormatCode: '0"%"', showLegend: true, legendPos: "t",
    showTitle: true, title: "Links that stay inside one Louvain community", ...chartText, objectName: "community-chart" });
  const stats = [
    [`${selRun.communities}`, `Louvain communities, modularity ${selRun.modularity.toFixed(2)}`, C.accent5],
    [`${sl.negative.observed_minus_null_pp.toFixed(1)} pp`, "negative links stay inside a community less than chance; other links match chance", C.accent1],
    [COM.partition_nmi.toFixed(3), "NMI between link communities and shared-user clusters: almost unrelated", C.text1],
    [NSX.spectrum.spectral_gap.toFixed(4), "spectral gap of the Laplacian: tiny, so random walks get stuck inside groups", C.text1],
  ];
  stats.forEach(([v, l, col], i) => {
    const x = 6.55 + (i % 2) * 3.15, y = 1.6 + Math.floor(i / 2) * 2.15;
    card(s, x, y, 2.95, 1.95);
    bigStat(s, x + 0.2, y + 0.05, 2.6, v, l, col, 28, 1.15);
  });
  card(s, 6.55, 5.95, 6.1, 0.75, C.background2);
  text(s, `Innermost k-core: ${NSX.kcore.max_core_nodes} subreddits hold ${pct(NSX.kcore.neg_links_inside_max_core_share, 0)} of negative links but ${pct(NSX.kcore.all_links_inside_max_core_share, 0)} of all links`,
    { x: 6.75, y: 5.95, w: 5.8, h: 0.75, fontSize: 14, valign: "middle" });
  notes(s, {
    who: "Ansh", time: "1:10",
    say: `Next, communities. We ran the Louvain algorithm, which groups subreddits that link to each other a lot. It found about ${selRun.communities} communities, with modularity 0.42, which means a clear group structure.

[Point at the chart] Then we asked: do negative links stay inside a community, or go to other communities? About 62% of negative links stay inside. By chance we'd expect about 65%. So negative links cross community borders a bit more than chance, about 3 points. Ordinary links match chance almost exactly.

[Point at the cards] Two more things. We also grouped subreddits by shared users, using the embeddings. Those groups have almost nothing to do with the link communities: the NMI is 0.01. So "who links to whom" and "who shares users" are two different maps of Reddit.

The Laplacian spectrum backs up the community story. The spectral gap is tiny, 0.002, which means a random walker gets stuck inside groups for a long time before it escapes.

[Point at the bottom] And the k-core: the tightly connected center of the network, 261 subreddits, holds 36% of all negative links but only 20% of ordinary links. So conflict is concentrated in the core.`,
    qa: [["What's modularity?", "It compares how many edges fall inside the groups with how many we'd expect at random. Above about 0.3 is usually considered clear community structure."],
      ["Is Louvain stable?", `We ran it with 5 seeds. The modularity was always 0.41 to 0.42, and the average agreement (ARI) between runs was ${COM.structural.stability_mean_ari.toFixed(2)}, so the exact borders move a bit.`],
      ["What's the spectral gap here?", "The second-smallest eigenvalue of the normalized Laplacian on the giant component. A small value means the graph has bottlenecks and a random walk mixes slowly."]],
  });
}

{
  const s = content("Structural balance: is the enemy of my enemy my friend?", "Ansh");
  const types = [
    [[false, false, false], "0 negative", "Balanced", "Three friends"],
    [[false, false, true], "1 negative", "Unbalanced", "Two friends disagree about a third"],
    [[false, true, true], "2 negative", "Balanced", "Two allies share an enemy"],
    [[true, true, true], "3 negative", "Unbalanced", "Everyone against everyone"],
  ];
  types.forEach(([sg, k, verdict, story], i) => {
    const x = M + i * 3.1;
    card(s, x, 1.6, 2.85, 3.6);
    triangle(s, x + 1.425, 2.75, 1.55, sg);
    text(s, k, { x: x + 0.2, y: 3.75, w: 2.45, h: 0.35, fontSize: 15, bold: true, align: "center" });
    text(s, verdict, { x: x + 0.2, y: 4.1, w: 2.45, h: 0.35, fontSize: 15, bold: true, color: verdict === "Balanced" ? C.accent5 : C.accent1, align: "center" });
    text(s, story, { x: x + 0.2, y: 4.45, w: 2.45, h: 0.65, fontSize: 14, color: C.text2, align: "center" });
  });
  text(s, `We checked all ${int(BAL.triangles)} triangles of subreddits. Two choices decide what "more than chance" means:`, { x: M, y: 5.45, w: W - 2 * M, h: 0.4, fontSize: 15, bold: true });
  text(s, bullets([
    "Sign rule: a pair is negative if it has any negative link (or only if negative links are the majority)",
    "Random version: shuffle signs across the whole network, or shuffle only within each sender's own links",
  ]), { x: M, y: 5.9, w: W - 2 * M, h: 0.9, fontSize: 14, paraSpaceAfter: 2 });
  notes(s, {
    who: "Ansh", time: "0:50",
    say: `Now a classic idea from the course: structural balance. It's the "enemy of my enemy is my friend" rule.

[Point at the four triangles] Take any three subreddits that are all linked. Count the negative edges. Zero negatives, three friends: balanced. Two negatives, two allies with a common enemy: also balanced. One or three negatives are unbalanced. Balance theory says real networks should have more balanced triangles than chance.

We have about 2.4 million triangles to test.

[Point at the bottom] But before testing, we had to make two choices. First, a pair can have both positive and negative links, so when is the pair "negative"? We tried two rules: any negative link, or a negative majority. Second, what is "chance"? We can shuffle signs across the whole network, or shuffle them only within each sender's own links, so that heavy senders stay heavy. And that second choice turns out to change the answer completely.`,
    qa: [["Why ignore direction for triangles?", "Balance theory is about undirected relationships, so we merge both directions of a pair before checking triangles."]],
  });
}

{
  const s = content("The balance verdict depends on what you call 'chance'", "Ansh");
  const sc = any.sender_conditioned, msc = maj.sender_conditioned;
  s.addChart(pres.charts.BAR, [
    { name: "Real network", labels: ["Any-negative rule", "Majority rule"], values: [+(100 * any.balanced_fraction).toFixed(2), +(100 * maj.balanced_fraction).toFixed(2)] },
    { name: "Shuffle whole network", labels: ["Any-negative rule", "Majority rule"], values: [+(100 * any.null_balanced_fraction_mean).toFixed(2), +(100 * maj.null_balanced_fraction_mean).toFixed(2)] },
    { name: "Shuffle within each sender", labels: ["Any-negative rule", "Majority rule"], values: [+(100 * sc.null_balanced_fraction_mean).toFixed(2), +(100 * msc.null_balanced_fraction_mean).toFixed(2)] },
  ], { x: M, y: 1.55, w: 7.0, h: 5.15, barDir: "col", barGapWidthPct: 45, chartColors: [HEX.dk1, GREY, HEX.accent5], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: '0.0"%"', valAxisMinVal: 0, valAxisMaxVal: 100, valAxisMajorUnit: 25, valAxisLabelFormatCode: '0"%"', showLegend: true, legendPos: "t",
    showTitle: true, title: "Share of triangles that are balanced", ...chartText, objectName: "balance-chart" });
  card(s, 7.95, 1.6, 4.8, 1.65);
  bigStat(s, 8.25, 1.65, 4.3, `z = ${zb(any).toFixed(0)}`, `vs whole-network shuffle: far fewer balanced triangles. Looks very unbalanced.`, C.accent1, 30, 0.9);
  card(s, 7.95, 3.4, 4.8, 1.65);
  bigStat(s, 8.25, 3.45, 4.3, `z = ${zbs(any).toFixed(2)}`, `vs within-sender shuffle: no difference at all (${pct(any.balanced_fraction, 2)} vs ${pct(sc.null_balanced_fraction_mean, 2)})`, C.accent5, 30, 0.9);
  card(s, 7.95, 5.2, 4.8, 1.5);
  text(s, "Takeaway: the 'imbalance' comes from a few heavy senders, not from triangle logic.", { x: 8.25, y: 5.3, w: 4.3, h: 1.3, fontSize: 15, bold: true, valign: "middle" });
  notes(s, {
    who: "Ansh", time: "1:00",
    say: `Here's the result. Look at the left group, the "any negative" rule.

[Point at the dark bar] In the real network, 57% of triangles are balanced.

[Point at the grey bar] If we shuffle signs across the whole network, we'd expect 70%. So it looks like Reddit is very unbalanced. The z-score is minus 64, a huge difference.

[Point at the green bar] But if we shuffle more carefully, keeping each sender's own amount of negativity fixed, we expect 57.1%. That's the same as the real network. The z-score is minus 0.45, so there's no difference at all.

So what's going on? The first shuffle spreads negativity evenly over everyone. But in reality, as we saw, a few subreddits send almost all of it. Once we keep that fact, the "imbalance" disappears. The majority rule on the right gives small gaps either way.

So our verdict is: Reddit is not strongly balanced or unbalanced. The pattern comes from who sends negativity, not from "enemy of my enemy" logic. This was one of our own contributions, and Ridwan will come back to it.

Over to Ridwan.`,
    qa: [["Why is the within-sender shuffle the fairer comparison?", "Because it keeps the one thing we already know is true, that a few senders produce most negativity, and only randomises where their negative links land."],
      ["Did you check other rules?", "Yes, the majority rule. Real 84.1%, whole-network shuffle 84.5%, within-sender shuffle 84.9%. Small gaps both ways."],
      ["How many shuffles?", "1,000 for each rule and each null model."]],
  });
}

// =====================================================================
// PART 3 · RIDWAN
// =====================================================================
divider("Ridwan", PEOPLE.Ridwan.topic, `Thanks, Ansh. My part is about time and content: does conflict come back, whom does it target, and what does it say?`, "0:05");

{
  const s = content("Conflict comes back to the same pairs", "Ridwan");
  const T = REP.temporal, Lp = T.later_active_pairs;
  text(s, "Split the data in time: did a pair have a negative link before 2016? Does it get one again from 2016 on?", { x: M, y: 1.55, w: W - 2 * M, h: 0.45, fontSize: 16, color: C.text2 });
  const cols = [
    ["Same pair again", T.early_pairs_including_later_inactive.exposed.risk, T.early_pairs_including_later_inactive.unexposed.risk, `${T.early_pairs_including_later_inactive.risk_ratio.toFixed(1)}× more likely`, "A attacked B before 2016 → A attacks B again later"],
    ["Spreads to neighbours", Lp.early_neighbour.exposed.risk, Lp.early_neighbour.unexposed.risk, `${Lp.early_neighbour.risk_ratio.toFixed(1)}× more likely`, "A attacked a neighbour of C → A later attacks C"],
  ];
  cols.forEach(([t, a, b, rr, d], i) => {
    const x = M + i * 4.15;
    card(s, x, 2.2, 3.9, 4.5);
    text(s, t, { x: x + 0.3, y: 2.35, w: 3.3, h: 0.45, fontFace: THEME.headFontFace, fontSize: 18, bold: true });
    text(s, d, { x: x + 0.3, y: 2.85, w: 3.3, h: 0.7, fontSize: 14, color: C.text2 });
    bigStat(s, x + 0.3, 3.55, 1.6, pct(a), "with earlier negativity", C.accent1, 30, 0.6);
    bigStat(s, x + 2.0, 3.55, 1.6, pct(b), "without", C.text1, 30, 0.6);
    text(s, rr, { x: x + 0.3, y: 5.55, w: 3.3, h: 0.5, fontSize: 18, bold: true, color: C.accent6 });
  });
  const rc = REP.comparisons.reciprocity;
  card(s, 8.9, 2.2, 3.85, 4.5, C.background2);
  text(s, "Surprise: targets rarely fight back", { x: 9.2, y: 2.35, w: 3.3, h: 0.75, fontFace: THEME.headFontFace, fontSize: 18, bold: true });
  bigStat(s, 9.2, 3.15, 3.3, pct(NSX.reciprocity.negative_pairs), `of negative pairs get a negative link back, vs ${pct(rc.null_mean)} by chance and ${pct(NSX.reciprocity.all_pairs)} for ordinary links`, C.accent1, 30, 1.6);
  notes(s, {
    who: "Ridwan", time: "1:00",
    say: `First: does conflict come back?

To test this fairly we split the data in time. We look at pairs before 2016, and then check what happens from 2016 onward. That way the cause always comes before the effect.

[Point at the first card] If subreddit A attacked subreddit B before 2016, there's a 19% chance A attacks B again later. For pairs that weren't negative before, it's only 2.5%. That's about 7.7 times more likely.

[Point at the second card] It also spreads to neighbours. If A attacked one of C's neighbours before 2016, then A is three times more likely to later attack C itself.

[Point at the right card] And here's something that surprised us: the targets almost never fight back. Only 6.7% of negative pairs get a negative link in return. A random shuffle would give 10%, and ordinary links are returned 18% of the time. So conflict on Reddit is mostly one-way.

But wait: that 7.7 times might be too big. Let me explain why on the next slide.`,
    qa: [["Why split at 2016?", "It roughly halves the links (455k before, 403k after), and it makes sure the 'before' period really comes before the 'after' period."],
      ["Is this causal?", "No. It's a time-ordered association. Something else, like a long-running rivalry, could drive both."]],
  });
}

{
  const s = content("Compare like with like: the effect drops to about 3×", "Ridwan");
  const Lv = RV.later_active_pairs.early_and_later_volume_matched;
  s.addChart(pres.charts.BAR, [{ name: "Risk ratio", labels: ["Crude (no matching)", "Matched on early activity", "Matched on early + later activity"],
    values: [+RV.crude.risk_ratio.toFixed(2), +RV.early_volume_matched.risk_ratio.toFixed(2), +Lv.risk_ratio.toFixed(2)] }],
  { x: M, y: 1.55, w: 6.8, h: 5.15, barDir: "col", barGapWidthPct: 50, chartColors: [GREY, HEX.accent6, HEX.accent6], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: '0.00"×"', valAxisMinVal: 0, valAxisMaxVal: 9, valAxisMajorUnit: 3, valAxisLabelFormatCode: '0"×"', showLegend: false,
    showTitle: true, title: "How much more likely a pair is to be negative again", ...chartText, objectName: "matching-chart" });
  card(s, 7.75, 1.6, 5.0, 1.9);
  text(s, "Why the crude number is too big", { x: 8.05, y: 1.7, w: 4.5, h: 0.4, fontSize: 16, bold: true });
  text(s, "Busy pairs link a lot. More links means more chances to get a negative label, both before and after 2016.", { x: 8.05, y: 2.15, w: 4.5, h: 1.25, fontSize: 14, color: C.text2 });
  card(s, 7.75, 3.65, 5.0, 1.75);
  text(s, "What we did", { x: 8.05, y: 3.75, w: 4.5, h: 0.4, fontSize: 16, bold: true });
  text(s, "Group pairs by how many links they had (1, 2, 3–4, 5–9 …) and compare only within each group (Mantel–Haenszel).", { x: 8.05, y: 4.15, w: 4.5, h: 1.15, fontSize: 14, color: C.text2 });
  card(s, 7.75, 5.55, 5.0, 1.15);
  bigStat(s, 8.05, 5.5, 4.5, `${RV.early_volume_matched.risk_ratio.toFixed(2)}×`, `95% CI ${RV.early_volume_matched.ci95[0].toFixed(2)}–${RV.early_volume_matched.ci95[1].toFixed(2)}: still a real effect`, C.accent6, 26, 0.45);
  notes(s, {
    who: "Ridwan", time: "1:10",
    say: `So why could 7.7 times be misleading?

[Point at the top card] Think about it: some pairs link to each other all the time. A pair with 50 links has 50 chances to get a negative label, both before and after 2016. A pair with one link has one chance. So busy pairs look "repeatedly negative" just because they're busy.

[Point at the middle card] To fix that, we compared like with like. We put pairs into groups by how many links they had before 2016: one link, two links, three or four, and so on. Then we compared negative and non-negative pairs only inside each group, and combined the groups with a standard method called Mantel–Haenszel.

[Point at the chart] The effect drops from 7.7 to about 3. If we also match on how active the pair is after 2016, it's 2.7. And inside the groups with 1 to 19 links, it stays between 2.7 and 3.3 every time.

[Point at the bottom card] So the honest headline is: an earlier negative link roughly triples the chance of a later one. It's smaller than the crude number, but it's clearly real. The confidence interval is 2.9 to 3.2.`,
    qa: [["What is Mantel–Haenszel?", "A way to combine risk ratios from several groups into one, giving more weight to bigger groups. It's the standard way to adjust for a confounder you've grouped on."],
      ["Why does the ratio go up for very busy pairs?", "In the 50+ link groups almost every pair with early negativity is negative again, and there are very few clean pairs to compare with, so those ratios are large but noisy."]],
  });
}

{
  const s = content("Embeddings: negative links go to strangers", "Ridwan");
  s.addChart(pres.charts.BAR, [{ name: "Median rank", labels: ["Ordinary links", "Random pairs", "Negative links"],
    values: [DIST.neutral_or_positive.median, DIST.random.median, DIST.negative.median] }],
  { x: M, y: 1.55, w: 6.6, h: 5.15, barDir: "bar", barGapWidthPct: 45, chartColors: [OTH, GREY, NEG], showValue: true, dataLabelPosition: "outEnd",
    dataLabelFormatCode: "#,##0", valAxisMinVal: 0, valAxisMaxVal: 20000, valAxisMajorUnit: 5000, valAxisLabelFormatCode: "#,##0", showLegend: false,
    showTitle: true, title: `How close is the target? (median rank among ${int(K.distance.other_rank_candidates_per_source)}; smaller = closer)`, ...chartText, objectName: "distance-chart" });
  card(s, 7.55, 1.6, 5.2, 2.3);
  text(s, "How we measure 'close'", { x: 7.85, y: 1.7, w: 4.6, h: 0.4, fontSize: 16, bold: true });
  text(s, "Each subreddit has a 300-number embedding from the users who post there. For each link, we rank all other subreddits by similarity to the sender and see where the target lands.",
    { x: 7.85, y: 2.15, w: 4.65, h: 1.65, fontSize: 14, color: C.text2 });
  const dw = CO.embedding_comparison;
  card(s, 7.55, 4.05, 5.2, 2.65);
  text(s, "Random walks agree (DeepWalk)", { x: 7.85, y: 4.15, w: 4.6, h: 0.4, fontSize: 16, bold: true });
  text(s, [
    { text: "We trained our own embedding from random walks on the hyperlink graph. It matches the shared-user one: Spearman ", options: {} },
    { text: dw.negative.row_spearman.toFixed(2), options: { bold: true, color: C.accent6 } },
    { text: " on negative links, ", options: {} },
    { text: dw.nonnegative.row_spearman.toFixed(2), options: { bold: true, color: C.accent6 } },
    { text: " on others.", options: {} },
  ], { x: 7.85, y: 4.6, w: 4.65, h: 1.9, fontSize: 14, color: C.text2 });
  notes(s, {
    who: "Ridwan", time: "1:00",
    say: `Now, whom do negative links target? Friends, or strangers?

[Point at the top card] We used the embeddings. Each subreddit has a vector built from which users post there, so two subreddits are close if they share a lot of users. For every link, we ranked all 31,000 other subreddits by how close they are to the sender, and checked where the target lands. Rank 1 means the closest possible.

[Point at the chart] Ordinary links go to close neighbours: the median rank is about 8,000. Negative links land at about 16,000. That's even a bit further than a completely random subreddit. So negative links go to communities that share almost no users with the sender. They're aimed at strangers, not neighbours.

[Point at the bottom card] We also built our own embedding with DeepWalk: we did random walks on the hyperlink graph and trained word2vec-style vectors on them. Those vectors agree quite well with the shared-user vectors, a correlation of about 0.6. So "where you sit in the link network" and "who your users are" tell a similar story, a little less so for negative links.`,
    qa: [["What's DeepWalk?", "Random walks on the graph are treated like sentences, and each node like a word. A word2vec-style model then learns vectors so that nodes that appear near each other on walks get similar vectors."],
      ["Did you account for degree?", "Yes, we also checked within degree bins and with one link per pair. Negative targets are still further away than ordinary targets in every bin."]],
  });
}

{
  const s = content("Language: angry words drive the labels, and structure alone predicts weakly", "Ridwan");
  const tf = LANG.top_features.slice(0, 6);
  const nice = { LIWC_Negemo: "Negative emotion words", LIWC_Anger: "Anger words", vader_neg: "VADER negative tone", vader_compound: "VADER overall tone", LIWC_Affect: "Emotion words", LIWC_Swear: "Swear words" };
  s.addChart(pres.charts.BAR, [{ name: "Effect size", labels: tf.map(f => nice[f.feature] || f.feature), values: tf.map(f => +f.smd.toFixed(2)) }],
    { x: M, y: 1.55, w: 6.4, h: 5.15, barDir: "bar", barGapWidthPct: 40, chartColors: [NEG], invertedColors: [OTH], showValue: true, dataLabelPosition: "outEnd",
      dataLabelFormatCode: "0.00", valAxisMinVal: -1.5, valAxisMaxVal: 2, valAxisMajorUnit: 0.5, showLegend: false, catAxisOrientation: "maxMin", catAxisLabelPos: "low",
      showTitle: true, title: "Difference between negative and other posts (standardised)", ...chartText, objectName: "language-chart" });
  const m = LANG.models;
  card(s, 7.35, 1.6, 5.4, 2.95);
  text(s, "Predicting the label on unseen subreddits (PR-AUC)", { x: 7.65, y: 1.7, w: 4.9, h: 0.4, fontSize: 15, bold: true });
  const row = (y, label, v, col) => {
    text(s, label, { x: 7.65, y, w: 3.4, h: 0.45, fontSize: 14, valign: "middle" });
    text(s, v, { x: 11.05, y, w: 1.5, h: 0.45, fontSize: 20, bold: true, color: col, align: "right", valign: "middle" });
  };
  row(2.2, "All 86 text features", m.all_features.gradient_boosted.pr_auc.toFixed(2), C.accent1);
  row(2.7, "Without the 9 sentiment features", m.without_sentiment.gradient_boosted.pr_auc.toFixed(2), C.accent6);
  row(3.2, "Guessing (share of negatives)", LANG.test_negative_share.toFixed(2), C.text2);
  text(s, "Sentiment words matter most, but other text still carries signal.", { x: 7.65, y: 3.75, w: 4.9, h: 0.7, fontSize: 14, color: C.text2 });
  card(s, 7.35, 4.7, 5.4, 2.0);
  text(s, "Network features only", { x: 7.65, y: 4.8, w: 4.9, h: 0.4, fontSize: 15, bold: true });
  text(s, [
    { text: "Degree, shared users and same community give PR-AUC ", options: {} },
    { text: CO.prediction.pr_auc.toFixed(2), options: { bold: true, color: C.accent2 } },
    { text: ` vs ${CO.prediction.test_prevalence.toFixed(2)} by guessing, on links from 2016 on. Structure helps, but only a little.`, options: {} },
  ], { x: 7.65, y: 5.2, w: 4.9, h: 1.4, fontSize: 14, color: C.text2 });
  notes(s, {
    who: "Ridwan", time: "1:00",
    say: `What do negative links actually say? We don't have the raw text, but every link comes with 86 text features, like word counts from LIWC and sentiment scores from VADER.

[Point at the chart] The biggest differences are what you'd expect: negative posts use far more negative-emotion words, anger words, swear words, and have a more negative overall tone. That's partly because the labels themselves come from a sentiment classifier.

[Point at the top card] Then we trained models to predict the label, and we tested them on subreddits the model had never seen. With all features, the PR-AUC is 0.64. Guessing would give 0.10. When we remove the 9 sentiment features, it drops to 0.42, but that's still 4 times better than guessing. So other parts of the text, like style and topic, still carry signal.

[Point at the bottom card] Finally, can the network alone predict a negative link? Using only degree, shared users and whether both are in the same community, trained on 2015 and tested from 2016, we get 0.16 against 0.11 by guessing. So structure helps a little, but you really need the text.`,
    qa: [["Why PR-AUC and not accuracy?", "Only about 10% of links are negative. A model that always says 'not negative' would be 90% accurate. PR-AUC focuses on how well we find the rare negative ones."],
      ["Why test on unseen subreddits?", "So the model can't just memorise that r/subredditdrama is always negative. It has to learn from the text."]],
  });
}

{
  const s = content("Our own contribution: two questions the data alone doesn't answer", "Ridwan");
  const cols = [
    ["1 · A fairer test of structural balance", HEX.accent5, C.accent5, [
      "Question: is Reddit really unbalanced, or does it just look that way?",
      "Method: a new random version that keeps each sender's own negativity fixed",
      `Result: the gap disappears (z = ${zb(any).toFixed(0)} → ${zbs(any).toFixed(2)})`,
      "Meaning: balance results depend on the null model you choose; heavy senders, not triangle logic, explain the pattern",
    ]],
    ["2 · Does conflict really repeat?", HEX.accent6, C.accent6, [
      "Question: is the 7.7× repeat effect real, or just busy pairs?",
      "Method: split by time, then compare only pairs with the same activity",
      `Result: ${RV.crude.risk_ratio.toFixed(1)}× drops to ${RV.early_volume_matched.risk_ratio.toFixed(2)}× (and ${RV.later_active_pairs.early_and_later_volume_matched.risk_ratio.toFixed(2)}×)`,
      "Meaning: conflict does repeat, but about 3×, not 8×",
    ]],
  ];
  cols.forEach(([t, hex, col, items], i) => {
    const x = M + i * 6.15;
    card(s, x, 1.6, 5.9, 4.4);
    text(s, t, { x: x + 0.3, y: 1.75, w: 5.3, h: 0.5, fontFace: THEME.headFontFace, fontSize: 19, bold: true, color: col });
    text(s, bullets(items), { x: x + 0.3, y: 2.4, w: 5.3, h: 3.5, fontSize: 15, paraSpaceAfter: 8 });
  });
  card(s, M, 6.15, W - 2 * M, 0.6, C.background2);
  text(s, "Common lesson: a striking network number is only meaningful next to the right 'what would chance look like?'",
    { x: M + 0.3, y: 6.15, w: W - 2 * M - 0.6, h: 0.6, fontSize: 15, bold: true, valign: "middle" });
  notes(s, {
    who: "Ridwan", time: "1:00",
    say: `This slide is about what we think is our own contribution, beyond running standard measures.

[Point left] The first one is the balance test Ansh showed. The usual way to test balance is to shuffle signs across the whole network. Our question was: is Reddit really unbalanced, or does it just look that way because a few subreddits send most of the negativity? So we designed a second random version that keeps each sender's own amount of negativity fixed. With that, the huge gap, z of minus 64, goes to basically zero. So our interpretation is that the balance result depends on the null model, and heavy senders explain the pattern.

[Point right] The second one is the repeat test I just showed. The crude number says conflict is 7.7 times more likely to repeat. We asked if that's just busy pairs being busy. By splitting in time and comparing only pairs with the same activity, we got about 3 times. Still real, but much smaller.

[Point at the bottom] And the common lesson for us: a striking number in a network means nothing until you ask, what would chance look like?`,
    qa: [["Is the within-sender null your own invention?", "Conditioning a null on node-level activity is a known idea in network science. Applying it to balance on this dataset, and showing it erases the effect, is our own analysis and interpretation."]],
  });
}

{
  const s = content("Limitations and what we'd try next", "Ridwan");
  const lim = [
    ["The labels come from a classifier", "We measure 'classifier-labelled negativity'. Some links are surely mislabelled, and that affects every result."],
    ["No raw text", "We only have 86 pre-computed text features, not the posts themselves."],
    ["Missing embeddings", `${pct(1 - B.nodes_with_embeddings / B.subreddit_nodes, 1)} of subreddits have no shared-user embedding, mostly small ones.`],
    ["Association, not cause", "Even time-split results can come from a long rivalry or shared topic."],
  ];
  text(s, "Limitations", { x: M, y: 1.55, w: 6, h: 0.45, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: C.accent1 });
  lim.forEach(([t, d], i) => {
    const y = 2.1 + i * 1.18;
    card(s, M, y, 5.9, 1.05);
    text(s, t, { x: M + 0.25, y: y + 0.08, w: 5.4, h: 0.35, fontSize: 15, bold: true });
    text(s, d, { x: M + 0.25, y: y + 0.45, w: 5.4, h: 0.6, fontSize: 14, color: C.text2 });
  });
  const nxt = [
    ["Relabel a sample by hand", "Check how often the classifier is wrong, and whether errors cluster in certain communities"],
    ["Follow the users", "Do users actually move from sender to target after an attack (brigading)?"],
    ["Signed embeddings and prediction", "Use signed graph embeddings to predict who will attack whom next"],
    ["Newer Reddit data", "Does the same pattern hold after Reddit banned several conflict-heavy communities?"],
  ];
  text(s, "What we'd try next", { x: 6.85, y: 1.55, w: 6, h: 0.45, fontFace: THEME.headFontFace, fontSize: 20, bold: true, color: C.accent5 });
  nxt.forEach(([t, d], i) => {
    const y = 2.1 + i * 1.18;
    card(s, 6.85, y, 5.9, 1.05);
    text(s, t, { x: 7.1, y: y + 0.08, w: 5.4, h: 0.35, fontSize: 15, bold: true });
    text(s, d, { x: 7.1, y: y + 0.45, w: 5.4, h: 0.6, fontSize: 14, color: C.text2 });
  });
  notes(s, {
    who: "Ridwan", time: "1:00",
    say: `Of course, our work has limitations.

[Point left] The biggest one: the negative labels come from a classifier. So strictly, everything we said is about "classifier-labelled negativity". Some links will be wrong.

Second, we don't have the raw text of the posts, only 86 pre-computed features.

Third, more than half of subreddits don't have a shared-user embedding. They're mostly tiny ones, so we still cover 93% of negative links, but it's a gap.

And fourth, everything is an association, not a cause. Even when we split by time, a long rivalry could explain both the early and the later conflict.

[Point right] What would we try next? We'd hand-label a sample to see how wrong the classifier is. We'd follow users to see if they really move from the sender to the target after an attack. We'd try signed graph embeddings to predict who attacks whom next. And we'd love to test newer Reddit data, after Reddit banned several of these communities.

Now Kkshiteej will show you all of this live.`,
    qa: [["How bad could classifier errors be?", "The dataset authors report good but not perfect accuracy. Random errors would mostly weaken our effects. Errors that cluster in certain communities could bias them, which is why hand-labelling is our first next step."]],
  });
}

// =====================================================================
// PART 4 · KKSHITEEJ
// =====================================================================
divider("Kkshiteej", PEOPLE.Kkshiteej.topic, `Thanks, Ridwan. Let me show you all of this on real data.`, "0:05");

{
  const s = content("The Conflict Atlas: explore any community", "Kkshiteej");
  s.addImage({ path: ASSET("atlas_map.png"), x: M, y: 1.6, w: 7.6, h: 7.6 * 1800 / 3200, altText: "Conflict Atlas showing r/books on the shared-user embedding map", objectName: "atlas-map" });
  const feats = [
    ["Map", "Every subreddit placed by shared users (UMAP)"],
    ["Who links to whom?", "Attackers on the left, targets on the right"],
    ["Timeline and tables", "Pick any months; see every pair"],
    ["Analytics", "Our balance, Lorenz and repeat results"],
  ];
  feats.forEach(([t, d], i) => {
    const y = 1.6 + i * 1.07;
    numberDot(s, 8.55, y + 0.05, i + 1, C.accent4, 0.45);
    text(s, t, { x: 9.15, y, w: 3.6, h: 0.35, fontSize: 15, bold: true });
    text(s, d, { x: 9.15, y: y + 0.36, w: 3.6, h: 0.65, fontSize: 14, color: C.text2 });
  });
  text(s, "Real SNAP data, all 858,488 links, runs fully in the browser", { x: M, y: 6.0, w: 7.6, h: 0.35, fontSize: 14, color: C.text2, italic: true });
  text(s, "aim608-conflict-atlas.violet-horse-4096.chatgpt.site", { x: 8.55, y: 6.0, w: 4.2, h: 0.6, fontSize: 13, color: C.accent2, bold: true });
  notes(s, {
    who: "Kkshiteej", time: "0:40",
    say: `Thanks, Ridwan. Numbers are nice, but we wanted a way to actually see the conflict. So we built a website called the Conflict Atlas.

[Point at the screenshot] It loads all 858,000 real links from the dataset, right in your browser.

[Point at the four items] It has four main parts. A map, where every subreddit is placed by how many users it shares with others. A "who links to whom" view showing attackers and targets. A timeline so you can pick any months. And an analytics tab with the results my teammates just showed.

Let me switch to the browser.

[ACTION: switch to the browser tab with the Atlas already open. Have it loaded BEFORE the talk starts.]`,
    qa: [["How did you build the map?", "We took the 300-number shared-user embeddings and squashed them to 2D with UMAP, fixed seed 42, so the picture is the same every time."],
      ["Does it need a server?", "No. It's a static site; the data is one compressed JSON file, and everything else runs in the browser."]],
  });
}

{
  const s = content("Live demo: r/books, March to August 2016", "Kkshiteej");
  const steps = [
    "Search books, set the months to 2016-03 → 2016-08",
    "Who links to whom? 35 negative links in, only 2 out",
    "Click the top counterpart: both directions and all-link totals",
    "Switch colour: link communities vs shared-user clusters",
    "Set range to All and drag along the timeline",
    "Analytics → Structural balance: switch the null model",
  ];
  steps.forEach((t, i) => {
    const y = 1.6 + i * 0.82;
    numberDot(s, M, y + 0.05, i + 1, C.accent4, 0.45);
    text(s, t, { x: M + 0.65, y, w: 5.2, h: 0.65, fontSize: 15, valign: "middle" });
  });
  s.addImage({ path: ASSET("atlas_flow.png"), x: 6.6, y: 1.6, w: 6.15, h: 6.15 * 1068 / 1920, altText: "Who links to whom view for r/books, March to August 2016", objectName: "atlas-flow" });
  card(s, 6.6, 5.2, 6.15, 1.45, C.background2);
  text(s, "Backups if something goes wrong: r/baseball (May–Oct 2015) or r/cooking (All). If the site won't load, talk through this screenshot.",
    { x: 6.85, y: 5.25, w: 5.7, h: 1.35, fontSize: 14, color: C.text2, valign: "middle" });
  notes(s, {
    who: "Kkshiteej", time: "3:30 (live)",
    say: `[In the browser. Keep this slide ready as a backup.]

STEP 1. [Type "books" in Search Reddit and pick r/books. Set the month menus to 2016-03 and 2016-08.]
"I'll follow one ordinary community: r/books, between March and August 2016. That's its busiest stretch for negative links. You can see it on the map here, in its community colour."

STEP 2. [Click "Who links to whom?"]
"This view puts r/books in the middle. On the left are the communities that sent it negative links, on the right the ones it sent negative links to. 35 negative links came in from 31 different subreddits, and only 2 went out. Look at who's on the left: r/badliterature, r/circlebroke2, r/subredditdrama. Those are exactly the kind of drama communities Ansh showed in the Lorenz curve. And r/books barely fights back, just like Ridwan's reciprocity result."

STEP 3. [Click the top counterpart, for example r/subredditdrama.]
"If I click one of them, I get the pair dossier: how many links went each way, and how many of all their links were negative. So we always see the negative count next to the total."

STEP 4. [Go back to the Atlas. Change "Colour and group by" from Structural community to Shared-user cluster.]
"Here I switch the colours from link communities to shared-user clusters. The colours regroup completely. That's Ansh's point: who links to whom and who shares users are two very different maps of Reddit."

STEP 5. [Click "All". Drag across the timeline.]
"If I zoom out to the full period and drag along the timeline, you can see the negative links are spread over 39 months. It's not one single fight; it keeps coming back, like Ridwan showed."

STEP 6. [Open Analytics → Structural balance. Under "Any negative link", switch from Global shuffle to Within-sender shuffle.]
"And finally our balance result, live. With the global shuffle, Reddit looks very unbalanced, z of about minus 64. Switch to the within-sender shuffle, and it becomes minus 0.45. No difference. That's our own contribution in one click."

[Switch back to the slides.]
"So that's the Atlas. Let me sum up what we found."`,
    qa: [["Can I try another subreddit?", "Sure, any name in the dataset works. [Type the one they suggest. If it has no negative links, say so and switch back to r/books.]"],
      ["Why are some subreddits grey or missing from the map?", "They have no shared-user embedding, so they have no map position. They still have a timeline and links."]],
  });
}

{
  const s = content("What we found", "Kkshiteej");
  const f = [
    ["Concentrated", `68 subreddits send half of all negative links; the top 1% send ${pct(NS.neg_out.top["1.0%"].share, 0)}.`],
    ["Hub-shaped", "A small world (about 4 steps), heavy-tailed degrees, fragile when hubs are removed."],
    ["Aimed at the popular and the far away", `The top 1% by PageRank receive ${pct(PR.top1pct_all_share_of_negative_received, 0)} of attacks; targets share few users with the sender.`],
    ["Not about balance", "The 'unbalanced' result disappears once heavy senders are taken into account."],
    ["Repeats, but less than it seems", `About ${RV.early_volume_matched.risk_ratio.toFixed(0)}× more likely after matching, not ${RV.crude.risk_ratio.toFixed(1)}×. And targets rarely fight back.`],
  ];
  f.forEach(([t, d], i) => {
    const y = 1.65 + i * 1.0;
    numberDot(s, M, y + 0.08, i + 1, C.accent1, 0.48);
    text(s, t, { x: M + 0.7, y, w: 3.4, h: 0.65, fontSize: 16, bold: true, valign: "middle" });
    text(s, d, { x: M + 4.1, y, w: 4.0, h: 0.75, fontSize: 14, color: C.text2, valign: "middle" });
  });
  card(s, 9.0, 1.6, 3.75, 4.8, C.background2);
  text(s, "What surprised us", { x: 9.25, y: 1.75, w: 3.3, h: 0.45, fontFace: THEME.headFontFace, fontSize: 18, bold: true, color: C.accent4 });
  text(s, bullets([
    "How much the balance answer changed with the null model",
    "That targets almost never attack back",
    "That attacks go to strangers, not neighbours",
  ]), { x: 9.25, y: 2.3, w: 3.3, h: 3.4, fontSize: 15, paraSpaceAfter: 8 });
  notes(s, {
    who: "Kkshiteej", time: "1:15",
    say: `So, putting it all together, five findings.

One: conflict is concentrated. 68 subreddits send half of all negative links.

Two: the network is hub-shaped. It's a small world where everyone is about 4 steps apart, and it falls apart quickly if you remove the hubs.

Three: attacks are aimed at the popular and the far away. The most central subreddits receive most attacks, and the targets usually share very few users with the attacker.

Four: it's not really about balance. Reddit only looks unbalanced until you account for the heavy senders.

Five: conflict repeats, but about 3 times, not almost 8 times. And the targets rarely fight back.

[Point at the right card] What surprised us most? How much the balance answer changed just by choosing a different random baseline. That targets almost never attack back. And that attacks go to strangers rather than to neighbouring communities.`,
    qa: [["If you had to give one sentence?", "Conflict on Reddit is driven by a small number of communities that attack popular, distant targets, and once you account for that, a lot of the 'surprising' network patterns go away."]],
  });
}

{
  const s = content("Who did what", "Kkshiteej");
  const hdr = ["Member", "Built", "Presents"].map(t => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text1 } } }));
  const rows = [hdr,
    [{ text: "Soham", options: { bold: true, color: C.accent2 } }, "Data audit and build (scripts 00–01); degree, path, component and clustering analysis (13); pipeline and README", "Part 1: problem, network setup, method, degree distribution, paths"],
    [{ text: "Ansh", options: { bold: true, color: C.accent5 } }, "Concentration (02), structural balance and both null models (03), Louvain communities (04); PageRank, robustness and k-core (13)", "Part 2: concentration, centrality, robustness, communities, balance"],
    [{ text: "Ridwan", options: { bold: true, color: C.accent6 } }, "Audience distance (05), language models (06), time and repeat analysis (07, 08, 11), DeepWalk, betweenness and link prediction (10)", "Part 3: repeats and matching, embeddings, language, own contribution, limitations"],
    [{ text: "Kkshiteej", options: { bold: true, color: C.accent4 } }, "Conflict Atlas website, UMAP map and data export (09, 12), demo plan", "Part 4: Atlas, live demo, findings"],
    [{ text: "Everyone", options: { bold: true } }, "Choosing the questions, checking numbers, slides and speaker notes", "Questions on any part"],
  ];
  s.addTable(rows, { x: M, y: 1.6, w: W - 2 * M, colW: [1.6, 6.3, 4.23], fontSize: 14, fontFace: "Calibri", color: C.text1,
    border: { type: "solid", pt: 0.75, color: "D5DAE3" }, valign: "middle", margin: [4, 8, 4, 8], rowH: [0.45, 0.9, 0.9, 0.9, 0.75, 0.6], objectName: "contrib-table" });
  notes(s, {
    who: "Kkshiteej", time: "0:20",
    say: `Here's who did what. The work was split evenly between the four of us. Each person built the analyses they presented today, and we all checked each other's numbers and worked on the slides together. I built the Atlas website and the demo.`,
    qa: [],
  });
}

{
  const s = content("Tools and citations", "Kkshiteej");
  const colW = (W - 2 * M - 0.6) / 3;
  const blocks = [
    ["GenAI tools", C.accent4, [
      "Claude / Claude Code: help writing and debugging analysis scripts, checking numbers, drafting slides and notes",
      "ChatGPT / Codex: help building and hosting the Conflict Atlas website",
      "We checked every number against our own results files",
    ]],
    ["Data and libraries", C.accent2, [
      "SNAP Reddit Hyperlink Network (title + body)",
      "SNAP Reddit subreddit embeddings",
      "Python: python-igraph, pandas, NumPy, SciPy, scikit-learn, umap-learn, matplotlib, PyArrow",
      "Website: HTML + JavaScript; slides: PptxGenJS",
    ]],
    ["Papers", C.accent1, [
      "Kumar, Hamilton, Leskovec, Jurafsky (2018). Community Interaction and Conflict on the Web. WWW",
      "Leskovec, Huttenlocher, Kleinberg (2010). Signed Networks in Social Media. CHI",
      "Easley & Kleinberg (2010). Networks, Crowds, and Markets, ch. 5",
      "Blondel et al. (2008) Louvain · Brin & Page (1998) PageRank · Perozzi et al. (2014) DeepWalk · Albert, Jeong, Barabási (2000) robustness · McInnes et al. (2018) UMAP",
    ]],
  ];
  blocks.forEach(([t, col, items], i) => {
    const x = M + i * (colW + 0.3);
    card(s, x, 1.6, colW, 5.1);
    text(s, t, { x: x + 0.25, y: 1.75, w: colW - 0.5, h: 0.45, fontFace: THEME.headFontFace, fontSize: 18, bold: true, color: col });
    text(s, bullets(items), { x: x + 0.25, y: 2.3, w: colW - 0.5, h: 4.3, fontSize: 14, paraSpaceAfter: 6 });
  });
  notes(s, {
    who: "Kkshiteej", time: "0:30",
    say: `Finally, tools and sources.

We used two GenAI tools. Claude and Claude Code helped us write and debug the analysis scripts, check numbers and draft the slides. ChatGPT and Codex helped us build and host the website. Every number on the slides comes from our own results files, and we checked them.

The data is from Stanford's SNAP: the Reddit hyperlink network and the subreddit embeddings. We used Python with igraph, pandas, scikit-learn and UMAP.

And the main papers are the Kumar et al. paper that introduced this dataset, Leskovec and Kleinberg on signed networks, and the Easley and Kleinberg textbook chapter on structural balance.`,
    qa: [["What exactly did the AI write?", "It helped with code and wording. The questions, the choice of null models and matching, and the interpretation are ours, and we can explain every number."]],
  });
}

{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: section("Kkshiteej") });
  slideNo++;
  s._meta = { title: "Thank you / Questions", who: "Kkshiteej" };
  text(s, "Thank you", { x: M + 0.2, y: 2.0, w: 7.5, h: 1.2, fontFace: THEME.headFontFace, fontSize: 54, bold: true, color: C.background1 });
  text(s, "Questions?", { x: M + 0.2, y: 3.2, w: 7.5, h: 0.8, fontSize: 28, color: C.accent4 });
  ["Soham", "Ansh", "Ridwan", "Kkshiteej"].forEach((who, i) => {
    const y = 4.4 + i * 0.48;
    s.addShape(pres.shapes.OVAL, { x: M + 0.2, y: y + 0.04, w: 0.32, h: 0.32, fill: { color: PEOPLE[who].colour }, line: { color: PEOPLE[who].colour }, objectName: nm("who-dot") });
    text(s, [{ text: who, options: { bold: true, color: C.background1 } }, { text: `  ${PEOPLE[who].topic}`, options: { color: C.background2 } }], { x: M + 0.7, y, w: 8, h: 0.4, fontSize: 15, valign: "middle" });
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.6, y: 2.0, w: 4.1, h: 3.4, rectRadius: 0.15, fill: { color: "273046" }, line: { color: "273046" }, objectName: nm("tri-card") });
  triangle(s, 10.65, 3.7, 2.3, [false, true, true], ["A", "B", "C"], true);
  text(s, "Try the Atlas: aim608-conflict-atlas.violet-horse-4096.chatgpt.site", { x: 8.6, y: 5.6, w: 4.1, h: 0.7, fontSize: 13, color: C.background2, align: "center" });
  notes(s, {
    who: "Kkshiteej", time: "0:10, then questions",
    say: `That's our project. Thank you for listening! We're happy to take any questions.

[For questions: whoever presented that part answers first. Data and network setup, degree and paths: Soham. Concentration, centrality, robustness, communities, balance: Ansh. Repeats, embeddings, language, limitations: Ridwan. Website and demo: Kkshiteej. Anyone can add to an answer.]`,
    qa: [],
  });
}

// ---------- Write ----------
(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  // Speaker script, one section per person, in speaking order.
  const lines = ["# Conflict Between Online Communities: speaker script", "",
    "Group 4 · Saturday 5 December · 25 minutes to present, 15 for questions.", "",
    "The same text is in the PowerPoint speaker notes. Words in [brackets] are actions, not to be read out.", ""];
  let current = null;
  const totals = {};
  const toSec = t => { const m = /(\d+):(\d+)/.exec(t); return m ? +m[1] * 60 + +m[2] : 0; };
  SCRIPT.forEach(x => { totals[x.who] = (totals[x.who] || 0) + toSec(x.time); });
  SCRIPT.forEach(x => {
    if (x.who !== current) {
      current = x.who;
      const t = totals[x.who];
      lines.push(`## ${x.who} (about ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")})`, "");
    }
    lines.push(`### Slide ${x.n}: ${x.title} (about ${x.time})`, "", x.say, "");
    if (x.qa.length) {
      lines.push("**If someone asks:**", "");
      x.qa.forEach(([q, a]) => lines.push(`- *${q}* ${a}`));
      lines.push("");
    }
  });
  fs.writeFileSync(SCRIPT_OUT, lines.join("\n"), "utf8");
  console.log("wrote", OUT, "and", SCRIPT_OUT);
  console.log(totals);
})();
