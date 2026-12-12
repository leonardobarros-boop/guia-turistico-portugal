// ============================================================
// pages/GestaoDestino.jsx
// Gestão dos monumentos de um destino (entidade relacionada).
// Permite listar, criar, editar e eliminar monumentos.
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Alerta from '../components/Alerta';
import ImagemComFallback from '../components/ImagemComFallback';
import { IconePin } from '../components/Icones';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

const monumentoVazio = {
  nome: '',
  localizacao: '',
  descricao: '',
  imagem: '/imagens/placeholder.svg'
};

export default function GestaoDestino() {
  const { id } = useParams();
  const { sair } = useAuth();
  const navigate = useNavigate();

  const [destino, setDestino] = useState(null);
  const [monumentos, setMonumentos] = useState([]);
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [formulario, setFormulario] = useState(monumentoVazio);
  const [emEdicao, setEmEdicao] = useState(null);
  const [aGuardar, setAGuardar] = useState(false);
  const [naoEncontrado, setNaoEncontrado] = useState(false);

  function tratarErro(falha) {
    if (falha.status === 401) {
      sair();
      navigate('/login', { replace: true });
      return;
    }
    setErro(falha.message);
  }

  async function carregar() {
    try {
      const dados = await apiFetch(`/destinos/${id}`);
      setDestino(dados.destino);
      setMonumentos(dados.monumentos || []);
      setEstado('pronto');
    } catch (falha) {
      if (falha.status === 404) {
        setNaoEncontrado(true);
      } else {
        tratarErro(falha);
      }
      setEstado('erro');
    }
  }

  useEffect(() => {
    carregar();
  }, [id]);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
    setErro('');
    setMensagem('');
  }

  function prepararEdicao(monumento) {
    setEmEdicao(monumento.id);
    setFormulario({
      nome: monumento.nome,
      localizacao: monumento.localizacao,
      descricao: monumento.descricao,
      imagem: monumento.imagem || '/imagens/placeholder.svg'
    });
    setErro('');
    setMensagem('');
    document.getElementById('formulario-monumento')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cancelarEdicao() {
    setEmEdicao(null);
    setFormulario(monumentoVazio);
    setErro('');
  }

  async function guardar(evento) {
    evento.preventDefault();
    setErro('');
    setMensagem('');

    if (!formulario.nome.trim() || !formulario.localizacao.trim() || !formulario.descricao.trim()) {
      setErro('Preencha o nome, a localização e a descrição do monumento.');
      return;
    }

    setAGuardar(true);
    const eraEdicao = Boolean(emEdicao);

    try {
      await apiFetch(
        eraEdicao ? `/monumentos/${emEdicao}` : `/destinos/${id}/monumentos`,
        {
          method: eraEdicao ? 'PUT' : 'POST',
          body: JSON.stringify(formulario)
        }
      );

      setMensagem(eraEdicao ? 'Monumento atualizado com sucesso.' : 'Monumento criado com sucesso.');
      setEmEdicao(null);
      setFormulario(monumentoVazio);
      await carregar();
    } catch (falha) {
      tratarErro(falha);
    } finally {
      setAGuardar(false);
    }
  }

  async function apagar(monumento) {
    const confirmar = window.confirm(`Apagar o monumento "${monumento.nome}"?`);
    if (!confirmar) return;

    setErro('');
    setMensagem('');

    try {
      await apiFetch(`/monumentos/${monumento.id}`, { method: 'DELETE' });
      setMensagem(`Monumento "${monumento.nome}" eliminado.`);
      if (emEdicao === monumento.id) {
        setEmEdicao(null);
        setFormulario(monumentoVazio);
      }
      await carregar();
    } catch (falha) {
      tratarErro(falha);
    }
  }

  if (naoEncontrado) {
    return (
      <section className="secao">
        <div className="container estado-vazio">
          <h1>Destino não encontrado</h1>
          <p>Não é possível gerir monumentos de um destino que não existe.</p>
          <Link to="/gestao" className="botao">
            Voltar à gestão
          </Link>
        </div>
      </section>
    );
  }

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

  if (estado === 'erro' || !destino) {
    return (
      <section className="secao">
        <div className="container">
          <Alerta tipo="erro">{erro || 'Não foi possível carregar o destino.'}</Alerta>
          <Link to="/gestao" className="ligacao-seta">
            Voltar à gestão
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="pagina-cabecalho pagina-cabecalho-gestao">
        <div className="container">
          <nav className="migalhas migalhas-escuras" aria-label="Localização na página">
            <Link to="/gestao">Gestão</Link>
            <span>/</span>
            <span>{destino.nome}</span>
          </nav>

          <div className="gestao-destino-topo">
            <div>
              <span className="etiqueta">
                <IconePin /> {destino.regiao}
              </span>
              <h1>Monumentos de {destino.nome}</h1>
              <p>
                Gere a entidade relacionada: cada monumento pertence a este destino.
              </p>
            </div>

            <div className="gestao-destino-acoes">
              <Link to={`/destinos/${destino.id}`} className="botao botao-contorno">
                Ver no site
              </Link>
              <Link to="/gestao" className="botao">
                Voltar à gestão
              </Link>
            </div>
          </div>

          <div className="gestao-destino-resumo">
            <ImagemComFallback src={destino.imagem} alt={`Vista de ${destino.nome}`} />
            <div>
              <strong>{destino.descricao}</strong>
              <span>{monumentos.length} {monumentos.length === 1 ? 'monumento' : 'monumentos'} registados</span>
            </div>
          </div>
        </div>
      </section>

      <section className="secao secao-compacta">
        <div className="container">
          <Alerta tipo="erro">{erro}</Alerta>
          <Alerta tipo="sucesso">{mensagem}</Alerta>

          <div className="gestao-grelha">
            <div className="gestao-formulario" id="formulario-monumento">
              <div className="cabecalho-formulario">
                <div>
                  <span className="etiqueta">{emEdicao ? 'A editar' : 'Novo registo'}</span>
                  <h2>{emEdicao ? 'Editar monumento' : 'Adicionar monumento'}</h2>
                </div>
                {emEdicao && (
                  <button type="button" className="botao botao-pequeno botao-contorno" onClick={cancelarEdicao}>
                    Cancelar
                  </button>
                )}
              </div>

              <form onSubmit={guardar} noValidate>
                <div className="campo">
                  <label htmlFor="nome">Nome *</label>
                  <input
                    id="nome"
                    name="nome"
                    type="text"
                    value={formulario.nome}
                    onChange={atualizarCampo}
                    placeholder="Ex.: Torre de Belém"
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="localizacao">Localização *</label>
                  <input
                    id="localizacao"
                    name="localizacao"
                    type="text"
                    value={formulario.localizacao}
                    onChange={atualizarCampo}
                    placeholder="Ex.: Belém, Lisboa"
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="descricao">Descrição *</label>
                  <textarea
                    id="descricao"
                    name="descricao"
                    rows="5"
                    value={formulario.descricao}
                    onChange={atualizarCampo}
                    placeholder="O que torna este monumento especial?"
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="imagem">Imagem</label>
                  <input
                    id="imagem"
                    name="imagem"
                    type="text"
                    value={formulario.imagem}
                    onChange={atualizarCampo}
                    placeholder="/imagens/torre-belem.jpg"
                  />
                </div>

                <div className="pre-visualizacao">
                  <ImagemComFallback src={formulario.imagem} alt="Pré-visualização do monumento" />
                </div>

                <button type="submit" className="botao botao-bloco" disabled={aGuardar}>
                  {aGuardar ? 'A guardar...' : emEdicao ? 'Guardar alterações' : 'Adicionar monumento'}
                </button>
              </form>
            </div>

            <div className="gestao-lista">
              <div className="cabecalho-formulario">
                <div>
                  <span className="etiqueta">Registos relacionados</span>
                  <h2>Monumentos deste destino</h2>
                </div>
              </div>

              {monumentos.length === 0 ? (
                <Alerta tipo="info">
                  Ainda não existem monumentos associados a {destino.nome}. Usa o formulário
                  para adicionar o primeiro.
                </Alerta>
              ) : (
                <div className="lista-monumentos-gestao">
                  {monumentos.map((monumento) => (
                    <article key={monumento.id} className="linha-monumento">
                      <ImagemComFallback
                        src={monumento.imagem}
                        alt=""
                        className="miniatura miniatura-monumento"
                      />
                      <div className="linha-monumento-info">
                        <strong>{monumento.nome}</strong>
                        <span>{monumento.localizacao}</span>
                        <p>{monumento.descricao}</p>
                      </div>
                      <div className="acoes-tabela">
                        <button
                          type="button"
                          className="botao botao-pequeno botao-contorno"
                          onClick={() => prepararEdicao(monumento)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="botao botao-pequeno botao-perigo"
                          onClick={() => apagar(monumento)}
                        >
                          Apagar
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
