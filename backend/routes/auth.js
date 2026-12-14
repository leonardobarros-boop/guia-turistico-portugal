// ============================================================
// routes/auth.js
// Rotas de autenticação: registo, login e dados do utilizador.
// As palavras-passe são guardadas com bcrypt (nunca em texto simples).
// ============================================================
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const autenticacaoObrigatoria = require('../middleware/auth');

const router = express.Router();

function segredoJwt() {
  return process.env.JWT_SECRET || 'segredo-de-desenvolvimento';
}

function gerarToken(utilizador) {
  return jwt.sign(
    { id: utilizador.id, nome: utilizador.nome, email: utilizador.email, role: utilizador.role },
    segredoJwt(),
    { expiresIn: process.env.JWT_EXPIRES || '8h' }
  );
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// POST /api/auth/registo
// Cria uma conta e devolve logo um token (sessão iniciada).
router.post('/registo', async (req, res, next) => {
  try {
    const nome = String(req.body.nome || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (nome.length < 2) {
      return res.status(400).json({ erro: 'Indique um nome com pelo menos 2 caracteres.' });
    }
    if (!emailValido(email)) {
      return res.status(400).json({ erro: 'Indique um email válido.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ erro: 'A palavra-passe deve ter pelo menos 6 caracteres.' });
    }

    const [existentes] = await pool.query('SELECT id FROM utilizadores WHERE email = ?', [email]);
    if (existentes.length > 0) {
      return res.status(409).json({ erro: 'Já existe uma conta com este email.' });
    }

    // O bcrypt transforma a palavra-passe num hash irreversível.
    // Contas criadas pelo registo são sempre utilizadores normais (nunca admin).
    const passwordHash = await bcrypt.hash(password, 10);
    const [resultado] = await pool.query(
      'INSERT INTO utilizadores (nome, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [nome, email, passwordHash, 'utilizador']
    );

    const utilizador = { id: resultado.insertId, nome, email, role: 'utilizador' };
    res.status(201).json({ token: gerarToken(utilizador), utilizador });
  } catch (erro) {
    next(erro);
  }
});

// POST /api/auth/login
// Verifica as credenciais e devolve um token JWT.
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ erro: 'Preencha o email e a palavra-passe.' });
    }

    const [linhas] = await pool.query(
      'SELECT id, nome, email, password_hash, role FROM utilizadores WHERE email = ?',
      [email]
    );

    // A mesma mensagem para email inexistente ou palavra-passe errada,
    // para não revelar quais emails existem na base de dados.
    if (linhas.length === 0) {
      return res.status(401).json({ erro: 'Email ou palavra-passe incorretos.' });
    }

    const utilizadorBd = linhas[0];
    const passwordCorreta = await bcrypt.compare(password, utilizadorBd.password_hash);
    if (!passwordCorreta) {
      return res.status(401).json({ erro: 'Email ou palavra-passe incorretos.' });
    }

    const utilizador = {
      id: utilizadorBd.id,
      nome: utilizadorBd.nome,
      email: utilizadorBd.email,
      role: utilizadorBd.role
    };
    res.json({ token: gerarToken(utilizador), utilizador });
  } catch (erro) {
    next(erro);
  }
});

// GET /api/auth/me
// Devolve os dados do utilizador autenticado (rota privada).
router.get('/me', autenticacaoObrigatoria, async (req, res, next) => {
  try {
    const [linhas] = await pool.query(
      'SELECT id, nome, email, role, criado_em FROM utilizadores WHERE id = ?',
      [req.utilizador.id]
    );

    if (linhas.length === 0) {
      return res.status(404).json({ erro: 'Utilizador não encontrado.' });
    }

    res.json({ utilizador: linhas[0] });
  } catch (erro) {
    next(erro);
  }
});

module.exports = router;
