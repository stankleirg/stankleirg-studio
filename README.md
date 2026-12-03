# Stankleirg Studio — Panggilan dari Dapur

Pilot animasi 2D orisinal, vertikal 9:16, 40 detik, 30 fps.
Desain Alya mengacu pada konsep yang disetujui. Preview memakai pergantian pose,
kedipan, gerak napas, kamera, bayangan, insert telepon, dan efek suara sementara.
Ini animasi cutout terbatas; belum memakai rig anggota tubuh atau lip-sync.

## Di Mac

```sh
npm ci
npm run studio
```

Studio menampilkan komposisi `PanggilanDariDapur`. Untuk render:

```sh
npm run render:preview
```

Preview menghasilkan MP4 720 × 1280 di `outputs/`.
Renderer memakai Chrome Headless Shell khusus, terpisah dari browser/profil
pribadi. Remotion mengunduhnya saat diperlukan. Rendering pertama memerlukan internet.

Di sesi Codex ini peluncuran Chromium ditolak sandbox macOS dan permintaan
eskalasi juga ditolak kebijakan sesi. Preview yang disertakan dibuat lewat
renderer SVG/raster alternatif: `npm run render:native`. Renderer ini memakai
aset dan cue yang sama; framing, pintu, serta shading dapat sedikit berbeda
dari versi Remotion. Tidak memerlukan proses browser. Untuk Linux sediakan
FFmpeg di PATH; untuk Mac memakai FFmpeg bundel Remotion.

## Menambahkan VO dan musik

1. Kunci naskah dan timing bersama sebelum generate VO final.
2. Letakkan VO di `public/vo.wav` atau `public/vo.mp3` (WAV didahulukan).
3. Opsional: letakkan musik berizin di `public/music.mp3`.
4. Sesuaikan waktu cue di `src/KitchenCall.tsx` dengan audio sebenarnya.
5. Jalankan `npm run render:final` untuk MP4 1080 × 1920 tanpa label preview.

VO diputar dari awal dan belum otomatis diselaraskan atau dipercepat.
Durasi komposisi saat ini tetap 40 detik: audio lebih panjang akan terpotong,
jadi sesuaikan timeline dahulu. Teks dialog adalah draft subtitle/narasi,
bukan suara yang sudah direkam. Musik latar diatur pada volume 12%; periksa
campuran akhir memakai headphone dan speaker ponsel.

## GitHub

Workflow `.github/workflows/render.yml` berjalan saat perubahan kode/aset
dikirim ke `main`, atau secara manual lewat Actions → Render pilot
Stankleirg → Run workflow. Hasilnya muncul sebagai artifact MP4 dan frame PNG. Periksa kuota
Actions akun sebelum merender rutin. File VO/musik diabaikan Git agar tidak
terunggah tanpa sengaja; workflow awal hanya merender preview tanpa VO.

## Aset dan file

Revisi branding v3: logo lengkap beserta wordmark bawaannya, background
transparan, ukuran diperkecil, opacity 70%, tanpa teks brand tambahan.
Background logo dihapus memakai Imagegen bawaan, sumber tetap disimpan.
Renderer native menyimpan revisi sebagai `outputs/panggilan-dari-dapur-preview-v3.mp4`.

- `public/assets/kitchen.png`: latar kosong, dibuat dengan Imagegen.
- `public/assets/alya-sprites.png`: tiga pose Alya, alpha transparan, Imagegen.
- `public/assets/alya-concept.png`: konsep yang disetujui.
- `public/assets/sound-design.wav`: efek sementara orisinal hasil sintesis lokal.
- `src/KitchenCall.tsx`: adegan, cue, tata letak, dan gerakan.
- `outputs/naskah-pilot.txt`: draft cerita dan catatan VO.

Prompt aset: latar rumah Indonesia 2D teal–amber yang konsisten dengan konsep
Alya, dapur di kanan tanpa tokoh; sprite sheet transparan berisi tiga pose Alya
identik (mendengarkan telepon, berkedip, curiga). Model diproduksi melalui tool
Imagegen bawaan, bukan CLI. Aset raster telah disalin ke proyek ini.

Untuk episode berikutnya, buat komposisi terpisah; jangan menimpa episode ini.
