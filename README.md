# Modera


## Overview
Modera is a YouTube-inspired full-stack platform being built to learn end-to-end product development and strengthen production-grade engineering skills.

The project focuses on understanding how real-world systems are designed, structured, deployed, and evolved over time rather than only implementing features. Current development is centered around authentication flows, deployment architecture, browser behavior, DNS and HTTPS infrastructure, reverse proxying, and building stable backend foundations.

The engineering approach behind Modera is to learn systems gradually through implementation, debugging, and real-world problems instead of prematurely adopting complex infrastructure patterns. The project evolves step-by-step as new scaling, deployment, and architectural challenges appear.


## Features
- User registration and login flow
- JWT-based access and refresh token authentication
- Secure cookie-based session handling
- Protected API and route handling
- Refresh token flow with interceptor-based token renewal
- Email verification flow
- Custom domain setup with HTTPS and Cloudflare DNS
- Frontend and backend deployed separately on Vercel and Railway
- Reverse proxy based same-origin API communication using Vercel rewrites


## Tech Stack
| Category | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (Supabase) |
| Authentication | JWT + Cookie-based Auth |
| Email Service | Nodemailer |
| Deployment | Vercel (Frontend), Railway (Backend) |
| DNS / Domain Management | Cloudflare |


## Architecture Overview
Modera currently follows a separated frontend-backend deployment architecture.

The frontend is deployed on Vercel, while the backend API is deployed separately on Railway. API communication is handled through Vercel rewrites acting as a reverse proxy, allowing the browser to perceive requests as same-origin requests.

This setup helped stabilize authentication and cookie behavior across environments while simplifying frontend API communication.

```txt
Browser
   ↓
Cloudflare DNS
   ↓
Vercel Frontend
   ↓
Vercel Rewrite / Reverse Proxy
   ↓
Railway Backend API
   ↓
Supabase PostgreSQL
```


## Authentication Flow
Modera uses JWT-based authentication with short-lived access tokens and long-lived refresh tokens.

Access tokens are maintained in memory for authenticated API requests, while refresh tokens are stored in secure HTTP-only cookies to maintain user sessions securely across requests.

The frontend communicates with the backend through Vercel rewrites acting as a reverse proxy. This same-origin approach helped stabilize cookie handling and resolve cross-origin authentication issues, especially under stricter browser and incognito policies.

Detailed authentication flow and browser behavior notes are documented in:
- `docs/auth-flow.md`


## Deployment Architecture
The frontend is currently deployed on Vercel, while the backend API is deployed separately on Railway. Both platforms are connected directly with GitHub repositories for automated deployments and environment-based configuration management.

A custom production domain (`moderaapp.com`) is configured using Cloudflare DNS with Vercel-managed HTTPS certificates. API requests are routed through the same-origin frontend domain and internally proxied to the Railway backend using Vercel rewrites.

Vercel rewrites are used both for SPA route handling and reverse proxy based API communication. This setup allows frontend requests to appear same-origin from the browser's perspective while internally forwarding API traffic to the Railway backend.

The deployment structure helped stabilize authentication behavior across environments and improved handling of browser cookie restrictions, including stricter incognito policies.

Detailed deployment and reverse proxy notes are documented in:
- `docs/deployment.md`


## Local Setup
### Clone Repository

```bash
git clone <repository-url>
cd modera
```

---

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

---

### Backend Setup

```bash
cd server
npm install
npm run dev
```

---

### Environment Variables

Create a `.env` file inside the server directory and configure the required environment variables.

Example:

```env
PORT=
DATABASE_URL=
ACCESS_TOKEN_SECRET=
REFRESH_TOKEN_SECRET=
SMTP_EMAIL=
SMTP_PASSWORD=
CLIENT_URL=
```


## Project Structure
```txt
modera/
│
├── client/         # React frontend
├── server/         # Express backend API
├── docs/           # Architecture and system notes
│
├── README.md
└── package.json
```


## Engineering Decisions & Tradeoffs
- Frontend and backend are deployed separately to better understand real-world cross-origin communication, deployment flow, and infrastructure behavior.
- Vercel rewrites are used as a reverse proxy layer to simplify API communication and stabilize authentication behavior across environments.
- Authentication uses short-lived access tokens and long-lived refresh tokens with secure HTTP-only cookies for session persistence.
- Infrastructure complexity such as Redis, queues, workers, or microservices has intentionally been avoided at the current stage. The project is being evolved gradually based on real architectural needs and system pain points rather than premature optimization.
- React and Node.js were chosen to focus on full-stack JavaScript development and simplify iteration speed while learning end-to-end architecture.
- Vercel and Railway were selected to simplify deployment management and focus more on application architecture, browser behavior, and infrastructure concepts rather than server provisioning.
- Cloudflare DNS with Vercel-managed SSL certificates is used to simplify production domain management while maintaining a same-origin API architecture.


## Current Limitations
- Email delivery currently uses a synchronous flow without background job processing.
- Search, pagination, and content delivery systems are still evolving.
- Infrastructure observability and monitoring are currently minimal.
- Upload and media-processing architecture is not implemented yet.


## Future Improvements
- Content upload and media management workflows
- Search, filtering, pagination, and infinite scrolling
- Background job processing and async task handling
- Media storage and upload optimization
- CDN, caching, and edge-network exploration using Cloudflare
- Observability, logging, and production monitoring improvements
- Gradual exploration of Docker, Redis, queues, and cloud infrastructure as system complexity evolves
