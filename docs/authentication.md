# Browser session authentication

The frontend authenticates with the API using HttpOnly access and refresh cookies. JavaScript never reads or stores either token. The user profile returned by the API is held in memory only.

The API also uses antiforgery validation for state-changing requests authenticated with cookies, and for login, refresh, and logout. The frontend obtains a request token from `GET /api/v1/auth/csrf-token` and sends it as `X-CSRF-TOKEN`; the API client does this automatically. It invalidates the cached token after login/logout and retries a request once with a fresh token if the API returns `CSRF_INVALIDO`. Existing non-browser clients using only an `Authorization: Bearer` header are not subject to cookie CSRF validation.

At startup, the app requests `GET /api/v1/auth/session`. If the access cookie expired, the API client uses the refresh cookie and retries the request. Logging out revokes the refresh token and expires both authentication cookies.

For local development, `VITE_API_URL=/api/v1` uses the Vite proxy. The local API origin (`http://localhost:5174`) must be listed in the API's `Cors:AllowedOrigins` if requests are cross-origin.

The API defaults to `Cookies:SameSite=Lax`, suitable for same-site deployments. If the frontend and API are hosted on different sites, configure `Cookies:SameSite=None`, serve both over HTTPS, and configure the exact frontend origin in `Cors:AllowedOrigins`. Production authentication cookies are always marked `Secure`.
