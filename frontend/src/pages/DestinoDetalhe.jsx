// ============================================================
// pages/DestinoDetalhe.jsx
// Página de detalhe de um destino. Mostra a descrição completa
// e a lista de monumentos relacionados (relação 1:N).
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alerta from '../components/Alerta';
import BotaoFavorito from '../components/BotaoFavorito';
import ImagemComFallback from '../components/ImagemComFallback';
import MonumentoCard from '../components/MonumentoCard';
import { IconePin, IconeSeta } from '../components/Icones';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export default function DestinoDetalhe() {
  const { id } = useParams();
  const { autenticado, admin } = useAuth();
  const [destino, setDestino] = useState(null);
  const [monumentos, setMonumentos] = useState([]);
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');
  const [naoEncontrado, setNaoEncontrado] = useState(false);

  useEffect(() => {
    let pedidoAtivo = true;
    setEstado('a-carregar');
    setErro('');
    setNaoEncontrado(false);

    apiFetch(`/destinos/${id}`)
      .then((dados) => {
        if (!pedidoAtivo) return;
        setDestino(dados.destino);
        setMonumentos(dados.monumentos || []);
        setEstado('pronto');
      })
      .catch((falha) => {
        if (!pedidoAtivo) return;
        if (falha.status === 404) {
          setNaoEncontrado(true);
        } else {
          setErro(falha.message);
        }
        setEstado('erro');
      });

    return () => {
      pedidoAtivo = false;
    };
  }, [id]);

  if (estado === 'a-carregar') {
    return (
      <section className="secao">
        <div className="container">
          <div className="esqueleto esqueleto-grande" />
          <div className="esqueleto esqueleto-texto" />
        </div>
      </section>
    );
  }

  if (naoEncontrado) {
    return (
      <section className="secao">
        <div className="container estado-vazio">
          <h1>Destino não encontrado</h1>
          <p>O destino que procuras pode ter sido removido ou o endereço está errado.</p>
          <Link to="/destinos" className="botao">
            Voltar aos destinos
          </Link>
        </div>
      </section>
    );
  }

  if (estado === 'erro' || !destino) {
    return (
      <section className="secao">
        <div className="container">
          <Alerta tipo="erro">{erro || 'Não foi possível carregar o destino.'}</Alerta>
          <Link to="/destinos" className="ligacao-seta">
            Voltar aos destinos <IconeSeta />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="detalhe-hero">
        <ImagemComFallback
          src={destino.imagem}
          alt={`Vista de ${destino.nome}`}
          className="detalhe-hero-imagem"
        />
        <div className="detalhe-hero-sombra" />
        <div className="container detalhe-hero-conteudo">
          <nav className="migalhas" aria-label="Localização na página">
            <Link to="/destinos">Destinos</Link>
            <span>/</span>
            <span>{destino.nome}</span>
          </nav>
          <span className="etiqueta-clara">
            <IconePin /> {destino.regiao}
          </span>
          <h1>{destino.nome}</h1>
          <p>{destino.descricao}</p>
        </div>
      </section>

      <section className="secao">
        <div className="container detalhe-grelha">
          <div className="detalhe-principal">
            <span className="etiqueta">Sobre o destino</span>
            <h2>Porque visitar {destino.nome}?</h2>
            <p className="texto-grande">{destino.descricao_longa}</p>

            <div className="detalhe-monumentos-cabecalho">
              <div>
                <span className="etiqueta">Património</span>
                <h2>Monumentos para visitar</h2>
              </div>
              <span className="contador">{monumentos.length}</span>
            </div>

            {monumentos.length === 0 ? (
              <Alerta tipo="info">
                Ainda não há monumentos registados para este destino.
              </Alerta>
            ) : (
              <div className="grelha-monumentos">
                {monumentos.map((monumento) => (
                  <MonumentoCard
                    key={monumento.id}
                    monumento={{ ...monumento, destino_nome: destino.nome }}
                    mostrarDestino={false}
                  />
                ))}
              </div>
            )}
          </div>

          <aside className="detalhe-lateral">
            <div className="cartao-lateral">
              <h3>Em resumo</h3>
              <dl>
                <div>
                  <dt>Região</dt>
                  <dd>{destino.regiao}</dd>
                </div>
                <div>
                  <dt>Monumentos</dt>
                  <dd>{monumentos.length}</dd>
                </div>
                <div>
                  <dt>Destaque</dt>
                  <dd>{destino.destaque ? 'Sim' : 'Não'}</dd>
                </div>
              </dl>

              {autenticado && (
                <BotaoFavorito
                  tipo="destino"
                  id={destino.id}
                  comTexto
                  className="botao-bloco"
                />
              )}

              {admin && (
                <Link to={`/gestao/destinos/${destino.id}`} className="botao botao-bloco">
                  Gerir este destino
                </Link>
              )}

              <Link to="/destinos" className="ligacao-seta ligacao-centro">
                Ver outros destinos <IconeSeta />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
