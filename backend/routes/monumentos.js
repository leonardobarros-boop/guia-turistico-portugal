// ============================================================
// routes/monumentos.js
// Listagem, edição e eliminação de monumentos.
// A criação de um monumento está também disponível em
// POST /api/destinos/:id/monumentos (routes/destinos.js).
// ============================================================
const express = require('express');
const pool = require('../db');
const autenticacaoObrigatoria = require('../middleware/auth');

const router = express.Router();

function lerId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarMonumento(corpo) {
  const nome = String(corpo.nome || '').trim();
  const localizacao = String(corpo.localizacao || '').trim();
  const descricao = String(corpo.descricao || '').trim();
  const imagem = String(corpo.imagem || '').trim() || '/imagens/placeholder.svg';

  if (!nome || !localizacao || !descricao) {
    return { erro: 'Nome, localização e descrição são obrigatórios.' };
  }

  return { dados: { nome, localizacao, descricao, imagem } };
}

// GET /api/monumentos
// Lista todos os monumentos e o nome do destino a que pertencem.
// Aceita ?pesquisa=... e ?destino_id=...
router.get('/', async (req, res, next) => {
  try {
    const pesquisa = String(req.query.pesquisa || '').trim();
    const destinoId = req.query.destino_id ? lerId(req.query.destino_id) : null;

    if (req.query.destino_id && !destinoId) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const condicoes = [];
    const parametros = [];

    if (pesquisa) {
      condicoes.push('(m.nome LIKE ? OR m.descricao LIKE ? OR m.localizacao LIKE ? OR d.nome LIKE ?)');
      const termo = `%${pesquisa}%`;
      parametros.push(termo, termo, termo, termo);
    }

    if (destinoId) {
      condicoes.push('m.destino_id = ?');
      parametros.push(destinoId);
    }

    let sql = `
      SELECT m.*, d.nome AS destino_nome, d.regiao AS destino_regiao
      FROM monumentos m
      INNER JOIN destinos d ON d.id = m.destino_id
    `;
    if (condicoes.length > 0) {
      sql += ' WHERE ' + condicoes.join(' AND ');
    }
    sql += ' ORDER BY d.nome ASC, m.nome ASC';

    const [monumentos] = await pool.query(sql, parametros);
    res.json({ monumentos });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/monumentos/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de monumento inválido.' });
    }

    const [linhas] = await pool.query(
      `SELECT m.*, d.nome AS destino_nome, d.regiao AS destino_regiao
       FROM monumentos m
       INNER JOIN destinos d ON d.id = m.destino_id
       WHERE m.id = ?`,
      [id]
    );

    if (linhas.length === 0) {
      return res.status(404).json({ erro: 'Monumento não encontrado.' });
    }

    res.json({ monumento: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/monumentos (privada)
// Alternativa à rota /api/destinos/:id/monumentos.
router.post('/', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const destinoId = lerId(req.body.destino_id);
    if (!destinoId) {
      return res.status(400).json({ erro: 'Indique um destino válido.' });
    }

    const [destinos] = await pool.query('SELECT id FROM destinos WHERE id = ?', [destinoId]);
    if (destinos.length === 0) {
      return res.status(404).json({ erro: 'Destino não encontrado.' });
    }

    const validacao = validarMonumento(req.body || {});
    if (validacao.erro) {
      return res.status(400).json({ erro: validacao.erro });
    }

    const { nome, localizacao, descricao, imagem } = validacao.dados;
    const [resultado] = await pool.query(
      `INSERT INTO monumentos (destino_id, nome, localizacao, descricao, imagem)
       VALUES (?, ?, ?, ?, ?)`,
      [destinoId, nome, localizacao, descricao, imagem]
    );

    const [linhas] = await pool.query('SELECT * FROM monumentos WHERE id = ?', [resultado.insertId]);
    res.status(201).json({ mensagem: 'Monumento criado com sucesso.', monumento: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

// PUT /api/monumentos/:id (privada)
router.put('/:id', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de monumento inválido.' });
    }

    const validacao = validarMonumento(req.body || {});
    if (validacao.erro) {
      return res.status(400).json({ erro: validacao.erro });
    }

    const { nome, localizacao, descricao, imagem } = validacao.dados;
    const [resultado] = await pool.query(
      'UPDATE monumentos SET nome = ?, localizacao = ?, descricao = ?, imagem = ? WHERE id = ?',
      [nome, localizacao, descricao, imagem, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Monumento não encontrado.' });
    }

    const [linhas] = await pool.query('SELECT * FROM monumentos WHERE id = ?', [id]);
    res.json({ mensagem: 'Monumento atualizado com sucesso.', monumento: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

// DELETE /api/monumentos/:id (privada)
router.delete('/:id', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de monumento inválido.' });
    }

    const [resultado] = await pool.query('DELETE FROM monumentos WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Monumento não encontrado.' });
    }

    res.json({ mensagem: 'Monumento eliminado com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
