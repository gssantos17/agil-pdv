# Autenticação de sessão no navegador

O frontend autentica na API usando cookies `HttpOnly` de acesso e renovação. O JavaScript não lê nem armazena esses tokens; o perfil retornado pela API permanece somente em memória.

A API também valida antifalsificação (CSRF) nas operações que alteram dados autenticadas por cookies, e nas operações de login, renovação e logout. O frontend obtém um token em `GET /api/v1/auth/csrf-token` e o envia no cabeçalho `X-CSRF-TOKEN`; o cliente HTTP faz isso automaticamente. O token em cache é invalidado após login e logout, e uma requisição é repetida uma única vez com um novo token se a API retornar `CSRF_INVALIDO`. Clientes que usam somente o cabeçalho `Authorization: Bearer` não estão sujeitos à validação CSRF de cookies.

Ao iniciar, a aplicação consulta `GET /api/v1/auth/session`. Se o cookie de acesso tiver expirado, o cliente HTTP usa o cookie de renovação e repete a requisição. Ao sair, o refresh token é revogado e os dois cookies de autenticação são expirados.

No desenvolvimento local, `VITE_API_URL=/api/v1` usa o proxy do Vite. A origem local do frontend (`http://localhost:5174`) deve estar em `Cors:AllowedOrigins` na API, pois o proxy encaminha o cabeçalho de origem do navegador.

A API usa `Cookies:SameSite=Lax` por padrão, adequado a implantações no mesmo site. Se frontend e API forem hospedados em sites diferentes, configure `Cookies:SameSite=None`, use HTTPS nos dois e permita a origem exata do frontend em `Cors:AllowedOrigins`. Em produção, os cookies de autenticação são sempre marcados como `Secure`.
