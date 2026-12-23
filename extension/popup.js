const $ = id => document.getElementById(id);
$("contoh").onclick = () => {
  $("pengirim").value = "admin@undian-shopee.top";
  $("subjek").value = "Selamat! Anda pemenang undian";
  $("isi").value = "Klaim hadiah Rp50.000.000 sekarang. Klik http://undian-shopee.top/klaim dan isi data rekening serta OTP Anda.";
};
const cek = () => {
  $("hasil").textContent = "Menganalisis…";
  const data = { pengirim: $("pengirim").value, subjek: $("subjek").value, isi: $("isi").value };
  chrome.runtime.sendMessage(data, r => {
    if (!r || r.error) return ($("hasil").textContent = "Gagal. Pastikan app.py sedang jalan.");
    $("hasil").style.borderColor = { BLOKIR: "#c92a2a", WASPADA: "#b26a00", AMAN: "#2b8a3e" }[r.status];
    $("hasil").textContent = [`${r.status} (${r.skor}%)`, `Naive Bayes: ${r.naive_bayes}%`, `URL: ${r.url == null ? "tidak ada" : r.url + "%"}`,
      r.llm ? `LLM: ${r.llm.skor}%\n- ${[].concat(r.llm.alasan).join("\n- ")}\n${r.llm.saran}` : "LLM tidak tersedia"].join("\n");
  });
};
$("cek").onclick = cek;
for (const id of ["pengirim", "subjek"]) $(id).onkeydown = e => { if (e.key === "Enter") cek(); };
