# Pequeno Relatório — Guia Turístico de Portugal

**Unidade curricular:** Programação Web / React · **Ano letivo:** 2025/2026  
**Autor:** Leonardo Barros

---

## 1. Modelo da base de dados

A base de dados chama-se `guia_turistico`, usa `utf8mb4` (para acentos e
caracteres portugueses) e tem três tabelas. A entidade principal é `destinos`;
`monumentos` é a entidade relacionada, numa relação **1 : N** (um destino tem
vários monumentos). `utilizadores` serve apenas a autenticação e não tem
ligações às restantes tabelas.

```text
┌──────────────────────┐        ┌───────────────────────┐
│ utilizadores         │        │ destinos              │
├──────────────────────┤        ├───────────────────────┤
│ id            PK     │        │ id             PK     │
│ nome                 │        │ nome                  │
│ email         UNIQUE │        │ regiao         INDEX  │
│ password_hash        │        │ descricao             │
│ criado_em            │        │ descricao_longa       │
└──────────────────────┘        │ imagem                │
                                │ destaque              │
                                │ criado_em             │
                                └───────────┬───────────┘
                                            │ 1
                                            │
                                            │ N
                                ┌───────────┴───────────┐
                                │ monumentos            │
                                ├───────────────────────┤
                                │ id             PK     │
                                │ destino_id     FK     │
                                │ nome                  │
                                │ localizacao           │
                                │ descricao             │
                                │ imagem                │
                                │ criado_em             │
                                └───────────────────────┘
```

**Tabela `utilizadores`**

| Campo | Tipo | Restrições |
|---|---|---|
| `id` | `INT UNSIGNED` | Chave primária, `AUTO_INCREMENT` |
| `nome` | `VARCHAR(100)` | Obrigatório |
| `email` | `VARCHAR(150)` | Obrigatório, **único** (usado no login) |
| `password_hash` | `VARCHAR(255)` | Hash bcrypt; nunca guarda a palavra-passe |
| `criado_em` | `TIMESTAMP` | Preenchido automaticamente |

**Tabela `destinos`** (entidade principal)

| Campo | Tipo | Restrições |
|---|---|---|
| `id` | `INT UNSIGNED` | Chave primária, `AUTO_INCREMENT` |
| `nome` | `VARCHAR(100)` | Obrigatório |
| `regiao` | `VARCHAR(100)` | Obrigatório, com índice para o filtro |
| `descricao` | `VARCHAR(255)` | Obrigatório (texto curto dos cards) |
| `descricao_longa` | `TEXT` | Obrigatório (página de detalhe) |
| `imagem` | `VARCHAR(255)` | Caminho local ou URL; valor por omissão `/imagens/placeholder.svg` |
| `destaque` | `TINYINT(1)` | 0/1; 1 = aparece nos destaques da página inicial |
| `criado_em` | `TIMESTAMP` | Preenchido automaticamente |

**Tabela `monumentos`** (entidade relacionada)

| Campo | Tipo | Restrições |
|---|---|---|
| `id` | `INT UNSIGNED` | Chave primária, `AUTO_INCREMENT` |
| `destino_id` | `INT UNSIGNED` | **Chave estrangeira** → `destinos(id)`, obrigatória, com índice |
| `nome` | `VARCHAR(150)` | Obrigatório |
| `localizacao` | `VARCHAR(150)` | Obrigatório |
| `descricao` | `TEXT` | Obrigatório |
| `imagem` | `VARCHAR(255)` | Caminho local ou URL; valor por omissão |
| `criado_em` | `TIMESTAMP` | Preenchido automaticamente |

**Relações e decisões de modelação**

- **1 destino : N monumentos**, garantida por `monumentos.destino_id` com
  `FOREIGN KEY ... REFERENCES destinos(id) ON DELETE CASCADE`. Ao apagar um
  destino, os seus monumentos são removidos automaticamente, sem registos
  órfãos nem código adicional no backend.
- O índice em `regiao` acelera a pesquisa/filtro por região; o índice em
  `destino_id` acelera a listagem de monumentos de um destino e a junção
  (`JOIN`) usada na listagem global.
- A imagem é um caminho relativo (`/imagens/...`) ou um URL, permitindo
  fotografias locais ou remotas sem alterar o esquema.
- O `schema.sql` cria a base, as tabelas e os dados de exemplo (2 utilizadores,
  6 destinos e 8 monumentos), incluindo os hashes bcrypt das contas de teste.

---

## 2. Lista das rotas da API

A API é REST, corre em `http://localhost:3001` e todas as rotas começam por
`/api`. As rotas privadas exigem o cabeçalho
`Authorization: Bearer <token>`; sem token válido respondem **401**.

| Método | Caminho | Autenticação | Descrição |
|---|---|---|---|
| GET | `/api/ping` | Não | Verifica se a API está viva (200 e data/hora) |
| POST | `/api/auth/registo` | Não | Cria conta (nome, email, password) e devolve **201** com token JWT; **409** se o email já existir |
| POST | `/api/auth/login` | Não | Valida as credenciais e devolve token JWT (validade 8 h); **401** se estiverem erradas |
| GET | `/api/auth/me` | Sim | Devolve nome, email e data de criação do utilizador do token |
| GET | `/api/destinos` | Não | Lista destinos; aceita `?pesquisa=`, `?regiao=` e `?destaque=1`; ordena por destaque e nome |
| GET | `/api/destinos/regioes` | Não | Lista as regiões distintas para o filtro do frontend |
| GET | `/api/destinos/:id` | Não | Devolve o destino e os respetivos monumentos (relação 1:N); **404** se não existir |
| POST | `/api/destinos` | Sim | Cria destino (**201**); valida nome, região e descrição |
| PUT | `/api/destinos/:id` | Sim | Atualiza destino (**200**); **404** se não existir |
| DELETE | `/api/destinos/:id` | Sim | Elimina destino e, em cascata, os seus monumentos |
| GET | `/api/destinos/:id/monumentos` | Não | Lista os monumentos de um destino |
| POST | `/api/destinos/:id/monumentos` | Sim | Cria monumento associado ao destino (**201**) |
| GET | `/api/monumentos` | Não | Lista monumentos com o nome/região do destino; aceita `?pesquisa=` e `?destino_id=` |
| GET | `/api/monumentos/:id` | Não | Consulta um monumento e o respetivo destino |
| POST | `/api/monumentos` | Sim | Cria monumento indicando `destino_id` no corpo (**201**) |
| PUT | `/api/monumentos/:id` | Sim | Atualiza monumento (**200**) |
| DELETE | `/api/monumentos/:id` | Sim | Elimina monumento (**200**) |

**Códigos de resposta usados**

| Código | Significado |
|---|---|
| 200 | Pedido concluído (consulta, atualização ou eliminação) |
| 201 | Recurso criado (destino, monumento ou conta) |
| 400 | Dados em falta ou inválidos (validação do backend) |
| 401 | Token ausente, inválido ou expirado; credenciais de login erradas |
| 404 | Recurso com o `id` indicado não existe |
| 409 | Email já registado |
| 500 | Erro interno (por exemplo, base de dados indisponível) |

As validações são feitas no backend: campos obrigatórios em destinos e
monumentos, email válido, palavra-passe com pelo menos 6 caracteres e `id`
numérico positivo. As consultas SQL usam sempre parâmetros (`?`), evitando
injeção de SQL. O tratamento de erros é centralizado em `server.js`.

---

## 3. Dificuldades encontradas e decisões tomadas

| Dificuldade | Decisão tomada | Efeito |
|---|---|---|
| Computador sem Node.js, MySQL nem Git instalados, e sem passos manuais documentados | Criar o `start.cmd`/`start.ps1`, que deteta e instala o que falta: Node.js via `winget`, dependências npm, MySQL portátil e base de dados | O projeto arranca com duplo clique em qualquer Windows com internet |
| MySQL não estava instalado como serviço | Usar o MySQL 9.5 **portátil** (ficheiro `my.ini` próprio, dados em `%LOCALAPPDATA%`), iniciado pelo script | Não exige administrador nem instalação de serviço; fácil de remover |
| Acentos e caracteres portugueses apareciam corrompidos | Usar `utf8mb4` no esquema, no pool (`db.js`) e no cliente (`--default-character-set=utf8mb4`) | “Évora” e “Belém” ficam corretos na BD, na API e no ecrã |
| Importar o `schema.sql` com caminhos que podem ter espaços e acentos | Importar por bytes UTF-8 diretamente no `stdin` do cliente MySQL, em vez de depender do redirecionamento do `cmd.exe` | Importação fiável em qualquer pasta |
| Ligação à base de dados e segredo JWT configurarem-se à mão | O script cria `backend/.env` com um `JWT_SECRET` aleatório (48 hex) e mantém o ficheiro fora do Git | Menos erros de configuração e nenhum segredo versionado |
| Escolha entre `bcrypt` e `bcryptjs` | Usar `bcrypt` (implementação nativa com pré-compilados), por ser a pedida no enunciado | Hash seguro e rápido, sem compilação na maioria das máquinas |
| Autenticação: sessões no servidor ou JWT | JWT assinado no backend (8 h), guardado em `localStorage` e enviado em cada pedido privado | API sem estado, simples de consumir pelo React; o backend valida sempre o token |
| Eliminar um destino podia deixar monumentos órfãos | `FOREIGN KEY` com `ON DELETE CASCADE` na tabela `monumentos` | Integridade referencial garantida pela base de dados |
| Repetir validações em todas as rotas | Funções comuns (`lerId`, `validarDestino`, `validarMonumento`) e um middleware de erros central | Código mais curto e mensagens de erro consistentes |
| Imagens externas podiam falhar (links quebrados, CORS) | Fotografias locais em `public/imagens`, com `ImagemComFallback` para casos de erro | Interface estável; autores e licenças em `CREDITOS-IMAGENS.md` |
| Não usar bibliotecas de UI para manter o código percetível | CSS puro com variáveis, componentes reutilizáveis (`Navbar`, `Footer`, cards, `PrivateRoute`) e proxy `/api` do Vite | Menos dependências, mais fácil de explicar e avaliar; sem problemas de CORS em desenvolvimento |
| Formulário de contactos podia induzir em erro | Manter o formulário **demonstrativo** (mostra sucesso, não envia email), como previsto no enunciado | Evita depender de um serviço externo e credenciais de email |
| Testes manuais repetitivos | Lista de verificação (CRUD, 401 sem token, cascata, pesquisa, responsividade) repetida após cada alteração | Erros detetados cedo; base para futura automatização com Jest/Supertest |
