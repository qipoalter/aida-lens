# Long Tail CoinGecko — Konsep Agent

Track: AI Agents with CoinGecko Data (Superteam Earn)
Listing: https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
Deadline submit: 15 Des 2026 23:59 UTC = 16 Des 2026 06:59 WIB. Target internal: submit 15 Des malam WIB.
Klaim API Analyst gratis: form https://tally.so/r/4arjxO sebelum 12 Des 23:59 UTC = 13 Des 06:59 WIB. Form meminta profil Earn user — user isi sendiri, API key dikirim ke email user, jangan kirim API key di chat; simpan di .env lokal / Secure Vault.
Hadiah USDC: juara 1 $3.000, 2 $2.000, 3 $1.250 (+ plan API). Juara 4-5 hanya plan API.

## Nama proyek
**AIDA Lens — Solana Long-Tail Due-Diligence Agent**

Tagline: "Paste a Solana token. Get a sourced risk memo in 30 seconds — every number traceable, nothing invented."

## Masalah
Token long-tail Solana lahir tiap menit. Trader/builder pemula tidak bisa membedakan token sehat vs jebakan likuiditas/holder terkonsentrasi, dan AI chatbot biasa mengarang angka. AIDA Lens menjawab dengan memo due-diligence yang seluruh angkanya berasal dari CoinGecko API dan diberi sumber + timestamp.

## Cara kerja (MVP 4 hari)
1. User memasukkan ticker atau alamat token Solana.
2. Agent mengambil data CoinGecko: harga & perubahan, market cap/FDV, volume, pool DEX terbesar (likuiditas, umur pool), holder concentration, token security flags, dan token sejenis sebagai pembanding. Endpoint persis diverifikasi dari dokumentasi CoinGecko setelah API key diterima — jangan mengarang nama endpoint di kode/README.
3. Skor risiko deterministik (bukan tebakan LLM): likuiditas pool, rasio volume/liquidity, konsentrasi top holder, umur token, volatilitas 24 jam. Setiap faktor ditampilkan dengan nilai mentah dan ambangnya, jadi juri bisa mengaudit.
4. Output memo satu halaman: verdict Hijau/Kuning/Merah, 5 angka kunci dengan sumber, red flags, pembanding sejenis, dan "apa yang harus dicek manual sebelum beli". Export Markdown.
5. Mode watchlist: simpan token, agent cek ulang berkala dan tandai perubahan skor (fitur bonus kalau waktu cukup).

## Kenapa ini menang
- Grounded: sesuai lens track ini — agent bertindak andal sendiri dan jawabannya berdasar data, bukan karangan.
- Solana nyata: data onchain token/pool jaringan Solana adalah inti produk, bukan tempelan.
- Aman & gratis: read-only, tidak menyentuh dana, tidak butuh wallet/funding. Bukan nasihat keuangan; memo menyatakan risiko, bukan rekomendasi beli.
- Demo 3 menit gampang: token sehat vs token jebakan, berdampingan.

## Stack
- Node.js (sesuai skill profil) untuk agent + API client, UI web sederhana satu halaman.
- CoinGecko API (REST) sebagai satu-satunya sumber angka; atribusi CoinGecko di UI dan memo.
- Repo GitHub publik, README: setup, .env.example (tanpa key asli), "How CoinGecko API is used", "How Solana is used", 2-4 screenshot.
- Demo video maks 3 menit (YouTube/Loom/X).

## Timeline
- 11 Des: user klaim API key lewat form; konsep + skeleton repo disiapkan.
- 12-13 Des: client API + skor risiko + memo generator; uji dengan token Solana nyata.
- 14 Des: UI, screenshot, README, rekam demo.
- 15 Des: polish, submit di Superteam Earn malam WIB (jangan tunggu 16 Des 06:59 WIB).

## Aturan yang tidak boleh dilanggar
- Jangan commit/publish API key. Jangan fabrikasi hasil/screenshot.
- Satu proyek satu track. Proyek dibangun selama hackathon (mulai 11 Des).
- Jangan klaim akurasi prediksi harga; ini alat due-diligence, bukan sinyal trading.
- Submit hanya setelah user menyetujui karya final; submit memakai 1 dari 3 credit Earn.
