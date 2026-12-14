// ============================================================
// server.js
// Ponto de entrada da API. Configura o Express, liga as rotas
// e trata dos erros de forma centralizada.
// ============================================================
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const rotasAuth = require('./routes/auth');
const rotasDestinos = require('./routes/destinos');
const rotasMonumentos = require('./routes/monumentos');
const rotasFavoritos = require('./routes/favoritos');

const app = express();
const PORTA = Number(process.env.PORT) || 3001;

// Permite pedidos do frontend (Vite corre normalmente na porta 5173).
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Rota de teste pedida na Parte 1 do projeto.
app.get('/api/ping', (req, res) => {
  res.json({
    mensagem: 'API do Guia Turístico de Portugal está a funcionar!',
    data: new Date().toISOString()
  });
});

app.use('/api/auth', rotasAuth);
app.use('/api/destinos', rotasDestinos);
app.use('/api/monumentos', rotasMonumentos);
app.use('/api/favoritos', rotasFavoritos);

// Rota não encontrada.
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

// Tratamento centralizado de erros.
// Os erros assíncronos das rotas chegam aqui através de next(erro).
app.use((erro, req, res, next) => {
  console.error('[ERRO]', erro.message);

  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O corpo do pedido não contém JSON válido.' });
  }

  if (erro.code === 'ECONNREFUSED') {
    return res.status(503).json({
      erro: 'Não foi possível ligar à base de dados. Confirme se o MySQL está ligado.'
    });
  }

  if (erro.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      erro: 'As tabelas não existem. Execute primeiro o ficheiro sql/schema.sql.'
    });
  }

  res.status(500).json({ erro: 'Ocorreu um erro interno no servidor.' });
});

app.listen(PORTA, async () => {
  console.log(`API do Guia Turístico a correr em http://localhost:${PORTA}`);
  console.log(`Teste rápido: http://localhost:${PORTA}/api/ping`);

  try {
    const ligacao = await pool.getConnection();
    ligacao.release();
    console.log('Ligação ao MySQL estabelecida com sucesso.');
  } catch (erro) {
    console.warn('Aviso: não foi possível ligar ao MySQL.');
    console.warn('Confirme o ficheiro .env e se o servidor MySQL está a correr.');
    console.warn(erro.message);
  }
});
