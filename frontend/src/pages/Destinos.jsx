// ============================================================
// pages/Destinos.jsx
// Lista de destinos com pesquisa por texto e filtro por região.
// Os pedidos são feitos à API com um pequeno atraso (debounce)
// para não enviar um pedido por cada tecla escrita.
// ============================================================
import { useEffect, useState } from 'react';
import Alerta from '../components/Alerta';
import DestinoCard from '../components/DestinoCard';
import { IconePesquisa } from '../components/Icones';
import { apiFetch } from '../services/api';

export default function Destinos() {
  const [destinos, setDestinos] = useState([]);
  const [regioes, setRegioes] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [regiao, setRegiao] = useState('');
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  // Carregar as regiões uma única vez para o filtro.
  useEffect(() => {
    apiFetch('/destinos/regioes')
      .then((dados) => setRegioes(dados.regioes || []))
      .catch(() => setRegioes([]));
  }, []);

  useEffect(() => {
    let pedidoAtivo = true;

    const temporizador = setTimeout(async () => {
      setEstado('a-carregar');
      setErro('');

      const parametros = new URLSearchParams();
      if (pesquisa.trim()) parametros.set('pesquisa', pesquisa.trim());
      if (regiao) parametros.set('regiao', regiao);
      const consulta = parametros.toString();

      try {
        const dados = await apiFetch(`/destinos${consulta ? `?${consulta}` : ''}`);
        if (pedidoAtivo) {
          setDestinos(dados.destinos || []);
          setEstado('pronto');
        }
      } catch (falha) {
        if (pedidoAtivo) {
          setErro(falha.message);
          setEstado('erro');
        }
      }
    }, 300);

    return () => {
      pedidoAtivo = false;
      clearTimeout(temporizador);
    };
  }, [pesquisa, regiao, tentativa]);

  const temFiltros = pesquisa.trim() !== '' || regiao !== '';

  function limparFiltros() {
    setPesquisa('');
    setRegiao('');
  }

  return (
    <>
      <section className="pagina-cabecalho">
        <div className="container">
          <span className="etiqueta">Destinos</span>
          <h1>Onde queres ir a seguir?</h1>
          <p>
            De norte a sul, escolhe a cidade ou região que combina com o teu próximo
            fim de semana. Usa a pesquisa ou filtra por região.
          </p>
        </div>
      </section>

      <section className="secao secao-compacta">
        <div className="container">
          <div className="barra-filtros">
            <label className="campo-pesquisa">
              <IconePesquisa />
              <input
                type="search"
                value={pesquisa}
                onChange={(evento) => setPesquisa(evento.target.value)}
                placeholder="Pesquisar por cidade, monumento ou região..."
                aria-label="Pesquisar destinos"
              />
            </label>

            <label className="campo-filtro">
              <span>Região</span>
              <select value={regiao} onChange={(evento) => setRegiao(evento.target.value)}>
                <option value="">Todas as regiões</option>
                {regioes.map((nomeRegiao) => (
                  <option key={nomeRegiao} value={nomeRegiao}>
                    {nomeRegiao}
                  </option>
                ))}
              </select>
            </label>

            {temFiltros && (
              <button type="button" className="botao botao-contorno" onClick={limparFiltros}>
                Limpar filtros
              </button>
            )}
          </div>

          <div className="resultados-info" aria-live="polite">
            {estado === 'pronto' && (
              <span>
                {destinos.length} {destinos.length === 1 ? 'destino encontrado' : 'destinos encontrados'}
                {regiao ? ` em ${regiao}` : ''}
                {pesquisa.trim() ? ` para “${pesquisa.trim()}”` : ''}
              </span>
            )}
          </div>

          {estado === 'a-carregar' && (
            <div className="grelha-cartoes" aria-label="A carregar destinos">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="esqueleto" />
              ))}
            </div>
          )}

          {estado === 'erro' && (
            <Alerta tipo="erro">
              {erro}
              <button
                type="button"
                className="botao botao-pequeno botao-contorno"
                onClick={() => setTentativa((valor) => valor + 1)}
              >
                Tentar novamente
              </button>
            </Alerta>
          )}

          {estado === 'pronto' && destinos.length === 0 && (
            <div className="estado-vazio">
              <h2>Sem resultados</h2>
              <p>Não encontrámos destinos com esses filtros. Experimenta outra pesquisa.</p>
              <button type="button" className="botao" onClick={limparFiltros}>
                Ver todos os destinos
              </button>
            </div>
          )}

          {estado === 'pronto' && destinos.length > 0 && (
            <div className="grelha-cartoes">
              {destinos.map((destino) => (
                <DestinoCard key={destino.id} destino={destino} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
