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

## Interaksi & mobile (pembaruan Des 2026)
- `src/mobile.css` : lapisan baru untuk semua halaman. Kilau es di judul, tombol utama yang "bernapas", riak saat diketuk, sorotan yang mengikuti jari/kursor, dock navigasi bawah di HP, tombol kembali ke atas dengan cincin progres, dan perbaikan tata letak untuk HP kecil (320px), HP landscape, tablet, notch/safe-area iPhone.
- `src/modules/interact.js` : dock, cincin ke atas, riak, sorotan, efek tekan, geser (swipe), dan efek miring HP (gyro, Android) untuk kristal 3D di hero.
- Carousel karya: ketuk kartu samping untuk memilih, lempar (flick) untuk pindah cepat, berputar otomatis tiap 5 detik saat terlihat (berhenti saat disentuh/diarahkan kursor), dan tautan "Detail lengkap" ke `karya.html#id`.
- Halaman karya: panel detail jadi bottom sheet di HP (tarik ke bawah untuk menutup), geser kiri/kanan atau tombol Sebelumnya/Berikutnya untuk pindah karya, dan `karya.html#id` langsung membuka karya itu.
- Kartu lanyard: di HP, geser vertikal tetap menggulir halaman; seret ke samping untuk mengayun kartu.
Tidak ada dependensi baru, jadi `node_modules` yang lama tetap bisa dipakai.
