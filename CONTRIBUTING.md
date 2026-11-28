# Contributing to NowScripts

First off, thank you for considering contributing to **NowScripts**! It's contributors like you that make NowScripts a premier open-source educational ecosystem for the ServiceNow community.

This document provides guidelines and workflows for contributing to NowScripts. Following these standards helps maintainers review and merge your pull requests quickly.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
  - [Reporting Bugs](#reporting-bugs)
  - [Suggesting Features & Enhancements](#suggesting-features--enhancements)
  - [Improving Curriculum & Learning Paths](#improving-curriculum--learning-paths)
  - [Code & Architecture Contributions](#code--architecture-contributions)
- [Development Environment Setup](#development-environment-setup)
  - [Prerequisites](#prerequisites)
  - [Forking and Cloning](#forking-and-cloning)
  - [Setting Up Environment Variables](#setting-up-environment-variables)
  - [Running with Docker (Recommended)](#running-with-docker-recommended)
  - [Running Locally without Docker](#running-locally-without-docker)
- [Development Workflow](#development-workflow)
  - [Branch Naming Conventions](#branch-naming-conventions)
  - [Commit Message Guidelines](#commit-message-guidelines)
  - [Keeping Your Branch Updated](#keeping-your-branch-updated)
- [Quality Assurance & Verification](#quality-assurance--verification)
  - [TypeScript Verification](#typescript-verification)
  - [Production Build & Sitemap Check](#production-build--sitemap-check)
- [Code Style & Design Principles](#code-style--design-principles)
- [Pull Request Lifecycle](#pull-request-lifecycle)
- [License Notice](#license-notice)

---

## Code of Conduct

All contributors and community participants are expected to adhere to our [Code of Conduct](CODE_OF_CONDUCT.md). Please report any violations to **kanamramu18@gmail.com**.

---

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report, please search our [GitHub Issues](https://github.com/kRamu81/nowscripts/issues) to ensure the issue hasn't already been reported.

When filing an issue, please include:
- A clear, descriptive title.
- Steps to reproduce the behavior.
- Expected behavior vs. actual behavior.
- Screenshots, console logs, or network traces if applicable.
- Operating system, browser, and Node.js version.

### Suggesting Features & Enhancements

Feature suggestions are tracked as [GitHub Issues](https://github.com/kRamu81/nowscripts/issues). Please outline:
- The problem or use-case your feature addresses.
- Proposed solution or user journey.
- Any relevant ServiceNow best practices or architectural references.

### Improving Curriculum & Learning Paths

NowScripts hosts structured, hands-on learning modules (e.g., Platform Foundations, ITSM, Flow Designer, Now Assist, CSA/CAD preparation).
- Lessons are authored in clean, pedagogical formats (e.g., Odin Project style).
- Real-world exercises must align with current ServiceNow family releases (Washington DC / Xanadu).
- Avoid proprietary code or customer-identifying data.

### Code & Architecture Contributions

Whether it is frontend UI improvements in React/Tailwind, backend API endpoints in Express/MongoDB, or real-time features using Socket.io, code contributions are welcome.

---

## Development Environment Setup

### Prerequisites

- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **Git**
- **Docker & Docker Compose** (optional, recommended for full-stack isolation)
- **MongoDB** (v6+ locally or a MongoDB Atlas URI if running without Docker)

### Forking and Cloning

1. Fork the repository on GitHub: `https://github.com/kRamu81/nowscripts`
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/nowscripts.git
   cd nowscripts
   ```
3. Add the upstream repository:
   ```bash
   git remote add upstream https://github.com/kRamu81/nowscripts.git
   ```

### Setting Up Environment Variables

NowScripts requires environment configurations for client and server:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Configure your `.env` files with appropriate values:
- `server/.env`: MongoDB URI, JWT secret, session configurations, and optional mail credentials (see [AUTH_SETUP.md](AUTH_SETUP.md)).
- `client/.env`: API endpoints (defaults to `http://localhost:5000/api` for local dev).

### Running with Docker (Recommended)

Start the entire stack (Client, Server, MongoDB) in containerized mode:

```bash
docker-compose up -d --build
```

- **Frontend Application**: `http://localhost:80` (or configured port)
- **Backend API**: `http://localhost:5000`
- **View Live Logs**: `docker-compose logs -f`

### Running Locally without Docker

1. **Install and run the Backend**:
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Install and run the Frontend** (in a separate terminal):
   ```bash
   cd client
   npm install
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser.

---

## Development Workflow

### Branch Naming Conventions

Create a topic branch branched off `main`:

```bash
# Feature branch
git checkout -b feat/short-description

# Bugfix branch
git checkout -b fix/issue-number-description

# Documentation / Curriculum branch
git checkout -b docs/lesson-topic
```

### Commit Message Guidelines

We follow Conventional Commits formatting:

- `feat:` A new feature or curriculum module
- `fix:` A bug fix
- `docs:` Documentation or lesson text updates
- `refactor:` Code changes that neither fix a bug nor add a feature
- `test:` Adding or updating tests
- `chore:` Build scripts, sitemaps, dependencies, or configuration updates

*Example:* `feat(learn): add Flow Designer action step-by-step module`

### Keeping Your Branch Updated

Before submitting your PR, rebase against upstream `main`:

```bash
git checkout main
git pull upstream main
git checkout your-branch
git rebase main
```

---

## Quality Assurance & Verification

Before opening a pull request, ensure your branch passes all automated checks:

1. **TypeScript Verification**:
   ```bash
   cd client
   npm run typecheck
   ```
   *Ensure 0 type errors.*

2. **Production Build & Sitemap Check**:
   ```bash
   cd client
   npm run build:render
   ```
   *Verifies production bundle chunking, asset minification, and dynamic sitemap generation.*

---

## Code Style & Design Principles

- **Frameworks & Tooling**: React 18, Vite, TypeScript, Tailwind CSS, Lucide React icons, Framer Motion.
- **Theme Compatibility**: Every component must look polished in both Light and Dark modes (`dark:` variants).
- **Component Anatomy**: Write clean, modular, reusable components with typed interfaces.
- **Accessibility**: Use semantic HTML, responsive viewport scaling, and proper ARIA labels.
- **No Direct DOM Manipulation**: Always utilize standard React state and hooks.

---

## Pull Request Lifecycle

1. **Push your branch** to your fork:
   ```bash
   git push origin your-branch
   ```
2. **Open a Pull Request** against the `main` branch of `kRamu81/nowscripts`.
3. **Fill out the PR Template**:
   - Describe the changes made and the problem solved.
   - Reference related issues (`Fixes #123`).
   - Include screenshots or recordings for UI modifications.
   - Confirm that `typecheck` and `build:render` passed.
4. **Code Review**: A maintainer will review your pull request, request adjustments if necessary, and merge once approved.

---

## License Notice

By contributing to NowScripts, you agree that your contributions will be licensed under the [Apache License, Version 2.0](LICENSE).
