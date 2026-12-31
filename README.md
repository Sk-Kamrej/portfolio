# SK KAMREJ — Personal Portfolio

<div align="center">

### Modern • Responsive • Full-Stack Portfolio

A personal portfolio website built to showcase my academic journey, technical skills, projects, research interests, experience, achievements, and learning journey.

[![Portfolio](https://img.shields.io/badge/Portfolio-Live-0ea5e9?style=for-the-badge)](https://skkamrej.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github)](https://github.com/Sk-Kamrej)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/sk-kamrej-740031313/)

</div>

---

## About

This is my personal portfolio and an ongoing record of my journey as a developer and researcher.

I wanted to build something more than a static resume website. Instead of keeping my information hard-coded in individual pages, I built a portfolio that combines a modern frontend, dynamic content, an admin dashboard, database integration, GitHub data, a downloadable resume, and a working contact system.

The portfolio is designed to grow with me as I learn, build projects, explore research, and gain experience.

> **I learn best by building.**

---

## ✨ Features

- Responsive design for desktop and mobile
- Dynamic portfolio content
- Admin dashboard
- Academic profile
- Technical skills
- Projects showcase
- Research interests
- Experience and journey
- Achievements and certifications
- Learning log / writing
- Downloadable resume
- GitHub integration
- Contact form
- Email notifications
- Supabase database integration

---

## 🧠 How I Built It

I built the portfolio step by step rather than treating it as only a frontend project.

### 1. Started with the Portfolio Design

I first focused on the overall structure and user experience.

The portfolio was divided into sections such as:

- Hero
- About
- Academics
- Skills
- Projects
- Research
- Journey
- Achievements
- Writing
- Contact

The interface was designed to work across desktop and mobile screens.

---

### 2. Built Reusable React Components

Instead of putting everything into one large component, I separated the portfolio into reusable React components.

For example:

```text
Navbar
Hero
About
Academics
Skills
Projects
Research
Journey
Achievements
Writing
Contact
Footer
```

---

## 🛠️ Tech Stack

### Frontend

- React
- TypeScript
- TanStack Start
- TanStack Router
- Tailwind CSS
- Lucide React
- Zod
- Sonner

### Backend & Services

- Supabase
- PostgreSQL
- Resend

### APIs & Tools

- GitHub REST API
- Node.js
- npm
- Git
- VS Code

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

### Clone the repository

```bash
git clone https://github.com/Sk-Kamrej/portfolio.git
cd portfolio
```

---

## 🔐 Security

Sensitive credentials are stored using environment variables.

Never commit:

```text
.env
.env.local
```

---

## 🔄 Development

This portfolio is continuously updated as I learn, build, experiment, and explore new technologies.

My development process is simple:

```text
Learn
  ↓
Experiment
  ↓
Build
  ↓
Debug
  ↓
Test
  ↓
Improve
  ↓
Document
```

---

## 📊 Status

🟢 **Active Development**

This portfolio is continuously evolving alongside my academic, development, and research journey.

---

## 👨‍💻 Author

**SK KAMREJ**

BCA — Honours with Research

Interested in:

- Software Development
- Artificial Intelligence
- Machine Learning
- Research

[GitHub](https://github.com/Sk-Kamrej) · [LinkedIn](https://www.linkedin.com/in/sk-kamrej-740031313/)

---

<div align="center">

### Built by SK KAMREJ

**Learning • Building • Experimenting • Growing**

</div>

---

## Vercel deployment

This project is a **TanStack Start SSR** application, not a static Vite SPA. Vercel must use the **TanStack Start** framework preset (see `vercel.json`) and `npm run build`. Deploy the repository root.

In Vercel → Project → Settings → Environment Variables, set the following values for Production and Preview as appropriate:

| Variable | Used by |
| --- | --- |
| `SUPABASE_URL` | Server-side portfolio data and authentication |
| `SUPABASE_PUBLISHABLE_KEY` | Server-side public Supabase queries |
| `VITE_SUPABASE_URL` | Browser-side Supabase client |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-side Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Trusted server-side admin operations (secret; **never** prefix with VITE_) |
| `RESEND_API_KEY` | Contact form email delivery (secret; **never** prefix with VITE_) |

Use the matching Supabase project URL and publishable key for both the server and browser settings. Do not commit environment values to Git. After updating environment variables, redeploy the latest commit.

The public homepage now falls back to a limited profile if its database is unavailable, instead of throwing an SSR 500. The full projects, skills, research, and other dynamic sections still require the original Supabase database and its read policies. Admin access and mail delivery still require their corresponding secrets.

If the build succeeds but the site does not load, inspect the Vercel **deployment function logs** for `[portfolio-loader]`, `[Supabase]`, and `[portfolio]` diagnostics. The fallback does not fix connectivity, schema, RLS, or missing credentials.
