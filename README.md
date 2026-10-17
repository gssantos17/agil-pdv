# Ágil PDV — Frontend

Aplicação web de ponto de venda e gestão, construída em React e TypeScript. O frontend consome a API Ágil PDV, oferece interface responsiva e inclui suporte a Progressive Web App (PWA).

## Tecnologias

- React 19 e TypeScript
- Vite 8
- React Router
- Zustand
- Axios
- Tailwind CSS
- PWA com `vite-plugin-pwa` e Workbox

## Requisitos

- Node.js `^20.19.0` ou `>=22.12.0`, e npm
- API Ágil PDV em execução para usar as funcionalidades integradas

## Desenvolvimento local

1. Instale as dependências:

   ```powershell
   npm ci
   ```

2. Crie o arquivo local de ambiente a partir do exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

   O exemplo configura `VITE_API_URL=/api/v1`. Não coloque segredos nesse arquivo: variáveis `VITE_` são incluídas no bundle e podem ser vistas pelo navegador.

3. Inicie a API. Por padrão, o proxy de desenvolvimento do Vite encaminha `/api` para `http://localhost:5062`. Se a API estiver em outro endereço, ajuste o proxy em `vite.config.ts`. A origem local do frontend (`http://localhost:5174`) também precisa estar permitida em `Cors:AllowedOrigins` na configuração da API.

4. Inicie a aplicação:

   ```powershell
   npm run dev
   ```

   Abra `http://localhost:5174`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor Vite para desenvolvimento |
| `npm run build` | Executa o type-check do TypeScript e gera o build de produção em `dist/` |
| `npm run preview` | Serve localmente o build de produção |
| `npm run lint` | Executa ESLint |
| `npm test` | Verifica tipos dos testes e executa-os uma vez |
| `npm run test:watch` | Executa os testes em modo de observação |

Os testes de domínio ficam em `tests/domain`.

## Estrutura principal

- `src/app`: composição e roteamento da aplicação.
- `src/components`: componentes reutilizáveis.
- `src/domain`: regras e tipos de domínio.
- `src/feature`: funcionalidades organizadas por domínio.
- `src/hooks`: hooks compartilhados.
- `src/layouts`: estruturas de página.
- `src/pages`: páginas e telas.
- `src/services`: comunicação com a API.
- `src/types`: tipos compartilhados.
- `src/utils`: utilitários.
- `src/assets` e `public`: recursos estáticos.
- `docs`: documentação complementar.

## Autenticação

A autenticação no navegador usa cookies `HttpOnly` de acesso e renovação e proteção CSRF. O cliente HTTP obtém e envia o token CSRF automaticamente. Para detalhes sobre sessão, renovação, logout, proxy e configuração entre sites, consulte [docs/authentication.md](./docs/authentication.md).

## PWA

O build configura o manifest e o service worker por meio do plugin PWA. O service worker armazena os recursos estáticos para abrir a interface sem conexão; as operações que dependem da API, incluindo vendas, continuam exigindo conexão. Respostas da API não são armazenadas em cache.

Quando uma nova versão estiver pronta, a aplicação solicita confirmação antes de recarregar, evitando interromper um atendimento em andamento. Para validar a instalação e o cache, use um build de produção servido por HTTPS ou em `localhost`; o servidor de desenvolvimento não habilita o PWA por padrão.
