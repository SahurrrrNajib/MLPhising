let box;

function bacaEmail(link) {
  const bodies = [...document.querySelectorAll("div.a3s")];
  const body = link ? link.closest("div.a3s") : bodies.filter(b => b.offsetParent).pop();
  if (!body) return null;
  const pesan = body.closest(".adn") || document;
  return {
    pengirim: pesan.querySelector("span.gD[email]")?.getAttribute("email") || "",
    subjek: document.querySelector("h2.hP")?.textContent || "",
    isi: body.innerText,
    tautan: [...new Set([link, ...body.querySelectorAll("a[href]")].filter(Boolean).map(a => a.href))]
  };
}

function tampil(judul, baris, warna, tombol = []) {
  box?.remove();
  box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:rgba(20,24,33,.85);display:flex;align-items:center;justify-content:center;font:15px/1.5 Segoe UI,sans-serif";
  const card = document.createElement("div");
  card.style.cssText = `background:#fff;color:#141821;width:min(440px,90vw);max-height:85vh;overflow:auto;padding:24px;border-top:12px solid ${warna}`;
  const add = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    card.append(el);
    return el;
  };
  add("h2", judul).style.cssText = `margin:0 0 8px;color:${warna}`;
  baris.forEach(t => add("p", t));
  tombol.forEach(([label, aksi]) => {
    const b = add("button", label);
    b.style.cssText = "padding:8px 14px;margin-right:8px;cursor:pointer";
    b.onclick = () => { box.remove(); box = null; aksi?.(); };
  });
  box.append(card);
  document.documentElement.append(box);
  card.querySelector("button")?.focus();
}

function periksa(email, lanjut) {
  tampil("Memeriksa email…", ["Naive Bayes dan LLM sedang menganalisis."], "#3b5bdb");
  chrome.runtime.sendMessage(email, r => {
    const terus = lanjut ? [["Tetap buka", lanjut]] : [];
    if (!r || r.error)
      return tampil("Pemeriksaan gagal", ["Server tidak merespons. Jalankan app.py lalu coba lagi."], "#b26a00", [["Batal"], ...terus]);
    const baris = [
      `Skor akhir ${r.skor}% (Naive Bayes ${r.naive_bayes}%, LLM ${r.llm ? r.llm.skor + "%" : "tidak tersedia"})`,
      `Naive Bayes URL: ${r.url == null ? "tidak ada tautan" : r.url + "%"}`,
      `Pengirim: ${email.pengirim}`,
      ...(r.llm?.alasan || []).map(a => "• " + a),
      r.llm?.saran || ""
    ];
    if (r.status === "BLOKIR") tampil("Diblokir: terindikasi phishing", baris, "#c92a2a", [["Tutup"]]);
    else if (r.status === "WASPADA") tampil("Waspada", baris, "#b26a00", [["Batal"], ...terus]);
    else tampil("Email terlihat aman", baris, "#2b8a3e", lanjut ? [["Buka tautan", lanjut]] : [["Tutup"]]);
  });
}

function cegat(e, link) {
  const email = bacaEmail(link);
  if (!email) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  periksa(email, link && (() => window.open(link.href, "_blank", "noopener")));
}

const linkEmail = t => t.closest?.("div.a3s a[href]");

window.addEventListener("keydown", e => {
  if (e.key !== "Enter" || box?.contains(e.target)) return;
  if (box) { e.preventDefault(); e.stopImmediatePropagation(); return; }
  if (e.target.closest?.("input,textarea,button,[contenteditable=true],[role=button]")) return;
  cegat(e, linkEmail(e.target));
}, true);

for (const jenis of ["click", "auxclick"])
  window.addEventListener(jenis, e => {
    if (box?.contains(e.target)) return;
    const link = linkEmail(e.target);
    if (link) cegat(e, link);
  }, true);

// Pemindaian otomatis saat email dibuka
let terakhir = "";

function label(teks, warna) {
  document.getElementById("pg-label")?.remove();
  const el = document.createElement("div");
  el.id = "pg-label";
  el.textContent = teks;
  el.style.cssText = `position:fixed;right:16px;bottom:16px;z-index:2147483646;padding:10px 14px;background:${warna};color:#fff;font:14px Segoe UI,sans-serif;pointer-events:none`;
  document.documentElement.append(el);
}

function pindai() {
  const email = bacaEmail(null);
  if (!email) {
    terakhir = "";
    document.getElementById("pg-label")?.remove();
    return;
  }
  const kunci = email.pengirim + email.subjek + email.isi.slice(0, 200);
  if (kunci === terakhir || box) return;
  terakhir = kunci;
  label("PhishGuard memeriksa…", "#3b5bdb");
  chrome.runtime.sendMessage({ ...email, otomatis: true }, r => {
    if (kunci !== terakhir) return;
    if (!r || r.error) return label("PhishGuard: server tidak merespons", "#b26a00");
    if (r.status === "AMAN") return label(`PhishGuard: aman (${r.skor}%)`, "#2b8a3e");
    label(`PhishGuard: ${r.status} (${r.skor}%)`, r.status === "BLOKIR" ? "#c92a2a" : "#b26a00");
    if (!box)
      tampil(r.status === "BLOKIR" ? "Peringatan: email phishing" : "Waspada",
        [`Skor ${r.skor}%. Jangan klik tautan atau kirim data apa pun.`,
          ...(r.llm?.alasan || []).map(a => "• " + a), r.llm?.saran || ""],
        r.status === "BLOKIR" ? "#c92a2a" : "#b26a00", [["Mengerti"]]);
  });
}

// Gmail terus mengubah DOM, jadi dicek berkala
console.log("PhishGuard: pemindai otomatis aktif");
setInterval(pindai, 1500);