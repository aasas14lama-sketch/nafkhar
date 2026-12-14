// التلوين: رسمتا قمراء من drawings.js (خريطة أجزاء + صورة خطوط)
{
  window.INKS = ["#ffffff", "#c9ced6", "#7d8592", "#3a3f4a", "#000000", "#0a1a4a", "#ffc2cf", "#ff8fab", "#ff4f87", "#e8315b", "#d31225", "#8c1028", "#ffd9b8", "#ffb27a", "#ff8a1f", "#f2601d", "#c65a2e", "#8a5a36", "#fff3a6", "#ffd23e", "#f5b301", "#c98f12", "#e3cfa4", "#5b3a22", "#c8f2b0", "#8fdd4a", "#37c84f", "#0f8a6c", "#0b5a2e", "#1fc9b4", "#bfe9ff", "#27b7ec", "#2456f0", "#d3c2ff", "#6a3df0", "#b03bd0"];
  const RGB = INKS.map(c => parseInt("ff" + c.slice(5, 7) + c.slice(3, 5) + c.slice(1, 3), 16) >>> 0);

  // فك خريطة الأجزاء عند أول استخدام فقط
  const load = a => {
    if (a.lab) return a;
    const s = atob(a.map), lab = new Uint16Array(a.w * a.h); let i = 0, p = 0;
    const v = () => { let n = 0, k = 0, c; do { c = s.charCodeAt(i++); n |= (c & 127) << k; k += 7; } while (c > 127); return n; };
    while (i < s.length) { const l = v(), r = v(); lab.fill(l, p, p += r); }
    a.lab = lab; a.img = new Image(); a.img.src = a.lines; a.ready = a.img.decode();
    return a;
  };

  // تُحفظ اللوحة نصًا: رقم الرسمة ثم رمز لون لكل جزء
  window.packArt = (n, f) => n + ":" + f.map(i => i.toString(36)).join("");
  window.readArt = s => {
    const m = /^([01]):([0-9a-z]+)$/.exec(s || "");
    return m && { n: +m[1], f: Array.from({ length: ARTS[m[1]].n }, (_, i) => parseInt(m[2][i] || "0", 36)) };
  };

  // رسم اللوحة على canvas. step: تصغير للصور المصغّرة
  window.drawArt = async (cv, n, f, step = 1) => {
    const a = load(ARTS[n]); await a.ready;
    const w = Math.floor(a.w / step), h = Math.floor(a.h / step);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext("2d"), im = g.createImageData(w, h), o = new Uint32Array(im.data.buffer);
    for (let y = 0, k = 0; y < h; y++) for (let x = 0, r = y * step * a.w; x < w; x++, r += step) o[k++] = RGB[f[a.lab[r]]];
    g.putImageData(im, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(a.img, 0, 0, w, h);
  };
  window.partAt = (n, x, y) => {
    const a = load(ARTS[n]); x = Math.floor(x * a.w); y = Math.floor(y * a.h);
    return x < 0 || y < 0 || x >= a.w || y >= a.h ? -1 : a.lab[y * a.w + x];
  };
  // يملأ كل canvas.th داخل العنصر بلوحته
  window.drawThumbs = async box => {
    for (const c of box.querySelectorAll("canvas[data-a]")) { const a = readArt(c.dataset.a); if (a) await drawArt(c, a.n, a.f, 4); }
  };

  // صورة تحفظها الطالبة باسمها
  window.artPng = async (n, f, name, cls) => {
    await Promise.all([document.fonts.load("700 80px 'Aref Ruqaa'", "ض"), document.fonts.load("600 50px 'IBM Plex Sans Arabic'", "ض")]);
    const t = document.createElement("canvas"); await drawArt(t, n, f);
    const W = t.width > t.height ? 1800 : 1200, iw = W - 160, ih = Math.round(iw * t.height / t.width), H = ih + 480;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
    g.fillStyle = "#071a4d"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff"; g.fillRect(60, 60, W - 120, ih + 40); g.drawImage(t, 80, 80, iw, ih);
    g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = "#fff";
    g.font = "700 64px 'Aref Ruqaa'"; g.fillText("بألواني أُعبّر عن حبي للُغتي", W / 2, ih + 220, W - 120);
    g.font = "600 52px 'IBM Plex Sans Arabic'"; g.fillText(name, W / 2, ih + 320, W - 120);
    g.fillStyle = "#7df09a"; g.font = "400 36px 'IBM Plex Sans Arabic'"; g.fillText(cls + " · اليوم العالمي للغة العربية ٢٠٢٦", W / 2, ih + 395, W - 120);
    return new Promise(r => c.toBlob(r, "image/png"));
  };
}
