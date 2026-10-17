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

## Deploy local de testes no Windows

O cenário de teste atual usa Caddy para servir o frontend e encaminhar `/api` para a API ASP.NET Core, com PostgreSQL local. O iniciador `Start-AgilPdv.bat` chama `Start-AgilPdv.ps1`; os dois arquivos ficam na raiz deste repositório e devem ser copiados para `C:\Caddy`.

### Requisitos e pastas

- Windows x64, Node.js/npm e .NET SDK 8 para gerar os builds.
- Caddy em `C:\Caddy\caddy.exe` e configuração em `C:\Caddy\Caddyfile`.
- PostgreSQL instalado em `C:\Users\<usuario>\PostgreSQL`, com `bin\pg_ctl.exe`, `bin\pg_isready.exe` e dados em `data`.
- Esta configuração de teste tem o caminho do PostgreSQL fixado para `C:\Users\02883918538\PostgreSQL`; ajuste `Start-AgilPdv.ps1` se a instalação estiver em outro local.
- Diretórios publicados: `C:\Caddy\www` (frontend) e `C:\Caddy\api` (backend).

### Configurar os segredos e o banco

Crie o banco e o usuário PostgreSQL conforme o ambiente. Em banco novo, aplique os scripts SQL descritos no README do backend, começando por `01_init_schema.sql` e, para dados de desenvolvimento, opcionalmente `02_seed_data.sql`.

O iniciador lê os valores de `C:\Caddy\AgilPdv.settings.json` e os fornece à API como variáveis de ambiente. O modelo `AgilPdv.settings.example.json` pertence ao repositório do servidor Caddy. Copie-o para criar o arquivo local:

```powershell
Copy-Item C:\Caddy\AgilPdv.settings.example.json C:\Caddy\AgilPdv.settings.json
notepad C:\Caddy\AgilPdv.settings.json
```

Edite somente os valores:

```json
{
  "ConnectionString": "Host=127.0.0.1;Port=5432;Database=agilpdv_db;Username=SEU_USUARIO;Password=SUA_SENHA",
  "JwtSecretKey": "CHANGE_ME_PARA_UMA_CHAVE_ALEATORIA_FORTE_COM_PELO_MENOS_32_BYTES",
  "BackupDirectory": "C:\\Caddy\\backups",
  "BackupPostgresBinPath": "C:\\Users\\02883918538\\PostgreSQL\\bin",
  "BackupTimeoutMinutes": 30
}
```

- `ConnectionString`: credenciais do banco PostgreSQL local.
- `JwtSecretKey`: chave secreta aleatória com pelo menos 32 bytes. Gere-a localmente com um gerador criptograficamente seguro; não reutilize uma chave pública ou de outro ambiente.
- `BackupDirectory`: diretório de destino dos dumps criptografados.
- `BackupPostgresBinPath`: diretório com `pg_dump.exe` e `pg_restore.exe`.
- `BackupTimeoutMinutes`: limite para o endpoint aguardar o backup (1 a 180 minutos; padrão 30).

A chave de criptografia dos arquivos de backup não é `JwtSecretKey` nem precisa ser preenchida no JSON. O utilitário operacional mantido no repositório Caddy, `Backup-AgilPdv.ps1 -InitializeEncryption`, gera uma chave aleatória própria, protege a cópia local com DPAPI para a conta Windows atual e exibe uma chave de recuperação uma única vez. Guarde essa chave de recuperação fora do computador e fora do JSON; não reutilize a chave JWT.

Para gerar uma chave Base64 localmente, execute no PowerShell e copie o resultado para `JwtSecretKey`:

```powershell
$bytes = New-Object byte[] 64
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
$rng.Dispose()
Remove-Variable bytes, rng
```

O iniciador verifica se o JSON existe, se os valores foram preenchidos e se a chave atende ao tamanho mínimo. O arquivo ativo `AgilPdv.settings.json` não deve ser versionado nem compartilhado: contém segredos em texto simples. Restrinja o acesso ao arquivo/conta do Windows e mantenha-o fora do frontend e do Caddyfile. O modelo de exemplo pode ser versionado; o arquivo ativo está excluído pelo `.gitignore`.

### Gerar e instalar os builds

1. No diretório deste frontend, gere os arquivos estáticos e copie o conteúdo de `dist`:

   ```powershell
   npm ci
   npm run build
   New-Item -ItemType Directory -Force C:\Caddy\www
   Copy-Item .\dist\* C:\Caddy\www -Recurse -Force
   ```

2. No repositório do backend, publique a API autocontida para Windows x64. Pare a API antes de publicar, pois o Windows bloqueia as DLLs que estão em uso:

   ```powershell
   dotnet publish .\src\AgilPdv.Api\AgilPdv.Api.csproj `
     --configuration Release `
     --runtime win-x64 `
     --self-contained true `
     --output C:\Caddy\api
   ```

3. Obtenha do repositório do servidor Caddy os arquivos operacionais `Start-AgilPdv.bat`, `Start-AgilPdv.ps1`, `Backup-AgilPdv.ps1`, `AgilPdv-Backup.bat` e `AgilPdv.settings.example.json`. Eles não fazem parte do frontend. Crie `AgilPdv.settings.json` a partir do exemplo e informe as credenciais reais. O iniciador espera encontrar também `caddy.exe`, `Caddyfile`, `www\index.html`, `api\AgilPdv.Api.exe` e a instalação local do PostgreSQL nos caminhos acima. O `Start-AgilPdv.ps1` inicia o PostgreSQL se ele não estiver ativo.

### Configurar e executar o Caddy

Salve como `C:\Caddy\Caddyfile` (sem extensão `.txt`):

```caddyfile
{
    http_port 8080
    https_port 8443
}

localhost:8443 {
    tls internal
    encode zstd gzip
    root * C:/Caddy/www

    handle /api/* {
        reverse_proxy 127.0.0.1:5062
    }

    handle {
        try_files {path} /index.html
        file_server
    }
}
```

Valide e formate a configuração:

```powershell
C:\Caddy\caddy.exe fmt --overwrite C:\Caddy\Caddyfile
C:\Caddy\caddy.exe validate --config C:\Caddy\Caddyfile --adapter caddyfile
```

Feche instâncias anteriores da API e do Caddy antes de iniciar. Execute `C:\Caddy\Start-AgilPdv.bat`; ele verifica/inicia PostgreSQL, inicia a API em `127.0.0.1:5062` e então inicia o Caddy. Acesse `https://localhost:8443`. Não feche as janelas dos processos enquanto estiver testando. As portas `5062`, `5432` e `8443` precisam estar disponíveis para os serviços correspondentes.

O Caddy usa uma autoridade certificadora local (`tls internal`); o certificado raiz é confiado pelo Windows local após a instalação. Este teste só configura `localhost` neste computador. Acesso por outros caixas, DNS local, certificados nos outros dispositivos e execução automática como serviço ainda precisam ser configurados separadamente.

O iniciador não cria o banco nem migra o schema; essas etapas continuam manuais. Se a inicialização falhar, confira `AgilPdv.settings.json`, o log do PostgreSQL (`C:\Users\02883918538\PostgreSQL\postgres.log`) e as mensagens nas janelas da API/Caddy.

### Backup, agendamento e restauração do PostgreSQL

O utilitário operacional fica em `C:\Caddy`. Abra `C:\Caddy\AgilPdv-Backup.bat` para inicializar a chave, fazer backup manual, configurar o agendamento, restaurar um backup ou abrir a pasta de arquivos. O script usa as ferramentas PostgreSQL em `%USERPROFILE%\PostgreSQL\bin`; os arquivos criptografados e o log ficam em `C:\Caddy\backups`.

Na primeira execução, escolha **1** no menu e guarde a chave de recuperação em um gerenciador de senhas ou outro local seguro fora do computador e de qualquer pasta sincronizada. Ela é exibida uma única vez. Se a criptografia já estiver inicializada, a opção 1 informa isso e não substitui a chave. A chave local DPAPI funciona apenas para a conta Windows atual; em outra máquina ou depois de formatar, a restauração pede a chave de recuperação. Sem essa chave, preserve o computador e a conta Windows que ainda conseguem usar a cópia DPAPI; não renomeie nem remova `backup-key.dpapi`, pois os backups existentes dependem dela.

No PDV, o campo opcional **Endereço de entrega** determina a modalidade: preenchido, a venda é uma entrega; vazio, é retirada. O endereço livre fica gravado na venda e aparece no comprovante térmico/PDF, na listagem e nos relatórios analíticos. Para bancos existentes, aplique o script `11_endereco_entrega_venda.sql` do repositório backend antes de usar a versão que inclui esse campo.

Escolha **2** para criar e validar um backup manual. O primeiro backup também é restaurado em um banco temporário para validar o ciclo. Escolha **3** para instalar a tarefa diária; informe o horário de fechamento no formato `HH:mm`. Ela executa às `02:00`, `06:00`, `10:00`, `14:00`, `18:00`, `22:00` e no horário informado, enquanto a conta Windows estiver conectada.

Para restaurar após falha ou troca de computador, instale PostgreSQL e configure `C:\Caddy\AgilPdv.settings.json` com credenciais que possam apagar e criar o banco de destino. Baixe um arquivo completo `.pgdump.aes` do Google Drive, abra o menu e escolha **4**. Informe o caminho do arquivo se ele não estiver em `C:\Caddy\backups`, digite a chave de recuperação e confirme digitando `APAGAR nome_do_banco`. O destino é apagado e recriado; o arquivo é autenticado e validado antes dessa etapa. A restauração recupera o banco de dados, não o Windows, o Caddy, certificados ou demais arquivos da aplicação.

Sincronize os arquivos `.pgdump.aes` para fora deste computador e mantenha a chave de recuperação separada. Aguarde a sincronização terminar. Não sincronize a pasta ativa `data` do PostgreSQL. A retenção automática não está habilitada.

### Backup manual pela interface

A página inicial apresenta o botão **Fazer backup agora** para qualquer usuário autenticado. Ele chama `POST /api/v1/backups/manual`; a autenticação e a proteção CSRF da API são aplicadas normalmente. O serviço da API executa `pg_dump.exe`, valida o arquivo com `pg_restore.exe` e cifra o resultado no mesmo formato usado pelos backups do script; não inicia o BAT nem o PowerShell. A operação informa o arquivo criado ou orienta a consultar `C:\Caddy\backups\backup.log` e os logs da API em caso de falha. O endpoint retorna conflito se outro backup (API, agendador ou BAT) já estiver executando.

O iniciador atualizado carrega `AgilPdv:BackupDirectory`, `AgilPdv:BackupPostgresBinPath` e `AgilPdv:BackupTimeoutMinutes`. A chave DPAPI deve estar inicializada pela mesma conta Windows do processo da API. A execução pelo botão é manual e não altera os horários da tarefa. A tarefa agendada usa o mesmo script operacional do menu.

### Vouchers no PDV

Administradores cadastram vouchers em **Administração > Vouchers**, vinculando o código a uma categoria, percentual, validade, limite global de utilizações e formas de pagamento permitidas. O campo de limite vazio não restringe a quantidade; a lista mostra utilizações realizadas e limite configurado. No PDV, o operador informa o código do voucher; o backend recalcula o desconto da categoria elegível e, ao finalizar, exige que todas as formas de pagamento da venda estejam entre as permitidas. O registro do uso fica associado à venda.
