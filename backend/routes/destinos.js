// ============================================================
// routes/destinos.js
// CRUD da entidade principal (destinos) e rotas da entidade
// relacionada (monumentos de um destino).
// ============================================================
const express = require('express');
const pool = require('../db');
const autenticacaoObrigatoria = require('../middleware/auth');

const router = express.Router();

function lerId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarDestino(corpo) {
  const nome = String(corpo.nome || '').trim();
  const regiao = String(corpo.regiao || '').trim();
  const descricao = String(corpo.descricao || '').trim();
  const descricaoLonga = String(corpo.descricao_longa || '').trim();
  const imagem = String(corpo.imagem || '').trim() || '/imagens/placeholder.svg';
  const destaque = corpo.destaque === true || corpo.destaque === 1 || corpo.destaque === '1' ? 1 : 0;

  if (!nome || !regiao || !descricao) {
    return { erro: 'Nome, região e descrição são obrigatórios.' };
  }

  return {
    dados: {
      nome,
      regiao,
      descricao,
      descricao_longa: descricaoLonga || descricao,
      imagem,
      destaque
    }
  };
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

// GET /api/destinos
// Lista todos os destinos. Aceita pesquisa, filtro por região e destaque.
// Exemplo: /api/destinos?pesquisa=porto&regiao=Norte
router.get('/', async (req, res, next) => {
  try {
    const pesquisa = String(req.query.pesquisa || '').trim();
    const regiao = String(req.query.regiao || '').trim();
    const destaque = String(req.query.destaque || '').trim();

    const condicoes = [];
    const parametros = [];

    if (pesquisa) {
      condicoes.push('(nome LIKE ? OR descricao LIKE ? OR regiao LIKE ?)');
      const termo = `%${pesquisa}%`;
      parametros.push(termo, termo, termo);
    }

    if (regiao) {
      condicoes.push('regiao = ?');
      parametros.push(regiao);
    }

    if (destaque === '1') {
      condicoes.push('destaque = 1');
    }

    let sql = 'SELECT id, nome, regiao, descricao, descricao_longa, imagem, destaque, criado_em FROM destinos';
    if (condicoes.length > 0) {
      sql += ' WHERE ' + condicoes.join(' AND ');
    }
    sql += ' ORDER BY destaque DESC, nome ASC';

    const [destinos] = await pool.query(sql, parametros);
    res.json({ destinos });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/destinos/regioes
// Devolve a lista de regiões para preencher o filtro do frontend.
router.get('/regioes', async (req, res, next) => {
  try {
    const [linhas] = await pool.query(
      'SELECT DISTINCT regiao FROM destinos ORDER BY regiao ASC'
    );
    res.json({ regioes: linhas.map((linha) => linha.regiao) });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/destinos/:id
// Consulta um destino e os respetivos monumentos (relação 1:N).
router.get('/:id', async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const [destinos] = await pool.query('SELECT * FROM destinos WHERE id = ?', [id]);
    if (destinos.length === 0) {
      return res.status(404).json({ erro: 'Destino não encontrado.' });
    }

    const [monumentos] = await pool.query(
      'SELECT * FROM monumentos WHERE destino_id = ? ORDER BY nome ASC',
      [id]
    );

    res.json({ destino: destinos[0], monumentos });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/destinos (privada)
router.post('/', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const validacao = validarDestino(req.body || {});
    if (validacao.erro) {
      return res.status(400).json({ erro: validacao.erro });
    }

    const { nome, regiao, descricao, descricao_longa, imagem, destaque } = validacao.dados;
    const [resultado] = await pool.query(
      `INSERT INTO destinos (nome, regiao, descricao, descricao_longa, imagem, destaque)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome, regiao, descricao, descricao_longa, imagem, destaque]
    );

    const [linhas] = await pool.query('SELECT * FROM destinos WHERE id = ?', [resultado.insertId]);
    res.status(201).json({ mensagem: 'Destino criado com sucesso.', destino: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

// PUT /api/destinos/:id (privada)
router.put('/:id', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const validacao = validarDestino(req.body || {});
    if (validacao.erro) {
      return res.status(400).json({ erro: validacao.erro });
    }

    const { nome, regiao, descricao, descricao_longa, imagem, destaque } = validacao.dados;
    const [resultado] = await pool.query(
      `UPDATE destinos
       SET nome = ?, regiao = ?, descricao = ?, descricao_longa = ?, imagem = ?, destaque = ?
       WHERE id = ?`,
      [nome, regiao, descricao, descricao_longa, imagem, destaque, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Destino não encontrado.' });
    }

    const [linhas] = await pool.query('SELECT * FROM destinos WHERE id = ?', [id]);
    res.json({ mensagem: 'Destino atualizado com sucesso.', destino: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

// DELETE /api/destinos/:id (privada)
// A chave estrangeira tem ON DELETE CASCADE: os monumentos
// associados são apagados automaticamente.
router.delete('/:id', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const [resultado] = await pool.query('DELETE FROM destinos WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Destino não encontrado.' });
    }

    res.json({ mensagem: 'Destino eliminado com sucesso.' });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/destinos/:id/monumentos
// Lista os monumentos de um destino (relação 1:N).
router.get('/:id/monumentos', async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const [destinos] = await pool.query('SELECT id, nome FROM destinos WHERE id = ?', [id]);
    if (destinos.length === 0) {
      return res.status(404).json({ erro: 'Destino não encontrado.' });
    }

    const [monumentos] = await pool.query(
      'SELECT * FROM monumentos WHERE destino_id = ? ORDER BY nome ASC',
      [id]
    );
    res.json({ destino: destinos[0], monumentos });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/destinos/:id/monumentos (privada)
// Cria um monumento associado a um destino.
router.post('/:id/monumentos', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const id = lerId(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'Identificador de destino inválido.' });
    }

    const [destinos] = await pool.query('SELECT id FROM destinos WHERE id = ?', [id]);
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
      [id, nome, localizacao, descricao, imagem]
    );

    const [linhas] = await pool.query('SELECT * FROM monumentos WHERE id = ?', [resultado.insertId]);
    res.status(201).json({ mensagem: 'Monumento criado com sucesso.', monumento: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
