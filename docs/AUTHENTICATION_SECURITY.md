# Authentication security hardening

## Session and cookie controls

APAS stores an opaque, random session value only in the `apas_session` HTTP-only cookie. The database stores only its SHA-256 hash. The cookie uses `SameSite=Lax` by default and `Secure` automatically when `NODE_ENV=production`. Never put the raw session value, password, or password hash in API responses, logs, audit data, local storage, or session storage.

Sessions have both an absolute expiry (`APAS_SESSION_MAX_HOURS`, default 8 hours) and a sliding idle expiry (`APAS_SESSION_IDLE_MINUTES`, default 30 minutes). Logout marks the server session revoked immediately and clears both session and CSRF cookies.

## CSRF and CORS

The browser first requests `GET /api/v1/auth/csrf-token`. APAS places a random readable `apas_csrf` cookie and requires the matching `X-CSRF-Token` header for every state-changing request, including login, setup, logout, and protected writes. It also validates `Origin` against `APAS_WEB_ORIGIN` when an Origin header is supplied.

Set `APAS_WEB_ORIGIN` to the exact HTTPS frontend origins, separated by commas. The API enables credentialed CORS only for these origins. Do not use `*` with credentials.

## Tenant isolation and reverse proxies

The browser cannot choose a tenant with a header. Development uses the server-only `APAS_DEFAULT_SCHOOL_CODE`. Production requires `APAS_TENANT_DOMAIN` and resolves the tenant from `<school-code>.<APAS_TENANT_DOMAIN>`. Configure the reverse proxy to forward the original Host and set `APAS_TRUST_PROXY=true` only when the proxy is trusted.

Terminate HTTPS at the load balancer or reverse proxy before production. Set `NODE_ENV=production`; this marks both cookies Secure. Ensure the proxy redirects HTTP to HTTPS and does not allow untrusted forwarded-host headers.

## Login protection

Failed credentials are tracked by a hashed tenant + email + network combination. Five failures cause a temporary cooldown for that exact combination, rather than globally locking a user account and allowing easy denial of service. A separate tenant + network request limit reduces credential-stuffing pressure. These values are configurable with the `APAS_LOGIN_*` and `APAS_NETWORK_RATE_*` variables.

## Database and test environment

For a new or disposable database, apply every schema file in this exact order: `000_legacy_core_schema.sql`, then `001_create_academic_years.sql` through `009_authentication_hardening.sql`. Create a least-privilege database user for `APAS_DB_USER`; never use the MySQL root account in production.

Integration tests intentionally require both `APAS_INTEGRATION_TEST=true` and a database name matching `apas_test` or `apas_test_*`; any other database name is skipped. This prevents destructive setup and cleanup from running against development or production. Create and migrate the disposable database, then run:

```powershell
$mysql='C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe'
& $mysql -uroot -p -e "CREATE DATABASE apas_test CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci"
Get-ChildItem .\database\schema\*.sql | Sort-Object Name | ForEach-Object { Get-Content $_ | & $mysql -uroot -p apas_test }
$env:APAS_INTEGRATION_TEST='true'
$env:APAS_TEST_DB_NAME='apas_test'
$env:APAS_DB_NAME='apas_test'
$env:APAS_DB_PASSWORD='your-test-password'
Set-Location .\server
npm ci
npm test
```

The integration suite creates and removes only authentication test records in that disposable database. Do not point it at production.

## Deployment tasks still required

- Configure HTTPS termination, HSTS, trusted proxy headers, and production CORS origins.
- Store database credentials and future password-reset email credentials in a managed secret store.
- Implement password-reset email delivery separately; it is deliberately not included in this hardening slice.
