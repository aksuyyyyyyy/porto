// ============================================================
//  ISI CV DI SINI. Kolom berisi '' tampil sebagai kotak kosong
//  bertanda "isi di cv.js", jadi gampang ketahuan mana yang belum diisi.
// ============================================================

export const PROFILE = {
  name: 'Aksama Widi Nugraha',
  short: 'Aksa',
  avatar: './aksa-wajah.jpg',   // foto kecil di kartu pass (kosongkan '' untuk inisial)
  roles: ['Pengembang AI & Web', 'Desain Kreatif & Motion', 'Organisasi & Logistik'],
  intro: 'Mahasiswa Teknik Komputer Telkom University yang mengembangkan proyek AI dan web, aktif di organisasi kampus, serta berkompetisi di bidang teknologi dan fintech.',
  campus: 'Telkom University',
  program: 'S1 Teknik Komputer (GPA 3.17)',
  yearIn: '2026',
  city: 'Depok, Jawa Barat',
  coords: '6.40°S · 106.82°E',   // koordinat kota, tampil di pojok hero
  timezone: 'Asia/Jakarta',      // untuk jam di hero dan footer
  about: 'Mahasiswa Teknik Komputer dengan pengalaman di pengembangan AI, kolaborasi proyek, dan organisasi acara. Berpengalaman mengerjakan proyek berbasis teknologi seperti sistem verifikasi QRIS berbasis AI, serta menangani dokumentasi, logistik, dan administrasi kegiatan.',
  lookingFor: 'kolaborasi proyek AI, pengembangan web, dan kesempatan magang',
  contact: {
    email: 'aksamawidi@gmail.com',
    phone: '+6281216363405',
    linkedin: 'https://www.linkedin.com/in/aksama-nugraha-2802ab326/',     // url lengkap
    github: 'https://github.com/aksuyyyyyyy',       // url lengkap
    instagram: 'https://www.instagram.com/aksawest/',     // url lengkap
    // teks yang tampil untuk link (kosongkan = otomatis dari url)
    labels: {
      linkedin: 'Aksama Nugraha',
      github: '@aksuyyyyyyy',
      instagram: '@aksawest'
    }
  }
}

// kind = gaya gambar sampul (peaks, tower, sea, city, isles, dunes, cave, keep)
// result = hasil lomba atau status akhir; '' tampil sebagai kotak kosong
export const WORKS = [
  { id: 'laqris', name: 'LaQris', cat: 'AI & Web', year: 2026, kind: 'cave', img: './laqris-logo.jpg', c: ['#7fe6e0', '#1b3d4f', '#0b1a22'],
    event: 'Proyek Pribadi (Private) · Agu 2026 – Sekarang',
    d: 'Lapisan keamanan pra-pembayaran (pre-payment security layer) berbasis AI untuk mencegah penipuan stiker QRIS palsu. Memadukan YOLO OBB dan TrOCR untuk membaca identitas fisik stiker lalu mencocokkannya dengan payload digital EMVCo/CRC, serta IndoBERT (NLP) untuk menganalisis ulasan pengguna dan menentukan keputusan risiko merchant (ALLOW, WARN, atau BLOCK) dengan latensi ~0,53 detik.',
    tools: ['Python', 'PyTorch', 'YOLO OBB', 'TrOCR', 'IndoBERT (NLP)', 'FastAPI', 'EMVCo & Risk Engine'], result: 'Aktif dikembangkan' },
  { id: 'kas-rw', name: 'Kas RW', cat: 'Web', year: 2026, kind: 'city', c: ['#9fe8ff', '#1e7fa8', '#0d2236'],
    event: 'Aplikasi Keuangan RW · Feb 2026 – Jun 2026',
    d: 'Aplikasi manajemen keuangan berbasis web untuk RW (Rukun Warga) guna mencatat pemasukan, pengeluaran, mengelola saldo, dan memantau laporan keuangan secara transparan.',
    tools: ['Python', 'SQL'], result: 'Selesai' },
  { id: 'hacknusa-2026', name: 'HackNusa 2026', cat: 'Lomba', year: 2026, kind: 'keep', img: './hacknusa-2026.jpg', imgFit: 'cover', c: ['#ffe7a6', '#b8862b', '#3a2a0d'],
    event: 'Telkom University X Kaspersky · Okt 2026',
    d: 'Berpartisipasi dalam HackNusa 2026 dengan mengembangkan ide produk yang berfokus pada Secure Digital Payments & Fintech.',
    tools: ['Fintech', 'Secure Digital Payments', 'Product Ideation'], result: 'Juara 2 (2nd Place)' },
  { id: 'overclock', name: 'Overclock · Layout & Design', cat: 'Organisasi', year: 2026, kind: 'dunes', c: ['#ffe0a3', '#e0873b', '#8a4a1d'],
    event: 'Staff of Layout and Design · Jun 2026 – Sekarang',
    d: 'Membuat properti dan dekorasi acara serta merancang tata letak (layout) properti untuk kebutuhan event.',
    tools: ['Layout Design', 'Dekorasi & Properti'], result: 'Aktif' },
  { id: 'centurion', name: 'Centurion · Logistic', cat: 'Organisasi', year: 2026, kind: 'peaks', c: ['#bfe9ff', '#4a8fc2', '#e9f7ff'],
    event: 'Staff of Logistic · Mar 2026 – Mei 2026',
    d: 'Mengumpulkan informasi kebutuhan perlengkapan tiap divisi olahraga serta melakukan pengadaan dan distribusi perlengkapan ke seluruh divisi.',
    tools: ['Manajemen Logistik', 'Pengadaan & Distribusi'], result: 'Selesai' },
  { id: 'prada', name: 'PRADA · Worshipper Services', cat: 'Organisasi', year: 2026, kind: 'isles', c: ['#d7f1ff', '#6fb6e8', '#79c36f'],
    event: 'Staff of Worshipper Services · Feb 2026 – Mar 2026',
    d: 'Merancang konsep dan menyelenggarakan acara buka bersama serta mengelola konsumsi, termasuk takjil dan nasi kotak.',
    tools: ['Event Organizing', 'Manajemen Konsumsi'], result: 'Selesai' }
]

export const SKILLS = {
  tech: [
    ['</>', 'Programming (Basic)', 'Python, SQL'],
    ['◈', 'Web Development', 'HTML, CSS, JavaScript'],
    ['✦', 'AI Development', 'YOLO, TrOCR, IndoBERT, PyTorch, FastAPI'],
    ['◎', 'Tools & Collaboration', 'Dokumentasi proyek, manajemen data, dan kolaborasi tim']
  ],
  write: [
    ['✎', 'Creative Design (Intermediate)', 'Adobe Photoshop, Canva'],
    ['▶', 'Motion Graph (Intermediate)', 'Adobe After Effects'],
    ['文', 'Languages', 'English: B2 (Upper-Intermediate)']
  ]
}

export const MARQUEE = ['AI Development', 'Python', 'SQL', 'HTML / CSS / JS', 'LaQris', 'Kas RW', 'HackNusa 2026', 'Photoshop', 'After Effects', 'Canva']
