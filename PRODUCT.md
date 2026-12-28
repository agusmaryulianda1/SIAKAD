# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Admin dan Kepala Jurusan Teknik Audio Video SMK Negeri 1 Lembah Melintang mengelola data akademik, guru, siswa, kelas, mata pelajaran, jadwal, dan absensi.

## Product Purpose

SIAKAD TAV memusatkan pengelolaan informasi akademik Jurusan TAV. Keberhasilan berarti data master dan transaksi pembelajaran dapat dikelola dengan jelas, konsisten, dan aman tanpa menghilangkan riwayat.

## Operating Context

Aplikasi web panel Admin dipakai untuk pekerjaan operasional sekolah. Data frontend saat ini bersifat dummy; backend Express.js dan MySQL direncanakan.

## Capabilities and Constraints

React, Vite, JavaScript JSX, Tailwind CSS, React Router DOM, Lucide React, dan React state. Mata pelajaran memisahkan master dari penugasan kelas, guru, semester, tahun ajaran, dan jadwal. Jadwal kelas maupun guru tidak boleh bertabrakan. Jangan membuat menu jadwal terpisah.

## Brand Commitments

Nama SIAKAD TAV dan identitas SMK Negeri 1 Lembah Melintang harus dipertahankan. Identitas visual utama memakai navy blue, navy gelap, biru muda, latar terang, dan card putih.

## Evidence on Hand

Data dummy guru, siswa, dan kelas tersedia di `src/data`. Logo sekolah dan TAV tersedia di `public/images`. Tidak ada bukti atau klaim eksternal untuk ditambahkan.

## Product Principles

- Pisahkan data master dari riwayat dan transaksi.
- Gunakan satu sumber data untuk relasi antarf fitur.
- Cegah perubahan berisiko dengan validasi dan konfirmasi yang jelas.
- Pertahankan fungsi pada layar kecil dan navigasi keyboard.
- Siapkan struktur data agar mudah dipetakan ke Express.js dan MySQL.

## Accessibility & Inclusion

Form harus memiliki label dan pesan kesalahan, kontrol harus dapat dipakai lewat keyboard, serta target sentuh dan kontras harus jelas.
