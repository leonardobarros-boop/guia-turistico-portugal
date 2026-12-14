// ============================================================
// context/AuthContext.jsx
// Guarda a sessão do utilizador. O token e os dados ficam em
// localStorage para a sessão sobreviver a um refresh da página.
// Expõe também "admin", calculado a partir do role do utilizador.
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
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

  function limparSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_UTILIZADOR);
    setToken(null);
    setUtilizador(null);
  }

  // Ao carregar a página com uma sessão guardada, atualiza os dados do
  // utilizador (nome, email e role) a partir da API.
  useEffect(() => {
    if (!token) return undefined;
    let ativo = true;

    apiFetch('/auth/me')
      .then((dados) => {
        if (!ativo || !dados?.utilizador) return;
        localStorage.setItem(CHAVE_UTILIZADOR, JSON.stringify(dados.utilizador));
        setUtilizador(dados.utilizador);
      })
      .catch((falha) => {
        if (!ativo) return;
        if (falha.status === 401) {
          limparSessao();
        }
      });

    return () => {
      ativo = false;
    };
  }, [token]);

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
    limparSessao();
  }

  const valor = {
    token,
    utilizador,
    autenticado: Boolean(token && utilizador),
    admin: Boolean(token && utilizador?.role === 'admin'),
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
