// ============================================================
// context/FavoritosContext.jsx
// Mantém os favoritos do utilizador com sessão iniciada.
// Sem sessão, a lista fica vazia e as ações não têm efeito.
// ============================================================
import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from './AuthContext';

const FavoritosContext = createContext(null);

const VAZIO = { destinos: [], monumentos: [] };

export function FavoritosProvider({ children }) {
  const { autenticado, sair } = useAuth();
  const [favoritos, setFavoritos] = useState(VAZIO);
  const [aCarregar, setACarregar] = useState(false);
  const [emCurso, setEmCurso] = useState(null);

  useEffect(() => {
    if (!autenticado) {
      setFavoritos(VAZIO);
      setACarregar(false);
      return undefined;
    }

    let ativo = true;
    setACarregar(true);

    apiFetch('/favoritos')
      .then((dados) => {
        if (!ativo) return;
        setFavoritos({
          destinos: dados.destinos || [],
          monumentos: dados.monumentos || []
        });
      })
      .catch(() => {
        // Sem favoritos carregados o site continua a funcionar normalmente.
      })
      .finally(() => {
        if (ativo) setACarregar(false);
      });

    return () => {
      ativo = false;
    };
  }, [autenticado]);

  function eFavorito(tipo, id) {
    if (tipo === 'destino') {
      return favoritos.destinos.some((destino) => destino.id === id);
    }
    return favoritos.monumentos.some((monumento) => monumento.id === id);
  }

  async function alternar(tipo, id) {
    if (!autenticado) return;

    const chave = `${tipo}-${id}`;
    if (emCurso === chave) return;

    setEmCurso(chave);
    const jaEraFavorito = eFavorito(tipo, id);

    try {
      if (jaEraFavorito) {
        await apiFetch(`/favoritos/${tipo}/${id}`, { method: 'DELETE' });
        setFavoritos((atual) => (
          tipo === 'destino'
            ? { ...atual, destinos: atual.destinos.filter((destino) => destino.id !== id) }
            : { ...atual, monumentos: atual.monumentos.filter((monumento) => monumento.id !== id) }
        ));
      } else {
        await apiFetch('/favoritos', {
          method: 'POST',
          body: JSON.stringify({ tipo, id })
        });
        // Recarrega para obter os dados completos do novo favorito.
        const dados = await apiFetch('/favoritos');
        setFavoritos({
          destinos: dados.destinos || [],
          monumentos: dados.monumentos || []
        });
      }
    } catch (falha) {
      if (falha.status === 401) {
        sair();
      }
    } finally {
      setEmCurso(null);
    }
  }

  const valor = {
    favoritos,
    aCarregar,
    emCurso,
    eFavorito,
    alternar
  };

  return <FavoritosContext.Provider value={valor}>{children}</FavoritosContext.Provider>;
}

export function useFavoritos() {
  const contexto = useContext(FavoritosContext);
  if (!contexto) {
    throw new Error('useFavoritos deve ser usado dentro de FavoritosProvider.');
  }
  return contexto;
}
