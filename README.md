<div align="center">

<img src="./assets/cognitara-3d-hero.svg" width="100%" alt="Cognitara — a living ecosystem of learning" />

<br/>

### ✦ Not every mind learns the same way. Learning should know that. ✦

An adaptive learning ecosystem that helps students understand their strengths, uncover knowledge gaps, and grow through a more personal learning journey.

<br/>

<a href="https://cognitara-lovable.vercel.app/"><img src="https://img.shields.io/badge/✦_LAUNCH_COGNITARA-10B981?style=for-the-badge&labelColor=071A16" alt="Launch Cognitara" /></a>
<a href="https://github.com/anunai19/cognitara-learning-ecosystem"><img src="https://img.shields.io/badge/EXPLORE_SOURCE-16352B?style=for-the-badge&logo=github&logoColor=white" alt="Explore source" /></a>

<br/><br/>

<img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-20232A?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
<img src="https://img.shields.io/badge/Vite-20232A?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite" />
<img src="https://img.shields.io/badge/Flask-20232A?style=flat-square&logo=flask&logoColor=white" alt="Flask" />
<img src="https://img.shields.io/badge/Vercel-20232A?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
<img src="https://img.shields.io/badge/Render-20232A?style=flat-square&logo=render&logoColor=white" alt="Render" />

<br/>

<sub>✧ &nbsp; A student-built project exploring adaptive learning &nbsp; ✧</sub>

</div>

---

## The idea

Most learning platforms deliver the same path to every student. Cognitara explores a different approach: understand the learner first, identify what needs attention, and shape practice around the learner's needs.

The visual identity takes inspiration from a living forest. A crystal becomes a tree; its branches represent knowledge, its roots represent foundations, and its connected nodes represent the relationships that make learning click.

## The learning journey

<div align="center">
<img src="./assets/cognitara-learning-journey.svg" width="100%" alt="Onboard, assess, analyse, adapt, practise and grow" />
</div>

## Inside the ecosystem

<table>
<tr>
<td width="50%" valign="top">

### ◈ Understand

- Student onboarding
- Topic-wise assessments
- Performance analysis

</td>
<td width="50%" valign="top">

### ◉ Adapt

- Conceptual explanations
- Visual learning support
- Practical examples and exercises

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⌘ Practise

- Focus on weaker concepts
- Targeted practice
- Build confidence through repetition

</td>
<td width="50%" valign="top">

### ✧ Grow

- Track learning progress
- Review assessment outcomes
- See where understanding improves

</td>
</tr>
</table>

## Three ways to learn

<div align="center">

| ◈ CONCEPTUAL | ◉ VISUAL | ⌘ PRACTICAL |
|:--:|:--:|:--:|
| Build strong foundations with explanations and examples. | Make ideas easier to understand with diagrams and visual representations. | Turn understanding into action through code, exercises and solved problems. |

</div>

## Technology

<div align="center">

| Layer | Stack |
|:--|:--|
| Frontend | React · TypeScript · Vite · Tailwind CSS |
| Backend | Python · Flask |
| Data | SQLite |
| Frontend hosting | Vercel |
| Backend hosting | Render |

</div>

The frontend communicates with the existing Flask API through the configured same-origin Vercel proxy. The backend and its data are hosted separately.

## Run locally

**Prerequisites:** Node.js, npm, and access to the Cognitara Flask backend for connected application features.

```bash
git clone https://github.com/anunai19/cognitara-learning-ecosystem.git
cd cognitara-learning-ecosystem
npm install
npm run dev
```

See [`.env.example`](.env.example) for the environment template. Production API routing is configured in [`vercel.json`](vercel.json).

## Project structure

```text
cognitara-learning-ecosystem/
├── assets/                 # Repository showcase artwork
├── public/                 # Public static assets
├── src/
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Shared React hooks
│   ├── lib/cognitara/      # API client, content and data queries
│   ├── routes/             # Application pages and route definitions
│   └── styles.css          # Global design styles
├── vercel.json             # Production API rewrite
├── package.json
└── README.md
```

## Project links

<div align="center">

<a href="https://cognitara-lovable.vercel.app/"><strong>✦ OPEN THE LIVE APPLICATION</strong></a>

<br/><br/>

[Frontend source](https://github.com/anunai19/cognitara-learning-ecosystem) · [Backend service](https://cognitara-lxut.onrender.com) · [Lovable](https://lovable.dev/)

</div>

---

<div align="center">

### Made with curiosity, code, and a little bit of green. 🌱

<sub>COGNITARA · INTELLIGENT ADAPTIVE LEARNING ECOSYSTEM</sub>

<br/><br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:10B981,55:0B3D2E,100:071A16&height=100&section=footer" width="100%" alt="" />

</div>
