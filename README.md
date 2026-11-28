# 🚀 TaskPulse — Generic Todo & Target Tracker

A modern, high-aesthetic, mobile-friendly tracker built for daily habits, weekly reviews, monthly credit card spend milestones & bill payments, and one-time tasks.

![TaskPulse Screenshot](https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1200&q=80)

---

## ✨ Key Highlights

- **🎯 Target & Milestone Tracking**: Designed specifically for goals with threshold targets (e.g., *Equitas PowerMiles ₹1L target for Diamond tier*, *Statement balance*, etc.).
- **🔄 Smart Recurrence & Automatic Cycle Rollover**:
  - **Monthly**: Perfect for credit card bills, bank targets, and monthly subscriptions.
  - **Weekly**: For weekly audits, reviews, and progress checks.
  - **Daily**: For workouts, water intake, and daily habits.
  - **Yearly**: For tax filing, insurance renewals, and annual milestones.
  - **One-Time / Today**: For generic day-to-day todos (e.g., *"Message someone today"*).
- **📈 Historical Progress Tracking**: Completed a monthly target? Check it off! When the month rolls over, the task opens for the new cycle while recording past cycle completions in a dedicated timeline history.
- **📱 Clean, Large Tactile Cards**: No complex multi-layer navigation menus. High contrast, large interactive check buttons, celebratory confetti, and mobile-friendly responsive layout.
- **💾 Zero-Friction Storage & Backup**:
  - Automatically persisted in your browser via `localStorage`.
  - Built-in **1-click Export (JSON)** and **Import (Restore)** right from the navigation bar.
  - Configured with `netlify.toml` for 1-click deployment on Netlify.

---

## 🛠️ Tech Stack

- **React 19** + **TypeScript**
- **Vite 6** (Fast builds & instant HMR)
- **Tailwind CSS** (Modern styling & glassmorphism)
- **Lucide Icons** (Clean iconography)
- **Canvas Confetti** (Rewarding completion animations)

---

## 🚀 How to Run Locally

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Build for production
npm run build
```

---

## 🐙 Push to GitHub

1. Create a new repository on [GitHub](https://github.com/new) named `srini-todo-tracker`.
2. Link your local repo and push:

```bash
git remote add origin https://github.com/<YOUR-GITHUB-USERNAME>/srini-todo-tracker.git
git branch -M main
git push -u origin main
```

---

## 🌐 Deploy to Netlify (Free Hosting)

This repository includes a pre-configured `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Option A: Via Netlify Web UI (Easiest)
1. Go to [Netlify Dashboard](https://app.netlify.com/).
2. Click **"Add new site"** > **"Import an existing project"**.
3. Connect your **GitHub** account and choose `srini-todo-tracker`.
4. Netlify will auto-detect settings (`npm run build` and `dist`).
5. Click **Deploy Site** — your tracker will be live with a free custom SSL URL in ~30 seconds!

### Option B: Via Netlify CLI
```bash
npx netlify-cli deploy --prod
```
