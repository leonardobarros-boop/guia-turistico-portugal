# Guia Turístico de Portugal

Projeto full-stack desenvolvido no âmbito da unidade curricular de **Programação Web / React**.
É um guia turístico de Portugal com uma área pública (destinos e monumentos),
favoritos por utilizador e uma área de gestão reservada ao administrador,
protegida por autenticação JWT.

**Repositório:** <https://github.com/leonardobarros-boop/guia-turistico-portugal>

![Página inicial](docs/screenshots/01-home.jpg)

## Tema e entidades do sistema

O tema é um **guia turístico de Portugal**: um site onde qualquer visitante
consulta destinos e monumentos, e onde os utilizadores registados podem guardar
favoritos. A gestão dos conteúdos é feita por um administrador.

O sistema tem quatro entidades:

| Entidade | Campos principais | Relações |
|---|---|---|
| **Utilizador** | `nome`, `email` (único), `password_hash`, `role` (`utilizador`/`admin`) | Tem muitos favoritos |
| **Destino** | `nome`, `regiao`, `descricao`, `descricao_longa`, `imagem`, `destaque` | Tem muitos monumentos; pode ser favorito de vários utilizadores |
| **Monumento** | `nome`, `localizacao`, `descricao`, `imagem`, `destino_id` | Pertence a um destino; pode ser favorito de vários utilizadores |
| **Favorito** | `utilizador_id`, `destino_id` **ou** `monumento_id` | Liga um utilizador a um destino ou a um monumento |

- **Destino 1 : N Monumento** — cada monumento pertence a um destino; apagar o
  destino apaga os seus monumentos (`ON DELETE CASCADE`).
- **Utilizador N : M Destino/Monumento** — através da tabela `favoritos`, com um
  par único por utilizador e uma restrição `CHECK` que garante que cada favorito
  aponta exatamente para um destino **ou** para um monumento.
- Novos registos são sempre `utilizador`; só a conta de administrador (criada
  pelos dados de exemplo) pode gerir destinos e monumentos.

## Como iniciar

1. Descarregue o projeto (ou clone o repositório).
2. Corra **`start.cmd`** — duplo clique no ficheiro ou `start.cmd` num terminal.

É tudo. O script instala e arranca o que for necessário e abre o site em
<http://localhost:5173> quando estiver pronto. **Não é preciso instalar Node.js,
MySQL nem importar a base de dados à mão.**

Na primeira execução pode demorar alguns minutos, porque descarrega um MySQL 9.5
portátil (≈289 MB). Nas execuções seguintes só arranca o que estiver em falta.

| Comando | Efeito |
|---|---|
| `start.cmd` | arranca o projeto e abre o navegador |
| `start.cmd -NoBrowser` | arranca o projeto sem abrir o navegador |

O script trata automaticamente de:

- verificar e instalar o **Node.js** (com o `winget`) se não existir;
- instalar as dependências npm do `backend` e do `frontend`;
- usar o MySQL que já esteja a correr ou descarregar um **MySQL portátil** para
  `%LOCALAPPDATA%`;
- criar o `backend/.env` com um `JWT_SECRET` aleatório;
- criar a base de dados `guia_turistico` e importar os dados de exemplo;
- iniciar a API (porta 3001) e o frontend (porta 5173).

Só é necessário Windows 10/11 e ligação à internet na primeira execução.
Os registos de cada serviço ficam na pasta `logs/`.

## Execução manual (passo a passo)

Alternativa ao `start.cmd`, útil noutro sistema operativo ou para ver cada
componente em separado. Requer **Node.js 18+** e **MySQL 8/9**.

### 1. Base de dados

```bash
mysql -u root -p < backend/sql/schema.sql
```

O script cria a base de dados `guia_turistico`, as quatro tabelas e os dados de
exemplo (2 utilizadores, 6 destinos e 8 monumentos). Também pode ser executado
num cliente gráfico (no HeidiSQL: ligar ao servidor, botão direito na ligação →
*Run SQL file*).

### 2. Backend (API)

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
npm install
npm start                   # API em http://localhost:3001
```

No `.env`, ajuste `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` se o
seu MySQL for diferente, e defina um `JWT_SECRET` próprio. Durante o
desenvolvimento pode usar `npm run dev` (reinicia sozinho a cada alteração).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                 # site em http://localhost:5173
```

O Vite faz proxy de `/api` para `http://localhost:3001` (ver
`frontend/vite.config.js`), por isso o backend tem de estar a correr. Para gerar
a versão de produção: `npm run build` (resultado em `frontend/dist/`).

## Funcionalidades

**Área pública**
- Página inicial com destaque, estatísticas e sugestões.
- Lista de **destinos** com pesquisa por nome/descrição e filtro por região.
- Página de detalhe de cada destino com os respetivos **monumentos** (relação 1:N).
- Lista global de **monumentos** com pesquisa por nome, localização ou destino.
- Página de contactos com formulário demonstrativo (não envia email).
- Layout responsivo (telemóvel, tablet e desktop), paleta azul/branco/bege e logótipo próprio.

**Área privada** (com sessão iniciada)
- Registo e login de utilizadores; sessão guardada em `localStorage`.
- **Apenas administradores** podem criar, editar e apagar **destinos** e
  **monumentos**. As rotas da API verificam o papel (`role`) no token JWT e
  devolvem **403** aos restantes utilizadores.
- Qualquer utilizador com sessão pode guardar **destinos e monumentos nos
  favoritos** e consultá-los na página **Favoritos**.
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
│   ├── middleware/auth.js      # Token JWT + verificação de administrador
│   ├── routes/auth.js          # Registo, login e /me
│   ├── routes/destinos.js      # CRUD de destinos (admin) + monumentos do destino
│   ├── routes/monumentos.js    # CRUD de monumentos (admin)
│   ├── routes/favoritos.js     # Favoritos de cada utilizador
│   ├── sql/schema.sql          # Base de dados, tabelas e dados de exemplo
│   ├── sql/migracao-admin-favoritos.sql  # Migração para bases antigas
│   ├── db.js                   # Ligação ao MySQL (pool)
│   ├── server.js               # Entrada da API e tratamento de erros
│   ├── .env.example            # Modelo das variáveis de ambiente
│   └── package.json
├── frontend/
│   ├── public/imagens/         # Fotografias locais dos destinos/monumentos
│   ├── src/
│   │   ├── components/         # Componentes reutilizáveis
│   │   ├── context/            # AuthContext (sessão + JWT) e FavoritosContext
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
├── ver-base-de-dados.cmd       # Abre o HeidiSQL ligado à base de dados
├── CREDITOS-IMAGENS.md         # Autores e licenças das fotografias
├── RELATORIO.md                # Relatório em Markdown
└── README.md
```

## Contas de teste

| Email | Palavra-passe | Papel |
|---|---|---|
| `demo@guia.pt` | `123456` | **administrador** (pode gerir destinos e monumentos) |
| `maria@guia.pt` | `123456` | utilizador normal (só consulta e usa favoritos) |

É possível criar novas contas na página **Criar conta**; as contas criadas pelo
registo são sempre utilizadores normais.

Para uma interface gráfica, qualquer cliente MySQL serve (HeidiSQL, DBeaver,
MySQL Workbench): servidor `127.0.0.1`, porta `3306`, utilizador `root` e
palavra-passe vazia — a instalação portátil criada pelo `start.cmd`. Os dados
ficam guardados em `%LOCALAPPDATA%\mysql-guia\data`.

## Rotas da API

Todas as rotas começam por `/api`. As rotas marcadas com 🔒 exigem sessão
(cabeçalho `Authorization: Bearer <token>`); as marcadas com 🔐 exigem sessão de
**administrador** (`role = admin`). Sem token a API responde **401**; com um
utilizador normal nas rotas de administração responde **403**.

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
| POST | `/destinos` 🔐 | Cria destino (admin) |
| PUT | `/destinos/:id` 🔐 | Atualiza destino (admin) |
| DELETE | `/destinos/:id` 🔐 | Elimina destino e, por cascata, os seus monumentos (admin) |
| GET | `/destinos/:id/monumentos` | Monumentos de um destino |
| POST | `/destinos/:id/monumentos` 🔐 | Cria monumento associado ao destino (admin) |

### Monumentos (entidade relacionada)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/monumentos` | Lista todos. Aceita `?pesquisa=` e `?destino_id=` |
| GET | `/monumentos/:id` | Consulta um monumento |
| POST | `/monumentos` 🔐 | Cria monumento (recebe `destino_id`, admin) |
| PUT | `/monumentos/:id` 🔐 | Atualiza monumento (admin) |
| DELETE | `/monumentos/:id` 🔐 | Elimina monumento (admin) |

### Favoritos

Todas exigem sessão 🔒; cada utilizador só vê e altera os seus próprios favoritos.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/favoritos` | Destinos e monumentos favoritos do utilizador |
| POST | `/favoritos` | Adiciona um favorito: `{ "tipo": "destino", "id": 3 }` |
| DELETE | `/favoritos/:tipo/:id` | Remove o favorito (`tipo` = `destino` ou `monumento`) |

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
3. Sem sessão, não aparece o coração dos favoritos e `/gestao` e `/favoritos`
   redirecionam para `/login`.
4. Entrar com `maria@guia.pt` / `123456` (utilizador normal): o menu não mostra
   **Gestão**, abrir `/gestao` mostra “Acesso restrito” e a API devolve **403**
   ao tentar alterar destinos ou monumentos.
5. Ainda com a Maria (a conta já começa com dois favoritos de exemplo), clicar
   no coração de outro destino e de outro monumento, confirmar que aparecem na
   página **Favoritos** e remover um deles.
6. Terminar sessão e entrar com `demo@guia.pt` / `123456` (administrador): o menu
   mostra **Gestão** e é possível criar, editar e apagar destinos e monumentos.
7. Testar a API sem token (deve devolver **401**) e com o token de um utilizador
   normal (deve devolver **403**):

```bash
curl -X POST http://localhost:3001/api/destinos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Sem token"}'
```

Resultados esperados: `401` sem token, `403` com um utilizador normal, `201` ao
criar como administrador, `200` ao consultar e atualizar, e `200` ao eliminar.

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
- **Base de dados criada antes dos favoritos:** corra uma vez
  `backend/sql/migracao-admin-favoritos.sql` (adiciona o papel `role` e a tabela
  `favoritos` sem apagar dados).
- **Primeira execução sem internet:** é necessário ter já o Node.js LTS e o
  MySQL 8+ instalados; o `start.cmd` usa-os se estiverem a responder.

## Segurança e decisões

- **JWT** assinado no backend e enviado pelo frontend em cada pedido privado.
- **Papéis:** o `role` (`utilizador`/`admin`) vai assinado no token e é verificado
  no backend; o frontend apenas esconde a interface de gestão.
- **bcrypt** com custo 10 para as palavras-passe.
- Consultas SQL sempre com **parâmetros** (`?`), evitando injeção de SQL.
- **Favoritos** são sempre filtrados por `utilizador_id` retirado do token, por
  isso um utilizador nunca acede aos favoritos de outro.
- Validação dos campos obrigatórios no backend e mensagens de erro claras.
- `ON DELETE CASCADE` nos monumentos: apagar um destino remove os monumentos
  associados, mantendo a integridade referencial.
- A imagem de cada registo é um caminho local (`/imagens/...`) ou um URL; existe
  um `ImagemComFallback` que mostra uma imagem genérica quando o ficheiro falha.
- O formulário de contactos é **demonstrativo**, conforme o enunciado, e não
  envia emails.

## Conteúdo da entrega

- **Código-fonte completo** — pastas `backend/` e `frontend/` (sem
  `node_modules`, que é instalado pelo `npm install`).
- **Script SQL** — `backend/sql/schema.sql` cria a base de dados, as tabelas e os
  dados de exemplo; `backend/sql/migracao-admin-favoritos.sql` atualiza bases de
  dados criadas antes dos favoritos.
- **README.md** — descrição do tema e das entidades, instruções de instalação e
  execução (base de dados, backend e frontend) e credenciais de teste.

## Créditos

- Fotografias: Wikimedia Commons, com autores e licenças em
  [`CREDITOS-IMAGENS.md`](CREDITOS-IMAGENS.md).
- Logótipo e restantes elementos gráficos: criados para este projeto.
- Projeto académico, sem fins comerciais.
