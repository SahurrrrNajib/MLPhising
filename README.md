# PhishGuard

Alur: Enter/klik > extension menahan aksi > preprocessing > Layer 1 Naive Bayes > Layer 2 LLM > skor rata-rata > BLOKIR (>=60) / WASPADA (>=40) / AMAN.

## Jalankan (Windows, Python 3.11)
1. Install Ollama, lalu: `ollama pull qwen2.5:3b`
2. Di folder `backend`:
       py -3.11 -m venv venv
       venv\Scripts\activate
       pip install -r requirements.txt
       (taruh CEAS_08.csv di folder backend)
       (taruh Phising_Detection_Dataset.csv di folder backend)
       python train_url.py
       python train.py
       python app.py
3. Chrome > `chrome://extensions` > Developer mode > Load unpacked > pilih folder `extension`.
4. Tes di http://127.0.0.1:5000/demo atau lewat popup, lalu coba di Gmail (refresh dulu).

## Pakai LLM lain
Set `LLM_URL`, `LLM_MODEL`, `LLM_API_KEY` (endpoint kompatibel OpenAI) sebelum `python app.py`.
Catatan: dengan API cloud, isi email dikirim ke penyedia tersebut.

## Dataset
Kaggle: https://www.kaggle.com/datasets/naserabdullahalam/phishing-email-dataset
Download, ekstrak, ambil `CEAS_08.csv` (39.154 email). Lisensi CC BY-SA 4.0, cantumkan sumbernya di laporan.
`dataset_id.csv` = contoh buatan berbahasa Indonesia sebagai tambahan.

## Keterbatasan
- `Phising_Detection_Dataset.csv` berisi fitur URL saja. Modelnya lemah, jadi hanya bisa menaikkan status ke WASPADA. Cara hitung fitur di `url_fitur.py` adalah asumsi.
- Data Kaggle berbahasa Inggris dan label 1 mencakup spam juga. Akurasi uji tidak mewakili email Indonesia.
- Yang dicegat: klik tautan di isi email dan Enter saat email terbuka. Membuka email dari daftar inbox tidak diblokir.
- Selector Gmail (h2.hP, span.gD, div.a3s) bisa berubah sewaktu-waktu.
