# Authentication Flow

## Overview
This document explains the authentication architecture currently used in Modera, including JWT-based authentication, access and refresh token flow, cookie handling, browser behavior, reverse proxying, and deployment-related authentication challenges.

The system uses short-lived access tokens and long-lived refresh tokens to maintain authenticated user sessions securely.

Access tokens are maintained in frontend memory and attached with authenticated API requests, while refresh tokens are stored in secure HTTP-only cookies. When an access token expires, the refresh token is used to generate a new authenticated session without forcing the user to log in again.

This document also covers important learnings around SameSite cookies, cross-origin requests, browser security policies, and how reverse proxying through Vercel rewrites helped stabilize authentication behavior across environments.

## Authentication Strategy
Modera currently uses JWT-based authentication with separate access and refresh tokens.

The access token is short-lived and used to authenticate protected API requests. It is maintained in frontend memory instead of localStorage to reduce exposure to XSS-related risks.

The refresh token is long-lived and stored inside secure HTTP-only cookies. This allows the backend to regenerate authenticated sessions without requiring users to repeatedly log in while also preventing frontend JavaScript from directly accessing the refresh token.

This split-token approach helps balance security, session persistence, and user experience while keeping the authentication flow relatively simple and scalable for the current architecture.

## Access Token Flow
1. After successful login, the backend validates the user credentials and generates both an access token and a refresh token.

2. The access token is returned to the frontend response and maintained in frontend memory.

3. For protected API requests, the frontend attaches the access token inside the `Authorization` header using the `Bearer <token>` format.

4. The backend authentication middleware extracts and validates the token before allowing access to protected routes.

5. If the access token is expired or invalid, the backend responds with an unauthorized response (`401`), after which the frontend attempts session recovery using the refresh token flow.

## Refresh Token Flow
1. During login, the backend generates both an access token and a refresh token.

2. The refresh token is stored inside a secure HTTP-only cookie using appropriate cookie configurations such as `SameSite=None` and `Secure` for cross-origin environments.

3. Since the refresh token is stored inside an HTTP-only cookie, frontend JavaScript cannot directly access it. The browser automatically manages and attaches the cookie during authenticated requests.

4. Cross-origin cookie handling required both:
   - `withCredentials: true` on the frontend
   - `credentials: true` in backend CORS configuration

5. When the access token expires, protected API requests receive a `401 Unauthorized` response.

6. The frontend interceptor then sends a request to the refresh API endpoint. The backend extracts the refresh token from cookies, validates it, and generates a new access token if the session is still valid.

7. This flow helps maintain persistent authenticated sessions without forcing users to repeatedly log in unless the refresh token becomes invalid or expires.

## Cookie Strategy
Refresh tokens are stored inside secure HTTP-only cookies instead of frontend-accessible storage.

### Why HTTP-only Cookies?

HTTP-only cookies prevent frontend JavaScript from directly accessing refresh tokens, helping reduce exposure to XSS-related attacks. The browser automatically manages these cookies during authenticated requests.

### Why `Secure`?

The `Secure` cookie flag ensures that cookies are only transmitted over HTTPS connections in production environments.

### Why `SameSite=None`?

Since the frontend and backend were initially deployed on different origins, cross-origin cookie transmission was required.

Using `SameSite=None` allowed browsers to include cookies during cross-origin API requests. Without this configuration, browsers often blocked or ignored refresh-token cookies during authentication requests.

### Important Browser Behavior Learned

Modern browsers apply strict security rules around cross-origin cookies, credentials, and session handling.

Even after configuring `SameSite=None` and `Secure`, stricter browser behavior in incognito/private browsing environments still created authentication inconsistencies. This later became one of the main reasons for adopting reverse proxy based same-origin communication using Vercel rewrites.

## Frontend Authentication Handling
The frontend maintains authentication state using a global auth state system with three primary states:

- `authenticated`
- `unauthenticated`
- `checking`

After successful login, the frontend receives the access token from the backend and updates the application state to `authenticated`.

During logout or failed session recovery, the application transitions to the `unauthenticated` state.

On initial application load or session validation, the frontend temporarily enters the `checking` state while attempting token recovery through the refresh API. This helps maintain a smoother user experience by avoiding incorrect UI rendering before authentication validation completes.

Access tokens are maintained in frontend memory and attached to protected API requests using the `Authorization: Bearer <token>` header format.

Refresh tokens are automatically handled by the browser through secure HTTP-only cookies.

## Reverse Proxy and Same-Origin Architecture
Initially, the frontend and backend were deployed on separate origins using Vercel and Railway. This created cross-origin authentication and cookie-handling complexity across browsers.

To simplify API communication and stabilize authentication behavior, Vercel rewrites were introduced as a reverse proxy layer.

Instead of directly calling the Railway backend from the browser, frontend API requests are sent to the Vercel domain using relative API paths. Vercel internally forwards these requests to the Railway backend.

This architecture makes the browser perceive requests as same-origin requests even though the backend remains independently deployed.

```txt
Browser
   ↓
Vercel Frontend
   ↓
Vercel Rewrite / Reverse Proxy
   ↓
Railway Backend
```

This significantly improved cookie consistency and reduced cross-origin authentication issues.

## Cross-Origin Cookie Issues
During the initial deployment setup, the frontend and backend existed on separate origins.

Because refresh tokens were stored inside cookies, browser security policies around cross-origin credential handling became important.

Several configurations were required simultaneously for cookies to function correctly across origins:

- `SameSite=None`
- `Secure=true`
- `withCredentials=true` on frontend requests
- `credentials: true` in backend CORS configuration

Even with these configurations, browser behavior remained inconsistent across environments and browsing modes, especially when stricter privacy policies were applied.

## Incognito Mode Issue
One major issue encountered during deployment was inconsistent refresh-token behavior in browser incognito/private browsing modes.

Although authentication worked in normal browser sessions, refresh-token cookies were sometimes blocked or ignored in incognito environments due to stricter browser privacy policies around third-party and cross-origin cookies.

This issue exposed an important architectural learning:

Browser authentication behavior is heavily influenced by the browser's perceived origin rather than the actual internal infrastructure topology.

## Why Vercel Rewrites Solved the Problem
The issue was resolved by routing frontend API requests through Vercel rewrites acting as a reverse proxy.

Instead of exposing the Railway backend origin directly to the browser, API requests were sent to the same visible Vercel origin used by the frontend.

```txt
Frontend Request
/api/*
   ↓
Vercel Rewrite
   ↓
Railway Backend
```

Because the browser now perceived requests as same-origin communication, cookie handling became significantly more stable across environments, including incognito/private browsing modes.

This architecture also reduced the practical complexity of CORS handling for authenticated frontend requests.

## Important Learnings
- Browser-visible origin is often more important than internal infrastructure topology for authentication behavior.

- Reverse proxies can simplify frontend-backend communication and stabilize browser authentication handling.

- Cross-origin cookie handling requires multiple browser, frontend, and backend configurations to work together correctly.

- Authentication systems are deeply connected with browser security policies, deployment topology, and infrastructure decisions.

- Real-world infrastructure understanding develops more effectively through implementation and debugging rather than isolated theory consumption.

## Future Improvements
- Token rotation improvements
- Session invalidation handling
- Better auth observability and monitoring
- Background session management improvements
- More advanced role-based authorization systems
- Migration toward more production-oriented email and async infrastructure