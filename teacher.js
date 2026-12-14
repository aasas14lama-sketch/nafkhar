// لوحة المعلمة: تُفتح أول مرة من الرابط الخاص teacher.html#t=المفتاح ، و #demo معاينة ببيانات أمثلة
{
const $ = s => document.querySelector(s), demo = location.hash === "#demo";
const AR = n => Number(n).toLocaleString("ar-EG"), STOP = ["", "الاسم", "الشعار", "الفيديو", "كتابة المشاعر", "التلوين", "النهاية"];
const time = t => new Date(t).toLocaleString("ar-EG", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const plain = s => String(s).replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
const rate = l => l.length ? Math.round(l.filter(r => r.finished_at).length / l.length * 100) : 0;
let rows = [], filter = "all", current = null, cardUrl = "", slides = [], at = 0, auto, busy = false;
let key = demo ? null : new URLSearchParams(location.hash.slice(1)).get("t")?.trim();
try { if (key) { localStorage.qamraKey = key; history.replaceState(null, "", location.pathname); } else if (!demo) key = localStorage.qamraKey; } catch {}

addEventListener("hashchange", () => location.reload());

const sample = () => {
  const t = m => new Date(Date.now() - m * 60000).toISOString(), a = (n, k) => packArt(n, Array.from({ length: ARTS[n].n }, (_, i) => i ? 1 + (i * k) % 35 : 0));
  return [["سارة", "خامس", 6, "شعرتُ بالفخر لأن لغتي وصلت إلى مدن العالم كلها.", a(0, 11)], ["نورة", "خامس", 5, "أحبُّ لغتي لأنها لغة القرآن الكريم.", null], ["ريم", "سادس", 3, null, null],
    ["لمى", "سادس", 6, "تعلّمتُ من المقطع أن الحرف العربي يسافر ويجمع الناس.", a(1, 13)], ["أم جود", "ولي أمر", 6, "لغتي جميلة مثل الزخارف التي لوّنتها.", a(1, 8)]]
    .map(([n, c, s, f, art], i) => ({ id: "x" + i, name: "مثال: " + n, class: c, step: s, feeling: f, art, started_at: t(60 - i * 8), finished_at: s === 6 ? t(40 - i * 8) : null }));
};
const ORDER = ["رابع", "خامس", "سادس", "ولي أمر"];
const groups = () => ORDER.map(c => [c, rows.filter(r => r.class === c)]).filter(g => g[1].length);
const inClass = () => rows.filter(r => !$("#cls").value || r.class === $("#cls").value);
const say = t => { $("#work").textContent = t; };

function show() {
  const base = inClass(), done = base.filter(r => r.finished_at), q = plain($("#q").value.trim());
  $("#nums").innerHTML = [["all", "دخول الرحلة", base.length], ["yes", "رحلات مكتملة", done.length], ["no", "لم تكتمل", base.length - done.length]]
    .map(([k, t, n]) => `<button data-k="${k}" aria-pressed="${k === filter}"><b>${AR(n)}</b>${t}</button>`).join("");
  $("#bars").innerHTML = groups().map(([c, l]) => `<div class="bar"><b>${qEsc(c)}</b><i style="--p:${rate(l)}%"></i><span>اكتمل ${AR(l.filter(r => r.finished_at).length)} من ${AR(l.length)}</span></div>`).join("") || "<p>تظهر الفصول هنا عند أول دخول.</p>";
  const list = base.filter(r => (filter === "all" || (filter === "yes") === !!r.finished_at) && (!q || plain(r.name).includes(q)));
  $("#list").innerHTML = list.map(r => `<tr data-id="${qEsc(r.id)}"><td>${r.finished_at ? `<button class="open">${qEsc(r.name)}</button>` : `<b>${qEsc(r.name)}</b>`}</td><td data-l="الفصل">${qEsc(r.class)}</td><td class="w">${r.feeling ? qEsc(r.feeling) : "لا توجد كلمة بعد"}</td>
    <td>${r.finished_at ? '<span class="ok">مكتملة</span>' : `<span class="no">لم تكتمل</span><small>التوقف عند: ${STOP[r.step] || ""}</small>`}</td>
    <td><small>الدخول ${time(r.started_at)}</small><small>${r.finished_at ? "الانتهاء " + time(r.finished_at) : ""}</small></td>
    <td>${r.art ? `<canvas data-a="${qEsc(r.art)}"></canvas>` : ""}</td><td class="np"><button class="del">حذف</button></td></tr>`).join("")
    || '<tr><td colspan="7">لا توجد أسماء هنا حتى الآن</td></tr>';
  drawThumbs($("#list"));
}
function classes() {
  const old = $("#cls").value, all = groups().map(g => g[0]);
  $("#cls").innerHTML = '<option value="">الكل</option>' + all.map(c => `<option value="${qEsc(c)}">${qEsc(c)}</option>`).join("");
  $("#cls").value = all.includes(old) ? old : "";
}
async function load() {
  if (!demo && !key) { $("#info").textContent = "افتحي الصفحة من رابط المعلمة الخاص."; return; }
  try {
    rows = demo ? (rows.length ? rows : sample()) : await qRpc("qamra_all", { p_token: key });
    classes();
    $("#info").textContent = demo ? "معاينة ببيانات أمثلة" : ""; show();
  } catch { $("#info").textContent = "تعذّر التحميل. تأكدي من الرابط والاتصال."; }
}
$("#re").onclick = () => { load(); win(); };
$("#cls").onchange = show; $("#q").oninput = show;
$("#nums").onclick = e => { const b = e.target.closest("button"); if (b) { filter = b.dataset.k; show(); } };

// ===== الحذف وبطاقة الكلمة =====
const cardOf = r => { const a = readArt(r.art); return wordCard(r.name, r.class, r.feeling || "", a.n, a.f); };
$("#list").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return;
  const r = rows.find(x => x.id === b.closest("tr").dataset.id); if (!r) return;
  if (b.className === "open") {
    current = r; const blob = await cardOf(r);
    if (cardUrl) URL.revokeObjectURL(cardUrl); cardUrl = URL.createObjectURL(blob);
    $("#oneImg").src = cardUrl; $("#oneImg").alt = `بطاقة ${r.name}: ${r.feeling}`; $("#one").showModal(); return;
  }
  if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = "تأكيد الحذف"; setTimeout(() => { delete b.dataset.ok; b.textContent = "حذف"; }, 4000); return; }
  b.disabled = true;
  if (demo) { rows = rows.filter(x => x !== r); show(); return; }
  try { await qRpc("qamra_delete", { p_token: key, p_id: r.id }); } catch {}
  load();
};
$("#oneClose").onclick = () => $("#one").close();
$("#oneSave").onclick = () => { const a = document.createElement("a"); a.href = cardUrl; a.download = `بطاقة ${current.name}.png`; a.click(); };
$("#onePrint").onclick = () => printCards([current]);

// ===== الطباعة =====
const out = mode => { document.body.className = mode; print(); };
addEventListener("afterprint", () => { document.body.className = ""; });
async function printCards(list) {
  if (busy) return; busy = true;
  const box = $("#sheets"); box.querySelectorAll("img").forEach(i => URL.revokeObjectURL(i.src)); box.innerHTML = "";
  try {
    for (const [i, r] of list.entries()) {
      say(`جارٍ تجهيز البطاقات: ${AR(i + 1)} من ${AR(list.length)}`);
      const im = new Image(); im.src = URL.createObjectURL(await cardOf(r)); await im.decode(); box.append(im);
    }
    say(`جاهزة للطباعة: ${AR(list.length)} بطاقة.`); out("cards");
  } catch { say("تعذّر تجهيز البطاقات. حدّثي الصفحة وأعيدي المحاولة."); }
  busy = false;
}
$("#allCards").onclick = () => {
  const list = inClass().filter(r => r.finished_at && r.art);
  if (list.length) printCards(list); else say("لا توجد بطاقات مكتملة في هذا الاختيار بعد.");
};
$("#pr").onclick = () => out("");

// ===== شاشة «كلمات نفخر بها» للإذاعة =====
function slide(d) {
  at = (at + d + slides.length) % slides.length;
  const r = slides[at], n = r.feeling.length;
  $("#slide").innerHTML = `<div><p style="font-size:clamp(20px,${n < 120 ? 3.4 : n < 350 ? 2.2 : 1.4}vw,56px)">${qEsc(r.feeling)}</p><footer>${qEsc(r.name)} · ${qEsc(r.class)}</footer></div>${r.art ? `<canvas></canvas>` : ""}`;
  if (r.art) { const a = readArt(r.art); drawArt($("#slide canvas"), a.n, a.f); }
  $("#stNo").textContent = `${AR(at + 1)} من ${AR(slides.length)}`;
  clearInterval(auto); auto = setInterval(() => slide(1), 15000);
}
$("#show").onclick = () => {
  slides = inClass().filter(r => r.finished_at && r.feeling);
  if (!slides.length) { say("لا توجد كلمات مكتملة في هذا الاختيار بعد."); return; }
  at = 0; $("#stage").hidden = false; slide(0); document.documentElement.requestFullscreen?.().catch(() => {});
};
const closeStage = () => { clearInterval(auto); $("#stage").hidden = true; if (document.fullscreenElement) document.exitFullscreen(); };
$("#stClose").onclick = closeStage; $("#stNext").onclick = () => slide(1); $("#stPrev").onclick = () => slide(-1);
addEventListener("keydown", e => { if ($("#stage").hidden) return; if (e.key === "Escape") closeStage(); if (e.key === "ArrowLeft") slide(1); if (e.key === "ArrowRight") slide(-1); });

// ===== الموعد =====
const local = t => { if (!t) return ""; const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const msg = t => { $("#winMsg").textContent = t; };
async function win() {
  if (demo) { msg("الرحلة مفتوحة بلا موعد محدد."); return; }
  if (!key) return;
  try {
    const w = (await qRpc("qamra_window"))[0]; $("#o").value = local(w.opens_at); $("#c").value = local(w.closes_at);
    msg({ early: "الرحلة لم تُفتح بعد.", closed: "الرحلة مغلقة الآن.", open: w.opens_at || w.closes_at ? "الرحلة مفتوحة الآن." : "الرحلة مفتوحة بلا موعد محدد." }[w.state]);
  } catch {}
}
async function setWin(o, c) {
  if (o && c && new Date(c) <= new Date(o)) { msg("اجعلي وقت الانتهاء بعد وقت البداية."); return; }
  if (demo) { msg("هذه معاينة، لا يُحفظ فيها الموعد."); return; }
  const iso = v => v ? new Date(v).toISOString() : null;
  try { if (await qRpc("qamra_set_window", { p_token: key, p_opens: iso(o), p_closes: iso(c) }) !== true) throw 0; await win(); msg("حُفظ. " + $("#winMsg").textContent); }
  catch { msg("لم يُحفظ الموعد. تأكدي من الرابط والاتصال."); }
}
["#o", "#c"].forEach(i => { $(i).onclick = e => { try { e.target.showPicker(); } catch {} }; });
$("#win").onsubmit = e => { e.preventDefault(); setWin($("#o").value, $("#c").value); };
$("#nowin").onclick = () => { $("#o").value = $("#c").value = ""; setWin("", ""); };
load(); win();
}
