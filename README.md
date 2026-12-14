# AznixRemotion — Code to Video Generator 🎥💻

Aplikasi web modern berbasis **Next.js**, **Tailwind CSS**, dan **Remotion** untuk mengubah potongan kode (code snippet) menjadi animasi video motion graphics yang estetik dan siap pakai untuk YouTube, Shorts, TikTok, Instagram Reels, dan presentasi.

---

## ✨ Fitur Utama

- ⚡ **Interactive Code Editor & Presets**: Dilengkapi preset kode (React useDebounce, Python QuickSort, Express API, Rust Fibonacci) atau paste kode sendiri.
- 🎨 **Multi-Language Syntax Highlighting**: Mendukung TypeScript, JavaScript, Python, Rust, Go, C++, CSS, JSON, Bash, dll.
- 🪄 **Dynamic Typing & Cursor Animation**: Animasi ketik karakter demi karakter yang halus dengan spring physics dan kursor berkedip.
- 🖥️ **macOS Window Mockup**: Frame window modern dengan traffic light buttons, glowing drop shadow, dan frosted glass effect.
- 🌌 **Animated Background Mesh**: Gradient mesh dan glowing orbs dinamis dengan pergerakan halus (idle breathing micro-motion).
- 📐 **Rasio Video Fleksibel**:
  - `16:9` (1920x1080) — YouTube & presentasi desktop
  - `9:16` (1080x1920) — TikTok, Instagram Reels & YouTube Shorts
  - `1:1` (1080x1080) — Postingan Twitter/X & LinkedIn
- 🎭 **Pilihan Tema Warna**: One Dark Pro, Dracula Purple, Synthwave '84, dan Cyberpunk Neon.
- 🎬 **Realtime Live Player Preview**: Preview animasi secara langsung di browser menggunakan `@remotion/player` tanpa perlu render video terlebih dahulu.
- 🚀 **Server-Side Render MP4 Engine**: Endpoint API `/api/render` yang menggunakan `@remotion/bundler` dan `@remotion/renderer` untuk merender video MP4 berkualitas tinggi.

---

## 🚀 Cara Menjalankan

### 1. Menjalankan Server Development
```bash
npm run dev
```
Buka browser di [http://localhost:3000](http://localhost:3000).

### 2. Membangun untuk Produksi
```bash
npm run build
npm start
```

### 3. Render Video via CLI (Opsional)
Anda juga bisa merender video langsung dari terminal menggunakan Remotion CLI:
```bash
npx remotion render src/remotion/index.ts CodeVideo-Landscape out/video.mp4 --codec h264 --crf 18
```

---

## 📁 Struktur Direktori

```
AznixRemotion/
├── src/
│   ├── app/
│   │   ├── api/render/route.ts      # API endpoint server-side video rendering
│   │   ├── globals.css              # Styling global & Tailwind CSS
│   │   ├── layout.tsx               # Root layout
│   │   └── page.tsx                 # UI utama (editor, controls, preview & export)
│   ├── components/
│   │   └── CodeVideoPlayer.tsx      # Komponen interactive Remotion Player
│   └── remotion/
│       ├── CodeComposition.tsx     # Komposisi video, motion graphics, layout & layers
│       ├── Root.tsx                 # Definisi komposisi 16:9, 9:16, 1:1
│       ├── syntax.ts                # Tokenizer syntax highlighting (PrismJS)
│       ├── theme.ts                 # Preset warna, tema IDE, dan easing/spring
│       ├── timing.ts                # Perhitungan durasi dinamis berdasarkan panjang kode
│       └── index.ts                 # Entry point bundle Remotion
├── public/
│   └── renders/                     # Output file video MP4 hasil render
├── package.json
└── next.config.mjs
```
