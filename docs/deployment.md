# Deployment Architecture

## Overview

Modera is deployed using a separated frontend-backend architecture to simulate real-world production systems and understand deployment workflows, browser behavior, and infrastructure communication patterns.

The frontend and backend are independently deployed but connected through a reverse proxy layer using Vercel rewrites.

---

## Deployment Architecture

The system consists of two independently deployed services:

- Frontend: Vercel
- Backend: Railway
- Database: Supabase (PostgreSQL)

Vercel acts as both the frontend hosting platform and a reverse proxy layer for backend API communication.

```txt
Browser
   ↓
Vercel Frontend
   ↓
Vercel Rewrite / Reverse Proxy
   ↓
Railway Backend
   ↓
Supabase Database
```

---

## Frontend Deployment (Vercel)

The frontend is deployed on Vercel by connecting the GitHub repository.

Key points:
- Automatic CI/CD pipeline from GitHub
- Environment variables configured via Vercel dashboard
- React SPA served using Vite build output
- Routing handled via SPA fallback configuration
- API requests routed through Vercel rewrites

---

## Backend Deployment (Railway)

The backend is deployed on Railway as a standalone Node.js service.

Key points:
- GitHub-based deployment pipeline
- Environment variables configured in Railway dashboard
- Express server handles API requests
- Exposed via public Railway URL
- Stateless API design

---

## Reverse Proxy Layer (Vercel Rewrites)

Vercel rewrites act as a reverse proxy between frontend and backend.

Instead of calling the backend directly, the frontend sends requests to:

```
/api/*
```

Vercel internally forwards these requests to the Railway backend.

This approach:
- Simplifies frontend API calls
- Enables same-origin request behavior
- Reduces CORS complexity
- Stabilizes authentication and cookie handling

---

## Environment Management

Both services rely on environment variables for configuration.

Frontend (Vercel):
- API base configuration (handled via rewrites, minimal exposure)

Backend (Railway):
- Database connection string
- JWT secrets
- SMTP credentials
- Client origin configuration

---

## Deployment Flow

1. Code pushed to GitHub
2. Vercel auto-deploys frontend
3. Railway auto-deploys backend
4. Environment variables injected during build/runtime
5. Vercel rewrites route API requests to backend

---

## Key Deployment Learnings

- Deployment is not just hosting, it defines system behavior
- Browser-visible origin heavily impacts authentication behavior
- Reverse proxies can simplify distributed architecture
- Separating frontend and backend improves clarity and system understanding
- Environment variable management is critical for production stability
- CI/CD pipelines reduce manual deployment overhead and errors

---

## Current Limitations

- No custom domain or DNS configuration yet
- No advanced monitoring or logging setup
- No centralized deployment observability system
- Basic CI/CD without staging/production separation

---

## Future Improvements

- Custom domain setup with DNS management
- Production-grade CI/CD pipeline with staging environment
- Monitoring and logging system integration
- Containerization using Docker
- More advanced deployment strategies with scaling considerations