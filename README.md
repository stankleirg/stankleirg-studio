# Stankleirg Studio

Satu repository untuk produksi animasi 2D multi-episode. Karakter bisa dipakai ulang; cerita, timing, dan aset khusus dipisahkan per episode.
Semua video dirender tanpa logo atau watermark brand, sesuai preferensi pengguna.

## Isi proyek

```
episodes/
  index.json                         # daftar episode dan statusnya
  001-panggilan-dari-dapur/
    episode.json                     # sumber tunggal timing, dialog, shot, aset
    vo-clean.txt                     # teks untuk generator VO
    script-lock.txt                  # timing 11 segmen, lock v1.0
    subtitles.srt
  002-atap-kontrakan/                # cerita atap, VO cowok/cewek, 34,5 detik
  003-kamar-kos-kosong/brief.md        # rencana, belum siap render
public/
  branding/                          # arsip aset logo; tidak ditampilkan dalam video
  characters/alya/                   # sprite dan konsep bersama
  episodes/001-panggilan-dari-dapur/  # background, sound design khusus
src/templates/                       # implementasi adegan yang bisa dipakai ulang
scripts/                             # validasi, ekspor naskah, render
outputs/                             # hasil lokal; tidak diunggah lewat Git
```

Episode `ready` berarti adegan siap untuk preview, bukan VO final sudah siap.
Episode 001 dan 002 siap render. Episode 003 masih rencana dan ditolak renderer.
Template tersedia: kitchen-call dan roof-steps.

## Render di GitHub

Buka **Actions → Render Stankleirg Studio → Run workflow**.

- `episode`: isi `002-atap-kontrakan` atau `001-panggilan-dari-dapur`.
- `mode`: `preview`, `final`, atau `still`.
- Download artifact `stankleirg-<episode>-<mode>` setelah run sukses.
- Push perubahan kode/aset ke main mengetes preview dan master episode 002 otomatis.

Preview: 720 × 1280. Final: 1080 × 1920. Pilot: 40 detik, 30 fps.
Final ditolak jika VO belum ada; tidak berpura-pura menghasilkan video final.

## Di Mac

```sh
npm ci
npm run episodes
npm run studio
npm run render:preview -- 001-panggilan-dari-dapur
npm run still -- 001-panggilan-dari-dapur
```

Hasil masuk `outputs/001-panggilan-dari-dapur/`, sehingga tidak menimpa episode lain.
Renderer menggunakan Chrome Headless Shell terpisah dari profil browser pribadi.
Sesi Codex Mac ini membatasi proses Chromium; alternatif lokal tersedia:

```sh
npm run still:native -- 001-panggilan-dari-dapur
npm run render:native -- 001-panggilan-dari-dapur
```

Renderer native kitchen-call menghasilkan preview tanpa VO.
Renderer native roof-steps menghasilkan master 1080p dengan VO dan SFX, memakai scene yang sama dengan Remotion. Menggunakan FFmpeg bundle Remotion di Mac arm64 atau FFmpeg di PATH
pada platform lain. Framing/shading bisa sedikit berbeda dari Remotion.

## Langkah VO untuk pilot

1. Baca `episodes/001-panggilan-dari-dapur/vo-clean.txt`.
2. Generate satu narator bahasa Indonesia, jelas dan natural, tanpa musik atau
   efek. Satu suara cukup untuk semua dialog. Sisakan jeda pendek antarparagraf;
   jangan bacakan nama speaker atau timestamp.
3. Kirim WAV atau MP3 ke chat. Kisaran pembacaan 30–36 detik hanya target awal;
   tidak perlu memaksa hasil tepat 40 detik.
4. Editor memotong audio menjadi 11 segmen, membersihkan jeda, lalu menaruhnya
   pada slot yang dikunci. Jika segmen terlalu panjang, perbaiki/rekam ulang
   segmen itu, bukan memotong ucapan otomatis.
5. Musik dan campuran suara dibahas setelah narasi cocok.

Cerita dan grid 40 detik dikunci v1.0 pada 3 Desember 2026. Kecocokan VO baru bisa
diverifikasi setelah audio tersedia. Kalimat terakhir disingkat menjadi
“Gagang pintu di belakangnya bergerak” agar muat slot 2,5 detik.

Audio siap pakai disimpan di `public/episodes/<id>/audio/vo-01.wav` sampai
`vo-11.wav` (atau MP3), opsional `music.mp3`. Renderer memeriksa kelengkapan dan
panjang setiap clip sebelum membuka browser. Track `vo.wav`/`vo.mp3` juga didukung
untuk audio yang sudah diselaraskan dengan timeline. Clip diutamakan bila lengkap.
Folder audio diabaikan Git secara default. Untuk render final di GitHub, editor
harus menyediakan audio berizin pada checkout CI; file lokal yang diabaikan Git
tidak otomatis tersedia di GitHub. Repository ini public.

## Menambah episode

1. Buat `episodes/<id>/episode.json` dan brief/naskahnya.
2. Taruh aset khusus di `public/episodes/<id>/`; referensikan aset bersama bila cocok.
3. Tambahkan entry ke `episodes/index.json`, status planned sampai adegan siap.
4. Bila memakai template baru, implementasikan di `src/templates/`, daftarkan pada
   `src/index.tsx` dan validasi template di `scripts/episodes.mjs`.
5. Set status ready, jalankan `npm run check` dan render dengan ID episode.
   Template kitchen-call otomatis mendapat komposisi dari konfigurasi ready.
6. `npm run script:export -- <id>` membuat teks VO, timing, dan SRT dari JSON yang sama.

Aset Alya, background, dan cutout logo dibuat melalui Imagegen bawaan berdasarkan
konsep yang disetujui. Aset logo disimpan sebagai arsip dan tidak ditampilkan dalam video. Sound design sementara disintesis lokal, tanpa sampel pihak
ketiga. Efek senandung belum termasuk; dibahas pada tahap audio final.

## VO pilot terpasang

Episode 001 sekarang memakai 11 clip VO dari audio yang dikirim pengguna.
Kecepatan bicara asli dipertahankan; potongan berada pada jeda dengan padding.
Clip terpilih disertakan dalam repo agar render GitHub bisa direproduksi;
rekaman sumber mentah dan model transkripsi tetap di luar repo.
Volume efek diturunkan ke 40% saat VO aktif.
Push dengan clip lengkap menghasilkan preview dan master 1080p dalam artifact.
Pilihan mode final manual juga tersedia.

`voice-alignment.json` menyimpan batas potongan dari sumber 31,164 detik.
`scripts/prepare-voice.mjs` membuat ulang clip dari sumber yang sama; batas
ini khusus rekaman tersebut, bukan pemotong otomatis untuk VO lain.
`scripts/mix-audio.py` membuat campuran review 40 detik dan laporan level/slot.

## Episode 002: Langkah di Atap Kontrakan

Cerita fiksi horor keseharian, 34,5 detik / 30 fps / 1080 × 1920.
VO dua pembicara dari pengguna, 29,77 detik, kecepatan asli dipertahankan.
Ending memberi ruang untuk tiga ketukan pintu dan fade-out. Tanpa logo.
Keterangan fiksi dicantumkan di caption platform.

```sh
npm run check
npm run render:final -- 002-atap-kontrakan
# Alternatif lokal Mac tanpa Chromium:
python3 scripts/mix-audio.py 002-atap-kontrakan
npm run render:native -- 002-atap-kontrakan
```

Aset background dan sprite Raka dibuat melalui Imagegen bawaan, spesifikasi di
`episodes/002-atap-kontrakan/asset-prompts.txt`. SFX v2 memakai rekaman langkah dan ketukan CC0 dari Joseph SARDIN / BigSoundBank,
diolah oleh `scripts/make-roof-sound.py`. Sumber, lisensi, dan rentang potongan
ada di `episodes/002-atap-kontrakan/sound-sources.json`. File VO yang dipakai renderer disertakan khusus;
rekaman sumber mentah tetap lokal.
