// ============================================================
// services/api.js
// Função central para falar com a API.
// Acrescenta o token JWT (se existir) e transforma erros HTTP
// em erros JavaScript que as páginas conseguem mostrar.
// ============================================================
const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function apiFetch(caminho, opcoes = {}) {
  const token = localStorage.getItem('guia_token');
  const cabecalhos = {
    'Content-Type': 'application/json',
    ...(opcoes.headers || {})
  };

  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: cabecalhos
  });

  const texto = await resposta.text();
  let dados = null;

  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = { mensagem: texto };
    }
  }

  if (!resposta.ok) {
    const erro = new Error(
      dados?.erro || dados?.mensagem || 'Não foi possível concluir o pedido. Tente novamente.'
    );
    erro.status = resposta.status;
    throw erro;
  }

  return dados;
}
