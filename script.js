const STEPS = [
  { label:"🧑‍💻 You", caption:"Station 1 · You send the request", accent:"#22d3ee", at:0.015, node:1, guards:[],
    now:"You open the website on your phone. Your browser packs one small parcel — an HTTPS request — and puts it on the train at your station, outside the AWS city.",
    why:"Every journey starts with one request. Nothing inside AWS wakes up until this parcel arrives, so the whole architecture exists to answer this one moment fast and safely.",
    remember:"User = outside the VPC. The internet can knock on the city gate, but it can never walk straight into the towers." },
  { label:"⚖️ ALB Gate", caption:"Station 2 · The ALB gate checks and directs the train", accent:"#38bdf8", at:0.24, node:2, guards:[2],
    now:"The train reaches the city gate — the Application Load Balancer. The green signal checks: which Web Tower is healthy and free? Then it sends the train only to that one.",
    why:"If one web server is busy or down, the ALB quietly chooses another. Users never see the broken tower — that is high availability in simple words.",
    remember:"ALB lives in public subnets and listens on HTTPS 443. It is the only front door of the whole application." },
  { label:"🌐 Web Tower", caption:"Station 3 · Web Tower serves the page face", accent:"#34d399", at:0.44, node:3, guards:[2,3],
    now:"Inside the Web Tower (EC2 with Nginx/Apache), the train is unpacked. Static files — HTML, CSS, images — are served from here, and anything needing logic is passed deeper into the city.",
    why:"The Web tier is the face of the app. Keeping it separate means you can add more Web Towers when traffic grows, without touching logic or data.",
    remember:"Web tier = public subnet, presentation only. Its Security Group accepts traffic only from the ALB — never directly from the internet." },
  { label:"🧠 App Tower", caption:"Station 4 · App Tower does the thinking", accent:"#a78bfa", at:0.68, node:4, guards:[2,3,4],
    now:"The train crosses into the private streets and stops at the App Tower. Here the real thinking happens — login checks, calculations, business rules, API calls. The gears start turning.",
    why:"Logic is the brain of the application. Hiding it in a private subnet means attackers on the internet cannot even see it, let alone reach it.",
    remember:"App tier = private subnet, no public IP. Its Security Group accepts traffic only from the Web tier. Outbound updates go via NAT Gateway." },
  { label:"🗄️ Data Vault", caption:"Station 5 · Data Vault opens the treasure", accent:"#fbbf24", at:0.955, node:5, guards:[2,3,4,5],
    now:"Finally, the App Tower asks the Data Vault (Amazon RDS) for the treasure — user records, orders, products. The vault checks the App Tower's identity, then hands over only the data asked for.",
    why:"Data is the most valuable thing in the city. RDS gives automated backups, patching and Multi-AZ failover, so the treasure survives even if one vault room fails.",
    remember:"Database = private subnet, always. Its Security Group allows port 3306/5432 only from the App tier — the strictest guard in the city." },
  { label:"↩️ Return trip", caption:"Station 6 · The answer rides back to you", accent:"#fb7185", at:0.015, node:1, guards:[2,3],
    now:"Parcels loaded with the answer, the train rides the whole track in reverse: Vault → App Tower → Web Tower → ALB gate → your phone. The page appears. The full round trip took milliseconds.",
    why:"Users only feel the total round-trip time. Each tier doing one job well is what makes that trip fast — and easy to scale when thousands of trains arrive together.",
    remember:"Request path and response path are the same road, opposite directions. If the page is slow, check each station one by one." },
  { label:"🛡️ The guards", caption:"Station 7 · Security Groups guard every door", accent:"#fda4af", at:0.24, node:2, guards:[2,3,4,5],
    now:"Look at the shield guards at every door. Each one is a Security Group with a single rule: 'I only accept the train from the station before me.' Internet → ALB → Web → App → Data. No shortcuts, no skipping stations.",
    why:"Even if one tower is attacked, the attacker still cannot jump directly to the database. This chain of guards is called defence in depth — and interviewers love hearing it.",
    remember:"Say it like this in interviews: 'Each tier's Security Group references the previous tier's Security Group, so traffic can only flow tier by tier.'" },
];

const $ = s => document.querySelector(s);
const train = $("#train"), track = $("#trackBase"), glow = $("#trackGlow");
const LEN = track.getTotalLength();
glow.style.strokeDasharray = LEN;

let current = 0, playing = false, timer = null, anim = null, pos = STEPS[0].at;

/* build tower windows */
document.querySelectorAll("[data-windows]").forEach(g => {
  const web = g.dataset.windows === "web";
  const x0 = web ? 504 : 740, y0 = web ? 300 : 288;
  let html = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++)
    html += `<rect x="${x0 + c*32}" y="${y0 + r*36}" width="20" height="24" rx="4"/>`;
  g.innerHTML = html;
});

/* step pills */
const stepsEl = $("#steps");
STEPS.forEach((s, i) => {
  const li = document.createElement("li");
  li.innerHTML = `<button type="button">${s.label}</button>`;
  li.querySelector("button").addEventListener("click", () => go(i));
  stepsEl.appendChild(li);
});

function placeTrain(frac) {
  const p = track.getPointAtLength(frac * LEN);
  const p2 = track.getPointAtLength(Math.min(1, frac + 0.004) * LEN);
  const angle = Math.atan2(p2.y - p.y, p2.x - p.x) * 180 / Math.PI;
  const flip = Math.cos(angle * Math.PI / 180) < 0;
  train.setAttribute("transform",
    `translate(${p.x} ${p.y - 14}) rotate(${flip ? angle + 180 : angle}) scale(${flip ? -1 : 1} 1)`);
  glow.style.strokeDashoffset = LEN * (1 - frac);
}

function rideTo(target, done) {
  cancelAnimationFrame(anim);
  const from = pos, start = performance.now();
  const dist = Math.abs(target - from);
  const dur = Math.max(650, dist * 2600);
  document.body.classList.add("riding");
  const frame = now => {
    const t = Math.min(1, (now - start) / dur);
    const e = t < .5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;
    pos = from + (target - from) * e;
    placeTrain(pos);
    if (t < 1) anim = requestAnimationFrame(frame);
    else { document.body.classList.remove("riding"); done && done(); }
  };
  anim = requestAnimationFrame(frame);
}

function render(i, ride = true) {
  current = (i + STEPS.length) % STEPS.length;
  const s = STEPS[current];
  document.documentElement.style.setProperty("--accent", s.accent);
  $("#counter").textContent = `Station ${current + 1} of ${STEPS.length}`;
  $("#bar").style.width = ((current + 1) / STEPS.length * 100) + "%";
  $("#caption").textContent = s.caption;
  [...stepsEl.children].forEach((li, j) => {
    li.className = j === current ? "active" : (j < current ? "done" : "");
  });
  document.querySelectorAll(".node").forEach(n => {
    const on = +n.dataset.step === s.node;
    n.classList.toggle("active", on);
    n.classList.toggle("dim", !on);
  });
  document.querySelectorAll(".guard").forEach(g =>
    g.classList.toggle("on", s.guards.includes(+g.dataset.guard)));
  [["#panel1", "#panel1Text", s.now],
   ["#panel2", "#panel2Text", s.why],
   ["#panel3", "#panel3Text", s.remember]].forEach(([panel, text, value], k) => {
    const el = $(panel);
    el.classList.remove("swap"); void el.offsetWidth;
    setTimeout(() => { $(text).textContent = value; el.classList.add("swap"); }, k * 130);
  });
  history.replaceState(null, "", "#step-" + (current + 1));
  if (ride) rideTo(s.at); else { pos = s.at; placeTrain(pos); }
}
function go(i) { stop(); render(i); }
function stop() {
  playing = false; clearTimeout(timer);
  $("#play").textContent = "▶ Ride the full journey";
}
$("#next").addEventListener("click", () => go(current + 1));
$("#prev").addEventListener("click", () => go(current - 1));
$("#play").addEventListener("click", () => {
  if (playing) return stop();
  playing = true;
  $("#play").textContent = "⏸ Pause the train";
  const advance = () => {
    if (!playing) return;
    if (current === STEPS.length - 1) return stop();
    render(current + 1);
    timer = setTimeout(advance, 4200);
  };
  if (current === STEPS.length - 1) render(0);
  timer = setTimeout(advance, 4200);
});
document.querySelectorAll(".node").forEach(n => {
  const jump = () => go(+n.dataset.step - 1);
  n.addEventListener("click", jump);
  n.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); jump(); } });
});
document.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") go(current + 1);
  if (e.key === "ArrowLeft") go(current - 1);
});

const start = Math.min(STEPS.length, Math.max(1, parseInt((location.hash.match(/step-(\d+)/) || [])[1]) || 1));
render(start - 1, false);
