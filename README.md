# 🌐 Astralic Lingua (Lingua Impact)

<div align="center">

![Astralic Lingua Banner](https://raw.githubusercontent.com/chickenndrice/Astralic-Lingua/main/public/banner.png)

### **Connecting English Talents with Real-World Needs**
*Platform Marketplace & Solusi Talenta Bahasa Inggris Resmi dari UKM Astralic — Telkom University Purwokerto*

[![Next.js](https://img.shields.io/badge/Next.js-15%2B-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

</div>

---

## 📌 Tentang Astralic Lingua

**Astralic Lingua** (juga dikenal sebagai *Lingua Impact*) adalah platform digital eksternal berbasis web dalam ekosistem **UKM Astralic Telkom University Purwokerto**. 

Platform ini berfungsi sebagai **marketplace talenta dan penyedia solusi bahasa Inggris terverifikasi**, yang menghubungkan kebutuhan klien eksternal (sekolah, institusi pendidikan, instansi pemerintah, korporat, komunitas, maupun perorangan) dengan talenta-talenta unggulan Astralic.

### 🌟 Filosofi Ekosistem Digital Astralic
> **“Astralic Hub develops the talent.  
> Astralic Lingua creates the opportunity.  
> The talent creates the impact.”**

---

## 🔄 Posisi dalam Ekosistem Astralic

Ekosistem digital Astralic terbagi ke dalam **2 pilar aplikasi utama**:

```text
                           ASTRALIC
                              │
               ┌──────────────┴──────────────┐
               │                             │
        ASTRALIC HUB                  ASTRALIC LINGUA
   (Aplikasi Internal / Member)      (Aplikasi Eksternal / Marketplace)
        ┌──────┴──────┐                      │
        │             │               ┌──────┴──────┐
     MEMBER       COMMAND          CLIENT/INSTITUSI TALENT
     PORTAL        CENTER          (Request Service) MARKETPLACE
  (Learn/Impact) (Admin/BPH)
```

1. **Astralic Hub (Internal)**: Tempat member belajar (*Learn English*), berpartisipasi dalam proyek sosial (*Community Impact*), dan membuka akses *Lingua Ready* melalui progresi berbasis pencapaian (*Requirement-Based Unlock*).
2. **Astralic Lingua (Eksternal - Repositori Ini)**: Etalase publik dan platform pemesanan layanan bahasa Inggris oleh klien, serta pencocokan kebutuhan proyek dengan profil talenta terverifikasi.

---

## 🚀 Fitur Utama

### 1. 🏛️ Public Landing Page & Solusi Layanan
* **Hero Section Dinamis**: Menampilkan ringkasan dampak, talenta aktif, jam pengajaran, serta mitra institusi.
* **Katalog Layanan Lengkap**: Navigasi kebutuhan berdasarkan kategori (Sekolah, Organisasi, Korporat, Individu).
* **Testimoni & Rekam Jejak**: Ulasan nyata dari klien dan portofolio proyek yang telah diselesaikan.

### 2. 📚 Kategori Layanan (Service Categories)
* **Education & Academic**:
  * Private Tutor (SD, SMP, SMA, Mahasiswa, Umum)
  * English Camp & English Day School Programs
  * TOEFL / IELTS Preparation & Placement Test
  * Curriculum & Teacher Sharing Session
* **Professional Language Services**:
  * Document Translation (Bahasa Indonesia ↔ English)
  * Academic & Professional Proofreading
  * Subtitling & Video Localization
  * Content Writing & Copywriting
* **Event & Media Support**:
  * Master of Ceremony (MC) & Event Host (Bilingual/English)
  * Moderator & Panelist
  * International Guest Speaking Partner
* **Corporate & Organizational**:
  * Corporate English Training
  * Public Speaking & Communication Workshop
  * Customized Institutional Programs

### 3. 👥 Talent Catalog & Discovery
* Eksplorasi profil talenta terverifikasi (*Verified Talents*).
* Filter berbasis skill, keahlian bahasa, rating klien, jam pengalaman (*Teaching/Project Hours*), dan preferensi kerja (Online / Offline / Hybrid).

### 4. 📝 Request a Service Pipeline
* Formulir pengajuan kebutuhan terpadu (Nama Instansi, Jenis Layanan, Timeline, Lokasi, Estimasi Anggaran, Detail Spesifikasi).
* Otomasi penerimaan request ke sistem matching admin di Command Center.

### 5. 📊 Client Portal & Tracking (My Requests)
* Dashboard klien untuk memantau status pesanan (*Submitted, Reviewing, Matched, In Progress, Completed*).
* Komunikasi jadwal, penyampaian berkas deliverable, dan pengisian ulasan / rating performa talenta.

---

## 🔁 Alur Data & Siklus Proyek (Project Lifecycle)

```mermaid
sequenceDiagram
    autonumber
    actor Client as Klien Eksternal
    participant Lingua as Astralic Lingua
    participant Hub as Astralic Hub (Database/Admin)
    actor Talent as Member / Talenta Astralic

    Client->>Lingua: Eksplorasi layanan & kirim Service Request
    Lingua->>Hub: Data request masuk ke pipeline Command Center
    Hub->>Hub: Admin/Sistem filter talenta (Skill, Jadwal, Lokasi, Rating)
    Hub->>Talent: Notifikasi tawaran proyek di Member Portal
    Talent->>Hub: Konfirmasi kesediaan (Accept / Decline)
    Hub->>Client: Notifikasi kecocokan & detail jadwal proyek
    Talent->>Client: Eksekusi proyek (Tutor/MC/Translation/Training)
    Client->>Lingua: Konfirmasi penyelesaian proyek & beri Review/Rating
    Lingua->>Hub: Update jam kontribusi, portofolio, & sertifikat talenta
```

---

## 🛠️ Tech Stack & Arsitektur

* **Framework**: [Next.js](https://nextjs.org/) (App Router Architecture)
* **Library**: [React 19](https://react.dev/)
* **Language**: [TypeScript](https://www.typescriptlang.org/)
* **Styling**: [Tailwind CSS](https://tailwindcss.com/)
* **Code Quality**: ESLint & TypeScript Strict Mode
* **Deployment**: Vercel / Cloudflare / Node Server

### 📁 Struktur Direktori Project

```text
astralic-lingua/
├── public/                 # Aset statis, gambar, logo mitra, banner
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── (public)/       # Halaman publik (Landing, Services, Talent, About)
│   │   ├── request/        # Form pengajuan service request
│   │   ├── client/         # Client dashboard (My Requests, Project status)
│   │   ├── layout.tsx      # Root layout & navigasi global
│   │   └── page.tsx        # Homepage
│   ├── components/         # Komponen UI modular
│   │   ├── common/         # Button, Modal, Card, Input
│   │   ├── home/           # Hero, Stats, ServiceGrid, Testimonials
│   │   ├── talent/         # TalentCard, TalentFilter, TalentProfile
│   │   └── request/        # Stepper form, date picker, budget estimator
│   ├── lib/                # Konfigurasi utility, helper, & API client
│   ├── types/              # Definisi interface TypeScript (Talent, Service, Request)
│   └── styles/             # Global CSS dan Tailwind tokens
├── .gitignore              # Konfigurasi ignore file & dokumentasi internal
├── package.json            # Daftar dependensi & npm scripts
├── tsconfig.json           # Konfigurasi TypeScript
└── README.md               # Dokumentasi resmi repositori
```

---

## ⚡ Memulai Pengembangan (Getting Started)

### 1. Prasyarat Sistem
* [Node.js](https://nodejs.org/) versi `>= 18.18.0`
* [npm](https://www.npmjs.com/) atau [pnpm](https://pnpm.io/)
* Git

### 2. Kloning Repositori
```bash
git clone https://github.com/chickenndrice/Astralic-Lingua.git
cd Astralic-Lingua
```

### 3. Instalasi Dependensi
```bash
npm install
```

### 4. Menjalankan Development Server
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser untuk melihat aplikasi yang berjalan secara lokal.

### 5. Build Produksi
```bash
npm run build
npm run start
```

---

## 🤝 Panduan Kontribusi & Git Flow

Bagi pengurus dan developer UKM Astralic:

1. Buat branch baru dari `main`:
   ```bash
   git checkout -b feat/nama-fitur
   ```
2. Lakukan commit dengan pesan deskriptif (menggunakan konvensi *Conventional Commits*):
   * `feat: add client request multi-step form`
   * `fix: correct talent filter query params`
   * `style: polish hero section responsive layout`
3. Push branch ke GitHub dan ajukan **Pull Request (PR)** untuk ditinjau oleh Koordinator/Lead Developer.

---

## 📞 Kontak & Komunitas

* **Organisasi**: UKM Astralic — Telkom University Purwokerto
* **Instagram**: [@astralic.tup](https://instagram.com/astralic.tup)
* **Motto**: *Be Brave, Be Active* 🌍✨

---

<div align="center">
  <sub>Built with ❤️ and passion by <b>UKM Astralic Developer Team</b> — Telkom University Purwokerto.</sub>
</div>
