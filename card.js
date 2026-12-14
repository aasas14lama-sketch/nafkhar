// بطاقة الطالبة: كلمتها مع الشعار واسم المعلمة والمديرة والمدرسة، بمقاس A4 للطباعة أو الحفظ
{
  const pic = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
  const wrap = (g, text, width) => text.split(/\n+/).flatMap(par => {
    const lines = []; let line = "";
    for (let word of par.trim().split(/\s+/)) {
      while (g.measureText(word).width > width) {           // كلمة أطول من السطر
        let k = word.length - 1; while (g.measureText(word.slice(0, k)).width > width) k--;
        if (line) lines.push(line); lines.push(word.slice(0, k)); line = ""; word = word.slice(k);
      }
      const next = line ? line + " " + word : word;
      if (g.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    }
    return line ? [...lines, line] : lines;
  });
  window.wordCard = async (name, cls, text, art, fill) => {
    const [theme, moe] = await Promise.all([pic(QIMG.theme), pic(QIMG.moe),
      document.fonts.load("700 60px 'Aref Ruqaa'", "ض"), document.fonts.load("600 40px 'IBM Plex Sans Arabic'", "ض"), document.fonts.load("400 40px 'IBM Plex Sans Arabic'", "ض")]);
    const W = 1240, H = 1754, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d"), P = "'IBM Plex Sans Arabic',Tahoma,sans-serif"; g.imageSmoothingQuality = "high"; g.direction = "rtl";
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.drawImage(moe, 80, 44, 236, 236 * moe.height / moe.width);
    g.fillStyle = "#0a1a4a"; g.textAlign = "center"; g.font = `600 30px ${P}`;
    ["المملكة العربية السعودية", "وزارة التعليم", "إدارة تعليم عسير"].forEach((t, i) => g.fillText(t, W - 240, 78 + i * 44));
    g.fillStyle = "#071a4d"; g.fillRect(0, 205, W, 350);
    const th = 336, tw = th * theme.width / theme.height; g.drawImage(theme, (W - tw) / 2, 212, tw, th);
    g.fillStyle = "#2456f0"; g.font = "700 60px 'Aref Ruqaa',serif"; g.fillText("كلمتي عن لغتي العربية", W / 2, 640);
    // الكلمة أولًا بأكبر خط مناسب، ثم اللوحة في المساحة الباقية
    let size = 46, lines; g.fillStyle = "#0a1a4a";
    for (; size > 20; size -= 2) { g.font = `400 ${size}px ${P}`; lines = wrap(g, text, W - 180); if (lines.length * size * 1.6 <= 480) break; }
    const lh = size * 1.6, top = 690; lines.forEach((l, i) => g.fillText(l, W / 2, top + lh * .72 + i * lh));
    const pic2 = document.createElement("canvas"); await drawArt(pic2, art, fill);
    const y1 = top + lines.length * lh + 24, room = 1466 - y1, k = Math.min(room / pic2.height, 960 / pic2.width), pw = pic2.width * k, ph = pic2.height * k;
    g.drawImage(pic2, (W - pw) / 2, y1 + (room - ph) / 2, pw, ph);
    g.font = `600 44px ${P}`; g.fillText(name, W / 2, 1535, W - 200);
    g.font = `400 32px ${P}`; g.fillStyle = "#43508a"; g.fillText(cls, W / 2, 1586, W - 200);
    g.fillStyle = "#071a4d"; g.fillRect(0, 1630, W, H - 1630);
    g.fillStyle = "#fff"; g.font = `600 34px ${P}`;
    g.textAlign = "center"; g.fillText("مدرسة ابتدائية الغزالة وتحفيظ القرآن بتثليث", W / 2, 1680, W - 160); g.font = `600 30px ${P}`;
    g.textAlign = "right"; g.fillText("المعلمة: قمراء مشوط", W - 80, 1731); g.textAlign = "left"; g.fillText("مديرة المدرسة: أمل الأكلبي", 80, 1731);
    return new Promise(r => c.toBlob(r, "image/png"));
  };
}
