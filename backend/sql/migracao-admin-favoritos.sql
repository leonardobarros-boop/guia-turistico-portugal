-- ============================================================
-- Migração: papel de administrador + favoritos
-- Para bases de dados criadas antes desta alteração.
-- Executar uma só vez:
--   mysql -u root -p < backend/sql/migracao-admin-favoritos.sql
-- (As instalações novas já trazem tudo no schema.sql.)
-- ============================================================

USE guia_turistico;

SET NAMES utf8mb4;

-- 1. Papel de cada utilizador.
ALTER TABLE utilizadores
  ADD COLUMN role ENUM('utilizador', 'admin') NOT NULL DEFAULT 'utilizador'
  AFTER password_hash;

-- O utilizador de demonstração passa a administrador.
UPDATE utilizadores SET role = 'admin' WHERE email = 'demo@guia.pt';

-- 2. Favoritos (destinos ou monumentos guardados por utilizador).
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
