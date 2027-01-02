# Contributing to NowScripts

We love contributions of all kinds—code fixes, new ServiceNow lessons, interview questions, UI polish, bug reports, and documentation improvements!

---

## Code of Conduct

Everyone in the NowScripts community follows our [Code of Conduct](CODE_OF_CONDUCT.md). Please be respectful and report any issues to **kanamramu18@gmail.com**.

---

## Ways to Contribute

1. **Say hello first:** Join our [Discord](https://discord.gg/BjEYHTwnc) or open a [GitHub Issue](https://github.com/NowScripts/nowscripts/issues) before starting a big change so we can align early.
2. **Report bugs:** Search [open issues](https://github.com/NowScripts/nowscripts/issues) first, then include steps to reproduce, screenshots, and your OS/Node version.
3. **Improve lessons & curriculum:** Keep explanations simple, beginner-friendly, and aligned with current ServiceNow releases (Washington DC / Xanadu). Never include confidential or client data.
4. **AI-assisted PRs:** Using AI tools is fine—just be transparent about it, test the output yourself, and make sure you understand what your PR changes.

---

## Local Setup

**Prerequisites:** Node.js `>= 20.x`, npm `>= 10.x`, Git (optional: Docker).

```bash
# 1. Fork https://github.com/NowScripts/nowscripts and clone your fork
git clone https://github.com/<your-username>/nowscripts.git
cd nowscripts
git remote add upstream https://github.com/NowScripts/nowscripts.git

# 2. Copy environment templates
cp client/.env.example client/.env
cp server/.env.example server/.env

# 3. Install dependencies
cd server && npm install --legacy-peer-deps && cd ..
cd client && npm install --legacy-peer-deps && cd ..

# 4. Run backend (port 5000) and frontend (port 5173)
npm --prefix server run dev
npm --prefix client run dev
```

---

## Before Opening a Pull Request

Run typechecks and build verification:

```bash
npm --prefix client run typecheck
npm --prefix server run typecheck
npm --prefix client run build:render
```

Keep commits clean and descriptive (e.g., `feat(learn): add CMDB lab`, `fix(navbar): fix mobile menu overlap`, `docs: clarify setup steps`), rebase against `upstream/main`, and open a Pull Request against **`NowScripts/nowscripts`** (`main`).

---

## License

By contributing to NowScripts, you agree that your contributions are licensed under the [Apache License, Version 2.0](LICENSE).
