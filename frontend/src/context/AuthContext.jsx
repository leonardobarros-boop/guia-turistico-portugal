// ============================================================
// context/AuthContext.jsx
// Guarda a sessão do utilizador. O token e os dados ficam em
// localStorage para a sessão sobreviver a um refresh da página.
// ============================================================
import { createContext, useContext, useState } from 'react';
import { apiFetch } from '../services/api';

const AuthContext = createContext(null);

const CHAVE_TOKEN = 'guia_token';
const CHAVE_UTILIZADOR = 'guia_utilizador';

function lerUtilizadorGuardado() {
  try {
    const valor = localStorage.getItem(CHAVE_UTILIZADOR);
    return valor ? JSON.parse(valor) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(CHAVE_TOKEN));
  const [utilizador, setUtilizador] = useState(lerUtilizadorGuardado);

  function guardarSessao(novoToken, novoUtilizador) {
    localStorage.setItem(CHAVE_TOKEN, novoToken);
    localStorage.setItem(CHAVE_UTILIZADOR, JSON.stringify(novoUtilizador));
    setToken(novoToken);
    setUtilizador(novoUtilizador);
  }

  async function entrar(email, password) {
    const dados = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    guardarSessao(dados.token, dados.utilizador);
    return dados.utilizador;
  }

  async function registar(nome, email, password) {
    const dados = await apiFetch('/auth/registo', {
      method: 'POST',
      body: JSON.stringify({ nome, email, password })
    });
    guardarSessao(dados.token, dados.utilizador);
    return dados.utilizador;
  }

  function sair() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_UTILIZADOR);
    setToken(null);
    setUtilizador(null);
  }

  const valor = {
    token,
    utilizador,
    autenticado: Boolean(token && utilizador),
    entrar,
    registar,
    sair
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return contexto;
}
