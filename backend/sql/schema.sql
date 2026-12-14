-- ============================================================
-- Guia Turístico de Portugal — esquema da base de dados
-- Base de dados: MySQL 8/9
-- Executar com: mysql -u root -p < sql/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS guia_turistico
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE guia_turistico;

-- Garante que os acentos e caracteres portugueses são lidos corretamente.
SET NAMES utf8mb4;

-- Apagar primeiro as tabelas que têm chaves estrangeiras.
DROP TABLE IF EXISTS favoritos;
DROP TABLE IF EXISTS monumentos;
DROP TABLE IF EXISTS destinos;
DROP TABLE IF EXISTS utilizadores;

-- ------------------------------------------------------------
-- Utilizadores (autenticação)
-- ------------------------------------------------------------
CREATE TABLE utilizadores (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  -- 'admin' pode criar, editar e apagar destinos e monumentos;
  -- 'utilizador' só consulta o site e gere os seus favoritos.
  role ENUM('utilizador', 'admin') NOT NULL DEFAULT 'utilizador',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Destinos (entidade principal)
-- ------------------------------------------------------------
CREATE TABLE destinos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  regiao VARCHAR(100) NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  descricao_longa TEXT NOT NULL,
  imagem VARCHAR(255) NOT NULL DEFAULT '/imagens/placeholder.svg',
  destaque TINYINT(1) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_destinos_regiao (regiao)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Monumentos (entidade relacionada, 1 destino : N monumentos)
-- ON DELETE CASCADE apaga os monumentos quando o destino é apagado.
-- ------------------------------------------------------------
CREATE TABLE monumentos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  destino_id INT UNSIGNED NOT NULL,
  nome VARCHAR(150) NOT NULL,
  localizacao VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  imagem VARCHAR(255) NOT NULL DEFAULT '/imagens/placeholder.svg',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_monumentos_destino
    FOREIGN KEY (destino_id) REFERENCES destinos(id)
    ON DELETE CASCADE,
  INDEX idx_monumentos_destino (destino_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Favoritos (destinos ou monumentos guardados por cada utilizador)
-- Cada linha aponta para um destino OU para um monumento.
-- ------------------------------------------------------------
CREATE TABLE favoritos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  utilizador_id INT UNSIGNED NOT NULL,
  destino_id INT UNSIGNED NULL,
  monumento_id INT UNSIGNED NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_favoritos_utilizador
    FOREIGN KEY (utilizador_id) REFERENCES utilizadores(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_favoritos_destino
    FOREIGN KEY (destino_id) REFERENCES destinos(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_favoritos_monumento
    FOREIGN KEY (monumento_id) REFERENCES monumentos(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_favoritos_um_alvo
    CHECK ((destino_id IS NOT NULL) XOR (monumento_id IS NOT NULL)),
  UNIQUE KEY uq_favoritos_destino (utilizador_id, destino_id),
  UNIQUE KEY uq_favoritos_monumento (utilizador_id, monumento_id)
) ENGINE=InnoDB;

-- ============================================================
-- Dados de exemplo
-- Utilizador de teste: demo@guia.pt / 123456 (admin)
-- Utilizador normal:  maria@guia.pt / 123456
-- (o valor abaixo é o hash bcrypt de 123456, nunca a password em texto)
-- ============================================================
INSERT INTO utilizadores (nome, email, password_hash, role) VALUES
  ('Visitante Demo', 'demo@guia.pt', '$2b$10$/X3o43KiHrnftOLICU159uuyyYNZAndYUE3.rF018J2PTHOYUX1nO', 'admin'),
  ('Maria Silva', 'maria@guia.pt', '$2b$10$/X3o43KiHrnftOLICU159uuyyYNZAndYUE3.rF018J2PTHOYUX1nO', 'utilizador');

INSERT INTO destinos (nome, regiao, descricao, descricao_longa, imagem, destaque) VALUES
  ('Lisboa', 'Lisboa',
   'A capital portuguesa combina bairros históricos, miradouros e a brisa do Tejo.',
   'Lisboa é uma cidade de contrastes: o elétrico 28 sobe ruas estreitas de Alfama, o Chiado convida a uma pausa em cafés centenários e Belém guarda alguns dos monumentos mais importantes do país. Ao fim do dia, os miradouros oferecem uma vista inesquecível sobre o rio.',
   '/imagens/lisboa.jpg', 1),

  ('Porto', 'Norte',
   'A cidade do Douro, conhecida pelo vinho e pelas pontes, tem uma paisagem urbana única.',
   'O Porto cresce em socalcos sobre o rio Douro. A Ribeira, património mundial da UNESCO, é o ponto de partida ideal para provar vinho do Porto, atravessar a Ponte D. Luís I e descobrir a azulejaria da estação de São Bento.',
   '/imagens/porto.jpg', 1),

  ('Sintra', 'Lisboa',
   'Entre serras e palácios coloridos, Sintra é um refúgio romântico classificado pela UNESCO.',
   'A poucos quilómetros de Lisboa, Sintra parece saída de um conto de fadas. O Palácio da Pena, o Castelo dos Mouros e a Quinta da Regaleira escondem-se entre nevoeiro, jardins e caminhos de pedra. Vale a pena reservar um dia inteiro para explorar a serra.',
   '/imagens/sintra.jpg', 1),

  ('Coimbra', 'Centro',
   'Cidade universitária com tradição, fado e edifícios históricos que contam séculos de conhecimento.',
   'Coimbra é inseparável da sua universidade, uma das mais antigas da Europa. A Biblioteca Joanina, o Paço das Escolas e as margens do Mondego criam uma atmosfera académica e boémia. À noite, o fado de Coimbra ecoa pelas ruas da alta da cidade.',
   '/imagens/coimbra.jpg', 1),

  ('Algarve', 'Algarve',
   'Sol, praias douradas e falésias esculpidas pelo mar fazem do Algarve um destino imperdível.',
   'O Algarve é muito mais do que praias: grutas marinhas, aldeias de pescadores, campos de golfe e gastronomia mediterrânica. A Praia da Marinha e a Ponta da Piedade são duas das paisagens naturais mais fotografadas de Portugal.',
   '/imagens/algarve.jpg', 1),

  ('Évora', 'Alentejo',
   'No coração do Alentejo, Évora mistura património romano, medieval e renascentista.',
   'Dentro das suas muralhas, Évora guarda um templo romano, uma catedral gótica e ruas brancas que convidam a caminhar sem pressa. A cidade é património mundial da UNESCO e um excelente ponto de partida para descobrir os sabores e as planícies do Alentejo.',
   '/imagens/evora.jpg', 0);

INSERT INTO monumentos (destino_id, nome, localizacao, descricao, imagem) VALUES
  (1, 'Torre de Belém', 'Belém, Lisboa',
   'Símbolo da época dos Descobrimentos, a Torre de Belém foi construída no século XVI para defender a entrada do Tejo. A sua arquitetura manuelina e as vistas sobre o rio fazem dela uma visita obrigatória.',
   '/imagens/torre-belem.jpg'),

  (1, 'Mosteiro dos Jerónimos', 'Belém, Lisboa',
   'O Mosteiro dos Jerónimos é uma obra-prima do estilo manuelino e guarda os túmulos de Vasco da Gama e de Luís de Camões. O claustro, com os seus arcos trabalhados, é um dos espaços mais impressionantes de Lisboa.',
   '/imagens/jeronimos.jpg'),

  (1, 'Padrão dos Descobrimentos', 'Belém, Lisboa',
   'Erguido em 1960, o Padrão dos Descobrimentos celebra os navegadores portugueses. A figura de Henrique o Navegador abre caminho a uma comitiva de reis, poetas e exploradores voltados para o Tejo.',
   '/imagens/padrao-descobrimentos.jpg'),

  (2, 'Ponte D. Luís I', 'Porto',
   'Inaugurada em 1886, a Ponte D. Luís I liga o Porto a Vila Nova de Gaia. Os seus dois tabuleiros permitem atravessar o Douro a pé, de metro ou de carro, com vistas magníficas sobre a Ribeira.',
   '/imagens/ponte-luis.jpg'),

  (3, 'Palácio da Pena', 'São Pedro de Penaferrim, Sintra',
   'No topo da serra de Sintra, o Palácio da Pena encanta pelas cores vivas, pelas cúpulas e pela mistura de estilos. Os jardins envolventes convidam a longos passeios com vista para a costa atlântica.',
   '/imagens/palacio-pena.jpg'),

  (4, 'Universidade de Coimbra', 'Paço das Escolas, Coimbra',
   'Fundada em 1290, a Universidade de Coimbra é uma das mais antigas do mundo. A visita inclui a Biblioteca Joanina, a Sala dos Capelos e a vista sobre o Mondego a partir da Torre.',
   '/imagens/universidade-coimbra.jpg'),

  (6, 'Templo Romano de Évora', 'Largo do Conde de Vila Flor, Évora',
   'Conhecido como Templo de Diana, este conjunto de colunas do século I d.C. é um dos monumentos romanos mais bem preservados da Península Ibérica. Ao anoitecer, a iluminação torna o local ainda mais especial.',
   '/imagens/templo-evora.jpg'),

  (5, 'Forte da Ponta da Bandeira', 'Lagos, Algarve',
   'Pequena fortaleza costeira do século XVII, o Forte da Ponta da Bandeira protegia a entrada do porto de Lagos. Do seu terraço avista-se a marina, a cidade e o azul do Atlântico.',
   '/imagens/forte-lagos.jpg');

-- Favoritos de exemplo da Maria (utilizador normal).
INSERT INTO favoritos (utilizador_id, destino_id, monumento_id) VALUES
  (2, 1, NULL),
  (2, NULL, 1);
