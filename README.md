# TAMENG · Prototipe

**TAMENG (Tanggap Lindungi Generasi Muda)** adalah konsep sistem keamanan digital berlapis untuk anak yang melengkapi PP 17/2025 (PP TUNAS, Kemkomdigi) dan layanan SAPA 129 (Kemen PPPA). Repo ini berisi prototipe web yang bisa diklik.

> Konsep usulan, bukan layanan resmi pemerintah. Semua data operasional (orang tua, anak, gawai, laporan, platform) adalah **data ilustrasi**. Nama platform fiktif.

## Isi prototipe

Satu laporan bergerak melewati tiga peran yang berbagi satu catatan:

| Peran | Yang bisa dicoba | Langkah |
| --- | --- | --- |
| Aplikasi orang tua (HP) | Lencana Usia (platform hanya menerima usia, nama dan NIK dicoret), Mode Anak di gawai bersama, kirim laporan, pantau status | T, A, M, E |
| SAPA 129 | Antrean laporan diurutkan menurut urgensi, saring dan urutkan, teruskan ke platform, tandai selesai | M, E, N |
| Kemkomdigi | Rapor kepatuhan PP TUNAS per platform, jumlah laporan dan urgensi, teguran, matriks jenis kejadian | G |
| Tentang & Data | Enam langkah T-A-M-E-N-G, zona K-means 38 provinsi (BPS Susenas 2025), angka kunci dan sumbernya | |

Saat pertama dibuka, tur sorotan 12 langkah menjelaskan tiap bagian mengikuti urutan T-A-M-E-N-G; tombol **Panduan** di bilah atas mengulangnya. Tanda (i) di samping angka menjelaskan apa angka itu, cara hitungnya, sumber, dan artinya.

Laporan yang sedang ditelusuri diberi warna oranye yang sama di ketiga peran. Data tersimpan di `localStorage` peramban; tombol **Atur ulang demo** di tab Tentang & Data mengembalikannya ke kondisi awal. Dua jendela yang dibuka bersamaan akan saling sinkron.

## Menjalankan

```bash
npm install
npm run dev
```

Build produksi (`npm run build`) memakai path aset relatif, jadi hasilnya bisa disajikan di root domain (misalnya Vercel) maupun di sub-path GitHub Pages `/Tameng/`. Workflow `.github/workflows/deploy.yml` membangun dan menerbitkan setiap push ke `main`.

## Data

`src/data/seed.json` dibuat dari spreadsheet data prototipe tim dengan:

```bash
python scripts/xlsx_to_seed.py "<path ke Data Prototipe TAMENG.xlsx>"
```

Aturan urgensi mengikuti sheet Kategori: konten eksplisit/seksual, grooming, dan ajakan judi online bernilai **Urgen** dan diteruskan ke SAPA 129; status platform: di bawah 50% kritis, 50–79% waspada, 80% ke atas baik.
