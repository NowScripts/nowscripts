# Security Policy

The NowScripts project takes the security and integrity of our open-source platform, community, and users seriously. This document outlines our vulnerability handling processes, supported versions, and guidelines for responsibly reporting security issues.

---

## Supported Versions

Security updates and critical patches are actively provided for the following versions:

| Version | Status | Security Support |
| :--- | :--- | :--- |
| **1.x (Latest / `main`)** | Active Development | :white_check_mark: Fully Supported |
| **< 1.0** | Legacy / Pre-release | :x: Unsupported (Upgrade to latest) |

We recommend always running or deploying from the latest stable release or the up-to-date `main` branch.

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues or public community discussion boards.**

If you discover a security vulnerability or potential threat in NowScripts, please report it confidentially via email to the project maintainers:

- **Primary Security Contact**: **kanamramu18@gmail.com**
- **Alternative / Project Support**: **support@nowscripts.in**

### What to Include in Your Report

To help us investigate, triage, and resolve the issue quickly, please include:
1. **Description**: A detailed summary of the vulnerability, potential impact, and affected components (e.g., frontend auth, server API, database operations, session tokens).
2. **Steps to Reproduce**: Minimal, step-by-step instructions or Proof of Concept (PoC) scripts.
3. **Environment Details**: Node.js version, deployment mode (Docker, PM2, local), and OS environment.
4. **Suggested Mitigation** *(optional)*: Any proposed patch or workaround if available.

---

## Response Process & Timelines

When a security vulnerability is reported:

1. **Initial Acknowledgment**: We will acknowledge receipt of your vulnerability report within **48 hours**.
2. **Triage & Validation**: The maintainers will investigate and verify the vulnerability in an isolated staging environment within **3 to 5 business days**.
3. **Patch Development & Testing**: A fix will be developed and thoroughly validated to ensure it resolves the vulnerability without breaking functionality.
4. **Coordinated Disclosure**: Once the patch is merged and released, we will credit the security researcher (unless anonymity is requested) and publish a security advisory.

---

## Security Best Practices for Self-Hosting

When self-hosting NowScripts, follow these enterprise hardening guidelines:

- **Environment Secrets**: Never commit `.env` files. Ensure `JWT_SECRET`, database credentials, and API keys are strong, unique, and rotated regularly.
- **TLS/HTTPS**: Always terminate traffic behind an HTTPS reverse proxy (e.g., Nginx, Caddy, or Cloudflare) in production environments.
- **MongoDB Security**: Restrict MongoDB port `27017` to internal networks only (`localhost` or Docker network); enable authentication and role-based access control.
- **CORS Configuration**: Restrict allowed CORS origins in `server/.env` to authorized domain names.
- **Least Privilege**: Avoid running containers as the root user in production environments.

---

## Coordinated Vulnerability Disclosure

We support coordinated vulnerability disclosure. We ask researchers to give us reasonable time to investigate and remediate reported issues before disclosing them publicly.
