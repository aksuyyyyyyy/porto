# CV Aksama Widi Nugraha (Vite)

## Jalankan
```
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil siap upload di folder dist/ (bisa ke Netlify, Vercel, atau GitHub Pages)
```

## Cara mengisi
Semua isi CV ada di satu file: `src/cv.js`.
- `PROFILE` : nama, kampus, prodi, angkatan, kota, tentang, kontak
- `WORKS` : daftar karya. Kolom `result` diisi hasil lomba (misal "Juara 2" atau "Finalis")
- `SKILLS` dan `MARQUEE` : keahlian dan teks berjalan

Kolom yang masih kosong ('') tampil sebagai kotak putus-putus bertuliskan "isi di cv.js".
Angka statistik dihitung otomatis dari `WORKS`.

## Halaman
- `index.html` : CV utama (profil, karya pilihan, jejak lomba, keahlian, kontak)
- `karya.html` : semua karya dengan pencarian dan saringan kategori

## Animasi
- `src/modules/badges.js` : kartu lanyard dengan fisika tali (bisa diseret, dilempar, dibalik dengan tombol ↻ atau klik dua kali)
- `src/main.js` : intro, nama per huruf, peran yang berganti, statistik, carousel, panel horizontal, keahlian, footer
- `src/shared.js` : kursor berlabel, cahaya yang ikut kursor, transisi antarhalaman, huruf footer yang naik ikut kursor
- `src/karya.js` : indikator saringan yang meluncur dan kartu yang membesar jadi panel detail
- `src/modules/fx.js` : aurora, grain film, jejak es di belakang kursor, jam lokal, label yang "terdekode", garis aktif di nav
- `src/modules/sky.js` : peta rasi bintang keahlian, dibangun otomatis dari `SKILLS` di `cv.js`
- `src/modules/hero3d.js` : klik area hero untuk gelombang kejut, kristal berputar, dan salju tertiup
- `src/enhance.css` : semua gaya tambahan (HUD hero, statistik, linimasa, rasi bintang, footer pegunungan)

`coords` dan `timezone` di `cv.js` dipakai untuk koordinat dan jam di pojok hero.
