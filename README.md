# 🧠 MindFlip - Modern Web Memory Match Game

> **MindFlip** คือโปรเจกต์เว็บเกมจับคู่การ์ดระดับพรีเมียม พัฒนาด้วย **Vanilla JavaScript (ES6+), HTML5 Semantic & Modern CSS** โดยไม่พึ่งพา Framework หรือ External Media Assets ภายนอก แสดงถึงทักษะการเขียนโปรเจกต์ที่ทรงประสิทธิภาพ คลีน และเข้าถึงง่าย (Web Accessibility)

---

## 🌟 จุดเด่นและทางเทคนิคที่น่าสนใจ (Technical Highlights for Recruiters)

### 🎨 1. Pure CSS 3D Glassmorphism UI
* **3D Perspective Flip**: ใช้ CSS `perspective: 1000px` และ `transform-style: preserve-3d` เพื่อสร้างเอฟเฟกต์พลิกการ์ด 3 มิติลื่นไหลระดับ 60 FPS
* **Glassmorphic Design**: ตกแต่งอินเทอร์เฟซสไตล์กระจกฝ้าด้วย `backdrop-filter: blur()`, CSS Custom Properties (Variables) และ Responsive Grid System

### 🔊 2. Web Audio API Synthesizer (Zero External Assets)
* สังเคราะห์เสียงประกอบสดผ่าน **Web Audio API Context** (Oscillators, GainNodes, Exponential Ramps)
* มีเอฟเฟกต์เสียง 4 แบบ: เสียงพลิกการ์ด (Sine Wave), เสียงจับคู่ถูก (Chime Chord), เสียงจับคู่ผิด (Sawtooth Wave) และเสียงฉลองชัยชนะ (Arpeggio Chord) **โดยไม่จำเป็นต้องโหลดไฟล์ `.mp3` / `.wav` ภายนอก**

### ♿ 3. Full Keyboard Accessibility (A11y)
* รองรับการเล่นผ่านคีย์บอร์ดแบบ 100% (`tabindex="0"`, `role="button"`, `aria-label`, และรองรับปุ่ม `Enter` / `Space`)
* ตกแต่ง `:focus-visible` เพื่อประสบการณ์ใช้งานที่เข้าถึงได้ง่ายสำหรับผู้พิการและผู้ใช้ทุกคน

### ⚡ 4. Robust State Management & Bug Prevention
* จัดการ Game State (Score, Combo, High Score, Timer, Hint, Sound, Pause) แบบ Vanilla JS แบบปลอดภัย
* มีระบบป้องกัน **Race Condition** เช่น ล็อคการกดรัวขณะที่คำใบ้ (Hint) กำลังแสดง หรือเมื่อเปรียบเทียบการ์ดคู่ที่พลิก
* บันทึกสถิติคะแนนสูงสุด (Best Score) ลงใน `LocalStorage` แยกตามระดับความยาก

---

## 🛠️ Tech Stack & Tools

- **Language**: Vanilla JavaScript (ES6+ Native API)
- **Styling**: Modern CSS3 (CSS Grid, Flexbox, Custom Properties, Keyframe Animations)
- **Iconography**: Font Awesome 6 (Vector Icons via CDN)
- **Web APIs**: Web Audio API, LocalStorage API, HTML5 Canvas API (Confetti Engine)

---

## 📂 โครงสร้างซอร์สโค้ด (Project Architecture)

```text
memory-card-game/
├── index.html       # Semantic HTML5 Structure, Control Panel & Victory Modal
├── style.css        # Core Design System, 3D Animations & Responsive Breakpoints
├── script.js        # Game Engine, Web Audio Synthesizer, State Management & Canvas Confetti
└── README.md        # Comprehensive Portfolio Documentation
```

---

## 🚀 การเปิดใช้งาน & Deploy (How to Run & Deploy)

### 1. เปิดใช้งานแบบ Local
เพียงเปิดไฟล์ `index.html` ผ่าน Web Browser (Chrome, Edge, Firefox, Safari) หรือรันผ่าน Live Server ก็สามารถทดสอบเล่นได้ทันที

### 2. แนะนำการนำขึ้นพอร์ตฟอลิโอ (Live Demo Deployment)
เพื่อนำไปใส่ใน Resume หรือ LinkedIn แนะนำนำขึ้น **GitHub Pages** หรือ **Vercel**:
- **GitHub Pages**: อัปโหลดขึ้น GitHub Repository -> ไปที่ Settings > Pages -> เลือก Branch `main` -> บันทึกเรียบร้อย!
- **Vercel / Netlify**: ลากโฟลเดอร์โครงการไปวางที่ Vercel / Netlify Dashboard เพื่อรับ URL Live Demo ได้ฟรีภายใน 30 วินาที!