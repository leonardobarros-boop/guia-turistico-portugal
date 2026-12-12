# Relatório — Guia Turístico de Portugal

**Projeto de Programação Web / React**
Autor: _(preencher)_ · Ano letivo 2025/2026

---

## 1. Introdução

O objetivo deste trabalho foi construir uma aplicação web completa, com frontend em
React e backend em Node.js/Express ligado a MySQL, subordinada ao tema **Guia
Turístico de Portugal**. A aplicação permite descobrir destinos e monumentos
portugueses e, após autenticação, geri-los através de uma área privada.

Para além dos requisitos visuais (pesquisa, filtros, cards, responsividade e
navegação), o projeto cumpre os requisitos full-stack: CRUD da entidade principal,
CRUD da entidade relacionada, registo/login com bcrypt, sessão em `localStorage`,
rotas privadas no React e rotas protegidas por JWT na API.

## 2. Arquitetura e tecnologias

A aplicação segue uma arquitetura cliente-servidor em três camadas:

```text
Browser (React + Vite, porta 5173)
        │  fetch /api (proxy do Vite)
        ▼
API REST (Express, porta 3001) ── JWT + bcrypt
        │  mysql2 (pool de ligações)
        ▼
MySQL (base de dados guia_turistico)
```

**Frontend:** React 19 com Vite, React Router 7 para navegação e CSS puro com
variáveis para a paleta azul/branco/bege. Não foram usadas bibliotecas de UI, para
manter o código simples e percetível.

**Backend:** Express 4, `mysql2/promise` para consultas assíncronas, `jsonwebtoken`
para autenticação e `bcrypt` para as palavras-passe. As variáveis sensíveis ficam
num ficheiro `.env`, tendo sido incluído um `.env.example` como modelo.

**Base de dados:** MySQL 8/9. O ficheiro `backend/sql/schema.sql` cria a base de
dados, as três tabelas, as chaves estrangeiras e os dados de exemplo, podendo ser
executado com um único comando.

## 3. Modelo de dados

| Tabela | Campos principais | Função |
|---|---|---|
| `utilizadores` | `id`, `nome`, `email` (único), `password_hash`, `criado_em` | Autenticação |
| `destinos` | `id`, `nome`, `regiao`, `descricao`, `descricao_longa`, `imagem`, `destaque`, `criado_em` | Entidade principal |
| `monumentos` | `id`, `destino_id` (FK), `nome`, `localizacao`, `descricao`, `imagem`, `criado_em` | Entidade relacionada |

A relação é **1 destino : N monumentos**, implementada por `monumentos.destino_id`
com `ON DELETE CASCADE`. Assim, ao apagar um destino, os seus monumentos são
removidos automaticamente, sem deixar registos órfãos. Existe ainda um índice em
`regiao` (para o filtro) e em `destino_id` (para a junção).

O script inclui dados realistas: **6 destinos** (Lisboa, Porto, Sintra, Coimbra,
Algarve e Évora), **8 monumentos** e **2 utilizadores**. As palavras-passe de
exemplo estão guardadas como hash bcrypt, nunca em texto simples.

## 4. API REST

A API expõe as seguintes rotas (todas sob `/api`):

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/ping` | Público | Verificação de que a API está viva |
| POST | `/auth/registo` | Público | Cria conta e devolve token |
| POST | `/auth/login` | Público | Valida credenciais e devolve token |
| GET | `/auth/me` | Privado | Dados do utilizador autenticado |
| GET | `/destinos` | Público | Lista com pesquisa, região e destaque |
| GET | `/destinos/regioes` | Público | Regiões distintas para o filtro |
| GET | `/destinos/:id` | Público | Destino + monumentos |
| POST/PUT/DELETE | `/destinos` e `/destinos/:id` | Privado | CRUD da entidade principal |
| GET | `/destinos/:id/monumentos` | Público | Monumentos do destino |
| POST | `/destinos/:id/monumentos` | Privado | Cria monumento no destino |
| GET | `/monumentos` | Público | Lista com pesquisa e filtro por destino |
| GET | `/monumentos/:id` | Público | Consulta um monumento |
| POST/PUT/DELETE | `/monumentos` e `/monumentos/:id` | Privado | CRUD da entidade relacionada |

As rotas privadas passam pelo middleware `autenticacaoObrigatoria`, que lê o
cabeçalho `Authorization: Bearer <token>`, verifica a assinatura e a validade do
JWT e coloca os dados do utilizador em `req.utilizador`. Sem token válido a
resposta é **401**. Os erros são tratados de forma centralizada em `server.js`,
incluindo JSON inválido, falha de ligação ao MySQL e tabelas inexistentes.

## 5. Frontend

A interface está dividida em páginas, uma por rota:

| Rota | Página | Descrição |
|---|---|---|
| `/` | Home | Hero, estatísticas, apresentação e destinos em destaque |
| `/destinos` | Destinos | Pesquisa, filtro por região e grelha de cards |
| `/destinos/:id` | DestinoDetalhe | Informação completa + monumentos do destino |
| `/monumentos` | Monumentos | Pesquisa global de monumentos |
| `/contactos` | Contactos | Formulário demonstrativo e dados de contacto |
| `/login`, `/registo` | Login / Registo | Autenticação |
| `/gestao` | Gestao | CRUD de destinos (privada) |
| `/gestao/destinos/:id` | GestaoDestino | CRUD de monumentos do destino (privada) |
| `*` | NotFound | Página 404 |

Os elementos repetidos foram isolados em componentes reutilizáveis: `Navbar`,
`Footer`, `DestinoCard`, `MonumentoCard`, `PrivateRoute`, `Alerta`,
`ImagemComFallback` e `Icones`. O `AuthContext` centraliza o estado da sessão:
guarda o token e o utilizador em `localStorage`, expõe `login`, `registo` e `sair`,
e valida a sessão ao recarregar a página. O `PrivateRoute` redireciona para
`/login` quem não está autenticado.

O acesso à API está concentrado em `services/api.js`, que acrescenta o token aos
pedidos privados e transforma respostas de erro em mensagens legíveis. A pesquisa
e o filtro de destinos são feitos no backend através de parâmetros de query, o que
mantém o frontend simples e permite reutilizar a mesma lógica noutros clientes.

O layout é responsivo: a navegação passa para um menu tipo hambúrguer em ecrãs
pequenos, as grelhas adaptam-se a uma coluna e as imagens usam `object-fit: cover`.
Foi também criado um logótipo SVG original e uma imagem de fallback para casos em
que uma fotografia não carregue.

## 6. Autenticação e segurança

1. No registo, o backend valida os campos, confirma que o email não existe e
   transforma a palavra-passe com `bcrypt.hash(password, 10)`.
2. No login, compara a palavra-passe com o hash com `bcrypt.compare` e assina um
   JWT com `id`, `nome` e `email`, válido por 8 horas.
3. O frontend guarda o token em `localStorage` e envia-o no cabeçalho
   `Authorization` dos pedidos privados.
4. O middleware do backend verifica o token antes de permitir criar, editar ou
   apagar. A autorização não depende apenas do frontend.

Foram ainda aplicadas boas práticas como consultas parametrizadas (proteção contra
injeção de SQL), limite de 1 MB para o corpo JSON, mensagem genérica para
credenciais inválidas (não revela se o email existe) e segredo JWT fora do
repositório.

## 7. Testes realizados

Os testes foram manuais e repetidos após cada alteração relevante:

- **API:** `GET /api/ping` devolve 200; login com a conta demo devolve token;
  login com palavra-passe errada devolve 401; pedido de criação sem token devolve
  401.
- **CRUD de destinos:** criar (201), consultar (200), atualizar (200) e eliminar
  (200). O destino de teste deixou de aparecer na listagem.
- **CRUD de monumentos:** criar no destino (201), atualizar (200) e eliminar
  (200); a contagem de monumentos do destino voltou ao valor inicial.
- **Relação 1:N:** a página de detalhe mostrou o monumento correto para o Porto;
  apagar um destino com monumentos removeu também os monumentos (cascata).
- **Frontend:** navegação entre todas as páginas, pesquisa “porto” (1 resultado),
  filtro por região, abertura de detalhe, login, logout e bloqueio de `/gestao`
  sem sessão. Foram verificados os layouts em desktop (1440×900) e telemóvel
  (390×844).
- **Build:** `npm run build` concluiu sem erros, gerando a pasta `dist`.

## 8. Dificuldades e decisões

- **Ambiente sem ferramentas instaladas.** O computador não tinha Node, MySQL,
  Git nem npm no PATH e não havia permissões de administrador. A solução foi usar
  versões portáteis e documentar os pré-requisitos para qualquer máquina.
- **Acentos e caracteres portugueses.** Os primeiros dados apareceram
  corrompidos porque a ligação não usava `utf8mb4`. Corrigiu-se com
  `CHARACTER SET utf8mb4`, `SET NAMES utf8mb4` e `--default-character-set=utf8mb4`
  na importação.
- **Escolha de bcrypt vs. bcryptjs.** Foi usado o pacote `bcrypt` (implementação
  nativa, com pré-compilados), por corresponder exatamente ao pedido no enunciado.
- **Imagens.** Optou-se por fotografias locais em `public/imagens` em vez de
  depender de URLs externos, evitando imagens quebradas e problemas de CORS. As
  licenças e autores estão em `CREDITOS-IMAGENS.md`. Foi criado um fallback para
  imagens em falta.
- **Simplicidade do código.** Preferiu-se CSS puro, funções pequenas e comentários
  em português a frameworks adicionais, para que o projeto seja fácil de explicar
  e avaliar.
- **Formulário de contactos.** Foi intencionalmente deixado como demonstração (mostra
  uma mensagem de sucesso), pois o envio real de email exigiria um serviço externo
  e credenciais, fora do âmbito do trabalho.

## 9. Conclusão

O resultado é uma aplicação funcional e coerente, com uma área pública agradável e
uma área de gestão completa. Os objetivos do enunciado foram cumpridos: entidade
principal e entidade relacionada com CRUD, autenticação com bcrypt e JWT, sessão
persistente, rotas privadas, base de dados com três tabelas e dados de exemplo,
instruções de instalação e conta de teste.

Como trabalho futuro, seria interessante adicionar paginação, upload real de
imagens, recuperação de palavra-passe e testes automatizados com Jest/Supertest.

## 10. Bibliografia e créditos

- Documentação oficial do React, Vite, React Router, Express, MySQL e JWT.
- Enunciado “Projeto Web React” fornecido na unidade curricular.
- Fotografias do Wikimedia Commons (autores e licenças em `CREDITOS-IMAGENS.md`).
