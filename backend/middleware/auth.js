// ============================================================
// middleware/auth.js
// Verifica o token JWT enviado no cabeçalho Authorization.
// Formato esperado: "Authorization: Bearer <token>"
// ============================================================
const jwt = require('jsonwebtoken');

function segredoJwt() {
  return process.env.JWT_SECRET || 'segredo-de-desenvolvimento';
}

function autenticacaoObrigatoria(req, res, next) {
  const cabecalho = req.headers.authorization || '';

  if (!cabecalho.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'É necessário iniciar sessão para aceder a este recurso.' });
  }

  const token = cabecalho.slice(7).trim();

  try {
    // O token foi criado em routes/auth.js com os dados do utilizador.
    req.utilizador = jwt.verify(token, segredoJwt());
    next();
  } catch (erro) {
    const mensagem = erro.name === 'TokenExpiredError'
      ? 'A sessão expirou. Inicie sessão novamente.'
      : 'Token inválido. Inicie sessão novamente.';
    return res.status(401).json({ erro: mensagem });
  }
}

module.exports = autenticacaoObrigatoria;
