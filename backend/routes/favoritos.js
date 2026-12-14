// ============================================================
// routes/favoritos.js
// Cada utilizador autenticado pode guardar destinos e monumentos
// nos seus favoritos. As linhas da tabela pertencem sempre ao
// utilizador do token: ele nunca vê nem altera favoritos alheios.
// ============================================================
const express = require('express');
const pool = require('../db');
const autenticacaoObrigatoria = require('../middleware/auth');

const router = express.Router();

const TIPOS = {
  destino: { tabela: 'destinos', coluna: 'destino_id', nome: 'destino' },
  monumento: { tabela: 'monumentos', coluna: 'monumento_id', nome: 'monumento' }
};

function lerTipo(valor) {
  return TIPOS[String(valor || '').toLowerCase()] || null;
}

// GET /api/favoritos
// Devolve os destinos e monumentos favoritos do utilizador autenticado.
router.get('/', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const [destinos] = await pool.query(
      `SELECT d.id, d.nome, d.regiao, d.descricao, d.descricao_longa, d.imagem, d.destaque
         FROM favoritos f
         JOIN destinos d ON d.id = f.destino_id
        WHERE f.utilizador_id = ?
        ORDER BY f.criado_em DESC`,
      [req.utilizador.id]
    );

    const [monumentos] = await pool.query(
      `SELECT m.id, m.destino_id, m.nome, m.localizacao, m.descricao, m.imagem,
              d.nome AS destino_nome
         FROM favoritos f
         JOIN monumentos m ON m.id = f.monumento_id
         JOIN destinos d ON d.id = m.destino_id
        WHERE f.utilizador_id = ?
        ORDER BY f.criado_em DESC`,
      [req.utilizador.id]
    );

    res.json({ destinos, monumentos });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/favoritos
// Corpo: { "tipo": "destino" | "monumento", "id": 3 }
router.post('/', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const tipo = lerTipo(req.body.tipo);
    const id = Number(req.body.id);

    if (!tipo || !Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'Indique um tipo ("destino" ou "monumento") e um id válidos.' });
    }

    const [existe] = await pool.query(`SELECT id FROM ${tipo.tabela} WHERE id = ?`, [id]);
    if (existe.length === 0) {
      return res.status(404).json({ erro: `O ${tipo.nome} indicado não existe.` });
    }

    // ON DUPLICATE KEY evita erro se o utilizador carregar duas vezes.
    await pool.query(
      `INSERT INTO favoritos (utilizador_id, ${tipo.coluna}) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE id = id`,
      [req.utilizador.id, id]
    );

    res.status(201).json({ mensagem: `Adicionado aos favoritos: ${tipo.nome}.` });
  } catch (erro) {
    next(erro);
  }
});

// DELETE /api/favoritos/:tipo/:id
router.delete('/:tipo/:id', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const tipo = lerTipo(req.params.tipo);
    const id = Number(req.params.id);

    if (!tipo || !Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ erro: 'Tipo ou id inválidos.' });
    }

    await pool.query(
      `DELETE FROM favoritos WHERE utilizador_id = ? AND ${tipo.coluna} = ?`,
      [req.utilizador.id, id]
    );

    res.status(204).end();
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
