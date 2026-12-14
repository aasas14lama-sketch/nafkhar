// إعدادات رحلة «نفخرُ بها»
window.QAMRA = {
  // لكل مقطع: اسم ملف mp4 أو رمز يوتيوب (11 حرفًا)
  king: "king.mp3",       // كلمة الملك سلمان
  video: "video.mp4",     // مقطع مجمع الملك سلمان العالمي للغة العربية
  song: "song.mp3",       // الأنشودة في الخلفية
  url: "https://tdqnrjdlspzdudetuusq.supabase.co",
  key: "sb_publishable_R01jj7aXBPAtDSSlSjkqPQ_ZgCcMXrz"   // المفتاح العام فقط
};
window.qRpc = async (fn, args) => {
  const r = await fetch(QAMRA.url + "/rest/v1/rpc/" + fn, {
    method: "POST", headers: { apikey: QAMRA.key, "Content-Type": "application/json" }, body: JSON.stringify(args || {})
  });
  if (!r.ok) throw new Error(fn + " " + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
};
window.qEsc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
