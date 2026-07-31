# APAS Authentication

## First administrator

Open `/setup` only when the school has no users. The form creates the first School Administrator, assigns every configured permission, creates a server-side session, and records the event in `audit_logs`.

## Session behavior

- Login creates an opaque, hashed server-side session with absolute and idle expiry.
- The raw session is held only in an HTTP-only browser cookie; the client never receives it as a response value or stores it in browser storage.
- State-changing requests require a CSRF cookie and matching header.
- Protected API routes require a valid, non-revoked session for the active school tenant.
- Logout immediately revokes the server-side session, clears cookies, and returns to login.
- An invalid, revoked, idle, or expired session shows a friendly sign-in message.

## Local testing

1. Run migrations through `009_authentication_hardening.sql` once.
2. Start server and client.
3. Open `/setup` for a fresh tenant, otherwise `/login`.

## Production follow-up

Configure HTTPS termination, production tenant domains, CORS, trusted proxy settings, and a secret store before deployment. Password-reset delivery remains a separate deployment feature. See `AUTHENTICATION_SECURITY.md` for the complete production configuration.
