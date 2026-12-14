# Guia Turístico de Portugal

Projeto full-stack desenvolvido no âmbito da unidade curricular de **Programação Web / React**.
É um guia turístico de Portugal com uma área pública (destinos e monumentos) e uma área
privada de gestão protegida por autenticação JWT.

**Repositório:** <https://github.com/leonardobarros-boop/guia-turistico-portugal>

![Página inicial](docs/screenshots/01-home.jpg)

## Início rápido (recomendado)

Em Windows 10/11, com ligação à internet:

1. Descarregue o projeto (ou clone o repositório).
2. Faça duplo clique em **`start.cmd`** — ou corra `start.cmd` num terminal.

Na primeira execução o script prepara automaticamente tudo o que faltar:

- verifica o **Node.js** e instala-o com o `winget` se não existir;
- instala as dependências npm do `backend` e do `frontend`;
- usa o MySQL que já esteja a correr ou descarrega um **MySQL 9.5 portátil**
  (≈289 MB) para `%LOCALAPPDATA%`;
- cria o `backend/.env` com um `JWT_SECRET` aleatório;
- cria a base de dados `guia_turistico` e importa os utilizadores, destinos e
  monumentos de exemplo;
- inicia a API (porta 3001) e o frontend (porta 5173) e abre o navegador.

Nas execuções seguintes só arranca o que estiver em falta, sem reinstalar nada.
A primeira execução pode demorar alguns minutos por causa do download do MySQL.

| Comando | Efeito |
|---|---|
| `start.cmd` | arranca o projeto e abre o navegador |
| `start.cmd -NoBrowser` | arranca o projeto sem abrir o navegador |

Se já tiver um MySQL instalado com palavra-passe, crie/edite o `backend/.env`
antes de arrancar (ver [instalação manual](#instalação-e-execução-manual)).

## Funcionalidades

**Área pública**
- Página inicial com destaque, estatísticas e sugestões.
- Lista de **destinos** com pesquisa por nome/descrição e filtro por região.
- Página de detalhe de cada destino com os respetivos **monumentos** (relação 1:N).
- Lista global de **monumentos** com pesquisa por nome, localização ou destino.
- Página de contactos com formulário demonstrativo (não envia email).
- Layout responsivo (telemóvel, tablet e desktop), paleta azul/branco/bege e logótipo próprio.

**Área privada**
- Registo e login de utilizadores; sessão guardada em `localStorage`.
- Rotas privadas no frontend (`PrivateRoute`) e rotas protegidas no backend (JWT).
- CRUD completo de **destinos** (entidade principal).
- CRUD completo de **monumentos** por destino (entidade relacionada).
- Palavras-passe protegidas com **bcrypt**; nunca são guardadas em texto simples.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, CSS puro |
| Backend | Node.js, Express 4, JWT (`jsonwebtoken`), bcrypt, `mysql2` |
| Base de dados | MySQL 8/9 |
| Ferramentas | npm, Git e GitHub |

## Estrutura do projeto

```text
guia-turistico-portugal/
├── backend/
│   ├── middleware/auth.js      # Verificação do token JWT
│   ├── routes/auth.js          # Registo, login e /me
│   ├── routes/destinos.js      # CRUD de destinos + monumentos do destino
│   ├── routes/monumentos.js    # CRUD de monumentos
│   ├── sql/schema.sql          # Base de dados, tabelas e dados de exemplo
│   ├── db.js                   # Ligação ao MySQL (pool)
│   ├── server.js               # Entrada da API e tratamento de erros
│   ├── .env.example            # Modelo das variáveis de ambiente
│   └── package.json
├── frontend/
│   ├── public/imagens/         # Fotografias locais dos destinos/monumentos
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── context/            # AuthContext (sessão + JWT)
│   │   ├── pages/              # Uma página por rota
│   │   ├── services/api.js     # Funções de acesso à API
│   │   ├── App.jsx             # Rotas e layout
│   │   └── App.css / index.css # Estilos
│   ├── vite.config.js          # Proxy /api -> localhost:3001
│   └── package.json
├── docs/
│   ├── screenshots/            # Capturas de ecrã usadas no README
│   ├── relatorio.pdf           # Relatório completo do projeto
│   ├── relatorio-parte-4.md    # Pequeno relatório (modelo, rotas, decisões)
│   ├── relatorio-parte-4.pdf   # Versão PDF do pequeno relatório
│   └── guia-turistico.docx     # Versão Word (tabelas e diagrama formatados)
├── logs/                       # Criada pelo start.cmd (não versionada)
├── start.cmd                   # Arranque com duplo clique (Windows)
├── start.ps1                   # Script de arranque automático
├── ver-base-de-dados.cmd       # Consola MySQL ligada à base de dados
├── CREDITOS-IMAGENS.md         # Autores e licenças das fotografias
├── RELATORIO.md                # Relatório em Markdown
└── README.md
```

## Pré-requisitos

- **Windows 10 ou 11** e ligação à internet na primeira execução.
- **Node.js 18 ou superior** — opcional: o `start.cmd` instala o Node.js LTS
  com o `winget` se ainda não estiver instalado.
- **MySQL 8 ou superior** — opcional: se não houver MySQL a responder na porta
  3306, o `start.cmd` instala um MySQL 9.5 portátil em `%LOCALAPPDATA%`.
- Git (opcional, apenas para clonar).

## Instalação e execução manual

Os passos seguintes descrevem a instalação manual — úteis para usar um MySQL já
existente, outro utilizador/palavra-passe, ou para correr os serviços à mão.
Para o arranque automático, use o `start.cmd` (secção anterior).

### 1. Base de dados

Com o MySQL ligado, importe o esquema e os dados de exemplo:

```bash
mysql -u root -p < backend/sql/schema.sql
```

O script cria a base de dados `guia_turistico`, as tabelas `utilizadores`,
`destinos` e `monumentos`, e insere 2 utilizadores, 6 destinos e 8 monumentos.

> Se o seu MySQL tiver outro utilizador ou palavra-passe, ajuste o ficheiro `.env`
> no passo seguinte. O script também pode ser executado no MySQL Workbench,
> abrindo `backend/sql/schema.sql` e clicando em *Run*.

### 2. Backend (API)

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
# editar o .env com os dados do seu MySQL e um JWT_SECRET próprio
npm start
```

A API fica disponível em **http://localhost:3001**.
Teste rápido: **http://localhost:3001/api/ping**.

Variáveis do `.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=guia_turistico
JWT_SECRET=troca-este-segredo-por-um-valor-longo-e-aleatorio
JWT_EXPIRES=8h
```

O ficheiro `.env` está no `.gitignore` e **não deve** ser enviado para o GitHub.

### 3. Frontend (React)

Noutro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abrir **http://localhost:5173**. O Vite encaminha os pedidos `/api` para
`http://localhost:3001` (ver `vite.config.js`), pelo que não é preciso configurar
mais nada.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Conta de teste

| Email | Palavra-passe |
|---|---|
| `demo@guia.pt` | `123456` |

Também existe `maria@guia.pt` com a mesma palavra-passe. É possível criar novas
contas na página **Criar conta**.

## Consultar a base de dados

O projeto inclui o atalho **`ver-base-de-dados.cmd`**. Com duplo clique abre uma
consola do MySQL já ligada à base de dados `guia_turistico` e com UTF-8
configurado (acentos corretos).

Exemplos dentro da consola:

```sql
SHOW TABLES;
DESCRIBE destinos;
SELECT * FROM destinos;
SELECT * FROM monumentos;
SELECT * FROM utilizadores;  -- mostra os hashes bcrypt, não as palavras-passe
exit
```

Para executar uma consulta única, sem entrar na consola:

```bash
ver-base-de-dados.cmd -e "SELECT nome, regiao FROM destinos;"
```

O equivalente sem o atalho, na consola do Windows:

```bash
%LOCALAPPDATA%\Programs\mysql-9.5.0-winx64\bin\mysql.exe -u root --default-character-set=utf8mb4 guia_turistico
```

Para uma interface gráfica, qualquer cliente MySQL serve (HeidiSQL, DBeaver,
MySQL Workbench): servidor `127.0.0.1`, porta `3306`, utilizador `root` e
palavra-passe vazia — a instalação portátil criada pelo `start.cmd`. Os dados
ficam guardados em `%LOCALAPPDATA%\mysql-guia\data`.

## Rotas da API

Todas as rotas começam por `/api`. As rotas marcadas com 🔒 exigem o cabeçalho
`Authorization: Bearer <token>`.

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/registo` | Cria conta e devolve token JWT |
| POST | `/auth/login` | Valida credenciais e devolve token JWT |
| GET | `/auth/me` 🔒 | Dados do utilizador autenticado |

### Destinos (entidade principal)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/destinos` | Lista destinos. Aceita `?pesquisa=`, `?regiao=` e `?destaque=1` |
| GET | `/destinos/regioes` | Lista as regiões existentes (filtro) |
| GET | `/destinos/:id` | Destino + respetivos monumentos |
| POST | `/destinos` 🔒 | Cria destino |
| PUT | `/destinos/:id` 🔒 | Atualiza destino |
| DELETE | `/destinos/:id` 🔒 | Elimina destino e, por cascata, os seus monumentos |
| GET | `/destinos/:id/monumentos` | Monumentos de um destino |
| POST | `/destinos/:id/monumentos` 🔒 | Cria monumento associado ao destino |

### Monumentos (entidade relacionada)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/monumentos` | Lista todos. Aceita `?pesquisa=` e `?destino_id=` |
| GET | `/monumentos/:id` | Consulta um monumento |
| POST | `/monumentos` 🔒 | Cria monumento (recebe `destino_id`) |
| PUT | `/monumentos/:id` 🔒 | Atualiza monumento |
| DELETE | `/monumentos/:id` 🔒 | Elimina monumento |

Exemplo de pedido de login:

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@guia.pt","password":"123456"}'
```

Exemplo de criação de destino (substituir `<TOKEN>`):

```bash
curl -X POST http://localhost:3001/api/destinos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"nome":"Aveiro","regiao":"Centro","descricao":"A Veneza portuguesa.","descricao_longa":"Cidade de canais e ovos moles.","imagem":"/imagens/placeholder.svg","destaque":0}'
```

## Como testar a aplicação

1. Abrir `http://localhost:5173` e percorrer **Início**, **Destinos**,
   **Monumentos** e **Contactos**.
2. Em **Destinos**, pesquisar “porto” e filtrar por região; abrir um destino e
   confirmar que os monumentos aparecem.
3. Tentar abrir `/gestao` sem sessão: deve redirecionar para `/login`.
4. Entrar com `demo@guia.pt` / `123456`.
5. Em **Gestão**, criar, editar e apagar um destino. Na coluna **Monumentos**,
   criar, editar e apagar um monumento desse destino.
6. Terminar sessão e confirmar que `/gestao` volta a estar bloqueada.
7. Testar a API sem token (deve devolver **401**):

```bash
curl -X POST http://localhost:3001/api/destinos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Sem token"}'
```

Resultados esperados: `401` sem token, `201` ao criar, `200` ao consultar e
atualizar, e `200` ao eliminar. Estes cenários foram testados com sucesso
(ver relatório).

## Resolução de problemas

- **Logs:** o `start.cmd` guarda o registo de cada serviço na pasta `logs/`
  (`mysql.err.log`, `backend.err.log`, `frontend.err.log`).
- **Portas ocupadas:** a API usa a 3001 e o Vite a 5173. Se outra aplicação
  estiver nessas portas, feche-a ou altere `PORT` no `backend/.env` e a porta
  em `frontend/vite.config.js`.
- **MySQL com palavra-passe:** edite o `backend/.env` (`DB_HOST`, `DB_PORT`,
  `DB_USER`, `DB_PASSWORD`, `DB_NAME`) e volte a correr o `start.cmd`.
- **Recriar a base de dados:** `mysql -u root -p < backend/sql/schema.sql`
  apaga e volta a criar as tabelas com os dados de exemplo.
- **Primeira execução sem internet:** instale manualmente o Node.js LTS e o
  MySQL 8+ e siga a instalação manual acima.

## Segurança e decisões

- **JWT** assinado no backend e enviado pelo frontend em cada pedido privado.
- **bcrypt** com custo 10 para as palavras-passe.
- Consultas SQL sempre com **parâmetros** (`?`), evitando injeção de SQL.
- Validação dos campos obrigatórios no backend e mensagens de erro claras.
- `ON DELETE CASCADE` nos monumentos: apagar um destino remove os monumentos
  associados, mantendo a integridade referencial.
- A imagem de cada registo é um caminho local (`/imagens/...`) ou um URL; existe
  um `ImagemComFallback` que mostra uma imagem genérica quando o ficheiro falha.
- O formulário de contactos é **demonstrativo**, conforme o enunciado, e não
  envia emails.

## Créditos

- Fotografias: Wikimedia Commons, com autores e licenças em
  [`CREDITOS-IMAGENS.md`](CREDITOS-IMAGENS.md).
- Logótipo e restantes elementos gráficos: criados para este projeto.
- Projeto académico, sem fins comerciais.
