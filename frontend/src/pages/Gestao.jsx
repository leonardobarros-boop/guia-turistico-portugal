// ============================================================
// pages/Gestao.jsx
// Área privada de gestão da entidade principal (destinos).
// Permite listar, criar, editar e eliminar destinos.
// ============================================================
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alerta from '../components/Alerta';
import ImagemComFallback from '../components/ImagemComFallback';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

const formularioVazio = {
  nome: '',
  regiao: '',
  descricao: '',
  descricao_longa: '',
  imagem: '/imagens/placeholder.svg',
  destaque: false
};

export default function Gestao() {
  const { utilizador, sair } = useAuth();
  const navigate = useNavigate();

  const [destinos, setDestinos] = useState([]);
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [formulario, setFormulario] = useState(formularioVazio);
  const [emEdicao, setEmEdicao] = useState(null);
  const [aGuardar, setAGuardar] = useState(false);

  function tratarErro(falha) {
    if (falha.status === 401) {
      sair();
      navigate('/login', { replace: true });
      return;
    }
    setErro(falha.message);
  }

  async function carregarDestinos() {
    try {
      const dados = await apiFetch('/destinos');
      setDestinos(dados.destinos || []);
      setEstado('pronto');
    } catch (falha) {
      tratarErro(falha);
      setEstado('erro');
    }
  }

  useEffect(() => {
    carregarDestinos();
  }, []);

  function atualizarCampo(evento) {
    const { name, value, type, checked } = evento.target;
    setFormulario((atual) => ({
      ...atual,
      [name]: type === 'checkbox' ? checked : value
    }));
    setErro('');
    setMensagem('');
  }

  function prepararEdicao(destino) {
    setEmEdicao(destino.id);
    setFormulario({
      nome: destino.nome,
      regiao: destino.regiao,
      descricao: destino.descricao,
      descricao_longa: destino.descricao_longa || '',
      imagem: destino.imagem || '/imagens/placeholder.svg',
      destaque: Boolean(destino.destaque)
    });
    setErro('');
    setMensagem('');
    document.getElementById('formulario-destino')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function cancelarEdicao() {
    setEmEdicao(null);
    setFormulario(formularioVazio);
    setErro('');
  }

  async function guardar(evento) {
    evento.preventDefault();
    setErro('');
    setMensagem('');

    if (!formulario.nome.trim() || !formulario.regiao.trim() || !formulario.descricao.trim()) {
      setErro('Preencha o nome, a região e a descrição curta.');
      return;
    }

    setAGuardar(true);
    const eraEdicao = Boolean(emEdicao);

    try {
      await apiFetch(eraEdicao ? `/destinos/${emEdicao}` : '/destinos', {
        method: eraEdicao ? 'PUT' : 'POST',
        body: JSON.stringify({ ...formulario, destaque: formulario.destaque ? 1 : 0 })
      });

      setMensagem(eraEdicao ? 'Destino atualizado com sucesso.' : 'Destino criado com sucesso.');
      setEmEdicao(null);
      setFormulario(formularioVazio);
      await carregarDestinos();
    } catch (falha) {
      tratarErro(falha);
    } finally {
      setAGuardar(false);
    }
  }

  async function apagar(destino) {
    const confirmar = window.confirm(
      `Apagar o destino "${destino.nome}"? Os monumentos associados também serão eliminados.`
    );
    if (!confirmar) return;

    setErro('');
    setMensagem('');

    try {
      await apiFetch(`/destinos/${destino.id}`, { method: 'DELETE' });
      setMensagem(`Destino "${destino.nome}" eliminado.`);
      if (emEdicao === destino.id) {
        setEmEdicao(null);
        setFormulario(formularioVazio);
      }
      await carregarDestinos();
    } catch (falha) {
      tratarErro(falha);
    }
  }

  const totalDestaques = destinos.filter((destino) => destino.destaque).length;
  const totalRegioes = new Set(destinos.map((destino) => destino.regiao)).size;

  return (
    <>
      <section className="pagina-cabecalho pagina-cabecalho-gestao">
        <div className="container">
          <span className="etiqueta">Administração</span>
          <h1>Gestão de destinos</h1>
          <p>
            Olá, <strong>{utilizador?.nome}</strong>. Área de administração: aqui podes manter
            os destinos e os seus monumentos atualizados.
          </p>

          <div className="gestao-numeros">
            <div>
              <strong>{destinos.length}</strong>
              <span>destinos</span>
            </div>
            <div>
              <strong>{totalDestaques}</strong>
              <span>em destaque</span>
            </div>
            <div>
              <strong>{totalRegioes}</strong>
              <span>regiões</span>
            </div>
          </div>
        </div>
      </section>

      <section className="secao secao-compacta">
        <div className="container">
          <Alerta tipo="erro">{erro}</Alerta>
          <Alerta tipo="sucesso">{mensagem}</Alerta>

          <div className="gestao-grelha">
            <div className="gestao-formulario" id="formulario-destino">
              <div className="cabecalho-formulario">
                <div>
                  <span className="etiqueta">{emEdicao ? 'A editar' : 'Novo registo'}</span>
                  <h2>{emEdicao ? 'Editar destino' : 'Criar destino'}</h2>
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
                    placeholder="Ex.: Lisboa"
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="regiao">Região *</label>
                  <input
                    id="regiao"
                    name="regiao"
                    type="text"
                    value={formulario.regiao}
                    onChange={atualizarCampo}
                    placeholder="Ex.: Lisboa, Norte, Algarve"
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="descricao">Descrição curta *</label>
                  <textarea
                    id="descricao"
                    name="descricao"
                    rows="2"
                    maxLength="255"
                    value={formulario.descricao}
                    onChange={atualizarCampo}
                    placeholder="Uma frase que resuma o destino."
                    required
                  />
                </div>

                <div className="campo">
                  <label htmlFor="descricao_longa">Descrição completa</label>
                  <textarea
                    id="descricao_longa"
                    name="descricao_longa"
                    rows="5"
                    value={formulario.descricao_longa}
                    onChange={atualizarCampo}
                    placeholder="Texto apresentado na página de detalhe."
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
                    placeholder="/imagens/lisboa.jpg"
                  />
                  <small className="ajuda-campo">
                    Pode usar um caminho da pasta public/imagens ou um URL completo.
                  </small>
                </div>

                <div className="pre-visualizacao">
                  <ImagemComFallback src={formulario.imagem} alt="Pré-visualização da imagem do destino" />
                </div>

                <label className="campo-checkbox">
                  <input
                    type="checkbox"
                    name="destaque"
                    checked={formulario.destaque}
                    onChange={atualizarCampo}
                  />
                  <span>Mostrar nos destinos em destaque da página inicial</span>
                </label>

                <button type="submit" className="botao botao-bloco" disabled={aGuardar}>
                  {aGuardar ? 'A guardar...' : emEdicao ? 'Guardar alterações' : 'Criar destino'}
                </button>
              </form>
            </div>

            <div className="gestao-lista">
              <div className="cabecalho-formulario">
                <div>
                  <span className="etiqueta">Registos</span>
                  <h2>Destinos existentes</h2>
                </div>
                <Link to="/destinos" className="ligacao-texto">
                  Ver site público
                </Link>
              </div>

              {estado === 'a-carregar' && (
                <div className="lista-esqueletos">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="esqueleto esqueleto-linha" />
                  ))}
                </div>
              )}

              {estado === 'erro' && (
                <Alerta tipo="erro">
                  Não foi possível carregar a lista.
                  <button type="button" className="botao botao-pequeno botao-contorno" onClick={carregarDestinos}>
                    Tentar novamente
                  </button>
                </Alerta>
              )}

              {estado === 'pronto' && destinos.length === 0 && (
                <Alerta tipo="info">Ainda não existem destinos. Cria o primeiro no formulário.</Alerta>
              )}

              {estado === 'pronto' && destinos.length > 0 && (
                <div className="tabela-scroll">
                  <table className="tabela">
                    <thead>
                      <tr>
                        <th>Destino</th>
                        <th>Região</th>
                        <th>Destaque</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {destinos.map((destino) => (
                        <tr key={destino.id}>
                          <td>
                            <div className="celula-destino">
                              <ImagemComFallback
                                src={destino.imagem}
                                alt=""
                                className="miniatura"
                              />
                              <div>
                                <strong>{destino.nome}</strong>
                                <span>{destino.descricao}</span>
                              </div>
                            </div>
                          </td>
                          <td>{destino.regiao}</td>
                          <td>
                            <span className={`etiqueta-estado ${destino.destaque ? 'estado-ativo' : ''}`}>
                              {destino.destaque ? 'Sim' : 'Não'}
                            </span>
                          </td>
                          <td>
                            <div className="acoes-tabela">
                              <button
                                type="button"
                                className="botao botao-pequeno botao-contorno"
                                onClick={() => prepararEdicao(destino)}
                              >
                                Editar
                              </button>
                              <Link to={`/gestao/destinos/${destino.id}`} className="botao botao-pequeno botao-contorno">
                                Monumentos
                              </Link>
                              <button
                                type="button"
                                className="botao botao-pequeno botao-perigo"
                                onClick={() => apagar(destino)}
                              >
                                Apagar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
