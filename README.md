# 🎓 StudentOS | AI-Powered Productivity Command Center

[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Gemini](https://img.shields.io/badge/AI-Gemini_1.5_Flash-orange?logo=google-gemini)](https://deepmind.google/technologies/gemini/)
[![Vite](https://img.shields.io/badge/Frontend-Vite-646CFF?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind_CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Transform your academic chaos into a high-performance roadmap.** StudentOS is a professional-grade, AI-first productivity dashboard designed for modern students to manage assignments, visualize performance, and optimize learning through intelligent orchestration.

---

## 🚩 The Problem
Modern students are overwhelmed by fragmented systems. Assignments are scattered across apps, deadlines are missed due to lack of prioritization, and there is no "intelligent feedback loop" to tell a student exactly what they should focus on next to maximize their GPA and minimize burnout.

## ✨ The Solution: StudentOS
StudentOS solves academic friction by centralizing task management into a high-fidelity **Command Center** integrated with **Google Gemini AI**. It doesn't just store tasks; it analyzes them, proposes roadmap adjustments, and gamifies the experience through XP and streaks.

---

## 🚀 Core Features

### 🧠 Intelligence Suite (AI 2.0)
*   **Conversational Assistant**: A persistent, context-aware side-panel powered by Gemini 1.5 Flash. Discuss your workload and get real-time advice.
*   **Proactive Task Creation**: The AI can propose creating or editing tasks. Accept suggestions with a single click after previewing proposed metadata.
*   **Magic Spotlight**: Instantly isolate your most critical task. The dashboard dims non-essential elements to focus your cognitive load on the recommended goal.
*   **metadata Recommendation**: AI-powered auto-tagging for subjects and priority logic based only on task titles.

### 📊 Command Center (Analytics)
*   **Productivity Pulse**: Real-time business intelligence calculating completion rates, focus areas, and intensity metrics.
*   **Data Visualization**: High-fidelity donut charts for workload balance and area charts for productivity trends using `Recharts`.
*   **Gamification**: Track XP points, daily completion streaks, and experience gains for every assignment solved.

### 📋 Strategic Kanban Board
*   **Fluid Organization**: Drag-and-drop task management optimized for desktop and tablet viewports.
*   **Overdue Intuition**: Visual pulsing indicators and real-time countdowns for urgent deadlines.
*   **Focus Filtering**: Quickly filter your entire roadmap by specific academic subjects or modules.

### 🗓️ AI Roadmap Orchestrator
*   **Daily Planner**: Generate an hour-by-hour study schedule based on your current Kanban backlog.
*   **Pomo-Optimization**: AI-calculated sessions with built-in hydration and mental breaks.

---

## 🛠️ Tech Stack

- **Core**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) (with [Zundo](https://github.com/charkour/zundo) for Undo/Redo)
- **AI Engine**: [Google Gemini 1.5 Flash API](https://ai.google.dev/)
- **Visuals**: [Framer Motion](https://www.framer.com/motion/) (Animations), [Recharts](https://recharts.org/) (Charts)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (Glassmorphic Design System)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Drag-and-Drop**: [@dnd-kit/core](https://dndkit.com/)

---

## 📸 Screenshots

| Command Center (Analytics) | AI Assistant & Chat | Strategic Kanban Board |
| :---: | :---: | :---: |
| ![Dashboard](https://placehold.co/600x400/0f172a/white?text=High+Fidelity+Analytics) | ![AI Chat](https://placehold.co/600x400/0f172a/white?text=Gemini+Assistant+Drawer) | ![Kanban](https://placehold.co/600x400/0f172a/white?text=Strategic+Kanban+Board) |

---

## ⚡ Quick Start

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- A Google Gemini API Key (Get it free at [Google AI Studio](https://aistudio.google.com/))

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/student-os.git

# Navigate to project
cd student-os

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
VITE_GEMINI_API_KEY=your_actual_key_here
```
*(Note: You can also provide the API key directly in the app's Settings UI)*

### 4. Launch
```bash
npm run dev
```

---

## 🚢 Deployment

### GitHub Pages (Recommended)
1. Update `vite.config.ts` to include the `base: '/repo-name/'` property.
2. Run `npm run build`.
3. Deploy the `dist` folder to your `gh-pages` branch.

### Hosting with Vercel/Netlify
1. Connect your repository to the platform.
2. Set the Build Command to `npm run build` and Output Directory to `dist`.
3. Add `VITE_GEMINI_API_KEY` to your environment variables in the platform dashboard.

---

## 🔗 Links
- [Live Demo Placeholder](https://yourusername.github.io/student-os/)
- [Issue Tracker](https://github.com/yourusername/student-os/issues)

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Developed with ❤️ by the **StudentOS Team**.
