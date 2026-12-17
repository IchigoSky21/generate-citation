<h1 align="center">Generator Sitasi</h1>

<p align="center">
  <b>Pembuat sitasi IEEE dan APA yang berjalan sepenuhnya di browser.</b><br>
  Isi manual, atau ambil metadata dari judul, DOI, dan file PDF. Lalu kelola daftar pustakamu dan ekspor ke BibTeX. Tanpa akun, tanpa server.
</p>

<p align="center">
  <a href="https://generate-sitation-app.vercel.app/"><img alt="Coba sekarang" src="https://img.shields.io/badge/Coba%20sekarang-generate--sitation--app.vercel.app-1f3a5f?style=for-the-badge"></a>
</p>

<p align="center">
  <img alt="Gaya sitasi: IEEE dan APA 7" src="https://img.shields.io/badge/gaya-IEEE%20%7C%20APA%207-1f3a5f?style=flat-square">
  <img alt="Tanpa dependensi" src="https://img.shields.io/badge/dependensi-0-6b7686?style=flat-square">
  <img alt="Vanilla JS" src="https://img.shields.io/badge/vanilla-JS-c9952b?style=flat-square">
  <img alt="PWA bisa dipasang" src="https://img.shields.io/badge/PWA-bisa%20dipasang-3f5b3a?style=flat-square">
  <a href="LICENSE"><img alt="Lisensi: MIT" src="https://img.shields.io/badge/lisensi-MIT-2e6b4f?style=flat-square"></a>
</p>

<p align="center">
  <img src="docs/tampilan.png" alt="Tampilan Generator Sitasi dalam dua tema: Jurnal Ilmiah terang di kiri dan Hutan Kertas gelap di kanan. Keduanya menampilkan form tiga langkah, hasil sitasi IEEE, dan riwayat daftar pustaka" width="860">
</p>

---

## Apa ini?

Menyusun daftar pustaka dengan tangan itu lambat dan gampang salah. Urutan nama, tanda baca, huruf kapital, dan nomor `[n]` harus konsisten di puluhan entri. Generator Sitasi mengerjakan bagian yang membosankan itu: kamu memilih tipe sumber, mengisi data (atau membiarkannya terisi otomatis), lalu mendapat sitasi yang siap disalin ke naskah.

Semuanya berjalan di browser. Riwayat disimpan di perangkatmu sendiri, tidak ada akun, dan tidak ada server milik aplikasi ini.

## Cara memakai

1. Buka [aplikasinya](https://generate-sitation-app.vercel.app/) dan pilih **tipe sumber**: Jurnal, Buku, Konferensi, Website, atau Skripsi/Tesis.
2. **Opsional**: isi otomatis lewat pencarian judul, DOI, atau dengan menyeret file PDF. Langkah ini boleh dilewati kalau kamu lebih suka mengetik sendiri.
3. Periksa dan lengkapi isian. Pisahkan penulis dengan koma, `and`, `dan`, atau titik koma (dengan titik koma, boleh menulis `Smith, John; Doe, Jane`). Centang **Penulis adalah organisasi/lembaga** kalau penulisnya instansi, supaya namanya tidak diformat ulang.
4. Klik **Generate IEEE** atau **Generate APA**. Pintasan `Ctrl + Enter` (`Cmd + Enter` di Mac) membuat sitasi IEEE.
5. Salin hasilnya, atau kelola di **Riwayat Daftar Pustaka**: cari, urutkan (seret atau tombol naik/turun), **Salin Semua**, dan ekspor.

## Tipe sumber

| Tipe | Isian khusus |
|---|---|
| **Jurnal** | Nama jurnal, volume, issue, halaman, URL atau DOI |
| **Buku** | Penerbit, kota terbit, edisi |
| **Konferensi** | Nama konferensi atau prosiding, lokasi, halaman, URL atau DOI |
| **Website** | URL (wajib), tanggal akses, nama situs atau organisasi (opsional) |
| **Skripsi/Tesis** | Nama universitas, tingkat (Skripsi S1, Tesis S2, Disertasi S3), URL repository |

Kelima tipe didukung untuk IEEE dan APA. Pencarian judul memakai Google Books saat tipe **Buku** dipilih dan CrossRef untuk tipe lainnya. Pencarian lewat DOI selalu memakai CrossRef, dan tipe sumber otomatis menyesuaikan dengan jenis karya yang ditemukan (artikel jurnal, buku, makalah konferensi, atau disertasi).

## Fitur

- **Isi otomatis dari tiga arah**: kata kunci judul, DOI, atau file PDF. Untuk PDF, aplikasi mencari DOI di metadata dan tiga halaman pertama, lalu mengisi form dari DOI itu.
- **IEEE dan APA 7** untuk semua tipe sumber, dengan penomoran IEEE otomatis, banyak penulis, inisial otomatis (termasuk nama bertanda hubung dan partikel seperti "van der"), serta rentang halaman dengan tanda pisah en dash.
- **Mode penulis organisasi** untuk nama lembaga yang tidak boleh dipecah menjadi inisial.
- **Form tiga langkah dengan validasi inline**: kolom yang salah diberi garis merah dan pesan tepat di bawahnya, lalu halaman menggulir ke kolom pertama yang bermasalah.
- **Riwayat yang bisa dikelola**: cari secara langsung berdasarkan judul, penulis, atau tahun; **Salin Semua** dalam sekali klik; hapus satu per satu; atau ubah urutannya dengan seret-dan-lepas (desktop) atau tombol naik/turun (semua perangkat, termasuk layar sentuh dan keyboard).
- **Impor dan ekspor**: BibTeX, TXT, dan bundle JSON untuk berbagi riwayat dengan teman satu kelompok.
- **Dua skema warna, masing-masing terang dan gelap**: Jurnal Ilmiah (biru tua) dan Hutan Kertas (hijau zaitun). Tombol ikon di pojok kanan atas mengganti skema (pohon dan buku) dan mode (bulan dan matahari). Pilihannya diingat.
- **Bisa dipasang sebagai PWA** dan responsif untuk layar HP.
- **Tanpa dependensi dan tanpa build step.** Hanya HTML, CSS, dan JavaScript.

## Impor dan ekspor

| Format | Arah | Kegunaan |
|---|:---:|---|
| BibTeX (`.bib`) | Impor dan ekspor | Bertukar data dengan Zotero, Mendeley, atau LaTeX |
| Teks (`.txt`) | Ekspor | Daftar pustaka polos untuk ditempel ke dokumen |
| Bundle (`.json`) | Impor dan ekspor | Menyimpan atau menggabungkan riwayat. Saat diimpor, isinya digabung dengan riwayat yang ada |

## Cara kerja singkat

<details>
<summary><b>Isi otomatis</b></summary>

- **Judul atau kata kunci**: dikirim ke CrossRef (atau Google Books untuk tipe Buku). Hasilnya tampil sebagai daftar pilihan, dan memilih satu entri mengisi form.
- **DOI**: metadatanya diminta langsung dari CrossRef oleh browser, dengan batas waktu 10 detik.
- **PDF**: pdf.js dimuat saat pertama kali dipakai. File dibaca di browser dan tidak diunggah ke mana pun. DOI yang ditemukan langsung diproses seperti pencarian lewat DOI.
</details>

<details>
<summary><b>Penomoran IEEE</b></summary>

Nomor mengikuti urutan riwayat: entri paling bawah (yang terlama) menjadi `[1]`. Memindahkan entri (seret atau tombol naik/turun) atau menggabungkan bundle akan menghitung ulang semua nomor, termasuk `[n]` di dalam teks sitasi, sehingga hasil **Salin Semua** dan ekspor tetap sinkron.

Menghapus satu entri **tidak** menomori ulang entri lain, jadi bisa muncul celah (misalnya `[1]`, `[3]`). Pindahkan satu entri ke posisi mana pun untuk merapikan nomornya.
</details>

<details>
<summary><b>Penyimpanan dan privasi</b></summary>

Data disimpan di `localStorage` browser dengan empat kunci: `citation_history`, `ieee_counter`, `app_theme`, dan `app_theme_variant`. Menghapus data situs di browser berarti menghapus riwayat, jadi ekspor bundle secara berkala kalau riwayatnya penting.

Hanya fitur isi otomatis yang berhubungan dengan pihak luar. Kata kunci atau DOI yang kamu masukkan dikirim ke CrossRef atau Google Books agar pencarian bisa berjalan. Isian form lainnya tidak dikirim ke mana pun.
</details>

<details>
<summary><b>Offline dan PWA</b></summary>

`sw.js` adalah service worker *cache-first*. Ia menyimpan `index.html`, `style.css`, `app.js`, `manifest.json`, dan ikon aplikasi, sehingga aplikasi tetap terbuka dan bisa dipakai untuk mengetik sitasi tanpa internet.

Font, ikon antarmuka, dan pdf.js dimuat dari CDN. Setelah dimuat satu kali saat online, salinannya disimpan di cache terpisah (`sitasi-runtime-v1`) sehingga tampilan tetap utuh saat offline. Kunjungan pertama tetap perlu internet.

Yang selalu butuh internet: pencarian CrossRef dan Google Books, karena hasilnya sengaja tidak disimpan.
</details>

## Struktur proyek

```
├── index.html          # markup, metadata SEO, dan konten Pojok Literasi
├── style.css           # gaya, tema, dan komponen
├── app.js              # pembuat sitasi, API, riwayat, impor/ekspor, tema
├── sw.js               # service worker dan daftar cache
├── manifest.json       # metadata PWA
├── icon-192.svg        # ikon PWA
├── icon-512.svg        # ikon PWA
├── preview.png         # gambar Open Graph (1200x630) untuk pratinjau tautan
├── robots.txt          # aturan crawler
├── sitemap.xml         # peta situs
├── docs/
│   └── tampilan.png    # tangkapan layar untuk README ini
└── LICENSE
```

## Pengembangan

Tidak ada dependensi dan tidak ada build step. Cukup sajikan folder ini sebagai situs statis:

```bash
git clone https://github.com/IchigoSky21/generate-citation.git
cd generate-citation
python3 -m http.server 8000   # buka http://localhost:8000
```

> [!NOTE]
> Service worker tidak berjalan dari `file://`. Selalu buka lewat `http://localhost` atau layanan hosting.

> [!WARNING]
> Service worker memakai strategi cache-first. Setiap kali `index.html`, `style.css`, atau `app.js` diubah, naikkan nilai `CACHE_NAME` di `sw.js` (misalnya dari `v19` ke `v20`). Kalau lupa, pengunjung lama akan terus melihat versi lama dari cache.

> [!TIP]
> Mau menambah tipe sumber? Daftarkan labelnya di `sourceConfig`, tambahkan field-nya di `index.html`, lalu lengkapi `getRaw()`, `buildIEEE()`, dan `buildAPA()` di `app.js`. Untuk dukungan BibTeX, sesuaikan juga `bibtexEntryToRaw()`.

## Kontribusi

Menemukan format sitasi yang keliru, metadata yang salah terisi, atau punya ide fitur? [Buka issue](https://github.com/IchigoSky21/generate-citation/issues/new). Pull request juga sangat diterima.

## Catatan

- Ini pembuat sitasi, bukan manajer referensi lengkap. Hasilnya mengikuti aturan yang diimplementasikan di `app.js`, jadi cocokkan dengan pedoman kampus atau jurnal tujuanmu sebelum dikumpulkan.
- **Kapitalisasi judul memakai aturan sederhana.** Judul dijadikan gaya kalimat (huruf pertama kapital). Singkatan dan kata dengan huruf kapital di tengah (NLP, BERT, iPhone) dipertahankan, dan judul yang sudah bergaya kalimat dibiarkan apa adanya. Namun nama diri (kota, nama orang) di dalam judul bergaya Title Case tidak bisa dikenali dan akan jadi huruf kecil. Periksa sebelum menyalin.
- **Nama jurnal, penerbit, dan universitas dijadikan Title Case**, dengan singkatan (IEEE, ACM) dan kata sambung (of, and, dan, di) ditangani. Nama yang ditulis seluruhnya huruf kecil, seperti `ieee access`, tidak bisa ditebak singkatannya.
- Nama penulis diformat dengan asumsi urutan "Nama Depan Nama Belakang". Nama yang tidak mengikuti pola itu (nama tunggal, nama keluarga dua kata tanpa partikel seperti "van" atau "de") perlu dicek manual. Untuk lebih dari enam penulis, gaya IEEE ditulis `A. Penulis et al.`.
- Kualitas hasil isi otomatis bergantung pada data di CrossRef dan Google Books. Selalu periksa hasilnya.
- PDF hasil pindai (berupa gambar tanpa lapisan teks) tidak bisa dideteksi DOI-nya.
- Seret-dan-lepas di riwayat memakai fitur drag-and-drop bawaan browser, jadi hanya tersedia untuk mouse. Di layar sentuh gunakan tombol naik/turun.

## Layanan dan aset pihak ketiga

- [Crossref](https://www.crossref.org/) untuk metadata DOI dan pencarian karya ilmiah.
- [Google Books API](https://developers.google.com/books) untuk pencarian buku.
- [pdf.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) untuk membaca PDF, dimuat dari CDN saat dibutuhkan.
- [Boxicons](https://boxicons.com/) untuk ikon antarmuka.
- Font [Inter](https://fonts.google.com/specimen/Inter) dan [Lora](https://fonts.google.com/specimen/Lora), dimuat dari Google Fonts di bawah SIL Open Font License 1.1.

## Lisensi

**Kode**: [MIT](LICENSE) © 2026 IchigoSky21.
