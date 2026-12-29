// 3-Tier Architecture on AWS — interactive visual
// The packet moves along the wires, the active tier lights up, and the
// 3 panels below (What is happening / Why it matters / Remember this)
// change in sync with every step.
const steps = [
  {
    title: "User opens website", tier: null, accent: "#f5b942",
    path: [[80, 280]],
    now: ["Request starts", "The user types the website address. The browser sends one request towards AWS."],
    why: ["One door in", "Users never talk to servers directly. Every request enters through one controlled door — the load balancer."],
    remember: ["Say it simply", "\"The user only sees the website. All 3 tiers work behind it.\""]
  },
  {
    title: "ALB receives request", tier: "web", accent: "#2fbf71",
    path: [[140, 280], [215, 280], [215, 160], [350, 160]],
    now: ["ALB checks health", "Application Load Balancer receives the traffic and sends it only to healthy Web servers."],
    why: ["No single point of failure", "If one Web server or one Availability Zone goes down, ALB sends users to the other one."],
    remember: ["ALB = traffic police", "It spreads load, checks health, and is the only public entry point."]
  },
  {
    title: "Web Tier — frontend", tier: "web", accent: "#2fbf71",
    path: [[440, 160], [590, 160]],
    now: ["Web EC2 serves the page", "Nginx on Web EC2 shows the frontend — HTML, CSS and JavaScript the user sees."],
    why: ["Only public tier", "Web tier sits in a public subnet because users must reach it. It holds no database and no secrets."],
    remember: ["Web = face of the app", "Scale this tier alone when many users visit at the same time."]
  },
  {
    title: "App Tier — backend API", tier: "app", accent: "#8b7cf6",
    path: [[590, 190], [590, 310]],
    now: ["App EC2 runs the logic", "The backend API checks login, prices, orders — the real business rules run here."],
    why: ["Private and protected", "App tier is in a private subnet. Internet users cannot reach it directly, only the Web tier can."],
    remember: ["App = brain of the app", "\"Web shows, App thinks.\" That one line explains two tiers."]
  },
  {
    title: "Database Tier — RDS", tier: "db", accent: "#f5b942",
    path: [[590, 340], [590, 460], [610, 460]],
    now: ["RDS returns the data", "Only the App tier asks RDS for data. RDS stores users, orders and everything permanent."],
    why: ["Data stays safest", "Database is never public. Multi-AZ keeps a standby copy ready if the main database fails."],
    remember: ["DB = memory of the app", "Only App → Database is allowed. Web → Database is blocked."]
  },
  {
    title: "Response goes back", tier: "web", accent: "#2fbf71",
    path: [[610, 460], [590, 460], [590, 310], [590, 160], [350, 160], [215, 160], [215, 280], [80, 280]],
    now: ["Answer returns the same way", "Data flows back: RDS → App → Web → ALB → User. The page loads with real data."],
    why: ["Same safe road back", "The response uses the same tier-to-tier path. No shortcut opens the private tiers to the internet."],
    remember: ["Full journey", "User → ALB → Web → App → RDS, and back. That is the whole 3-tier story."]
  },
  {
    title: "Security Groups — full picture", tier: null, accent: "#f5b942",
    path: [[140, 280], [215, 280], [215, 460], [350, 460]],
    now: ["Each tier guards the next", "Security Groups allow traffic only from the tier above: ALB → Web → App → RDS."],
    why: ["Attack stops at the wall", "Even if the Web server is attacked, the attacker still cannot jump straight to the database."],
    remember: ["Interview line", "\"3 tiers = separation, security and independent scaling — Web public, App and DB private.\""]
  }
];

let i = 0, timer = null, anim = null;
const ol = document.getElementById('steps');
const counter = document.getElementById('counter');
const bar = document.getElementById('bar');
const pkt = document.getElementById('packet');
const halo = document.getElementById('halo');
const panels = document.querySelectorAll('.panel');

steps.forEach((s, n) => {
  const li = document.createElement('li');
  li.textContent = (n + 1) + '. ' + s.title;
  li.onclick = () => { stop(); show(n); };
  ol.appendChild(li);
});
document.querySelectorAll('.node').forEach(el => {
  const go = () => { stop(); show(+el.dataset.step); };
  el.addEventListener('click', go);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

// Move the packet smoothly along the wire waypoints for this step
function movePacket(path) {
  cancelAnimationFrame(anim);
  const pts = [[+pkt.getAttribute('cx'), +pkt.getAttribute('cy')], ...path];
  const segs = [];
  let total = 0;
  for (let k = 1; k < pts.length; k++) {
    const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    segs.push(d); total += d;
  }
  if (!total) return;
  const dur = Math.min(1500, Math.max(450, total * 1.6));
  const t0 = performance.now();
  const frame = now => {
    let dist = Math.min(1, (now - t0) / dur) * total;
    for (let k = 0; k < segs.length; k++) {
      if (dist <= segs[k] || k === segs.length - 1) {
        const f = segs[k] ? dist / segs[k] : 1;
        const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f;
        const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f;
        pkt.setAttribute('cx', x); pkt.setAttribute('cy', y);
        halo.setAttribute('cx', x); halo.setAttribute('cy', y);
        break;
      }
      dist -= segs[k];
    }
    if ((now - t0) < dur) anim = requestAnimationFrame(frame);
  };
  anim = requestAnimationFrame(frame);
}

function setPanel(id, pair) {
  const title = document.getElementById(id + '-title');
  const text = document.getElementById(id + '-text');
  title.textContent = pair[0];
  text.textContent = pair[1];
  [title, text].forEach(el => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
}

function show(n) {
  i = Math.max(0, Math.min(steps.length - 1, n));
  const s = steps[i];
  document.querySelectorAll('.steps li').forEach((e, k) => {
    e.classList.toggle('active', k === i);
    e.classList.toggle('done', k < i);
  });
  document.querySelectorAll('.node').forEach(e => e.classList.toggle('active', +e.dataset.step === i));
  document.querySelectorAll('.tier').forEach(e =>
    e.classList.toggle('active', s.tier === e.dataset.tier || i === steps.length - 1));
  document.querySelectorAll('.wire').forEach(e => e.classList.toggle('active', +e.dataset.wire === i));
  counter.textContent = 'Step ' + (i + 1) + ' of ' + steps.length + ' — ' + s.title;
  bar.style.width = ((i + 1) / steps.length * 100) + '%';
  // 3 panels below explain in sync with the movement
  panels.forEach(p => { p.style.setProperty('--accent', s.accent); p.classList.remove('sync'); void p.offsetWidth; p.classList.add('sync'); });
  setPanel('now', s.now);
  setPanel('why', s.why);
  setPanel('remember', s.remember);
  movePacket(s.path);
}

const playBtn = document.getElementById('play');
function stop() {
  if (timer) { clearInterval(timer); timer = null; playBtn.textContent = '▶ Play journey'; }
}
playBtn.onclick = () => {
  if (timer) { stop(); return; }
  show(0);
  playBtn.textContent = '⏸ Pause';
  timer = setInterval(() => {
    if (i >= steps.length - 1) stop();
    else show(i + 1);
  }, 2800);
};
document.getElementById('next').onclick = () => { stop(); show(i + 1); };
document.getElementById('prev').onclick = () => { stop(); show(i - 1); };
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { stop(); show(i + 1); }
  if (e.key === 'ArrowLeft') { stop(); show(i - 1); }
});
const startStep = parseInt((location.hash.match(/step-(\d+)/) || [])[1], 10);
show(Number.isNaN(startStep) ? 0 : startStep - 1);
