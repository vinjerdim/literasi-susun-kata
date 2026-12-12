# Susun Kata

Permainan *word building* untuk mata pelajaran Bahasa Indonesia. Murid membentuk kata
sebanyak-banyaknya dari huruf-huruf satu **kata awal** (misalnya `LITERASI` → `SARI`,
`TALI`, `SETIA`, `RASA` …) sebelum waktu habis.

## Cara menjalankan

Tidak perlu instalasi atau internet (kecuali untuk huruf/font). Cukup buka `index.html`
di peramban (Chrome, Edge, Firefox, Safari), atau taruh di server web statis apa pun.

### GitHub Pages

Game ini situs statis tanpa proses build, jadi siap untuk GitHub Pages. Di repositori,
buka **Settings → Pages**, lalu pilih salah satu:

- **Source: GitHub Actions** (disarankan) — workflow `.github/workflows/pages.yml`
  otomatis memublikasikan game setiap ada push ke branch utama (default). Bisa juga
  dijalankan manual dari tab **Actions → Deploy ke GitHub Pages → Run workflow**.
- **Source: Deploy from a branch** — pilih branch utama dan folder `/ (root)`.
  File `.nojekyll` sudah disertakan agar berkas disajikan apa adanya.

Game akan tersedia di `https://<nama-pengguna>.github.io/<nama-repo>/`.

## Fitur

| Kriteria | Di dalam game |
| --- | --- |
| Word building | Ketuk ubin huruf atau ketik dengan papan ketik untuk menyusun kata |
| Jumlah pemain 1, 2, atau 4 | Pilih di *Pengaturan guru*; nama pemain bisa diganti |
| Batas waktu diatur guru | 1, 2, 3, 5 menit, atau atur sendiri (15 detik – 30 menit); ada tombol jeda & akhiri |
| Satu kata awal | 12 saran kata (LITERASI, PERPUSTAKAAN, NUSANTARA, …), tombol *kata acak*, atau ketik sendiri |
| Kata dari huruf kata awal | Setiap huruf hanya dipakai sebanyak kemunculannya di kata awal (opsi: boleh berulang) |
| Minimal 2 huruf | Bawaan 2 huruf; guru bisa menaikkan menjadi 3 atau 4 |
| Kata bahasa Indonesia | Dicek otomatis ke ±70.000 lema KBBI; kata di luar daftar dapat **disetujui guru** di layar hasil |

**Cara bermain untuk 2 atau 4 pemain**

- *Bergiliran* — pemain bermain satu per satu dengan kata awal yang sama, masing-masing
  mendapat waktu penuh. Cocok untuk satu laptop/proyektor.
- *Bersamaan* — layar dibagi 2 atau 4 dan waktu berjalan bersamaan. Cocok untuk layar
  sentuh atau papan interaktif. Dengan papan ketik, ketuk panel pemain dulu sebelum mengetik.

**Skor**: setiap kata yang diterima bernilai poin sebanyak jumlah hurufnya. Kata awal itu
sendiri tidak dihitung.

**Layar hasil** menampilkan peringkat, daftar kata tiap pemain, kata yang perlu ditinjau
guru, dan semua kata KBBI yang sebenarnya bisa dibentuk (dikelompokkan menurut panjang)
untuk bahan diskusi kelas.

**Pintasan papan ketik**: huruf = tambah huruf, `Enter` = kirim, `Backspace` = hapus,
`Esc` = ulang, `Spasi` = acak ubin.

## Kamus

`js/kamus.js` dibuat dari daftar lema KBBI di
[damzaky/kumpulan-kata-bahasa-indonesia-KBBI](https://github.com/damzaky/kumpulan-kata-bahasa-indonesia-KBBI)
dengan `tools/build_kamus.py`. Singkatan (mis. *kg*, *cm*, *apbn*) dan lambang kimia
dibuang dengan aturan sederhana yang dijelaskan di skrip tersebut. Karena KBBI memuat
banyak kata daerah dan istilah teknis, beberapa kata yang jarang dipakai juga diterima.

Membuat ulang kamus:

```bash
curl -LO https://raw.githubusercontent.com/damzaky/kumpulan-kata-bahasa-indonesia-KBBI/master/list_1.0.0.txt
python3 tools/build_kamus.py list_1.0.0.txt
```

## Struktur

```
index.html          halaman game (pengaturan, permainan, giliran, hasil)
css/style.css       tampilan
js/game.js          logika permainan
js/kamus.js         daftar kata KBBI (dibuat otomatis)
tools/build_kamus.py
.github/workflows/pages.yml   publikasi otomatis ke GitHub Pages
.nojekyll           agar GitHub Pages tidak memproses berkas dengan Jekyll
```
