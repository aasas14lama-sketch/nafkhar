// رحلة «نفخرُ بها»: 0 المقدمة، 1 الاسم، 2 الشعار وصوت الملك، 3 الفيديو، 4 المشاعر، 5 التلوين، 6 لوحة الإنجاز
// #demo: معاينة بأسماء أمثلة دون قاعدة بيانات ، #board: لوحة الإنجاز على شاشة المدرسة
{
const $ = s => document.querySelector(s), demo = location.hash === "#demo", board = location.hash === "#board";
const song = $("#song"), king = $("#kingVoice"), MAX = 1000;
const AR = n => Number(n).toLocaleString("ar-EG", { useGrouping: false });
const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, "0")).join("");
const blank = () => ({ id: uid(), step: 0, par: false, name: "", cls: "", msg: "", art: 0, fill: ARTS.map(a => Array(a.n).fill(0)), done: false, sent: false });
let S = blank(), ink = 10, past = [], timer, muted = false, sending = false;
try { const o = JSON.parse(sessionStorage.qamra2 || "null"); if (!board && o && o.id && o.fill.every((f, i) => f.length === ARTS[i].n)) S = { ...S, ...o }; } catch {}
const keep = () => { if (!board) try { sessionStorage.qamra2 = JSON.stringify(S); } catch {} };

$("#bar ol").innerHTML = ["الاسم", "الشعار", "الفيديو", "المشاعر", "التلوين", "اللوحة"].map(x => `<li>${x}</li>`).join("");

// ===== الأصوات: كلمة الملك في شاشة الشعار، والأنشودة من بعد الفيديو إلى النهاية =====
song.volume = .35; song.src = QAMRA.song; king.src = QAMRA.king;
const songTime = () => S.step === 4 || S.step === 5 || (S.step === 6 && S.done);
const label = () => {
  const b = $("#mute"), a = S.step === 2 ? king : songTime() ? song : null;
  b.hidden = !a || !!a.error;
  if (a) b.textContent = a.paused ? "تشغيل الصوت" : "إيقاف الصوت";
};
[song, king].forEach(a => ["play", "pause", "ended", "error"].forEach(e => a.addEventListener(e, label)));
const sounds = () => {
  if (S.step !== 2) king.pause();
  if (!songTime() || muted) song.pause(); else song.play().catch(() => {});
  label();
};
$("#mute").onclick = e => {
  e.stopPropagation();
  if (S.step === 2) { if (king.paused) king.play().catch(() => {}); else king.pause(); return; }
  muted = !song.paused; sounds();
};
// بعض الجوالات لا تشغّل الصوت إلا بعد لمسة
addEventListener("click", () => { if (songTime() && song.paused && !muted) sounds(); });

// ===== الفيديو: عند انتهائه تظهر بطاقة المشاعر وحدها =====
const showVid = on => {
  const b = $("#vid"); b.innerHTML = "";
  if (!on) return;
  const v = document.createElement("video");
  v.className = "vid"; v.controls = true; v.playsInline = true;
  v.onerror = () => { b.innerHTML = '<p class="novid">تعذّر تشغيل الفيديو. تحققوا من الاتصال ثم أعيدوا المحاولة.</p>'; };
  v.onended = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (S.step === 3) go(4); };
  v.src = QAMRA.video; b.append(v); v.play().catch(() => {});
  // تهيئة الأنشودة داخل اللمسة نفسها حتى يسمح بها الآيفون بعد الفيديو
  song.muted = true; song.play().then(() => { song.muted = false; if (!songTime()) { song.pause(); song.currentTime = 0; } }).catch(() => { song.muted = false; });
};

// ===== التنقل =====
const PAR = "ولي أمر", T = (girl, parent) => S.par ? parent : girl;
const words = () => document.querySelectorAll("[data-p]").forEach(e => { e.dataset.s ??= e.textContent; e.textContent = T(e.dataset.s, e.dataset.p); });
function go(n) {
  if (n > 1 && n < 6 && !(S.name && S.cls)) n = 1;
  const from = S.step; S.step = n; keep(); words();
  document.querySelectorAll(".step").forEach((e, i) => e.classList.toggle("on", i === n));
  $("#bar").hidden = n === 0; $("#bar ol").style.visibility = n === 6 && !S.done ? "hidden" : "";
  document.querySelectorAll("#bar li").forEach((e, i) => { e.className = i + 1 < n ? "done" : i + 1 === n ? "now" : ""; });
  if (n === 2 && from !== 2) { king.currentTime = 0; king.play().catch(() => {}); }
  showVid(n === 3); sounds(); clearInterval(timer);
  if (n === 1) { $("#name").value = S.name; $("#cls").hidden = S.par; $("#whoErr").textContent = ""; document.querySelectorAll("[name=lvl]").forEach(r => { r.checked = r.value === S.cls; }); }
  if (n === 2) $("#hi").textContent = "أهلًا " + S.name;
  if (n === 4) { $("#msg").value = S.msg; count(); }
  if (n === 5) draw();
  if (n === 6) { wall(); card(); timer = setInterval(wall, 15000); }
  if (n > 2 && n < 6 && !S.done) save(n);
  scrollTo(0, 0);
}
document.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => go(+b.dataset.go); });
// دخول الطالبة بالاسم والفصل، ودخول ولي الأمر بالاسم فقط. تغيير نوع الدخول يبدأ رحلة جديدة
document.querySelectorAll("[data-in]").forEach(b => { b.onclick = () => { const par = !!b.dataset.in; if (par !== S.par) { S = blank(); S.par = par; past = []; shown = ""; } go(1); }; });

// ===== الحفظ والموعد =====
const when = t => new Date(t).toLocaleString("ar-EG", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
const save = async (step, art) => demo ? "ok" : qRpc("qamra_save", { p_id: S.id, p_name: S.name, p_class: S.cls, p_step: step, p_feeling: S.msg.trim() || null, p_art: art || null }).catch(() => "offline");
async function gate() {
  if (demo || board) return "open";
  try {
    const w = (await qRpc("qamra_window"))[0];
    $("#gate").textContent = w.state === "early" ? "تُفتح الرحلة " + when(w.opens_at) : w.state === "closed" ? "انتهى وقت الرحلة. شكرًا لكل المشاركات." : w.closes_at ? "الرحلة متاحة حتى " + when(w.closes_at) : "";
    document.querySelectorAll("[data-in]").forEach(b => { b.disabled = w.state !== "open" && !S.name; });
    return w.state;
  } catch { return "open"; }
}
$("#who").onsubmit = async e => {
  e.preventDefault();
  const name = $("#name").value.trim(), cls = S.par ? PAR : document.querySelector("[name=lvl]:checked")?.value || "";
  // طالبة أخرى على الجهاز نفسه بعد رحلة مكتملة: رحلة جديدة لا تمسح السابقة
  if (S.done && (name !== S.name || cls !== S.cls)) { const par = S.par; S = blank(); S.par = par; S.step = 1; past = []; shown = ""; }
  S.name = name; S.cls = cls;
  const ok = S.name && S.cls;
  $("#whoErr").textContent = ok ? "" : T(name ? "اختاري فصلك لنبدأ." : "اكتبي اسمك واختاري فصلك لنبدأ.", "اكتبوا الاسم لنبدأ.");
  if (!ok) return;
  go(2);
  const r = await save(2);
  if (r === "early" || r === "closed") { S.name = ""; go(0); gate(); }
};

// ===== المشاعر =====
const count = () => { $("#cnt").textContent = AR($("#msg").value.length) + " من " + AR(MAX) + " حرف"; };
$("#msg").maxLength = MAX;
$("#msg").oninput = () => { S.msg = $("#msg").value; count(); keep(); };
$("#chips").innerHTML = ["شعرتُ بالفخر لأن", "أحبُّ لغتي لأنها", "تعلّمتُ من المقطع أن"].map(x => `<button type="button">${x}</button>`).join("");
$("#chips").onclick = e => {
  if (e.target.tagName !== "BUTTON") return;
  const m = $("#msg"), old = m.value.trim();
  m.value = ((old ? old + " " : "") + e.target.textContent + " ").slice(0, MAX); m.oninput(); m.focus();
};
$("#feel").onsubmit = e => {
  e.preventDefault(); S.msg = $("#msg").value.trim();
  const ok = S.msg.length > 2;
  $("#feelErr").textContent = ok ? "" : T("اكتبي شعورك ولو بكلمات قليلة.", "اكتبوا شعوركم ولو بكلمات قليلة.");
  if (ok) go(5);
};

// ===== التلوين =====
const NAMES = ["أبيض (ممحاة)", "رمادي فاتح", "رمادي", "رمادي داكن", "أسود", "كحلي", "وردي فاتح", "وردي", "وردي زاهٍ", "أحمر وردي", "أحمر", "عنابي", "خوخي فاتح", "خوخي", "برتقالي", "برتقالي محمر", "طوبي", "بني", "أصفر فاتح", "أصفر", "ذهبي", "ذهبي داكن", "رملي", "بني داكن", "أخضر فاتح", "أخضر ليموني", "أخضر", "أخضر زمردي", "أخضر داكن", "فيروزي", "سماوي فاتح", "سماوي", "أزرق", "بنفسجي فاتح", "بنفسجي", "أرجواني"];
$("#inks").innerHTML = INKS.map((c, i) => `<button style="background:${c}" aria-label="${NAMES[i]}" title="${NAMES[i]}" aria-pressed="${i === ink}"></button>`).join("");
$("#inks").onclick = e => {
  const all = [...$("#inks").children], i = all.indexOf(e.target); if (i < 0) return;
  ink = i; all.forEach((b, j) => b.setAttribute("aria-pressed", j === i));
};
$("#pick").innerHTML = ARTS.map(a => `<button>${a.name}</button>`).join("");
$("#pick").onclick = e => {
  const i = [...$("#pick").children].indexOf(e.target); if (i < 0) return;
  S.art = i; past = []; keep(); draw();
};
function draw() {
  drawArt($("#paper"), S.art, S.fill[S.art]);
  [...$("#pick").children].forEach((b, i) => { b.className = i === S.art ? "" : "alt"; b.setAttribute("aria-pressed", i === S.art); });
  $("#undo").disabled = !past.length;
}
const touch = i => {
  const f = S.fill[S.art]; if (i < 0 || f[i] === ink) return;
  past.push([...f]); f[i] = ink; $("#artErr").textContent = ""; keep(); draw();
};
$("#paper").onclick = e => { const r = e.target.getBoundingClientRect(); touch(partAt(S.art, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)); };
$("#zoom").onclick = () => { const on = $("#canvas").classList.toggle("big"); $("#zoom").textContent = on ? "تصغير" : "تكبير"; $("#zoom").setAttribute("aria-pressed", on); };
$("#undo").onclick = () => { if (past.length) { S.fill[S.art] = past.pop(); keep(); draw(); } };
$("#clear").onclick = () => { past.push(S.fill[S.art]); S.fill[S.art] = Array(ARTS[S.art].n).fill(0); keep(); draw(); };
$("#finish").onclick = () => {
  if (S.fill[S.art].filter(Boolean).length < 3) { $("#artErr").textContent = T("لوّني ثلاثة أجزاء على الأقل.", "لوّنوا ثلاثة أجزاء على الأقل."); return; }
  S.sent = false; S.done = true; go(6); send();
};

// ===== بطاقة كلمتي =====
let cardUrl = "";
async function card() {
  $("#mine").hidden = !S.done; if (!S.done) return;
  const b = await wordCard(S.name, S.cls, S.msg, S.art, S.fill[S.art]);
  if (cardUrl) URL.revokeObjectURL(cardUrl);
  cardUrl = URL.createObjectURL(b); $("#card").src = cardUrl; $("#card").alt = `بطاقة ${S.name}: ${S.msg}`;
}
const download = (url, name) => { const a = document.createElement("a"); a.href = url; a.download = name; a.click(); };
$("#print").onclick = () => print();
$("#saveCard").onclick = () => download(cardUrl, "كلمتي.png");
$("#save").onclick = async () => {
  const u = URL.createObjectURL(await artPng(S.art, S.fill[S.art], S.name, S.cls));
  download(u, "لوحتي.png"); setTimeout(() => URL.revokeObjectURL(u), 5000);
};

// ===== لوحة الإنجاز =====
const SAMPLE = [["مثال: سارة", "خامس", 0, 5], ["مثال: نورة", "سادس", 1, 7], ["مثال: أم ريم", "ولي أمر", 1, 3]]
  .map(([name, cls, n, k]) => ({ name, class: cls, art: packArt(n, Array.from({ length: ARTS[n].n }, (_, i) => i ? 1 + (i * k) % 35 : 0)) }));
let shown = "";
const info = t => { $("#info").textContent = t; };
async function send() {
  if (sending) return;
  sending = true; $("#retry").hidden = true; info("جارٍ إرسال مشاركتك…");
  const me = S, r = await save(6, packArt(S.art, S.fill[S.art]));
  me.sent = r === "ok"; me.late = r === "closed"; sending = false; keep(); wall();
}
async function wall() {
  let rows = null;
  if (demo) rows = SAMPLE; else try { rows = await qRpc("qamra_list"); } catch {}
  if (S.step !== 6) return;
  const me = S.done ? { me: true, name: S.name, class: S.cls, art: packArt(S.art, S.fill[S.art]) } : null;
  const mine = r => me && r.name === me.name && r.class === me.class && r.art === me.art;
  const list = [...(me ? [me] : []), ...(rows || []).filter(r => !mine(r))];
  $("#retry").hidden = !me || S.sent || sending;
  if (!sending) info(
    me && S.late ? T("انتهى وقت الرحلة قبل وصول مشاركتك. احفظي بطاقتك ولوحتك وأخبري معلمتك.", "انتهى وقت الرحلة قبل وصول المشاركة. احفظوا البطاقة واللوحة وأخبروا المعلمة.") :
    me && !S.sent ? T("مشاركتك جاهزة، لكنها لم تصل إلى لوحة المدرسة. تأكدي من الاتصال ثم أعيدي الإرسال.", "المشاركة جاهزة، لكنها لم تصل إلى لوحة المدرسة. تأكدوا من الاتصال ثم أعيدوا الإرسال.") :
    !rows ? "تعذّر تحميل لوحة المشاركات الآن." :
    (me ? T("أحسنتِ يا " + S.name + "! ", "شكرًا لمشاركتكم يا " + S.name + "! ") : "") + (list.length ? "عدد المشاركات في الرحلة: " + AR(list.length) : ""));
  const key = JSON.stringify(list); if (key === shown && $("#wall").children.length) return; shown = key;
  $("#wall").innerHTML = list.map(r => `<article${r.me ? ' class="me"' : ""}><canvas data-a="${qEsc(r.art)}"></canvas><b>${qEsc(r.name)}</b><span>${qEsc(r.class)}</span></article>`).join("")
    || (rows ? '<p class="empty">كوني أول الفخورات في اللوحة</p>' : "");
  drawThumbs($("#wall"));
}
$("#retry").onclick = send;
$("#again").onclick = () => { S = blank(); past = []; shown = ""; muted = false; song.currentTime = 0; go(0); gate(); };

if (board) { document.body.classList.add("show"); go(6); } else { go(S.step); gate(); }
}
