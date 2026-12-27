const $ = (s) => document.querySelector(s),
  app = $("#app");
let page = 1,
  query = "";
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const url = (u) => (/^(https?:\/\/|pdf\/)/.test(u) ? esc(u) : "");
const bn = (n) => Number(n).toLocaleString("bn-BD");
const date = (d) =>
  d
    ? new Date(d + "T12:00:00+06:00").toLocaleDateString("bn-BD", {
        timeZone: "Asia/Dhaka",
        dateStyle: "medium",
      })
    : "—";
const today = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
const diff = (d) => Math.round((Date.parse(d) - Date.parse(today())) / 864e5);
const over = (j) =>
  Date.now() > Date.parse(`${j.deadline}T${j.time || "23:59"}:00+06:00`);
const store = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage[k]);
    localStorage[k] = JSON.stringify(v);
  } catch {}
};
const saved = () => store("saved:" + me()) || [];
const link = (u, t, c = "") =>
  url(u)
    ? `<a class="btn ${c}" href="${url(u)}" target="_blank" rel="noopener">${t}</a>`
    : "";
const badges = (j) => {
  const d = diff(j.deadline),
    age = -diff(j.publish);
  return (
    (j.demo ? '<span class="badge">ডেমো</span>' : "") +
    (j.featured ? '<span class="badge">★ বিশেষ</span>' : "") +
    (over(j)
      ? '<span class="badge expired">মেয়াদ শেষ</span>'
      : d <= 3
        ? `<span class="badge">${d ? bn(d) + " দিন বাকি" : "আজই শেষ"}</span>`
        : "") +
    (age >= 0 && age <= 2 ? '<span class="badge">নতুন</span>' : "")
  );
};
const card = (
  j,
) => `<article class="card">${badges(j)}<h3>${esc(j.org)}</h3><div>${esc(j.title)}</div>
<div>পদ: ${bn(j.posts)} | গ্রেড: ${esc(j.grade) || "—"}<br>যোগ্যতা: ${esc(j.education) || "—"}<br>প্রকাশ: ${date(j.publish)}<br><b>শেষ: ${date(j.deadline)}, ${esc(j.time) || "২৩:৫৯"}</b></div>
<a class="btn" href="#/job/${j.id}">বিস্তারিত দেখুন</a>${over(j) ? "" : link(j.apply, "আবেদন করুন", "primary")}${link(j.pdf, "PDF")}
<button class="btn" data-save="${j.id}">${saved().includes(j.id) ? "★ সংরক্ষিত" : "☆ সংরক্ষণ"}</button></article>`;
const grid = (a) =>
  a.length
    ? `<div class="grid">${a.map(card).join("")}</div>`
    : '<p class="panel">কোনো বিজ্ঞপ্তি পাওয়া যায়নি।</p>';
const pub = () => jobs.filter((j) => j.status === "published");

const views = {
  live: ["চলমান বিজ্ঞপ্তি", (j) => !over(j)],
  posts: ["শূন্য পদসহ বিজ্ঞপ্তি", (j) => !over(j) && j.posts > 0],
  all: ["মোট বিজ্ঞপ্তি", () => true],
  new: ["আজ প্রকাশিত", (j) => diff(j.publish) === 0],
  today: ["আজ শেষ", (j) => !over(j) && diff(j.deadline) === 0],
  soon: ["৩ দিনে শেষ", (j) => diff(j.deadline) > 0 && diff(j.deadline) <= 3],
  week: [
    "গত ৭ দিনের বিজ্ঞপ্তি",
    (j) => diff(j.publish) <= 0 && diff(j.publish) > -7,
  ],
};
function view(k) {
  const [title, f] = views[k],
    a = pub().filter(f);
  app.innerHTML =
    `<a class="btn" href="#/">← হোমে ফিরুন</a><h2>${title} (${bn(a.length)})</h2>` +
    (k === "soon"
      ? ["আগামীকাল", "পরশু", "আগামী ৩য় দিন"]
          .map(
            (t, i) =>
              `<h3>${t}</h3>${grid(a.filter((j) => diff(j.deadline) === i + 1))}`,
          )
          .join("")
      : grid(a));
}
// এখানে আপনার Facebook পেজ ও ইমেইল সংগ্রহের ফর্ম সার্ভিসের (যেমন Formspree) লিংক দিন।
const FACEBOOK_URL = "https://www.facebook.com/",
  SUBSCRIBE_URL = "";
$("#fb").href = FACEBOOK_URL;
$("#sub").onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    say = (t) => (f.querySelector("p").textContent = t);
  if (!SUBSCRIBE_URL) return say("সাবস্ক্রিপশন এখনো চালু হয়নি।");
  try {
    const r = await fetch(SUBSCRIBE_URL, {
      method: "POST",
      body: new FormData(f),
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw 0;
    f.reset();
    say("ধন্যবাদ! আপনার ইমেইল পেয়েছি।");
  } catch {
    say("পাঠানো যায়নি। আবার চেষ্টা করুন।");
  }
};
const pages = {
  about: [
    "আমাদের সম্পর্কে",
    "সরকারি চাকরির বিজ্ঞপ্তি ও আবেদনের শেষ তারিখ এক জায়গায় দেখানোর একটি বেসরকারি উদ্যোগ।",
  ],
  help: [
    "ব্যবহারবিধি",
    "হোমপেজের হিসাবের বোতামে ক্লিক করে বিজ্ঞপ্তি দেখুন। সংরক্ষণ করতে লগইন করুন।",
  ],
  privacy: [
    "প্রাইভেসি পলিসি",
    "অ্যাকাউন্ট ও সংরক্ষিত তালিকা আপনার ব্রাউজারেই থাকে। সাবস্ক্রাইব করলে ইমেইলটি ফর্ম সার্ভিসের মাধ্যমে আমাদের কাছে আসে।",
  ],
  terms: [
    "শর্তাবলি",
    "তথ্যে ভুল থাকতে পারে। আবেদনের আগে সংশ্লিষ্ট প্রতিষ্ঠানের মূল বিজ্ঞপ্তি যাচাই করুন।",
  ],
};
function home() {
  const all = pub(),
    open = all.filter((j) => !over(j)),
    now = open.filter((j) => diff(j.deadline) === 0),
    soon = open.filter((j) => diff(j.deadline) > 0 && diff(j.deadline) <= 3);
  const orgs = [...new Set(open.map((j) => j.org))];
  const sum = (a) => a.reduce((t, j) => t + j.posts, 0);
  app.innerHTML = `<section class="top"><div><h1>সরকারি নিয়োগ বিজ্ঞপ্তি</h1><p class="tag">আবেদনের শেষ তারিখ আর হাতছাড়া নয়</p>
<div class="pair"><a href="#/f/live"><b>${bn(open.length)}</b>চলমান বিজ্ঞপ্তি</a><a href="#/f/posts"><b>${bn(sum(open))}</b>মোট শূন্য পদ</a></div>
<form id="find"><input type="search" aria-label="খুঁজুন" placeholder="প্রতিষ্ঠানের নাম লিখুন"><button class="btn primary">খুঁজুন</button></form>
<div class="tiles">${["all", "new", "today", "soon"]
    .map((k) => {
      const [t, f] = views[k],
        n = all.filter(f).length;
      return `<a href="#/f/${k}">${t}<b data-n="${n}">${bn(n)}</b></a>`;
    })
    .join("")}</div></div>
<aside><svg viewBox="0 0 240 240" role="img" aria-label="আজকের তারিখ"><circle class="pulse" cx="120" cy="120" r="112" fill="rgba(11,122,83,.14)"/><circle class="pulse late" cx="195" cy="55" r="30" fill="rgba(214,47,60,.85)"/><rect x="50" y="55" width="140" height="145" rx="14" fill="#fff" stroke="rgba(6,61,44,.3)"/><path d="M50 95V69q0-14 14-14h112q14 0 14 14v26z" fill="rgba(214,47,60,.95)"/><path d="M85 45v25M155 45v25" stroke="#063d2c" stroke-width="9" stroke-linecap="round"/><text x="120" y="155" text-anchor="middle" font-size="54" font-weight="700" fill="#063d2c">${new Date().toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric" })}</text><text x="120" y="183" text-anchor="middle" font-size="15" fill="#063d2c">${new Date().toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka", month: "long", year: "numeric" })}</text><g class="bob"><circle cx="48" cy="185" r="26" fill="#0b7a53"/><path d="M36 185l9 9 16-18" fill="none" stroke="#fff" stroke-width="6"/></g></svg></aside></section>
<section class="pics">${[
    [
      "বিজ্ঞপ্তি পড়ুন",
      '<rect x="30" y="10" width="60" height="78" rx="6" fill="#fff" stroke="#063d2c" stroke-width="3"/><path d="M42 30h36M42 46h36M42 62h24" stroke="#0b7a53" stroke-width="5"/><g class="bob"><circle cx="82" cy="66" r="16" fill="rgba(214,47,60,.25)" stroke="#d62f3c" stroke-width="5"/><path d="M93 78l13 13" stroke="#d62f3c" stroke-width="7"/></g>',
    ],
    [
      "অনলাইনে আবেদন করুন",
      '<rect x="25" y="18" width="70" height="52" rx="6" fill="#063d2c"/><rect x="31" y="24" width="58" height="40" fill="#fff"/><path d="M14 78h92" stroke="#063d2c" stroke-width="8" stroke-linecap="round"/><g class="bob"><path d="M60 58V32M48 43l12-13 12 13" fill="none" stroke="#d62f3c" stroke-width="7"/></g>',
    ],
    [
      "সময়ের আগেই জমা দিন",
      '<circle cx="60" cy="50" r="40" fill="#fff" stroke="#0b7a53" stroke-width="7"/><path class="spin" d="M60 50V20" stroke="#d62f3c" stroke-width="5"/><path d="M60 50h20" stroke="#063d2c" stroke-width="5"/>',
    ],
  ]
    .map(
      ([t, g]) =>
        `<figure class="card"><svg viewBox="0 0 120 100" aria-hidden="true">${g}</svg><figcaption>${t}</figcaption></figure>`,
    )
    .join("")}</section>
<section><h2 class="center">প্রতিষ্ঠান অনুযায়ী বিজ্ঞপ্তি</h2><div class="orgs">${orgs
    .map((o) => {
      const list = open.filter((j) => j.org === o);
      return `<article class="card"><div class="who"><i>${esc([...o][0])}</i><div><h3>${esc(o)}</h3>★ পদ: ${bn(sum(list))}</div></div><select aria-label="${esc(o)}"><option value="">বিজ্ঞপ্তি দেখুন</option>${list.map((j) => `<option value="${j.id}">${esc(j.title)}, শেষ ${date(j.deadline)}</option>`).join("")}</select></article>`;
    })
    .join("")}</div></section>`;
  $("#find").onsubmit = (e) => {
    e.preventDefault();
    query = e.target[0].value;
    location.hash = "#/all";
  };
  document.querySelectorAll(".orgs select").forEach(
    (el) =>
      (el.onchange = () => {
        if (el.value) location.hash = "#/job/" + el.value;
      }),
  );
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.querySelectorAll("[data-n]").forEach((e) => {
      let i = 0;
      const t = setInterval(() => {
        e.textContent = bn(Math.round((e.dataset.n * ++i) / 20));
        if (i === 20) clearInterval(t);
      }, 30);
    });
}
function list() {
  const opts = (k, t) =>
    `<label>${t}<select id="${k}"><option value="">সব</option>${[
      ...new Set(
        pub()
          .map((j) => j[k])
          .filter(Boolean),
      ),
    ]
      .map((v) => `<option>${esc(v)}</option>`)
      .join("")}</select></label>`;
  app.innerHTML = `<h2>সকল নিয়োগ বিজ্ঞপ্তি</h2><div class="panel grid" id="filters"><label>প্রতিষ্ঠান খুঁজুন<input id="q" type="search"></label>${opts("org", "প্রতিষ্ঠান")}${opts("category", "ক্যাটাগরি")}${opts("grade", "গ্রেড")}<label>প্রকাশ (এই তারিখ থেকে)<input type="date" id="from"></label><label>আবেদন শেষ (এই তারিখের মধ্যে)<input type="date" id="to"></label><label>ন্যূনতম পদ<input type="number" id="min" min="0"></label></div><div id="out"></div>`;
  const draw = () => {
    const v = (id) => $("#" + id).value;
    const a = pub().filter(
      (j) =>
        j.org.toLowerCase().includes(v("q").toLowerCase()) &&
        ["org", "category", "grade"].every((k) => !v(k) || j[k] === v(k)) &&
        j.publish >= v("from") &&
        (!v("to") || j.deadline <= v("to")) &&
        j.posts >= +v("min"),
    );
    const n = Math.max(1, Math.ceil(a.length / 9));
    page = Math.min(page, n);
    $("#out").innerHTML =
      `<p>${bn(a.length)}টি ফলাফল</p>${grid(a.slice((page - 1) * 9, page * 9))}<p>${Array.from({ length: n }, (_, i) => `<button class="btn ${i + 1 === page ? "primary" : ""}" data-page="${i + 1}">${bn(i + 1)}</button>`).join("")}</p>`;
  };
  $("#q").value = query;
  query = "";
  $("#filters").oninput = () => {
    page = 1;
    draw();
  };
  $("#out").addEventListener("click", (e) => {
    if (e.target.dataset.page) {
      page = +e.target.dataset.page;
      draw();
    }
  });
  draw();
}
function detail(j) {
  document.title = j.org + " নিয়োগ বিজ্ঞপ্তি";
  app.innerHTML = `<article class="panel">${badges(j)}<h1>${esc(j.org)}</h1><h3>${esc(j.title)}</h3><p style="white-space:pre-line">${esc(j.details)}</p>
${[
  ["পদ", j.positions],
  ["পদসংখ্যা", bn(j.posts)],
  ["যোগ্যতা", j.education],
  ["বয়সসীমা", j.age],
  ["গ্রেড", j.grade],
  ["বেতন", j.salary],
  ["আবেদন ফি", j.fee],
  ["শুরু", date(j.start)],
  ["শেষ", date(j.deadline) + " " + j.time],
]
  .map(
    ([k, v]) =>
      `<p style="white-space:pre-line"><b>${k}:</b> ${esc(v) || "—"}</p>`,
  )
  .join("")}
${over(j) ? "" : link(j.apply, "এখনই আবেদন করুন", "primary")}${link(j.website, "অফিসিয়াল ওয়েবসাইট")}${link(j.pdf, "মূল PDF")}
<button class="btn" data-copy="${url(j.apply)}">আবেদন লিংক কপি</button><button class="btn" data-share>শেয়ার</button><button class="btn" onclick="print()">প্রিন্ট</button><button class="btn" data-save="${j.id}">${saved().includes(j.id) ? "★ সংরক্ষিত" : "☆ সংরক্ষণ"}</button>
${url(j.pdf).startsWith("pdf/") ? `<iframe src="${url(j.pdf)}" title="PDF প্রিভিউ"></iframe>` : ""}</article>`;
}
// নতুন বিজ্ঞপ্তি এই তালিকায় যোগ করুন। নিচের সবগুলো ডেমো, আসল নয়।
const day = (n) =>
  new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA", {
    timeZone: "Asia/Dhaka",
  });
const jobs = [0, 1, 2, 3, 10, -2, 6, 8, 12, 5, 9, 15].map((n, i) => ({
  id: i + 1,
  org: `ডেমো প্রতিষ্ঠান ${(i % 8) + 1}`,
  title: "ডেমো বিজ্ঞপ্তি (আসল নয়)",
  category: i % 2 ? "ব্যাংক" : "মন্ত্রণালয়",
  posts: (i + 1) * 5,
  positions: "",
  grade: String(9 + i),
  education: "স্নাতক",
  publish: day(-(i % 9)),
  deadline: day(n),
  time: "17:00",
  apply: "",
  pdf: "",
  website: "",
  details: "",
  status: "published",
  demo: 1,
}));
const me = () => store("me") || "";
const hex = (b) =>
  [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function hash(pass, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: new TextEncoder().encode(salt),
        iterations: 100000,
      },
      key,
      256,
    ),
  );
}
function account(isNew) {
  if (me()) {
    app.innerHTML = `<form class="panel"><h2>স্বাগতম, ${esc((store("users") || {})[me()]?.name)}</h2><a class="btn" href="#/saved">আমার সংরক্ষিত বিজ্ঞপ্তি</a><button class="btn">লগআউট</button></form>`;
    $("form").onsubmit = (e) => {
      e.preventDefault();
      store("me", "");
      render();
    };
    return;
  }
  app.innerHTML = `<form class="panel"><h2>${isNew ? "রেজিস্ট্রেশন" : "লগইন"}</h2>${isNew ? '<label>আপনার নাম<input name="name" required></label>' : ""}<label>মোবাইল বা ইমেইল<input name="user" required></label><label>পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)<input name="pass" type="password" minlength="6" required></label><p id="msg" role="alert"></p><button class="btn primary">${isNew ? "অ্যাকাউন্ট খুলুন" : "লগইন"}</button><a href="#/${isNew ? "login" : "register"}" class="btn">${isNew ? "আগে থেকে অ্যাকাউন্ট আছে" : "নতুন অ্যাকাউন্ট খুলুন"}</a></form>`;
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target)),
      id = f.user.trim().toLowerCase(),
      users = store("users") || {},
      old = Object.hasOwn(users, id) ? users[id] : null;
    if (isNew) {
      if (old) return ($("#msg").textContent = "এই অ্যাকাউন্ট আগে থেকেই আছে।");
      const salt = crypto.randomUUID();
      users[id] = { name: f.name, salt, hash: await hash(f.pass, salt) };
      store("users", users);
    } else if (!old || old.hash !== (await hash(f.pass, old.salt)))
      return ($("#msg").textContent = "তথ্য বা পাসওয়ার্ড ভুল।");
    store("me", id);
    location.hash = "#/";
  };
}
function render() {
  const p = location.hash.slice(1) || "/",
    j = jobs.find((x) => p === "/job/" + x.id);
  document.title = "সরকারি নিয়োগ বিজ্ঞপ্তি";
  $("nav").classList.remove("open");
  $("#acc").textContent = me() ? "আমার অ্যাকাউন্ট" : "লগইন";
  if (p === "/") home();
  else if (p.startsWith("/f/") && Object.hasOwn(views, p.slice(3)))
    view(p.slice(3));
  else if (p === "/all") list();
  else if (p.startsWith("/page/") && Object.hasOwn(pages, p.slice(6)))
    app.innerHTML = `<div class="panel"><h1>${pages[p.slice(6)][0]}</h1><p>${pages[p.slice(6)][1]}</p></div>`;
  else if (p === "/login" || p === "/register") account(p === "/register");
  else if (j) {
    detail(j);
    reader(j);
  } else if (p === "/saved")
    app.innerHTML =
      "<h2>সংরক্ষিত বিজ্ঞপ্তি</h2>" +
      grid(jobs.filter((x) => saved().includes(x.id)));
  else
    app.innerHTML =
      '<h1>৪০৪</h1><p>পেজটি পাওয়া যায়নি।</p><a class="btn" href="#/">হোমে যান</a>';
}
async function load() {
  try {
    ({ jobs, admin } = await api("jobs"));
    render();
  } catch {
    app.innerHTML = '<p class="panel">তথ্য লোড হয়নি। পেজটি রিফ্রেশ করুন।</p>';
  }
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("a,button");
  if (!t) return;
  const d = t.dataset;
  if (t.id === "menu") $("nav").classList.toggle("open");
  else if (t.id === "theme")
    store("dark", document.documentElement.classList.toggle("dark"));
  else if (d.save) {
    if (!me()) {
      location.hash = "#/login";
      return;
    }
    const id = +d.save,
      s = saved();
    store(
      "saved:" + me(),
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
    t.textContent = saved().includes(id) ? "★ সংরক্ষিত" : "☆ সংরক্ষণ";
  } else if ("copy" in d) {
    if (d.copy) {
      await navigator.clipboard.writeText(d.copy);
      t.textContent = "কপি হয়েছে";
    } else t.textContent = "লিংক নেই";
  } else if ("share" in d) {
    if (navigator.share)
      navigator
        .share({ title: document.title, url: location.href })
        .catch(() => {});
    else {
      await navigator.clipboard.writeText(location.href);
      t.textContent = "লিংক কপি হয়েছে";
    }
  } else if (t.tagName === "A") $("nav").classList.remove("open");
});
onhashchange = () => {
  scrollTo(0, 0);
  render();
  app.animate(
    matchMedia("(prefers-reduced-motion: reduce)").matches
      ? []
      : [
          { opacity: 0, transform: "translateY(14px)" },
          { opacity: 1, transform: "none" },
        ],
    350,
  );
};
if (store("dark")) document.documentElement.classList.add("dark");
render();

// উপরের সার্চ বার
$("#navsearch").onsubmit = (e) => {
  e.preventDefault();
  query = e.target[0].value;
  e.target.reset();
  $("nav").classList.remove("open");
  if (location.hash === "#/all") render();
  else location.hash = "#/all";
};
// মাউস অ্যানিমেশন
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const add = (cls, x, y) => {
    const d = document.body.appendChild(document.createElement("i"));
    d.className = cls;
    d.style.left = x + "px";
    d.style.top = y + "px";
    return d;
  };
  if (matchMedia("(pointer: fine)").matches) {
    const ring = add("ring", -50, -50);
    let last = 0;
    addEventListener("pointermove", (e) => {
      ring.style.left = e.clientX + "px";
      ring.style.top = e.clientY + "px";
      ring.classList.toggle("big", !!e.target.closest("a,button,select,input"));
      if (Date.now() - last > 45) {
        last = Date.now();
        const t = add("trail", e.clientX, e.clientY);
        t.onanimationend = () => t.remove();
      }
    });
  }
  addEventListener("pointerdown", (e) => {
    const r = add("ripple", e.clientX, e.clientY);
    r.onanimationend = () => r.remove();
  });
}

// PDF তালিকা index.html ফাইলে আছে
const PDFS = window.PDFS || {};
jobs.forEach((j) => (j.pdf = PDFS[j.id] || j.pdf));
function reader(j) {
  const info = app.querySelector("article"),
    src = url(j.pdf),
    drive = src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/);
  info.querySelector("iframe")?.remove();
  const view = drive
    ? `https://drive.google.com/file/d/${drive[1]}/preview`
    : src.startsWith("pdf/")
      ? src
      : "";
  const back = document.createElement("button"),
    wrap = document.createElement("div");
  back.className = "btn back";
  back.textContent = "← ফিরে যান";
  back.onclick = () =>
    history.length > 1 ? history.back() : (location.hash = "#/");
  wrap.className = "split";
  wrap.innerHTML = `<aside class="panel"><h3>মূল বিজ্ঞপ্তি (PDF)</h3>${view ? `<iframe src="${view}" title="বিজ্ঞপ্তির PDF"></iframe>` : "<p>এই বিজ্ঞপ্তির PDF এখনো যোগ করা হয়নি।</p>"}${link(j.pdf, "নতুন ট্যাবে খুলুন", "primary")}</aside>`;
  wrap.prepend(info);
  app.replaceChildren(back, wrap);
  // PDF টি pdf ফোল্ডারে না থাকলে index.html-এর পাশেও খোঁজা হবে
  if (view.startsWith("pdf/") && location.protocol.startsWith("http")) {
    const frame = wrap.querySelector("iframe"), open = wrap.querySelector("aside a");
    const has = async (p) => (await fetch(p, { method: "HEAD" })).ok;
    has(view).then(async (ok) => {
      if (ok) return;
      const root = view.slice(4);
      if (await has(root)) frame.src = open.href = root;
      else {
        frame.replaceWith(`PDF পাওয়া যায়নি। "${root}" ফাইলটি pdf ফোল্ডারে রাখুন।`);
        open.remove();
      }
    });
  }
}
render();
