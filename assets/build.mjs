// Generates the README's pixel-art SVGs from public GitHub data.
// Run: GITHUB_TOKEN=$(gh auth token) node assets/build.mjs   (self-check: node assets/build.mjs --check)
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";

const USER = process.env.USERNAME_GH || "MuhammadAbdulMoiz";

const C = { bg: "#0d1117", panel: "#161b22", border: "#30363d", fg: "#e6edf3", muted: "#8b949e", green: "#56d364", wall: "#1f2233", stripe: "#232739", wood: "#5c4030", dark: "#3d2b21", cream: "#f3ead8", ink: "#14161f" };
const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace`;

const projects = [
  { id: "samaat", repo: "MuhammadAbdulMoiz/samaat.io", title: "Samaat", tag: "C#", color: "#56d364",
    desc: ["One Windows app for Bluetooth earbuds from any", "brand: battery, noise control, EQ, shared audio."] },
  { id: "openmouse", repo: "OpenMouse-Project/openmouse", title: "OpenMouse", tag: "TypeScript", color: "#58a6ff",
    desc: ["Browser control panel for gaming mice over", "WebHID. Drivers, protocol package and Bridge."] },
  { id: "projectmx", repo: "ammarrmalik185/ProjectMX", title: "ProjectMX", tag: "Python", color: "#e3b341",
    desc: ["Windows project catalog with an Android", "companion to browse, commit and push."] },
  { id: "aidoku", repo: "Aidoku-Community/sources", title: "Aidoku sources", tag: "Rust", color: "#ff7b72",
    desc: ["Manga sources for the open-source iOS reader.", "Writing and fixing sources in Rust."] },
];

// ---------- text ----------
const esc = (s) => String(s).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g, "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cut = (s, n) => { const a = [...s]; return a.length > n ? a.slice(0, n - 1).join("") + "…" : s; };

// 5x7 bitmap font, one hex byte per row
const GLYPHS = Object.fromEntries(`A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101711110F H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11111915131111 O0E11111111110E P1E11111E101010 Q0E11111115120D R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V11111111110A04 W1111111515150A X11110A040A1111 Y1111110A040404 Z1F01020408101F 00E11131519110E 1040C040404040E 20E11010204081F 31F02040201110E 402060A121F0202 51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C >08040201020408`
  .split(" ").map((g) => [g[0], g.slice(1).match(/../g).map((h) => parseInt(h, 16))]));
const pixelWidth = (s, k) => [...s].length * 6 * k - k;
function pixel(s, x, y, k, fill) {
  let d = "";
  [...s.toUpperCase()].forEach((ch, i) => (GLYPHS[ch] || []).forEach((bits, row) => {
    for (let col = 0; col < 5; col++) if (bits & (16 >> col)) d += `M${x + (i * 6 + col) * k} ${y + row * k}h${k}v${k}h-${k}z`;
  }));
  return `<path fill="${fill}" d="${d}"/>`;
}

const r = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const t = (x, y, s, size, fill, font = SANS, extra = "") => `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${fill}"${extra}>${esc(s)}</text>`;
const panel = (w, h) => r(0.5, 0.5, w - 1, h - 1, C.panel, ` rx="10" stroke="${C.border}"`);
const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<style>@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
${body}
</svg>
`;

// ---------- widgets ----------
function room({ commits, languages }) {
  const W = 880, H = 450;
  let s = `<clipPath id="c"><rect width="${W}" height="${H}" rx="12"/></clipPath><clipPath id="m"><rect x="338" y="124" width="220" height="118"/></clipPath><g clip-path="url(#c)" shape-rendering="crispEdges">`;
  s += r(0, 0, W, H, C.wall);
  for (let x = 24; x < W; x += 80) s += r(x, 0, 40, H, C.stripe);
  // window
  s += r(32, 48, 208, 168, C.ink) + r(40, 56, 92, 72, "#8ec1ff") + r(140, 56, 92, 72, "#8ec1ff") + r(40, 136, 92, 72, "#8ec1ff") + r(140, 136, 92, 72, "#8ec1ff") + r(24, 216, 224, 12, C.wood);
  s += r(50, 82, 48, 16, "#fff") + r(58, 74, 26, 8, "#fff") + r(172, 76, 36, 36, "#f7d860");
  // name plate
  const name = "Muhammad Abdul Moiz", pw = pixelWidth(name, 4) + 32;
  s += r((W - pw) / 2 - 4, 30, pw + 8, 56, C.ink) + r((W - pw) / 2, 34, pw, 48, C.cream) + pixel(name, (W - pw) / 2 + 16, 44, 4, C.dark);
  // clock
  s += `<circle cx="788" cy="66" r="30" fill="${C.cream}" stroke="${C.ink}" stroke-width="6"/>` + r(786, 46, 4, 22, C.ink) + r(786, 64, 20, 4, C.ink);
  // shelves with one book per language
  s += r(690, 190, 164, 12, C.wood) + r(690, 270, 164, 12, C.wood);
  let bx = 696;
  for (const [i, l] of languages.slice(0, 14).entries()) {
    const second = i >= 7, h = 40 + ((i * 17) % 22), base = second ? 270 : 190;
    if (i === 7) bx = 696;
    s += r(bx, base - h, 18, h, l.color || C.muted) + r(bx, base - h + 8, 18, 4, C.ink, ` opacity=".35"`);
    bx += 22;
  }
  // lamp, desk
  s += `<path d="M262 326L290 144H334L352 326Z" fill="#f7d860" opacity=".12"/>` + r(290, 126, 44, 18, "#f2cf63") + r(308, 144, 8, 182, "#3a3f55");
  // monitor with scrolling commit log
  s += r(328, 114, 240, 140, "#3a3f55") + r(338, 124, 220, 118, "#0c1024") + r(420, 254, 56, 52, "#3a3f55") + r(388, 306, 120, 12, "#565d78");
  const lines = ["$ git log --oneline", ...commits.map((c) => cut(c, 34))];
  const step = 16, loop = lines.length * step;
  const log = lines.map((l, i) => t(346, 140 + i * step, l, 10, i ? C.green : C.fg, MONO)).join("");
  s += `<style>.scroll{animation:scroll ${lines.length * 2}s steps(${lines.length}) infinite}@keyframes scroll{to{transform:translateY(-${loop}px)}}.z{animation:z 3s ease-in-out infinite}@keyframes z{50%{transform:translateY(-10px);opacity:.3}}</style>`;
  s += `<g clip-path="url(#m)"><g class="scroll">${log}<g transform="translate(0 ${loop})">${log}</g></g></g>`;
  s += r(262, 318, 360, 16, C.wood) + r(276, 334, 12, 72, C.dark) + r(596, 334, 12, 72, C.dark);
  // mug
  s += r(578, 284, 26, 34, C.cream) + r(604, 292, 10, 16, C.cream) + r(582, 266, 4, 12, C.muted) + r(592, 262, 4, 16, C.muted);
  // floor
  s += r(0, 406, W, 44, "#3a2c24") + r(0, 406, W, 6, C.wood);
  for (let x = 0; x < W; x += 176) s += r(x, 426, 166, 3, C.dark) + r(x + 80, 444, 166, 3, C.dark);
  // chair, plant, sleeping cat
  s += r(470, 336, 10, 50, "#2b3040") + r(420, 370, 70, 10, "#2b3040") + r(450, 380, 10, 40, "#2b3040");
  s += r(120, 370, 56, 44, "#9a6040") + r(116, 362, 64, 10, C.wood) + r(144, 292, 8, 70, "#4f9e52") + r(120, 312, 24, 10, "#4f9e52") + r(152, 298, 30, 10, "#4f9e52") + r(128, 336, 16, 10, "#4f9e52") + r(152, 326, 22, 10, "#4f9e52");
  s += r(706, 388, 24, 8, "#c98e4f") + r(726, 376, 70, 30, "#e0ab6a") + r(788, 362, 28, 26, "#e0ab6a") + r(788, 354, 8, 8, "#c98e4f") + r(808, 354, 8, 8, "#c98e4f") + r(734, 388, 46, 4, "#c98e4f") + r(796, 376, 12, 3, C.ink);
  s += `<g class="z">${pixel("z", 824, 318, 3, C.muted)}</g></g>`;
  return svg(W, H, "Pixel-art desk with a monitor scrolling my latest commits and a book on the shelf for each language", s);
}

function about({ followers, repos, stars, avatar }) {
  const W = 880, H = 190;
  return svg(W, H, "CAD developer writing C++", panel(W, H) + pixel("> About", 32, 28, 2, C.green)
    + t(32, 86, "Muhammad Abdul Moiz", 28, C.fg, SANS, ` font-weight="700"`)
    + t(32, 118, "CAD developer writing C++. Open-source tools after hours.", 16, C.fg)
    + t(32, 158, `${followers} followers  ·  ${repos} repositories  ·  ★ ${stars} stars`, 13, C.muted, MONO, ` xml:space="preserve"`)
    + r(726, 38, 114, 114, C.fg) + r(729, 41, 108, 108, C.ink)
    + `<image x="733" y="45" width="100" height="100" href="${esc(avatar)}" style="image-rendering:pixelated"/>`);
}

function stats({ totalCommits, prs, stars, best }) {
  const W = 880, H = 84;
  const items = [[totalCommits, "Commits"], [prs, "Pull reqs"], [stars, "Stars"], [`${best}D`, "Best streak"]];
  return svg(W, H, items.map(([v, l]) => `${l}: ${v}`).join(", "), panel(W, H)
    + items.map(([v, l], i) => pixel(String(v), 28 + i * 216, 18, 4, C.fg) + pixel(l, 28 + i * 216, 54, 2, C.muted)).join(""));
}

function heading() {
  const W = 880, H = 40;
  return svg(W, H, "Projects", pixel("> Projects", 2, 10, 3, C.green)
    + `<path d="M200 20H${W}" stroke="${C.border}" stroke-dasharray="6 6" fill="none"/>`);
}

function card(p, stars) {
  const W = 436, H = 150;
  // mirrored 7x7 identicon seeded by the project id
  let seed = [...p.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7), icon = r(14, 30, 90, 90, p.color, ` rx="6" opacity=".22"`);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 4; x++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    if ((seed >>> 16) & 1) for (const cx of new Set([x, 6 - x])) icon += r(24 + cx * 10, 40 + y * 10, 10, 10, p.color);
  }
  return svg(W, H, `${p.title}: ${p.desc.join(" ")}`, panel(W, H) + `<g shape-rendering="crispEdges">${icon}</g>`
    + t(120, 40, p.title, 16, C.fg, MONO, ` font-weight="700"`)
    + t(120, 66, p.desc[0], 12.5, C.muted) + t(120, 84, p.desc[1], 12.5, C.muted)
    + (stars == null ? "" : t(120, 128, `★ ${stars}`, 14, C.green, MONO))
    + r(W - 24 - p.tag.length * 7.2 - 12, 119, 8, 8, p.color) + t(W - 16, 128, p.tag, 12, C.muted, MONO, ` text-anchor="end"`));
}

function activity({ days, current, best, thisYear }) {
  const W = 880, H = 236;
  const shades = ["#1c212b", "#0e4429", "#006d32", "#26a641", "#39d353"];
  const max = Math.max(1, ...days.map((d) => d.count));
  const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay(); // calendar rows are weekdays
  const weeks = Math.ceil((days.length + offset) / 7), first = Math.max(0, weeks - 26);
  let grid = "";
  days.forEach((d, i) => {
    const week = Math.floor((i + offset) / 7) - first;
    if (week >= 0) grid += r(32 + week * 19, 66 + ((i + offset) % 7) * 19, 15, 15, shades[d.count && Math.ceil((d.count / max) * 4)], ` rx="2"`);
  });
  const side = [["CURRENT STREAK", `${current} days`], ["BEST STREAK", `${best} days`], ["THIS YEAR", thisYear]];
  return svg(W, H, side.map(([l, v]) => `${l.toLowerCase()}: ${v}`).join(", "), panel(W, H) + pixel("> Activity", 32, 28, 2, C.green) + grid
    + side.map(([l, v], i) => t(590, 76 + i * 56, l, 11, C.muted, MONO, ` letter-spacing="1"`) + t(590, 100 + i * 56, String(v), 20, C.fg, SANS, ` font-weight="700"`)).join(""));
}

// ---------- data ----------
function streaks(days) {
  let best = 0, run = 0;
  for (const d of days) best = Math.max(best, (run = d.count ? run + 1 : 0));
  let i = days.length - 1, current = 0;
  if (i >= 0 && !days[i].count) i--; // today isn't over yet
  while (i >= 0 && days[i--].count) current++;
  return { best, current };
}

async function gql(query, variables, optional = () => false) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-readme" },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || !body.data || body.errors?.some((e) => !optional(e))) throw new Error(`GitHub ${res.status}: ${JSON.stringify(body.errors ?? body)}`);
  return body.data;
}

async function load() {
  const { user } = await gql(`query($login:String!){ user(login:$login){
    id createdAt avatarUrl(size:48)
    followers{totalCount}
    repositories(ownerAffiliations:OWNER, privacy:PUBLIC){totalCount}
    own: repositories(first:100, ownerAffiliations:OWNER, privacy:PUBLIC, isFork:false){ nodes{ stargazerCount primaryLanguage{name color} } }
    recent: contributionsCollection{ commitContributionsByRepository(maxRepositories:25){ repository{ name owner{login} isPrivate primaryLanguage{name color} } } }
  } }`, { login: USER });

  // one calendar window per year: all-time streak and commit count
  const days = [];
  let totalCommits = 0;
  const now = new Date();
  for (let y = new Date(user.createdAt).getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const to = y === now.getUTCFullYear() ? now.toISOString() : `${y}-12-31T23:59:59Z`;
    const { user: u } = await gql(`query($login:String!,$from:DateTime!,$to:DateTime!){ user(login:$login){ contributionsCollection(from:$from,to:$to){
      totalCommitContributions contributionCalendar{ weeks{ contributionDays{ date contributionCount } } } } } }`, { login: USER, from: `${y}-01-01T00:00:00Z`, to });
    totalCommits += u.contributionsCollection.totalCommitContributions;
    for (const w of u.contributionsCollection.contributionCalendar.weeks)
      for (const d of w.contributionDays) if (d.date.startsWith(`${y}-`)) days.push({ date: d.date, count: d.contributionCount });
  }

  // public repos only: commit messages end up in a public image.
  // Own repos show every commit, since agent-authored ones carry another author.
  const contributed = user.recent.commitContributionsByRepository.map((c) => c.repository).filter((x) => !x.isPrivate);
  const log = [];
  for (const repo of contributed.filter((x) => x.name.toLowerCase() !== USER.toLowerCase())) {
    const d = await gql(`query($owner:String!,$name:String!,$id:ID){ repository(owner:$owner,name:$name){ defaultBranchRef{ target{ ... on Commit{
      history(first:8, author:{id:$id}){ nodes{ messageHeadline committedDate } } } } } } }`, { owner: repo.owner.login, name: repo.name, id: repo.owner.login === USER ? null : user.id });
    for (const c of d.repository?.defaultBranchRef?.target.history.nodes ?? []) log.push({ ...c, line: `${repo.name}: ${c.messageHeadline}` });
  }
  log.sort((a, b) => b.committedDate.localeCompare(a.committedDate));

  const { search } = await gql(`query($q:String!){ search(query:$q, type:ISSUE){ issueCount } }`, { q: `author:${USER} is:pr is:public` });

  // a renamed or removed project repo just loses its star count
  const starred = await gql(`query{ ${projects.map((p, i) => { const [o, n] = p.repo.split("/"); return `p${i}: repository(owner:"${o}",name:"${n}"){stargazerCount}`; }).join(" ")} }`,
    {}, (e) => e.type === "NOT_FOUND" && /^p\d+$/.test(e.path?.[0]));

  const pic = await fetch(user.avatarUrl);
  if (!pic.ok) throw new Error(`avatar ${pic.status}`);
  const avatar = `data:${pic.headers.get("content-type")};base64,${Buffer.from(await pic.arrayBuffer()).toString("base64")}`;

  const languages = new Map([...user.own.nodes, ...contributed].map((x) => x.primaryLanguage).filter(Boolean).map((l) => [l.name, l]));
  return {
    avatar, days, totalCommits, ...streaks(days),
    thisYear: days.filter((d) => d.date.startsWith(`${now.getUTCFullYear()}-`)).reduce((a, d) => a + d.count, 0),
    followers: user.followers.totalCount,
    repos: user.repositories.totalCount,
    stars: user.own.nodes.reduce((a, x) => a + x.stargazerCount, 0),
    prs: search.issueCount,
    commits: log.slice(0, 8).map((c) => c.line),
    languages: [...languages.values()],
    projectStars: projects.map((_, i) => starred[`p${i}`]?.stargazerCount),
  };
}

function check() {
  const d = (...c) => c.map((count) => ({ count }));
  assert.deepEqual(streaks(d(1, 1, 1, 0, 1, 1)), { best: 3, current: 2 });
  assert.deepEqual(streaks(d(1, 1, 0)), { best: 2, current: 2 }); // empty today keeps the streak
  assert.deepEqual(streaks(d(1, 0, 0)), { best: 1, current: 0 });
  assert.equal(esc('a"<&>\x01b'), "a&quot;&lt;&amp;&gt;b");
  assert.equal(cut("ab🎉cd", 4), "ab🎉…");
  console.log("check ok");
}

if (process.argv.includes("--check")) check();
else {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is not set");
  const data = await load();
  const out = {
    room: room(data), about: about(data), stats: stats(data), projects: heading(), activity: activity(data),
    ...Object.fromEntries(projects.map((p, i) => [`card-${p.id}`, card(p, data.projectStars[i])])),
  };
  for (const [name, body] of Object.entries(out)) writeFileSync(new URL(`${name}.svg`, import.meta.url), body);
}
