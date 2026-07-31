# APAS Authentication

## First administrator

Open `/setup` only when the school has no users. The form creates the first School Administrator, assigns every configured permission, creates a server-side session, and records the event in `audit_logs`.

## Session behavior

- Login creates an opaque, hashed session token that expires after 8 hours.
- The client sends the token as a Bearer credential.
- Protected API routes require a valid, non-revoked session for the active school tenant.
- Logout revokes the server-side session, clears the browser token, and returns to login.
- An invalid or expired session clears the local session and shows a friendly sign-in message.

## Local testing

1. Run migrations through `007_secure_access.sql` once.
2. Start server and client.
3. Open `/setup` for a fresh tenant, otherwise `/login`.

## Production follow-up

Use HTTPS, configure `APAS_DEFAULT_SCHOOL_CODE`, move the token to secure HTTP-only cookies, add rate limiting and password-reset delivery before production deployment.
