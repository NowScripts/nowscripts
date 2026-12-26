<p align="center">
  <a href="https://www.nowscripts.in" target="_blank" rel="noopener noreferrer">
    <img src="./client/public/logo.png" alt="NowScripts Logo" width="180" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/NowScripts/nowscripts/stargazers">
    <img src="https://img.shields.io/github/stars/NowScripts/nowscripts" alt="GitHub Stars" />
  </a>
  <a href="http://makeapullrequest.com">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat" alt="PRs Welcome" />
  </a>
  <img src="https://img.shields.io/github/commit-activity/m/NowScripts/nowscripts" alt="GitHub Commit Activity" />
  <img src="https://img.shields.io/github/issues-closed/NowScripts/nowscripts" alt="GitHub Closed Issues" />
  <a href="https://github.com/NowScripts/nowscripts/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/NowScripts/nowscripts" alt="Apache 2.0 License" />
  </a>
</p>

<p align="center">
  <a href="https://www.nowscripts.in">Website</a> -
  <a href="https://discord.gg/22ubf5fVR">Chat with us</a> -
  <a href="https://www.nowscripts.in/paths">Learning Paths</a> -
  <a href="https://www.nowscripts.in/learn">Curriculum</a> -
  <a href="https://github.com/NowScripts/nowscripts/issues/new">Bug reports</a>
</p>

## NowScripts: Simple, Open-Source ServiceNow Learning

**NowScripts** helps you learn ServiceNow step by step—without jumping between scattered blogs, dry PDFs, and broken links. Open your browser, pick a role path, and practice real administration, scripting, and architecture workflows at your own pace.

> [!TIP]
> New here? Start by saying hello in our Discord community:
> **https://discord.gg/22ubf5fVR**
>
> We're happy to discuss ideas, answer ServiceNow questions, and help you run NowScripts locally.

### Features
- Structured role paths for System Administrators, Developers, and Architects
- Complete ITSM, ITOM, CSA, CAD, and JavaScript for ServiceNow lessons
- Now Assist, AI Agent, and Agentic Workflow guides
- Side-by-side platform & career comparison guides (`/compare`)
- Interview preparation bank, real interview experiences, and AI mock interview practice
- Community discussions, developer blogs, and certificate verification
- Built-in local dev fallback (`MongoMemoryServer`) so you can run it without installing MongoDB first
- Clean Light and Dark mode UI built with React, TypeScript, Tailwind CSS, and Node.js

NowScripts is fully self-hostable and released under the [Apache 2.0 License](LICENSE), giving learners, mentors, and teams complete control.

⭐ **Find NowScripts useful?** Click the **Star** button at the top right of this page. It helps more ServiceNow learners and contributors discover the project.

## Table of Contents

- [Get started](#get-started)
- [Self-host](#self-host)
- [Contributing](#contributing)
- [Philosophy](#philosophy)
- [Open source](#open-source)
- [Contributors](#contributors)
- [License](#license)

## Get started

The fastest way to try NowScripts is to run both servers locally with Node.js (v20+).

### 1. Clone and configure
```bash
git clone https://github.com/NowScripts/nowscripts.git
cd nowscripts
cp client/.env.example client/.env
cp server/.env.example server/.env
```
> Keep `MONGO_URI=mongodb://localhost:27017/nowscripts` in `server/.env` if you don't have MongoDB installed — the backend automatically starts an in-memory database for quick local testing. For Google Sign-In or email verification setup, see [AUTH_SETUP.md](AUTH_SETUP.md).

### 2. Install dependencies
```bash
cd server && npm install --legacy-peer-deps && cd ..
cd client && npm install --legacy-peer-deps && cd ..
```

### 3. Start the app
Open two terminals from the project root:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm --prefix server run dev

# Terminal 2 — Frontend UI (http://localhost:5173)
npm --prefix client run dev
```

Now open **http://localhost:5173** in your browser.

## Self-host

### Easy to run on your own server with Docker

You can launch both the frontend (Nginx) and backend (Node.js) together with Docker Compose:

```bash
docker compose up -d --build
```

- **Frontend UI:** `http://localhost`
- **Backend API:** `http://localhost:5000`
- **Logs:** `docker compose logs -f`

For cloud deployments on Render or Vercel, see [render.yaml](render.yaml) and [vercel.json](vercel.json).

# Contributing

We ❤️ contributions of all kinds—**big or small**—and we're genuinely glad you're here. 🌱

### Start by saying hi

**The best first contribution is simply to come say hi.**

Before opening a large PR, reach out in our [Discord community](https://discord.gg/22ubf5fVR) or open an issue so we can align on the approach and save you wasted work. There are no silly questions here: whether it's your first open-source commit or your hundredth, you're welcome.

### AI contributions

AI-assisted contributions are welcome, but clear thinking matters most.
If your contribution was heavily written with AI, please mention it in your PR and verify everything yourself (`npm --prefix client run typecheck` and `npm --prefix client run build:render`). Even when AI helps write the code or lesson, you should understand the *why* behind the change.

### Contributions beyond code

**Not a full-stack developer? We need you too.**
Open source is much more than code. Writing or simplifying ServiceNow lessons, fixing typos, sharing interview questions, reporting bugs, or helping beginners in Discord all make a massive difference.

### Ways to contribute

* 👋 **Say hello** and share ideas in [Discord](https://discord.gg/22ubf5fVR)
* 🛠️ **Open a PR** following our [Contributing Guide](CONTRIBUTING.md)
* 💡 **Suggest an idea** via [Feature Requests](https://github.com/NowScripts/nowscripts/issues/new)
* 🐛 **Report a bug** via [Bug Reports](https://github.com/NowScripts/nowscripts/issues/new)

Thank you for helping build something open, practical, and welcoming. 💙

## Philosophy

We focus on making ServiceNow simple, structured, and accessible to everyone. Growth comes from helping learners actually understand how the platform works—not from locking fundamentals behind paywalls.

Learners come first. Every path, lab, and script is written to be clear, honest, and easy to follow on a real Personal Developer Instance (PDI). Simplicity and clarity are always our top priorities.

## Open source

NowScripts is open source under the [Apache License, Version 2.0](LICENSE).

All core learning paths and community tools in this repository remain open source so anyone can study, run, and improve them. To collaborate or reach out, email **kanamramu18@gmail.com** or join us on [Discord](https://discord.gg/22ubf5fVR).

### Help us!

Come help us make NowScripts better for ServiceNow learners worldwide—check out our [open issues](https://github.com/NowScripts/nowscripts/issues) or open a PR!

## Contributors

<a href="https://github.com/NowScripts/nowscripts/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=NowScripts/nowscripts" />
</a>

## Credits

Built with [React](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/), [Express](https://expressjs.com/), [MongoDB](https://www.mongodb.com/), and [Lucide Icons](https://lucide.dev/).

## License

Code and documentation in this repository are published under the [Apache License, Version 2.0](LICENSE).
